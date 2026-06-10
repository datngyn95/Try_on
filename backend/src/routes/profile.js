const express = require('express');

const supabase = require('../lib/supabase');
const { createSignedImageUrl, deleteImage, uploadImage } = require('../lib/storage');
const { requireAuth } = require('../middleware/auth');

const router = express.Router();

const ALLOWED_MIME_TYPES = ['image/jpeg', 'image/png'];
const MAX_FILE_SIZE = 5 * 1024 * 1024;

function toProfile(row) {
  if (!row) return null;
  return {
    userId: row.user_id,
    fullBodyPhotoPath: row.full_body_photo_path,
    heightCm: row.height_cm != null ? Number(row.height_cm) : null,
    weightKg: row.weight_kg != null ? Number(row.weight_kg) : null,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

async function normalizeProfile(profile) {
  if (!profile) return null;
  return {
    ...profile,
    fullBodyPhotoUrl: await createSignedImageUrl(profile.fullBodyPhotoPath),
  };
}

async function deleteImageQuietly(photoPath) {
  if (!photoPath) return;
  try {
    await deleteImage(photoPath);
  } catch (error) {
    console.warn('Could not delete old profile image from Supabase Storage:', error.message);
  }
}

router.get('/', requireAuth, async (req, res, next) => {
  try {
    const { data: row } = await supabase
      .from('user_profiles')
      .select('*')
      .eq('user_id', req.user.sub)
      .maybeSingle();

    return res.json({ profile: await normalizeProfile(toProfile(row)) });
  } catch (error) {
    return next(error);
  }
});

router.patch('/', requireAuth, async (req, res, next) => {
  let newPhotoPath = null;
  let profileSaved = false;

  try {
    const userId = req.user.sub;

    if (req.files && req.files.photo) {
      const file = req.files.photo;

      if (!ALLOWED_MIME_TYPES.includes(file.mimetype)) {
        return res.status(400).json({
          message: 'Định dạng ảnh không được hỗ trợ',
          errors: { photo: 'Chỉ chấp nhận định dạng JPEG hoặc PNG' },
        });
      }

      if (file.size > MAX_FILE_SIZE) {
        return res.status(400).json({
          message: 'Kích thước ảnh vượt quá giới hạn',
          errors: { photo: 'Ảnh không được vượt quá 5MB' },
        });
      }

      newPhotoPath = await uploadImage(file, 'photos', userId);
    }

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

    if (Object.keys(updates).length === 0 && !req.files?.photo) {
      const { data: row } = await supabase
        .from('user_profiles')
        .select('*')
        .eq('user_id', userId)
        .maybeSingle();
      return res.json({ profile: await normalizeProfile(toProfile(row)) });
    }

    const { data: currentRow } = await supabase
      .from('user_profiles')
      .select('full_body_photo_path')
      .eq('user_id', userId)
      .maybeSingle();

    const dbData = { user_id: userId };
    if (updates.heightCm !== undefined) dbData.height_cm = updates.heightCm;
    if (updates.weightKg !== undefined) dbData.weight_kg = updates.weightKg;
    if (updates.fullBodyPhotoPath !== undefined) dbData.full_body_photo_path = updates.fullBodyPhotoPath;

    const { data: upserted, error: upsertError } = await supabase
      .from('user_profiles')
      .upsert(dbData)
      .select('*')
      .single();

    if (upsertError) throw upsertError;

    profileSaved = true;

    if (newPhotoPath && currentRow?.full_body_photo_path) {
      await deleteImageQuietly(currentRow.full_body_photo_path);
    }

    return res.json({
      message: 'Cập nhật hồ sơ thành công',
      profile: await normalizeProfile(toProfile(upserted)),
    });
  } catch (error) {
    if (newPhotoPath && !profileSaved) {
      await deleteImageQuietly(newPhotoPath);
    }
    return next(error);
  }
});

module.exports = router;
