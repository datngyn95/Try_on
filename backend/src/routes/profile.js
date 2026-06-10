const express = require('express');
const Joi = require('joi');

const prisma = require('../lib/prisma');
const { createSignedImageUrl, deleteImage, uploadImage } = require('../lib/storage');
const { requireAuth } = require('../middleware/auth');

const router = express.Router();

// Allowed image MIME types and max size (5MB)
const ALLOWED_MIME_TYPES = ['image/jpeg', 'image/png'];
const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5MB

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

async function normalizeProfile(profile) {
  if (!profile) {
    return null;
  }

  return {
    ...profile,
    fullBodyPhotoUrl: await createSignedImageUrl(profile.fullBodyPhotoPath),
  };
}

async function deleteImageQuietly(photoPath) {
  try {
    await deleteImage(photoPath);
  } catch (error) {
    console.warn('Could not delete old profile image from Supabase Storage:', error.message);
  }
}

// GET /api/profile — Lấy thông tin hồ sơ của user hiện tại
router.get('/', requireAuth, async (req, res, next) => {
  try {
    const profile = await prisma.userProfile.findUnique({
      where: { userId: req.user.sub },
    });

    return res.json({ profile: await normalizeProfile(profile) });
  } catch (error) {
    return next(error);
  }
});

// PATCH /api/profile — Cập nhật chiều cao, cân nặng và/hoặc ảnh toàn thân
router.patch('/', requireAuth, async (req, res, next) => {
  let newPhotoPath = null;
  let profileSaved = false;

  try {
    const userId = req.user.sub;

    // Handle file upload if present
    if (req.files && req.files.photo) {
      const file = req.files.photo;

      // Validate MIME type
      if (!ALLOWED_MIME_TYPES.includes(file.mimetype)) {
        return res.status(400).json({
          message: 'Định dạng ảnh không được hỗ trợ',
          errors: { photo: 'Chỉ chấp nhận định dạng JPEG hoặc PNG' },
        });
      }

      // Validate file size
      if (file.size > MAX_FILE_SIZE) {
        return res.status(400).json({
          message: 'Kích thước ảnh vượt quá giới hạn',
          errors: { photo: 'Ảnh không được vượt quá 5MB' },
        });
      }

      newPhotoPath = await uploadImage(file, 'photos', userId);
    }

    // Build update data from form fields (multipart or JSON)
    const updates = {};

    if (req.body.heightCm !== undefined && req.body.heightCm !== '') {
      const heightVal = parseFloat(req.body.heightCm);
      if (isNaN(heightVal) || heightVal <= 0) {
        return res.status(400).json({
          message: 'Chiều cao không hợp lệ',
          errors: { heightCm: 'Chiều cao phải là số dương' },
        });
      }
      updates.heightCm = heightVal;
    }

    if (req.body.weightKg !== undefined && req.body.weightKg !== '') {
      const weightVal = parseFloat(req.body.weightKg);
      if (isNaN(weightVal) || weightVal <= 0) {
        return res.status(400).json({
          message: 'Cân nặng không hợp lệ',
          errors: { weightKg: 'Cân nặng phải là số dương' },
        });
      }
      updates.weightKg = weightVal;
    }

    if (newPhotoPath) {
      updates.fullBodyPhotoPath = newPhotoPath;
    }

    // If no changes, return early
    if (Object.keys(updates).length === 0 && !req.files?.photo) {
      const profile = await prisma.userProfile.findUnique({
        where: { userId },
      });
      return res.json({ profile: await normalizeProfile(profile) });
    }

    const currentProfile = await prisma.userProfile.findUnique({
      where: { userId },
    });

    // Upsert profile (create if doesn't exist, update otherwise)
    const profile = await prisma.userProfile.upsert({
      where: { userId },
      create: { userId, ...updates },
      update: updates,
    });
    profileSaved = true;

    if (newPhotoPath && currentProfile?.fullBodyPhotoPath) {
      await deleteImageQuietly(currentProfile.fullBodyPhotoPath);
    }

    return res.json({
      message: 'Cập nhật hồ sơ thành công',
      profile: await normalizeProfile(profile),
    });
  } catch (error) {
    if (newPhotoPath && !profileSaved) {
      await deleteImageQuietly(newPhotoPath);
    }

    return next(error);
  }
});

module.exports = router;
