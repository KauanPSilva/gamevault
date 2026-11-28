import multer from 'multer';

import type {
  Request,
  Response,
  NextFunction,
} from 'express';

import { AppError } from '../../../errors/app.error.js';

import {
  MAX_IMAGE_FILE_SIZE,
} from '../../../config/uploads.js';

const allowedMimeTypes = new Set([
  'image/jpeg',
  'image/png',
  'image/webp',
]);

const upload = multer({
  storage: multer.memoryStorage(),

  limits: {
    fileSize: MAX_IMAGE_FILE_SIZE,
    files: 1,
    fields: 0,
    parts: 2,
  },

  fileFilter: (_req, file, callback) => {
    if (!allowedMimeTypes.has(file.mimetype)) {
      callback(
        new AppError(
          'Unsupported image format',
          400,
          'INVALID_IMAGE_FORMAT',
        ),
      );

      return;
    }

    callback(null, true);
  },
}).single('image');

export function gameImageUpload(
  req: Request,
  res: Response,
  next: NextFunction,
): void {
  upload(req, res, (error: unknown) => {
    if (error instanceof multer.MulterError) {
      if (error.code === 'LIMIT_FILE_SIZE') {
        next(
          new AppError(
            'Image must not exceed 5 MB',
            413,
            'IMAGE_TOO_LARGE',
          ),
        );

        return;
      }

      next(
        new AppError(
          'Invalid image upload',
          400,
          'INVALID_IMAGE_UPLOAD',
        ),
      );

      return;
    }

    if (error) {
      next(
        error instanceof AppError
          ? error
          : new AppError(
              'Invalid image upload',
              400,
              'INVALID_IMAGE_UPLOAD',
            ),
      );

      return;
    }

    if (!req.file) {
      next(
        new AppError(
          'An image file is required',
          400,
          'IMAGE_REQUIRED',
        ),
      );

      return;
    }

    next();
  });
}