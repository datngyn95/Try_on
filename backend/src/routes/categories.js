const express = require('express');
const Joi = require('joi');

const supabase = require('../lib/supabase');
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
    { message: 'Vui lòng kiểm tra lại thông tin đã nhập', errors: {} },
  );
}

function normalizeCategory(row, productCounts = {}) {
  return {
    id: row.id,
    name: row.name,
    productCount: productCounts[row.id] ?? 0,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

async function getProductCounts() {
  const { data } = await supabase.from('products').select('category_id');
  return (data || []).reduce((acc, p) => {
    acc[p.category_id] = (acc[p.category_id] || 0) + 1;
    return acc;
  }, {});
}

async function ensureUniqueName(name, ignoredId = null) {
  const { data } = await supabase
    .from('categories')
    .select('id')
    .eq('name', name)
    .maybeSingle();
  return !data || data.id === ignoredId;
}

router.get('/', async (req, res, next) => {
  try {
    const [{ data: categories }, productCounts] = await Promise.all([
      supabase.from('categories').select('*').order('created_at', { ascending: true }),
      getProductCounts(),
    ]);

    return res.json({
      categories: (categories || []).map((c) => normalizeCategory(c, productCounts)),
    });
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

    const { data: category, error: insertError } = await supabase
      .from('categories')
      .insert({ name: value.name })
      .select('*')
      .single();

    if (insertError) {
      if (insertError.code === '23505') {
        return res.status(409).json({
          message: 'Tên danh mục đã tồn tại',
          errors: { name: 'Tên danh mục đã tồn tại' },
        });
      }
      throw insertError;
    }

    return res.status(201).json({
      message: 'Đã thêm danh mục',
      category: normalizeCategory(category),
    });
  } catch (error) {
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

    const { data: category } = await supabase
      .from('categories')
      .select('id')
      .eq('id', req.params.id)
      .maybeSingle();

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

    const { data: updated, error: updateError } = await supabase
      .from('categories')
      .update({ name: value.name })
      .eq('id', category.id)
      .select('*')
      .single();

    if (updateError) {
      if (updateError.code === '23505') {
        return res.status(409).json({
          message: 'Tên danh mục đã tồn tại',
          errors: { name: 'Tên danh mục đã tồn tại' },
        });
      }
      throw updateError;
    }

    const productCounts = await getProductCounts();
    return res.json({
      message: 'Đã cập nhật danh mục',
      category: normalizeCategory(updated, productCounts),
    });
  } catch (error) {
    return next(error);
  }
});

router.delete('/:id', requireAuth, requireAdmin, async (req, res, next) => {
  try {
    const { data: category } = await supabase
      .from('categories')
      .select('id')
      .eq('id', req.params.id)
      .maybeSingle();

    if (!category) {
      return res.status(404).json({ message: 'Không tìm thấy danh mục' });
    }

    const { count } = await supabase
      .from('products')
      .select('*', { count: 'exact', head: true })
      .eq('category_id', category.id);

    if (count > 0) {
      return res.status(409).json({
        message: 'Không thể xóa danh mục đang có sản phẩm liên quan',
      });
    }

    await supabase.from('categories').delete().eq('id', category.id);

    return res.json({ message: 'Đã xóa danh mục' });
  } catch (error) {
    return next(error);
  }
});

module.exports = router;
