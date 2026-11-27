// ==============================================================================
// RRB SALON — CLOUDINARY MEDIA MANAGER
// ==============================================================================
import { v2 as cloudinary } from 'cloudinary';

cloudinary.config({
  cloud_name: process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME || 'rohitroyal',
  api_key: process.env.CLOUDINARY_API_KEY || 'dummy_api_key',
  api_secret: process.env.CLOUDINARY_API_SECRET || 'dummy_api_secret',
  secure: true,
});

export { cloudinary };

/**
 * Upload an image buffer or base64 string to Cloudinary
 */
export async function uploadToCloudinary(fileUri: string, folder = 'rohitroyal/services'): Promise<{
  secureUrl: string;
  publicId: string;
  format: string;
  bytes: number;
} | null> {
  const cloudName = process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME;
  const apiKey = process.env.CLOUDINARY_API_KEY;
  const apiSecret = process.env.CLOUDINARY_API_SECRET;

  // Fallback safe simulation if Cloudinary keys are not yet configured
  if (!cloudName || !apiKey || !apiSecret || apiKey === 'dummy_api_key') {
    return {
      secureUrl: fileUri.startsWith('http') ? fileUri : `https://images.unsplash.com/photo-1503951914875-452162b0f3f1?auto=format&fit=crop&w=800&q=80`,
      publicId: `mock_${Date.now()}`,
      format: 'jpg',
      bytes: 102400,
    };
  }

  try {
    const result = await cloudinary.uploader.upload(fileUri, {
      folder,
      resource_type: 'auto',
      transformation: [{ quality: 'auto', fetch_format: 'auto' }],
    });

    return {
      secureUrl: result.secure_url,
      publicId: result.public_id,
      format: result.format,
      bytes: result.bytes,
    };
  } catch (error) {
    console.error('Cloudinary upload failed:', error);
    return null;
  }
}
