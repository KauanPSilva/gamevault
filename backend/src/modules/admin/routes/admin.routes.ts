import { Router } from 'express';

import { rateLimit } from 'express-rate-limit';

import { authenticate } from '../../../middlewares/auth.middleware.js';

import { authorize } from '../../../middlewares/authorize.middleware.js';

import { AdminGatewayController } from '../controllers/admin-gateway.controller.js';

import { AdminGameController } from '../controllers/admin-game.controller.js';
import { AdminImageController } from '../controllers/admin-image.controller.js';

import { gameImageUpload } from '../middlewares/game-image-upload.middleware.js';

export const adminRouter = Router();

const adminGatewayController =
  new AdminGatewayController();

const adminGameController =
  new AdminGameController();

const adminImageController =
  new AdminImageController();

const imageUploadRateLimiter = rateLimit({
  windowMs: 60 * 1000,

  limit: 20,

  standardHeaders: 'draft-7',

  legacyHeaders: false,

  message: {
    error: {
      code: 'UPLOAD_RATE_LIMIT',
      message: 'Too many image uploads. Please try again later.',
    },
  },
});

adminRouter.use(
  authenticate,
  authorize('ADMIN'),
);

// Payment gateways

adminRouter.get(
  '/payment-gateways',
  adminGatewayController.list,
);

adminRouter.patch(
  '/payment-gateways/:id',
  adminGatewayController.updateStatus,
);

// Games

adminRouter.get(
  '/games',
  adminGameController.list,
);

adminRouter.get(
  '/games/:id',
  adminGameController.getById,
);

adminRouter.post(
  '/games',
  adminGameController.create,
);

adminRouter.patch(
  '/games/:id',
  adminGameController.update,
);

adminRouter.delete(
  '/games/:id',
  adminGameController.deactivate,
);

adminRouter.patch(
  '/games/:id/stock',
  adminGameController.updateStock,
);

adminRouter.post(
  '/images/:type',
  imageUploadRateLimiter,
  gameImageUpload,
  adminImageController.upload,
);