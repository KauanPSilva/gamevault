import express from 'express'
import { gameUploadsDirectory } from './config/uploads.js';
import cors from 'cors';
import helmet from 'helmet';

import { env } from './config/env.js';

import { notFoundMiddleware } from './middlewares/not-found.middleware.js';
import { errorMiddleware } from './middlewares/error.middleware.js';

import healthRouter from './routes/health.routes.js';
import { authRouter } from './modules/auth/routes/auth.routes.js';
import { gameRouter } from './modules/games/routes/game.routes.js';
import { categoryRouter } from './modules/categories/routes/category.routes.js';
import { orderRouter } from './modules/orders/routes/order.routes.js';
import {
  paymentRouter,
  paymentGatewayRouter,
} from './modules/payments/routes/payment.routes.js';

import { libraryRouter } from './modules/library/routes/library.routes.js';
import { adminRouter } from './modules/admin/routes/admin.routes.js';
import { swaggerRouter } from './docs/swagger.js';


const app = express();

if (env.NODE_ENV === 'production') {
  app.set('trust proxy', 1);
}


app.use(helmet());

app.use(
  '/uploads/games',

  express.static(gameUploadsDirectory, {
    dotfiles: 'deny',
    index: false,
    redirect: false,
    maxAge: '7d',
    immutable: true,

    setHeaders: (res) => {
      res.setHeader(
        'Cross-Origin-Resource-Policy',
        'cross-origin',
      );

      res.setHeader(
        'X-Content-Type-Options',
        'nosniff',
      );
    },
  }),
);

app.use(
    cors({
        origin: env.FRONTEND_URL,
    })
);

app.use(express.json({ limit: '100kb' }));

app.use('/health', healthRouter);
app.use('/auth', authRouter);
app.use('/games', gameRouter);
app.use('/categories', categoryRouter);
app.use('/orders', orderRouter);
app.use('/payments', paymentRouter);
app.use('/payment-gateways', paymentGatewayRouter);
app.use('/library', libraryRouter);
app.use('/admin', adminRouter);
app.use('/docs', swaggerRouter);

app.use(notFoundMiddleware);
app.use(errorMiddleware);

export default app;