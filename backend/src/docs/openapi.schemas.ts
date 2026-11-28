import { z } from 'zod';

import { registerSchema } from '../modules/auth/schemas/register.schema.js';
import { loginSchema } from '../modules/auth/schemas/login.schema.js';
import { createOrderSchema } from '../modules/orders/schemas/create-order.schema.js';
import { createPaymentSchema } from '../modules/payments/schemas/create-payment.schema.js';
import { simulatePaymentSchema } from '../modules/payments/schemas/simulate-payment.schema.js';
import { updateGatewayStatusSchema } from '../modules/admin/schemas/admin-gateway.schema.js';

function toInputSchema(schema: z.ZodType) {
  const { $schema, ...jsonSchema } = z.toJSONSchema(
    schema,
    {
      io: 'input',
    },
  );

  return jsonSchema;
}

const uuid = z.uuid();

const dateTime = z.iso.datetime();

const money = z.number().int().nonnegative();

const orderStatus = z.enum([
  'PENDING',
  'PAID',
  'CANCELLED',
  'FAILED',
]);

const paymentStatus = z.enum([
  'PENDING',
  'PROCESSING',
  'APPROVED',
  'FAILED',
  'CANCELLED',
  'EXPIRED',
  'REFUNDED',
]);

const category = z.object({
  id: uuid,
  name: z.string(),
  slug: z.string(),
});

const user = z.object({
  id: uuid,
  name: z.string(),
  email: z.email(),
  role: z.enum(['CUSTOMER', 'ADMIN']),
  createdAt: dateTime,
  updatedAt: dateTime,
});

const game = z.object({
  id: uuid,
  title: z.string(),
  slug: z.string(),
  description: z.string(),
  price: money,
  imageUrl: z.string(),
  bannerUrl: z.string().nullable(),
  accentColor: z.string(),
  isFeatured: z.boolean(),
  developer: z.string().nullable(),
  publisher: z.string().nullable(),
  releaseDate: dateTime.nullable(),
  createdAt: dateTime,
  category,
});

const gateway = z.object({
  code: z.string(),
  name: z.string(),
  description: z.string().nullable(),
});

const adminGateway = gateway.extend({
  id: uuid,
  isActive: z.boolean(),
  isImplemented: z.boolean(),
  environment: z.literal('sandbox'),
  createdAt: dateTime,
  updatedAt: dateTime,
});

const payment = z.object({
  id: uuid,
  externalId: z.string().nullable(),
  orderId: uuid,
  amount: money,
  currency: z.literal('BRL'),
  status: paymentStatus,
  paymentMethod: z.string().nullable(),
  failureReason: z.string().nullable(),
  pixCode: z.string().nullable(),
  simulated: z.boolean(),
  paidAt: dateTime.nullable(),
  createdAt: dateTime,
  updatedAt: dateTime,
  gateway: z.object({
    id: uuid,
    code: z.string(),
    name: z.string(),
  }),
});

const orderItem = z.object({
  id: uuid,
  unitPrice: money,
  game: game.pick({
    id: true,
    title: true,
    slug: true,
    imageUrl: true,
    accentColor: true,
  }),
});

const orderPayment = payment.pick({
  id: true,
  status: true,
  amount: true,
  currency: true,
  paymentMethod: true,
  paidAt: true,
  createdAt: true,
}).extend({
  gateway: gateway.pick({
    name: true,
    code: true,
  }),
});

const order = z.object({
  id: uuid,
  status: orderStatus,
  totalAmount: money,
  currency: z.literal('BRL'),
  createdAt: dateTime,
  updatedAt: dateTime,
  items: z.array(orderItem),
  payments: z.array(orderPayment),
});

const libraryItem = z.object({
  id: uuid,
  acquiredAt: dateTime,
  game: game.pick({
    id: true,
    title: true,
    slug: true,
    description: true,
    imageUrl: true,
    bannerUrl: true,
    accentColor: true,
    developer: true,
    publisher: true,
    category: true,
  }),
});

const gatewayStatus = z.object({
  paymentId: uuid,
  externalId: z.string(),
  gatewayCode: z.string(),
  localStatus: paymentStatus,
  gatewayStatus: z.enum([
    'pending',
    'processing',
    'approved',
    'declined',
    'failed',
    'cancelled',
    'expired',
    'refunded',
  ]),
  simulated: z.boolean(),
  checkedAt: dateTime,
});

const pagination = z.object({
  page: z.number().int(),
  limit: z.number().int(),
  total: z.number().int(),
  totalPages: z.number().int(),
  hasNextPage: z.boolean(),
  hasPreviousPage: z.boolean(),
});

export const openApiSchemas = {
  RegisterInput: toInputSchema(registerSchema),

  LoginInput: toInputSchema(loginSchema),

  CreateOrderInput: {
    ...toInputSchema(createOrderSchema),
    properties: {
      gameIds: {
        type: 'array',
        minItems: 1,
        maxItems: 50,
        uniqueItems: true,
        items: {
          type: 'string',
          format: 'uuid',
        },
      },
    },
  },

  CreatePaymentInput: toInputSchema(
    createPaymentSchema,
  ),

  SimulatePaymentInput: toInputSchema(
    simulatePaymentSchema,
  ),

  UpdateGatewayStatusInput: toInputSchema(
    updateGatewayStatusSchema,
  ),

  User: toInputSchema(user),

  Category: toInputSchema(category),

  Game: toInputSchema(game),

  PaymentGateway: toInputSchema(gateway),

  AdminGateway: toInputSchema(adminGateway),

  Payment: toInputSchema(payment),

  Order: toInputSchema(order),

  LibraryItem: toInputSchema(libraryItem),

  GatewayStatus: toInputSchema(gatewayStatus),

  AuthResponse: toInputSchema(
        z.object({
            user,
            accessToken: z.string(),
            tokenType: z.literal('Bearer'),
        }),
    ),

  ProfileResponse: toInputSchema(
    z.object({
      user,
    }),
  ),

  GamesResponse: toInputSchema(
    z.object({
      games: z.array(game),
      pagination,
    }),
  ),

  GameResponse: toInputSchema(
    z.object({
      game,
    }),
  ),

  CategoriesResponse: toInputSchema(
    z.object({
      categories: z.array(
        category.extend({
          gameCount: z.number().int(),
        }),
      ),
    }),
  ),

  OrderResponse: toInputSchema(
    z.object({
      order,
    }),
  ),

  OrdersResponse: toInputSchema(
    z.object({
      orders: z.array(order),
      pagination,
    }),
  ),

  PaymentResponse: toInputSchema(
    z.object({
      payment,
    }),
  ),

  PaymentGatewaysResponse: toInputSchema(
    z.object({
      gateways: z.array(gateway),
    }),
  ),

  GatewayStatusResponse: toInputSchema(
    z.object({
      status: gatewayStatus,
    }),
  ),

  LibraryResponse: toInputSchema(
    z.object({
      items: z.array(libraryItem),
      total: z.number().int(),
    }),
  ),

  AdminGatewaysResponse: toInputSchema(
    z.object({
      gateways: z.array(adminGateway),
    }),
  ),

  AdminGatewayResponse: toInputSchema(
    z.object({
      gateway: adminGateway,
    }),
  ),
};