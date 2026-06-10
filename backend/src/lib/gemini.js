const { GoogleGenAI } = require('@google/genai');

const MODEL = 'gemini-2.5-flash-image';
const TRY_ON_PROMPT =
  "Generate a photo-realistic image of the person in the first image wearing the clothing item shown in the second image. Keep the person's face, body, and pose exactly as in the original photo.";

let ai = null;

function getAI() {
  if (!ai) {
    if (!process.env.GEMINI_API_KEY) {
      throw new Error('GEMINI_API_KEY is not configured');
    }
    ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
  }
  return ai;
}

async function generateTryOnImage(personBuffer, clothingBuffer) {
  const response = await getAI().models.generateContent({
    model: MODEL,
    contents: [
      {
        role: 'user',
        parts: [
          { inlineData: { mimeType: 'image/jpeg', data: personBuffer.toString('base64') } },
          { inlineData: { mimeType: 'image/jpeg', data: clothingBuffer.toString('base64') } },
          { text: TRY_ON_PROMPT },
        ],
      },
    ],
    config: {
      responseModalities: ['IMAGE', 'TEXT'],
    },
  });

  const parts = response.candidates?.[0]?.content?.parts ?? [];

  console.log('[Gemini] parts count:', parts.length);
  parts.forEach((p, i) => {
    if (p.text) console.log(`[Gemini] part[${i}] text:`, p.text.slice(0, 120));
    if (p.inlineData) console.log(`[Gemini] part[${i}] image mimeType:`, p.inlineData.mimeType);
  });

  const imagePart = parts.find((p) => p.inlineData?.data);

  if (!imagePart) {
    throw new Error('Gemini did not return an image in the response');
  }

  return {
    data: Buffer.from(imagePart.inlineData.data, 'base64'),
    mimeType: imagePart.inlineData.mimeType || 'image/jpeg',
  };
}

module.exports = { generateTryOnImage };
