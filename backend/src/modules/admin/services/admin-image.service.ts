import sharp from 'sharp';

import path from 'node:path';

import { randomUUID } from 'node:crypto';

import {
  mkdir,
  writeFile,
} from 'node:fs/promises';

import { AppError } from '../../../errors/app.error.js';

import {
  gameUploadsDirectory,
  GAME_IMAGE_CONFIG,
  MAX_IMAGE_PIXELS,
  type GameImageType,
} from '../../../config/uploads.js';

const allowedFormats = new Set([
  'jpeg',
  'png',
  'webp',
]);

export class AdminImageService {
  async uploadImage(
    file: Express.Multer.File,
    type: GameImageType,
  ) {
    const config = GAME_IMAGE_CONFIG[type];

    const filename = `${randomUUID()}.webp`;

    const destination = path.join(
      gameUploadsDirectory,
      filename,
    );

    const image = sharp(file.buffer, {
      limitInputPixels: MAX_IMAGE_PIXELS,
      failOn: 'warning',
    });

    let processedImage: Buffer;

    let width: number;
    let height: number;

    try {
      const metadata = await image.metadata();

      if (
        !metadata.format ||
        !allowedFormats.has(metadata.format)
      ) {
        throw new AppError(
          'Unsupported image content',
          400,
          'INVALID_IMAGE_FORMAT',
        );
      }

      if ((metadata.pages ?? 1) > 1) {
        throw new AppError(
          'Animated images are not supported',
          400,
          'INVALID_IMAGE_FORMAT',
        );
      }

      const result = await image
        .rotate()
        .resize({
          width: config.width,
          height: config.height,
          fit: 'inside',
          withoutEnlargement: true,
        })
        .webp({
          quality: config.quality,
        })
        .toBuffer({
          resolveWithObject: true,
        });

      processedImage = result.data;

      width = result.info.width;
      height = result.info.height;
    } catch (error) {
      if (error instanceof AppError) {
        throw error;
      }

      throw new AppError(
        'Invalid or unsupported image content',
        400,
        'INVALID_IMAGE_CONTENT',
      );
    }

    await mkdir(gameUploadsDirectory, {
      recursive: true,
    });

    await writeFile(
      destination,
      processedImage,
      {
        flag: 'wx',
      },
    );

    return {
      image: {
        url: `/uploads/games/${filename}`,
        type,
        format: 'webp',
        width,
        height,
        size: processedImage.length,
      },
    };
  }
}