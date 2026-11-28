import { z } from 'zod';

const localImagePathSchema = z
  .string()
  .trim()
  .max(500)
  .regex(
    /^\/(?:images\/games|uploads\/games)\/(?:[a-zA-Z0-9_-]+\/)*[a-zA-Z0-9_-]+\.(?:webp|png|jpg|jpeg)$/,
    'Invalid local image path',
  );

const gameFields = {
  title: z.string().trim().min(2).max(150),

  description: z.string().trim().min(10).max(5000),

  price: z.number().int().min(1).max(2_147_483_647),

  categoryId: z.uuid(),

  developer: z.string().trim().min(1).max(150).nullable(),

  publisher: z.string().trim().min(1).max(150).nullable(),

  releaseDate: z.iso.date().nullable(),

  imageUrl: localImagePathSchema,

  bannerUrl: localImagePathSchema.nullable(),

  accentColor: z
    .string()
    .regex(/^#[0-9a-fA-F]{6}$/)
    .transform((value) => value.toUpperCase()),

  isFeatured: z.boolean(),

  isActive: z.boolean(),
};

export const adminGameIdSchema = z.strictObject({
  id: z.uuid(),
});

export const createAdminGameSchema = z.strictObject({
  ...gameFields,

  developer: gameFields.developer.default(null),

  publisher: gameFields.publisher.default(null),

  releaseDate: gameFields.releaseDate.default(null),

  bannerUrl: gameFields.bannerUrl.default(null),

  accentColor: gameFields.accentColor.default('#22D3EE'),

  isFeatured: gameFields.isFeatured.default(false),

  isActive: gameFields.isActive.default(true),

  stock: z.number().int().min(0).max(1_000_000),
});

export const updateAdminGameSchema = z
  .strictObject(gameFields)
  .partial()
  .refine(
    (input) => Object.keys(input).length > 0,
    {
      message: 'At least one field must be provided',
    },
  );

export const updateAdminGameStockSchema = z.strictObject({
  stock: z.number().int().min(0).max(1_000_000),
});

export const listAdminGamesSchema = z.strictObject({
  search: z.string().trim().max(150).optional(),

  categoryId: z.uuid().optional(),

  status: z
    .enum(['all', 'active', 'inactive'])
    .default('all'),

  stockStatus: z
    .enum(['all', 'available', 'low', 'out'])
    .default('all'),

  page: z.coerce.number().int().min(1).max(10000).default(1),

  limit: z.coerce.number().int().min(1).max(50).default(10),
});

export type CreateAdminGameInput = z.infer<
  typeof createAdminGameSchema
>;

export type UpdateAdminGameInput = z.infer<
  typeof updateAdminGameSchema
>;

export type UpdateAdminGameStockInput = z.infer<
  typeof updateAdminGameStockSchema
>;

export type ListAdminGamesInput = z.infer<
  typeof listAdminGamesSchema
>;