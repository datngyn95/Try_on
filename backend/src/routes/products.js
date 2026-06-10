const express = require('express');
const Joi = require('joi');

const prisma = require('../lib/prisma');
const { createSignedImageUrls, deleteImage, uploadImage } = require('../lib/storage');
const { requireAuth, requireAdmin } = require('../middleware/auth');

const router = express.Router();

const ALLOWED_MIME_TYPES = ['image/jpeg', 'image/png'];
const MAX_FILE_SIZE = 5 * 1024 * 1024;

const productSchema = Joi.object({
  name: Joi.string().trim().min(2).max(120).required().messages({
    'string.empty': 'Tên sản phẩm là bắt buộc',
    'string.min': 'Tên sản phẩm phải có ít nhất 2 ký tự',
    'string.max': 'Tên sản phẩm không được vượt quá 120 ký tự',
    'any.required': 'Tên sản phẩm là bắt buộc',
  }),
  price: Joi.number().positive().precision(2).required().messages({
    'number.base': 'Giá sản phẩm phải là số',
    'number.positive': 'Giá sản phẩm phải lớn hơn 0',
    'any.required': 'Giá sản phẩm là bắt buộc',
  }),
  categoryId: Joi.string().trim().required().messages({
    'string.empty': 'Danh mục là bắt buộc',
    'any.required': 'Danh mục là bắt buộc',
  }),
});

const listQuerySchema = Joi.object({
  categoryId: Joi.string().trim().allow('', null),
});

function formatValidationError(error) {
  return error.details.reduce(
    (result, item) => {
      const field = item.path[0];

      if (field && !result.errors[field]) {
        result.errors[field] = item.message;
      }

      return result;
    },
    {
      message: 'Vui lòng kiểm tra lại thông tin đã nhập',
      errors: {},
    },
  );
}

function normalizeProduct(product, signedUrlByPath = new Map()) {
  return {
    id: product.id,
    categoryId: product.categoryId,
    category: product.category
      ? {
          id: product.category.id,
          name: product.category.name,
        }
      : null,
    name: product.name,
    price: Number(product.price),
    flatLayPhotoPath: product.flatLayPhotoPath,
    flatLayPhotoUrl: signedUrlByPath.get(product.flatLayPhotoPath) || null,
    createdAt: product.createdAt,
    updatedAt: product.updatedAt,
  };
}

function getUploadedPhoto(req) {
  return req.files?.flatLayPhoto || req.files?.photo || null;
}

function validatePhoto(file, required = false) {
  if (!file) {
    return required
      ? {
          message: 'Ảnh flat lay là bắt buộc',
          errors: { flatLayPhoto: 'Vui lòng chọn ảnh flat lay' },
        }
      : null;
  }

  if (!ALLOWED_MIME_TYPES.includes(file.mimetype)) {
    return {
      message: 'Định dạng ảnh không được hỗ trợ',
      errors: { flatLayPhoto: 'Chỉ chấp nhận định dạng JPEG hoặc PNG' },
    };
  }

  if (file.size > MAX_FILE_SIZE) {
    return {
      message: 'Kích thước ảnh vượt quá giới hạn',
      errors: { flatLayPhoto: 'Ảnh không được vượt quá 5MB' },
    };
  }

  return null;
}

async function savePhoto(file, productId) {
  return uploadImage(file, 'products', productId);
}

async function deletePhoto(photoPath) {
  await deleteImage(photoPath);
}

async function deletePhotoQuietly(photoPath) {
  try {
    await deletePhoto(photoPath);
  } catch (error) {
    console.warn('Could not delete product image from Supabase Storage:', error.message);
  }
}

async function findCategory(categoryId) {
  return prisma.category.findUnique({
    where: { id: categoryId },
    select: { id: true },
  });
}

router.get('/', async (req, res, next) => {
  try {
    const { error, value } = listQuerySchema.validate(req.query, {
      abortEarly: false,
      stripUnknown: true,
    });

    if (error) {
      return res.status(400).json(formatValidationError(error));
    }

    const products = await prisma.product.findMany({
      where: value.categoryId ? { categoryId: value.categoryId } : undefined,
      orderBy: { createdAt: 'desc' },
      include: {
        category: {
          select: {
            id: true,
            name: true,
          },
        },
      },
    });

    const signedUrlByPath = await createSignedImageUrls(
      products.map((product) => product.flatLayPhotoPath),
    );

    return res.json({
      products: products.map((product) => normalizeProduct(product, signedUrlByPath)),
    });
  } catch (error) {
    return next(error);
  }
});

