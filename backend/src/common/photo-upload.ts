import { BadRequestException } from '@nestjs/common';
import sharp from 'sharp';

export const uploadLimit = 5 * 1024 * 1024;
const outputLimit = 512 * 1024;
const formats = new Map([['image/jpeg', 'jpeg'], ['image/png', 'png'], ['image/webp', 'webp']]);
const pngSignature = Buffer.from('89504e470d0a1a0a', 'hex');
const jpegSignature = Buffer.from('ffd8ff', 'hex');

function matchesSignature(bytes: Buffer, format: string): boolean {
  if (format === 'jpeg') return bytes.subarray(0, 3).equals(jpegSignature);
  if (format === 'png') return bytes.subarray(0, 8).equals(pngSignature);
  return bytes.toString('ascii', 0, 4) === 'RIFF' && bytes.toString('ascii', 8, 12) === 'WEBP';
}

export async function validatedPhoto(file?: { buffer?: Buffer; mimetype: string }): Promise<Buffer> {
  const format = file && formats.get(file.mimetype);
  if (!file?.buffer?.length || file.buffer.length > uploadLimit || !format || !matchesSignature(file.buffer, format)) {
    throw new BadRequestException('Upload a JPEG, PNG, or WebP photo up to 5 MiB');
  }
  let jpeg: Buffer;
  try {
    const input = sharp(file.buffer, { limitInputPixels: 16_000_000, failOn: 'warning' });
    const metadata = await input.metadata();
    if (metadata.format !== format || (metadata.pages ?? 1) !== 1) {
      throw new Error('Unexpected file format or number of frames');
    }
    jpeg = await input.rotate().resize(512, 512, { fit: 'inside', withoutEnlargement: true })
      .flatten({ background: '#ffffff' }).jpeg({ quality: 82 }).toBuffer();
  } catch {
    throw new BadRequestException('The photo is invalid or exceeds the image limits');
  }
  if (jpeg.length > outputLimit) throw new BadRequestException('The processed photo is too large');
  return jpeg;
}
