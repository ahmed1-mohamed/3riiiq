import { BadRequestException, Injectable } from '@nestjs/common';
import { randomUUID } from 'node:crypto';
import { mkdirSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { env } from '../config/env';

export interface UploadedImage { buffer: Buffer; size: number }
export const MAX_UPLOAD_BYTES = 5 * 1024 * 1024;

export function sniffImage(b: Buffer): 'jpg' | 'png' | 'webp' | null {
  if (b.length > 12 && b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff) return 'jpg';
  if (b.length > 12 && b.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) return 'png';
  if (b.length > 12 && b.subarray(0, 4).toString() === 'RIFF' && b.subarray(8, 12).toString() === 'WEBP') return 'webp';
  return null;
}

export const uploadDir = () => resolve(env().UPLOAD_DIR);

@Injectable()
export class UploadsService {
  save(file?: UploadedImage) {
    if (!file?.buffer) throw new BadRequestException('Send an image in the "file" field');
    if (file.size > MAX_UPLOAD_BYTES) throw new BadRequestException('Image is larger than 5 MB');
    const ext = sniffImage(file.buffer);
    if (!ext) throw new BadRequestException('Only JPG, PNG or WebP images are allowed');
    const dir = uploadDir();
    mkdirSync(dir, { recursive: true });
    const name = `${randomUUID()}.${ext}`;
    writeFileSync(resolve(dir, name), file.buffer);
    return { url: `/uploads/${name}` };
  }
}