router.get('/:id', async (req, res, next) => {
  try {
    const product = await prisma.product.findUnique({
      where: { id: req.params.id },
      include: {
        category: {
          select: {
            id: true,
            name: true,
          },
        },
      },
    });

    if (!product) {
      return res.status(404).json({ message: 'Không tìm thấy sản phẩm' });
    }

    const signedUrlByPath = await createSignedImageUrls([product.flatLayPhotoPath]);

    return res.json({ product: normalizeProduct(product, signedUrlByPath) });
  } catch (error) {
    return next(error);
  }
});

router.post('/', requireAuth, requireAdmin, async (req, res, next) => {
  try {
    const { error, value } = productSchema.validate(req.body, {
      abortEarly: false,
      stripUnknown: true,
    });

    if (error) {
      return res.status(400).json(formatValidationError(error));
    }

    const photo = getUploadedPhoto(req);
    const photoError = validatePhoto(photo, true);

    if (photoError) {
      return res.status(400).json(photoError);
    }

    const category = await findCategory(value.categoryId);

    if (!category) {
      return res.status(400).json({
        message: 'Danh mục không hợp lệ',
        errors: { categoryId: 'Danh mục đã chọn không tồn tại' },
      });
    }

    let flatLayPhotoPath = null;

    try {
      flatLayPhotoPath = await savePhoto(photo, `new-${Date.now()}`);

      const product = await prisma.product.create({
        data: {
          name: value.name,
          price: value.price,
          categoryId: value.categoryId,
          flatLayPhotoPath,
        },
        include: {
          category: {
            select: {
              id: true,
              name: true,
            },
          },
        },
      });

      return res.status(201).json({
        message: 'Đã thêm sản phẩm',
        product: normalizeProduct(
          product,
          await createSignedImageUrls([product.flatLayPhotoPath]),
        ),
      });
    } catch (error) {
      await deletePhotoQuietly(flatLayPhotoPath);
      throw error;
    }
  } catch (error) {
    return next(error);
  }
});

router.patch('/:id', requireAuth, requireAdmin, async (req, res, next) => {
  try {
    const { error, value } = productSchema.validate(req.body, {
      abortEarly: false,
      stripUnknown: true,
    });

    if (error) {
      return res.status(400).json(formatValidationError(error));
    }

    const existingProduct = await prisma.product.findUnique({
      where: { id: req.params.id },
    });

    if (!existingProduct) {
      return res.status(404).json({ message: 'Không tìm thấy sản phẩm' });
    }

    const photo = getUploadedPhoto(req);
    const photoError = validatePhoto(photo);

    if (photoError) {
      return res.status(400).json(photoError);
    }

    const category = await findCategory(value.categoryId);

    if (!category) {
      return res.status(400).json({
        message: 'Danh mục không hợp lệ',
        errors: { categoryId: 'Danh mục đã chọn không tồn tại' },
      });
    }

    let newPhotoPath = null;

    try {
      if (photo) {
        newPhotoPath = await savePhoto(photo, existingProduct.id);
      }

      const product = await prisma.product.update({
        where: { id: existingProduct.id },
        data: {
          name: value.name,
          price: value.price,
          categoryId: value.categoryId,
          flatLayPhotoPath: newPhotoPath || existingProduct.flatLayPhotoPath,
        },
        include: {
          category: {
            select: {
              id: true,
              name: true,
            },
          },
        },
      });

      if (newPhotoPath) {
        await deletePhotoQuietly(existingProduct.flatLayPhotoPath);
      }

      return res.json({
        message: 'Đã cập nhật sản phẩm',
        product: normalizeProduct(
          product,
          await createSignedImageUrls([product.flatLayPhotoPath]),
        ),
      });
    } catch (error) {
      await deletePhotoQuietly(newPhotoPath);
      throw error;
    }
  } catch (error) {
    return next(error);
  }
});

router.delete('/:id', requireAuth, requireAdmin, async (req, res, next) => {
  try {
    const product = await prisma.product.findUnique({
      where: { id: req.params.id },
    });

    if (!product) {
      return res.status(404).json({ message: 'Không tìm thấy sản phẩm' });
    }

    await prisma.product.delete({
      where: { id: product.id },
    });
    await deletePhotoQuietly(product.flatLayPhotoPath);

    return res.json({ message: 'Đã xóa sản phẩm' });
  } catch (error) {
    return next(error);
  }
});

module.exports = router;
