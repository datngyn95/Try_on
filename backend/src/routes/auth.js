const express = require('express');
const Joi = require('joi');

const supabase = require('../lib/supabase');
const { hashPassword, verifyPassword } = require('../lib/password');
const { signToken } = require('../lib/jwt');
const { requireAuth } = require('../middleware/auth');

const router = express.Router();

const registerSchema = Joi.object({
  email: Joi.string().trim().lowercase().email().required().messages({
    'string.email': 'Email không đúng định dạng',
    'string.empty': 'Email là bắt buộc',
    'any.required': 'Email là bắt buộc',
  }),
  password: Joi.string()
    .min(8)
    .max(72)
    .pattern(/[A-Za-z]/)
    .pattern(/\d/)
    .required()
    .messages({
      'string.empty': 'Mật khẩu là bắt buộc',
      'string.min': 'Mật khẩu phải có ít nhất 8 ký tự',
      'string.max': 'Mật khẩu không được vượt quá 72 ký tự',
      'string.pattern.base': 'Mật khẩu phải bao gồm chữ cái và chữ số',
      'any.required': 'Mật khẩu là bắt buộc',
    }),
  confirmPassword: Joi.any().valid(Joi.ref('password')).required().messages({
    'any.only': 'Mật khẩu xác nhận không khớp',
    'any.required': 'Vui lòng xác nhận mật khẩu',
  }),
});

const loginSchema = Joi.object({
  email: Joi.string().email().required(),
  password: Joi.string().required(),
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

function toUser(row) {
  return {
    id: row.id,
    email: row.email,
    role: row.role,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

router.post('/register', async (req, res, next) => {
  try {
    const { error, value } = registerSchema.validate(req.body, {
      abortEarly: false,
      stripUnknown: true,
    });

    if (error) {
      return res.status(400).json(formatValidationError(error));
    }

    const { data: existingUser } = await supabase
      .from('users')
      .select('id')
      .eq('email', value.email)
      .maybeSingle();

    if (existingUser) {
      return res.status(409).json({
        message: 'Email này đã được sử dụng',
        errors: { email: 'Email này đã được sử dụng' },
      });
    }

    const passwordHash = await hashPassword(value.password);
    const { data: user, error: insertError } = await supabase
      .from('users')
      .insert({ email: value.email, password_hash: passwordHash })
      .select('id, email, role, created_at, updated_at')
      .single();

    if (insertError) {
      if (insertError.code === '23505') {
        return res.status(409).json({
          message: 'Email này đã được sử dụng',
          errors: { email: 'Email này đã được sử dụng' },
        });
      }
      throw insertError;
    }

    return res.status(201).json({
      message: 'Đăng ký thành công. Bạn có thể đăng nhập để tiếp tục.',
      user: toUser(user),
    });
  } catch (error) {
    return next(error);
  }
});

router.post('/login', async (req, res, next) => {
  try {
    const { error, value } = loginSchema.validate(req.body, {
      abortEarly: false,
      stripUnknown: true,
    });

    if (error) {
      return res.status(400).json(formatValidationError(error));
    }

    const { data: user } = await supabase
      .from('users')
      .select('id, email, role, password_hash, created_at, updated_at')
      .eq('email', value.email.toLowerCase())
      .maybeSingle();

    if (!user) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }

    const passwordMatch = await verifyPassword(value.password, user.password_hash);

    if (!passwordMatch) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }

    const token = signToken({ sub: user.id, email: user.email, role: user.role });

    return res.json({
      message: 'Login successful',
      token,
      user: toUser(user),
    });
  } catch (error) {
    return next(error);
  }
});

router.get('/me', requireAuth, async (req, res, next) => {
  try {
    const { data: user } = await supabase
      .from('users')
      .select('id, email, role, created_at, updated_at')
      .eq('id', req.user.sub)
      .maybeSingle();

    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    return res.json({ user: toUser(user) });
  } catch (error) {
    return next(error);
  }
});

module.exports = router;
