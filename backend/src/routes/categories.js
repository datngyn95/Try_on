const express = require('express');
const Joi = require('joi');

const prisma = require('../lib/prisma');
const { requireAuth, requireAdmin } = require('../middleware/auth');

const router = express.Router();

const categorySchema = Joi.object({
  name: Joi.string().trim().min(2).max(80).required().messages({
    'string.empty': 'Tên danh mục là bắt buộc',
    'string.min': 'Tên danh mục phải có ít nhất 2 ký tự',
    'string.max': 'Tên danh mục không được vượt quá 80 ký tự',
    'any.required': 'Tên danh mục là bắt buộc',
  }),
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

function normalizeCategory(category) {
  return {
    id: category.id,
    name: category.name,
    productCount: category._count?.products ?? 0,
    createdAt: category.createdAt,
    updatedAt: category.updatedAt,
  };
}

async function ensureUniqueName(name, ignoredId = null) {
  const existingCategory = await prisma.category.findUnique({
    where: { name },
    select: { id: true },
  });

  return !existingCategory || existingCategory.id === ignoredId;
}

router.get('/', async (req, res, next) => {
  try {
    const categories = await prisma.category.findMany({
      orderBy: { createdAt: 'asc' },
      include: {
        _count: {
          select: { products: true },
        },
      },
    });

    return res.json({ categories: categories.map(normalizeCategory) });
  } catch (error) {
    return next(error);
  }
});

router.post('/', requireAuth, requireAdmin, async (req, res, next) => {
  try {
    const { error, value } = categorySchema.validate(req.body, {
      abortEarly: false,
      stripUnknown: true,
    });

    if (error) {
      return res.status(400).json(formatValidationError(error));
    }

    const uniqueName = await ensureUniqueName(value.name);

    if (!uniqueName) {
      return res.status(409).json({
        message: 'Tên danh mục đã tồn tại',
        errors: { name: 'Tên danh mục đã tồn tại' },
      });
    }

    const category = await prisma.category.create({
      data: { name: value.name },
      include: {
        _count: {
          select: { products: true },
        },
      },
    });

    return res.status(201).json({
      message: 'Đã thêm danh mục',
      category: normalizeCategory(category),
    });
  } catch (error) {
    if (error.code === 'P2002') {
      return res.status(409).json({
        message: 'Tên danh mục đã tồn tại',
        errors: { name: 'Tên danh mục đã tồn tại' },
      });
    }

    return next(error);
  }
});

router.patch('/:id', requireAuth, requireAdmin, async (req, res, next) => {
  try {
    const { error, value } = categorySchema.validate(req.body, {
      abortEarly: false,
      stripUnknown: true,
    });

    if (error) {
      return res.status(400).json(formatValidationError(error));
    }

    const category = await prisma.category.findUnique({
      where: { id: req.params.id },
      select: { id: true },
    });

    if (!category) {
      return res.status(404).json({ message: 'Không tìm thấy danh mục' });
    }

    const uniqueName = await ensureUniqueName(value.name, category.id);

    if (!uniqueName) {
      return res.status(409).json({
        message: 'Tên danh mục đã tồn tại',
        errors: { name: 'Tên danh mục đã tồn tại' },
      });
    }

    const updatedCategory = await prisma.category.update({
      where: { id: category.id },
      data: { name: value.name },
      include: {
        _count: {
          select: { products: true },
        },
      },
    });

    return res.json({
      message: 'Đã cập nhật danh mục',
      category: normalizeCategory(updatedCategory),
    });
  } catch (error) {
    if (error.code === 'P2002') {
      return res.status(409).json({
        message: 'Tên danh mục đã tồn tại',
        errors: { name: 'Tên danh mục đã tồn tại' },
      });
    }

    return next(error);
  }
});

router.delete('/:id', requireAuth, requireAdmin, async (req, res, next) => {
  try {
    const category = await prisma.category.findUnique({
      where: { id: req.params.id },
      include: {
        _count: {
          select: { products: true },
        },
      },
    });

    if (!category) {
      return res.status(404).json({ message: 'Không tìm thấy danh mục' });
    }

    if (category._count.products > 0) {
      return res.status(409).json({
        message: 'Không thể xóa danh mục đang có sản phẩm liên quan',
      });
    }

    await prisma.category.delete({
      where: { id: category.id },
    });

    return res.json({ message: 'Đã xóa danh mục' });
  } catch (error) {
    return next(error);
  }
});

module.exports = router;
