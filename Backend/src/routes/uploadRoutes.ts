import express, { Response } from 'express';
import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import { protect, admin, AuthRequest } from '../middleware/authMiddleware';

const router = express.Router();

const UPLOAD_DIR = path.join(process.cwd(), 'uploads');
if (!fs.existsSync(UPLOAD_DIR)) {
  fs.mkdirSync(UPLOAD_DIR, { recursive: true });
}

const MIME_EXT_MAP: Record<string, { ext: string; kind: 'image' | 'video'; maxBytes: number }> = {
  'image/jpeg': { ext: '.jpg', kind: 'image', maxBytes: 10 * 1024 * 1024 },
  'image/jpg': { ext: '.jpg', kind: 'image', maxBytes: 10 * 1024 * 1024 },
  'image/png': { ext: '.png', kind: 'image', maxBytes: 10 * 1024 * 1024 },
  'image/webp': { ext: '.webp', kind: 'image', maxBytes: 10 * 1024 * 1024 },
  'image/gif': { ext: '.gif', kind: 'image', maxBytes: 10 * 1024 * 1024 },
  'video/mp4': { ext: '.mp4', kind: 'video', maxBytes: 50 * 1024 * 1024 },
  'video/webm': { ext: '.webm', kind: 'video', maxBytes: 50 * 1024 * 1024 },
  'video/quicktime': { ext: '.mov', kind: 'video', maxBytes: 50 * 1024 * 1024 },
};

interface CloudinaryCreds {
  cloudName: string;
  apiKey: string;
  apiSecret: string;
}

const parseCloudinaryUrl = (): CloudinaryCreds | null => {
  const raw = (process.env.CLOUDINARY_URL || '').trim();
  if (!raw || !raw.startsWith('cloudinary://')) return null;

  try {
    const parsed = new URL(raw);
    const cloudName = parsed.hostname;
    const apiKey = decodeURIComponent(parsed.username);
    const apiSecret = decodeURIComponent(parsed.password);
    if (!cloudName || !apiKey || !apiSecret) return null;
    return { cloudName, apiKey, apiSecret };
  } catch {
    return null;
  }
};

const uploadToCloudinary = async (
  creds: CloudinaryCreds,
  buffer: Buffer,
  contentType: string,
  fileName: string,
  kind: 'image' | 'video'
): Promise<{ url: string; publicId: string }> => {
  const timestamp = Math.floor(Date.now() / 1000);
  const folder = kind === 'video' ? 'dropdash/videos' : 'dropdash/images';

  // Cloudinary signature: alphabetical params joined by '&' + apiSecret, SHA-1 hex
  const stringToSign = `folder=${folder}&timestamp=${timestamp}${creds.apiSecret}`;
  const signature = crypto.createHash('sha1').update(stringToSign).digest('hex');

  const form = new FormData();
  const blob = new Blob([new Uint8Array(buffer)], { type: contentType });
  form.append('file', blob, fileName);
  form.append('api_key', creds.apiKey);
  form.append('timestamp', String(timestamp));
  form.append('folder', folder);
  form.append('signature', signature);

  const endpoint = `https://api.cloudinary.com/v1_1/${creds.cloudName}/${kind}/upload`;
  const response = await fetch(endpoint, {
    method: 'POST',
    body: form,
  });

  const data: any = await response.json();
  if (!response.ok || !data?.secure_url) {
    throw new Error(data?.error?.message || 'Cloudinary upload failed');
  }

  return {
    url: data.secure_url,
    publicId: data.public_id,
  };
};

// Zero-dependency binary upload endpoint (Admin only)
// Uses Cloudinary automatically when CLOUDINARY_URL is configured; falls back to local /uploads otherwise.
router.post(
  '/',
  protect,
  admin,
  express.raw({
    type: Object.keys(MIME_EXT_MAP),
    limit: '50mb',
  }),
  async (req: AuthRequest, res: Response) => {
    try {
      const contentType = String(req.headers['content-type'] || '')
        .split(';')[0]
        .trim()
        .toLowerCase();

      const rule = MIME_EXT_MAP[contentType];
      if (!rule) {
        return res.status(400).json({
          message:
            'Unsupported file type. Upload JPG, PNG, WebP, GIF images or MP4, WebM, MOV videos.',
        });
      }

      if (!Buffer.isBuffer(req.body) || req.body.length === 0) {
        return res.status(400).json({ message: 'No file data received' });
      }

      if (req.body.length > rule.maxBytes) {
        const limitMb = rule.maxBytes / (1024 * 1024);
        return res.status(400).json({
          message: `File is too large. Maximum size for ${rule.kind}s is ${limitMb} MB.`,
        });
      }

      const rawName = String(req.query.filename || 'asset')
        .toLowerCase()
        .replace(/\.[^.]+$/, '')
        .replace(/[^a-z0-9-_]/g, '-')
        .slice(0, 40);

      const unique = crypto.randomBytes(6).toString('hex');
      const fileName = `${Date.now()}-${rawName || 'asset'}-${unique}${rule.ext}`;

      const cloudinaryCreds = parseCloudinaryUrl();
      if (cloudinaryCreds) {
        const uploaded = await uploadToCloudinary(
          cloudinaryCreds,
          req.body,
          contentType,
          fileName,
          rule.kind
        );
        return res.status(201).json({
          url: uploaded.url,
          publicId: uploaded.publicId,
          storage: 'cloudinary',
          type: rule.kind,
          size: req.body.length,
        });
      }

      // Fallback: local disk storage if CLOUDINARY_URL is not configured
      const fullPath = path.join(UPLOAD_DIR, fileName);
      fs.writeFileSync(fullPath, req.body);

      const host = req.get('host');
      const url = `${req.protocol}://${host}/uploads/${fileName}`;

      return res.status(201).json({
        url,
        fileName,
        storage: 'local',
        type: rule.kind,
        size: req.body.length,
      });
    } catch (error: any) {
      console.error('Upload error:', error);
      res.status(500).json({ message: error.message || 'Upload failed' });
    }
  }
);

export default router;
