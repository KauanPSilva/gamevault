import { z } from 'zod';

export const MAX_GAME_IMAGE_SIZE =
  5 * 1024 * 1024;

export const ALLOWED_GAME_IMAGE_TYPES = [
  'image/jpeg',
  'image/png',
  'image/webp',
];

export function parseGamePrice(
  value: string,
): number {
  const normalized = value.trim().replace(',', '.');

  if (!/^\d+(\.\d{1,2})?$/.test(normalized)) {
    return NaN;
  }

  return Math.round(Number(normalized) * 100);
}

export const adminGameFormSchema = z.object({
  title: z
    .string()
    .trim()
    .min(2, 'Informe pelo menos 2 caracteres.')
    .max(150, 'O título deve ter até 150 caracteres.'),

  description: z
    .string()
    .trim()
    .min(10, 'Informe pelo menos 10 caracteres.')
    .max(5000, 'A descrição deve ter até 5000 caracteres.'),

  price: z.string().refine(
    (value) => {
      const cents = parseGamePrice(value);

      return (
        Number.isSafeInteger(cents) &&
        cents >= 1 &&
        cents <= 2_147_483_647
      );
    },
    'Informe um preço válido maior que zero.',
  ),

  categoryId: z.uuid(
    'Selecione uma categoria válida.',
  ),

  developer: z
    .string()
    .trim()
    .max(150, 'Informe até 150 caracteres.'),

  publisher: z
    .string()
    .trim()
    .max(150, 'Informe até 150 caracteres.'),

  releaseDate: z.union([
    z.literal(''),
    z.iso.date(),
  ]),

  imageUrl: z
    .string()
    .min(1, 'Selecione uma capa para o jogo.'),

  bannerUrl: z.string(),

  accentColor: z
    .string()
    .regex(
      /^#[0-9a-fA-F]{6}$/,
      'Informe uma cor hexadecimal válida.',
    ),

  stock: z.string().refine(
    (value) => {
      const quantity = Number(value);

      return (
        /^\d+$/.test(value) &&
        Number.isInteger(quantity) &&
        quantity >= 0 &&
        quantity <= 1_000_000
      );
    },
    'Informe uma quantidade inteira entre 0 e 1.000.000.',
  ),

  isFeatured: z.boolean(),

  isActive: z.boolean(),
});

export type AdminGameFormValues = z.infer<
  typeof adminGameFormSchema
>;