const express = require('express');

const supabase = require('../lib/supabase');
const { requireAuth } = require('../middleware/auth');
const { createSignedImageUrl, downloadImage, uploadImageBuffer } = require('../lib/storage');
const { generateTryOnImage } = require('../lib/gemini');

const router = express.Router();

router.post('/', requireAuth, async (req, res, next) => {
  try {
    const { productId } = req.body;
    const userId = req.user.sub;

    if (!productId) {
      return res.status(400).json({ message: 'productId là bắt buộc' });
    }

    const { data: product } = await supabase
      .from('products')
      .select('id, flat_lay_photo_path')
      .eq('id', productId)
      .maybeSingle();

    if (!product) {
      return res.status(404).json({ message: 'Không tìm thấy sản phẩm' });
    }

    const { data: profile } = await supabase
      .from('user_profiles')
      .select('full_body_photo_path')
      .eq('user_id', userId)
      .maybeSingle();

    if (!profile?.full_body_photo_path) {
      return res.status(400).json({ message: 'Thiếu ảnh toàn thân trong hồ sơ' });
    }

    const { data: cached } = await supabase
      .from('try_on_results')
      .select('result_image_path')
      .eq('user_id', userId)
      .eq('product_id', productId)
      .maybeSingle();

    if (cached?.result_image_path) {
      const resultImageUrl = await createSignedImageUrl(cached.result_image_path);
      return res.json({ resultImageUrl });
    }

    const [personBuffer, clothingBuffer] = await Promise.all([
      downloadImage(profile.full_body_photo_path),
      downloadImage(product.flat_lay_photo_path),
    ]);

    let geminiResult;
    try {
      geminiResult = await generateTryOnImage(personBuffer, clothingBuffer);
    } catch (error) {
      console.error('Gemini API error:', error.message);
      return res.status(502).json({ message: 'AI không phản hồi, vui lòng thử lại sau' });
    }

    const resultImagePath = await uploadImageBuffer(
      geminiResult.data,
      geminiResult.mimeType,
      'try-on-results',
      userId,
    );

    await supabase
      .from('try_on_results')
      .upsert(
        { user_id: userId, product_id: productId, result_image_path: resultImagePath },
        { onConflict: 'user_id,product_id' },
      );

    const resultImageUrl = await createSignedImageUrl(resultImagePath);
    return res.json({ resultImageUrl });
  } catch (error) {
    return next(error);
  }
});

module.exports = router;
