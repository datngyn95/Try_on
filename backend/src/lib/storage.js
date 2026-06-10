const path = require('path');
const { randomUUID } = require('crypto');

const { createClient } = require('@supabase/supabase-js');

const DEFAULT_BUCKET = 'try-on-images';
const DEFAULT_SIGNED_URL_EXPIRES_IN = 60 * 60;
const ALLOWED_IMAGE_MIME_TYPES = ['image/jpeg', 'image/png'];
const MAX_IMAGE_FILE_SIZE = 5 * 1024 * 1024;

let supabaseClient = null;
let bucketReady = false;

class StorageConfigError extends Error {
  constructor(message) {
    super(message);
    this.name = 'StorageConfigError';
    this.status = 500;
    this.exposeMessage = true;
  }
}

function getSupabaseClient() {
  if (supabaseClient) {
    return supabaseClient;
  }

  const supabaseUrl = process.env.SUPABASE_URL || process.env.SUPABASE_PROJECT_URL;
  const supabaseKey =
    process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_SERVICE_KEY;

  if (!supabaseUrl || !supabaseKey) {
    throw new StorageConfigError(
      'Missing Supabase Storage configuration. Set SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY.',
    );
  }

  if (supabaseKey.startsWith('sb_publishable_') || supabaseKey.startsWith('sb_anon_')) {
    throw new StorageConfigError(
      'SUPABASE_SERVICE_ROLE_KEY must be a service_role secret key, not a publishable or anon key.',
    );
  }

  supabaseClient = createClient(supabaseUrl, supabaseKey, {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  });

  return supabaseClient;
}

function getStorageBucket() {
  return process.env.SUPABASE_STORAGE_BUCKET || DEFAULT_BUCKET;
}

function isNotFoundStorageError(error) {
  const status = error?.status || error?.statusCode;
  const message = error?.message || '';

  return status === 404 || /not found/i.test(message);
}

async function ensureStorageBucket() {
  if (bucketReady) {
    return;
  }

  const client = getSupabaseClient();
  const bucket = getStorageBucket();
  const { error } = await client.storage.getBucket(bucket);

  if (!error) {
    bucketReady = true;
    return;
  }

  if (!isNotFoundStorageError(error)) {
    console.error('Could not read Supabase Storage bucket:', {
      bucket,
      message: error.message,
      status: error.status || error.statusCode,
    });
    throw error;
  }

  const { error: createError } = await client.storage.createBucket(bucket, {
    public: false,
    fileSizeLimit: MAX_IMAGE_FILE_SIZE,
    allowedMimeTypes: ALLOWED_IMAGE_MIME_TYPES,
  });

  if (createError) {
    console.error('Could not create Supabase Storage bucket:', {
      bucket,
      message: createError.message,
      status: createError.status || createError.statusCode,
    });
    throw createError;
  }

  console.info(`Created Supabase Storage bucket "${bucket}".`);
  bucketReady = true;
}

function getSignedUrlExpiresIn() {
  const value = Number.parseInt(process.env.SUPABASE_SIGNED_URL_EXPIRES_IN, 10);
  return Number.isFinite(value) && value > 0
    ? value
    : DEFAULT_SIGNED_URL_EXPIRES_IN;
}

function getExtension(file) {
  const extension = path.extname(file.name || '').toLowerCase();

  if (extension) {
    return extension;
  }

  if (file.mimetype === 'image/png') {
    return '.png';
  }

  return '.jpg';
}

function normalizeObjectPath(filePath) {
  if (!filePath) {
    return null;
  }

  if (!filePath.startsWith('http://') && !filePath.startsWith('https://')) {
    return filePath.replace(/^\/+/, '');
  }

  try {
    const url = new URL(filePath);
    const bucket = getStorageBucket();
    const match = url.pathname.match(
      new RegExp(`/storage/v1/object/(?:public|sign)/${bucket}/(.+)$`),
    );

    return match ? decodeURIComponent(match[1]) : null;
  } catch {
    return null;
  }
}

async function downloadImage(filePath) {
  const objectPath = normalizeObjectPath(filePath);
  if (!objectPath) return null;

  const { data, error } = await getSupabaseClient()
    .storage
    .from(getStorageBucket())
    .download(objectPath);

  if (error) throw error;

  return Buffer.from(await data.arrayBuffer());
}

async function uploadImageBuffer(buffer, mimeType, folder, ownerId) {
  const client = getSupabaseClient();
  await ensureStorageBucket();

  const ext = mimeType === 'image/png' ? '.png' : '.jpg';
  const fileName = `${ownerId}-${Date.now()}-${randomUUID()}${ext}`;
  const objectPath = `${folder}/${fileName}`;

  const { error } = await client.storage.from(getStorageBucket()).upload(
    objectPath,
    buffer,
    { contentType: mimeType, upsert: false },
  );

  if (error) throw error;

  return objectPath;
}

async function uploadImage(file, folder, ownerId) {
  const client = getSupabaseClient();
  await ensureStorageBucket();

  const extension = getExtension(file);
  const fileName = `${ownerId}-${Date.now()}-${randomUUID()}${extension}`;
  const objectPath = `${folder}/${fileName}`;

  const { error } = await client.storage.from(getStorageBucket()).upload(
    objectPath,
    file.data,
    {
      contentType: file.mimetype,
      upsert: false,
    },
  );

  if (error) {
    console.error('Could not upload image to Supabase Storage:', {
      bucket: getStorageBucket(),
      objectPath,
      message: error.message,
      status: error.status || error.statusCode,
    });
    throw error;
  }

  return objectPath;
}

async function deleteImage(filePath) {
  const objectPath = normalizeObjectPath(filePath);

  if (!objectPath) {
    return;
  }

  const { error } = await getSupabaseClient()
    .storage
    .from(getStorageBucket())
    .remove([objectPath]);

  if (error) {
    throw error;
  }
}

async function createSignedImageUrl(filePath) {
  const objectPath = normalizeObjectPath(filePath);

  if (!objectPath) {
    return null;
  }

  try {
    const { data, error } = await getSupabaseClient()
      .storage
      .from(getStorageBucket())
      .createSignedUrl(objectPath, getSignedUrlExpiresIn());

    if (error) {
      return null;
    }

    return data?.signedUrl || null;
  } catch (error) {
    console.warn('Could not create signed image URL:', error.message);
    return null;
  }
}

async function createSignedImageUrls(filePaths) {
  const normalizedPaths = filePaths
    .map((filePath) => normalizeObjectPath(filePath))
    .filter(Boolean);

  if (normalizedPaths.length === 0) {
    return new Map();
  }

  try {
    const { data, error } = await getSupabaseClient()
      .storage
      .from(getStorageBucket())
      .createSignedUrls(normalizedPaths, getSignedUrlExpiresIn());

    if (error) {
      return new Map();
    }

    return new Map(
      data
        .filter((item) => item.signedUrl)
        .map((item) => [item.path, item.signedUrl]),
    );
  } catch (error) {
    console.warn('Could not create signed image URLs:', error.message);
    return new Map();
  }
}

module.exports = {
  createSignedImageUrl,
  createSignedImageUrls,
  deleteImage,
  downloadImage,
  uploadImage,
  uploadImageBuffer,
};
