import type {
  Request,
  Response,
} from 'express';

import { z } from 'zod';

import { AppError } from '../../../errors/app.error.js';

import {
  AdminImageService,
} from '../services/admin-image.service.js';

const imageTypeSchema = z.strictObject({
  type: z.enum(['cover', 'banner']),
});

export class AdminImageController {
  constructor(
    private readonly service = new AdminImageService(),
  ) {}

  upload = async (
    req: Request,
    res: Response,
  ): Promise<void> => {
    const { type } = imageTypeSchema.parse(req.params);

    if (!req.file) {
      throw new AppError(
        'An image file is required',
        400,
        'IMAGE_REQUIRED',
      );
    }

    const result = await this.service.uploadImage(
      req.file,
      type,
    );

    res.setHeader('Cache-Control', 'no-store');

    res.status(201).json(result);
  };
}