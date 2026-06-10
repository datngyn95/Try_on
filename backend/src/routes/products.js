const express = require('express');
const Joi = require('joi');

const supabase = require('../lib/supabase');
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
    { message: 'Vui lòng kiểm tra lại thông tin đã nhập', errors: {} },
  );
}

function normalizeProduct(row, signedUrlByPath = new Map()) {
  return {
    id: row.id,
    categoryId: row.category_id,
    category: row.categories
      ? { id: row.categories.id, name: row.categories.name }
      : null,
    name: row.name,
    price: Number(row.price),
    flatLayPhotoPath: row.flat_lay_photo_path,
    flatLayPhotoUrl: signedUrlByPath.get(row.flat_lay_photo_path) || null,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

function getUploadedPhoto(req) {
  return req.files?.flatLayPhoto || req.files?.photo || null;
}

function validatePhoto(file, required = false) {
  if (!file) {
    return required
      ? { message: 'Ảnh flat lay là bắt buộc', errors: { flatLayPhoto: 'Vui lòng chọn ảnh flat lay' } }
      : null;
  }
  if (!ALLOWED_MIME_TYPES.includes(file.mimetype)) {
    return { message: 'Định dạng ảnh không được hỗ trợ', errors: { flatLayPhoto: 'Chỉ chấp nhận định dạng JPEG hoặc PNG' } };
  }
  if (file.size > MAX_FILE_SIZE) {
    return { message: 'Kích thước ảnh vượt quá giới hạn', errors: { flatLayPhoto: 'Ảnh không được vượt quá 5MB' } };
  }
  return null;
}

async function deletePhotoQuietly(photoPath) {
  if (!photoPath) return;
  try {
    await deleteImage(photoPath);
  } catch (error) {
    console.warn('Could not delete product image from Supabase Storage:', error.message);
  }
}

async function findCategory(categoryId) {
  const { data } = await supabase
    .from('categories')
    .select('id')
    .eq('id', categoryId)
    .maybeSingle();
  return data;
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

    let query = supabase
      .from('products')
      .select('*, categories(id, name)')
      .order('created_at', { ascending: false });

    if (value.categoryId) {
      query = query.eq('category_id', value.categoryId);
    }

    const { data: products } = await query;

    const signedUrlByPath = await createSignedImageUrls(
      (products || []).map((p) => p.flat_lay_photo_path),
    );

    return res.json({
      products: (products || []).map((p) => normalizeProduct(p, signedUrlByPath)),
    });
  } catch (error) {
    return next(error);
  }
});

router.get('/:id', async (req, res, next) => {
  try {
    const { data: product } = await supabase
      .from('products')
      .select('*, categories(id, name)')
      .eq('id', req.params.id)
      .maybeSingle();

    if (!product) {
      return res.status(404).json({ message: 'Không tìm thấy sản phẩm' });
    }

    const signedUrlByPath = await createSignedImageUrls([product.flat_lay_photo_path]);

    return res.json({ product: normalizeProduct(product, signedUrlByPath) });
  } catch (error) {
    return next(error);
  }
});

router.post('/', requireAuth, requireAdmin, async (req, res, next) => {
  let flatLayPhotoPath = null;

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

    try {
      flatLayPhotoPath = await uploadImage(photo, 'products', `new-${Date.now()}`);

      const { data: product, error: insertError } = await supabase
        .from('products')
        .insert({
          name: value.name,
          price: value.price,
          category_id: value.categoryId,
          flat_lay_photo_path: flatLayPhotoPath,
        })
        .select('*, categories(id, name)')
        .single();

      if (insertError) throw insertError;

      return res.status(201).json({
        message: 'Đã thêm sản phẩm',
        product: normalizeProduct(
          product,
          await createSignedImageUrls([product.flat_lay_photo_path]),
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
  let newPhotoPath = null;

  try {
    const { error, value } = productSchema.validate(req.body, {
      abortEarly: false,
      stripUnknown: true,
    });

    if (error) {
      return res.status(400).json(formatValidationError(error));
    }

    const { data: existingProduct } = await supabase
      .from('products')
      .select('id, flat_lay_photo_path')
      .eq('id', req.params.id)
      .maybeSingle();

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

    try {
      if (photo) {
        newPhotoPath = await uploadImage(photo, 'products', existingProduct.id);
      }

      const { data: product, error: updateError } = await supabase
        .from('products')
        .update({
          name: value.name,
          price: value.price,
          category_id: value.categoryId,
          flat_lay_photo_path: newPhotoPath || existingProduct.flat_lay_photo_path,
        })
        .eq('id', existingProduct.id)
        .select('*, categories(id, name)')
        .single();

      if (updateError) throw updateError;

      if (newPhotoPath) {
        await deletePhotoQuietly(existingProduct.flat_lay_photo_path);
      }

      return res.json({
        message: 'Đã cập nhật sản phẩm',
        product: normalizeProduct(
          product,
          await createSignedImageUrls([product.flat_lay_photo_path]),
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
    const { data: product } = await supabase
      .from('products')
      .select('id, flat_lay_photo_path')
      .eq('id', req.params.id)
      .maybeSingle();

    if (!product) {
      return res.status(404).json({ message: 'Không tìm thấy sản phẩm' });
    }

    await supabase.from('products').delete().eq('id', product.id);
    await deletePhotoQuietly(product.flat_lay_photo_path);

    return res.json({ message: 'Đã xóa sản phẩm' });
  } catch (error) {
    return next(error);
  }
});

module.exports = router;
