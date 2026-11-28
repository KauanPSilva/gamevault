import { Router } from 'express';
import helmet from 'helmet';
import swaggerUi from 'swagger-ui-express';

import { openApiDocument } from './openapi.js';

export const swaggerRouter = Router();

swaggerRouter.get('/openapi.json', (_req, res) => {
  res.json(openApiDocument);
});

swaggerRouter.use(
  helmet.contentSecurityPolicy({
    directives: {
      defaultSrc: ["'self'"],
      scriptSrc: ["'self'"],
      styleSrc: ["'self'", "'unsafe-inline'"],
      imgSrc: ["'self'", 'data:'],
      fontSrc: ["'self'", 'data:'],
      connectSrc: ["'self'"],
      objectSrc: ["'none'"],
      frameAncestors: ["'none'"],
      upgradeInsecureRequests: null,
    },
  }),
);

swaggerRouter.use((req, res, next) => {
  if (req.path === '/' && !req.originalUrl.split('?')[0]?.endsWith('/')) {
    res.redirect('docs/');
    return;
  }

  next();
});

swaggerRouter.use(
  swaggerUi.serve,
  swaggerUi.setup(undefined, {
    customSiteTitle: 'GameVault API Documentation',

    customCss: `
      .swagger-ui .topbar {
        display: none;
      }

      .swagger-ui .info .title {
        color: #0891b2;
      }
    `,

    swaggerOptions: {
      url: './openapi.json',
      persistAuthorization: false,
      docExpansion: 'none',
      filter: true,
      displayRequestDuration: true,
      validatorUrl: null,
      tryItOutEnabled: false,
    },
  }),
);