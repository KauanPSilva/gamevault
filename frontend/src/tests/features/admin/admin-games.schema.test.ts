import { describe, it, expect } from 'vitest';

import {
  adminGameFormSchema,
  parseGamePrice,
} from '../../../features/admin/admin-games.schema';

import type {
  AdminGameFormValues,
} from '../../../features/admin/admin-games.schema';

const validGame: AdminGameFormValues = {
  title: 'GameVault Adventure',
  description: 'An adventure game for testing.',
  price: '149,90',
  categoryId: '550e8400-e29b-41d4-a716-446655440000',
  developer: 'GameVault Studio',
  publisher: 'GameVault Publishing',
  releaseDate: '2026-11-28',
  imageUrl: '/uploads/games/cover.webp',
  bannerUrl: '/uploads/games/banner.webp',
  accentColor: '#22D3EE',
  stock: '50',
  isFeatured: false,
  isActive: true,
};

describe('parseGamePrice', () => {
  it.each([
    ['149,90', 14990],
    ['149.90', 14990],
    ['100', 10000],
    ['0,01', 1],
    ['19,9', 1990],
    [' 29,99 ', 2999],
    ['21474836,47', 2147483647],
  ])(
    'should convert %s into %i cents',
    (price, expected) => {
      expect(parseGamePrice(price)).toBe(expected);
    },
  );

  it.each([
    '',
    ' ',
    '-10',
    'abc',
    '10,999',
    '1.000,00',
    '1e3',
    'Infinity',
  ])(
    'should reject an invalid price format: %s',
    (price) => {
      expect(parseGamePrice(price)).toBeNaN();
    },
  );
});

describe('adminGameFormSchema', () => {
  it('should accept valid game data', () => {
    expect(
      adminGameFormSchema.safeParse(validGame).success,
    ).toBe(true);
  });

  it('should normalize text fields', () => {
    const result = adminGameFormSchema.parse({
      ...validGame,
      title: '  GameVault Adventure  ',
      description: '  An adventure game for testing.  ',
      developer: '  GameVault Studio  ',
      publisher: '  GameVault Publishing  ',
    });

    expect(result.title).toBe('GameVault Adventure');
    expect(result.description).toBe(
      'An adventure game for testing.',
    );
    expect(result.developer).toBe('GameVault Studio');
    expect(result.publisher).toBe(
      'GameVault Publishing',
    );
  });

  it('should accept empty optional fields', () => {
    const result = adminGameFormSchema.safeParse({
      ...validGame,
      developer: '',
      publisher: '',
      releaseDate: '',
      bannerUrl: '',
    });

    expect(result.success).toBe(true);
  });

  it('should accept an inactive featured game', () => {
    const result = adminGameFormSchema.safeParse({
      ...validGame,
      isActive: false,
      isFeatured: true,
    });

    expect(result.success).toBe(true);
  });

  it.each([
    ['title', ''],
    ['title', 'A'],
    ['title', 'A'.repeat(151)],
    ['description', 'Short'],
    ['description', 'A'.repeat(5001)],
    ['categoryId', 'invalid-category'],
    ['developer', 'A'.repeat(151)],
    ['publisher', 'A'.repeat(151)],
    ['releaseDate', 'invalid-date'],
    ['releaseDate', '2026-02-30'],
    ['imageUrl', ''],
    ['accentColor', 'red'],
    ['accentColor', '#FFF'],
    ['accentColor', '#GGGGGG'],
  ])(
    'should reject invalid field %s',
    (field, value) => {
      const result = adminGameFormSchema.safeParse({
        ...validGame,
        [field]: value,
      });

      expect(result.success).toBe(false);

      if (!result.success) {
        expect(result.error.issues).toEqual(
          expect.arrayContaining([
            expect.objectContaining({
              path: [field],
            }),
          ]),
        );
      }
    },
  );

  it.each([
    '0',
    '0,00',
    '-1',
    'abc',
    '10,999',
    '21474836,48',
  ])(
    'should reject an invalid price: %s',
    (price) => {
      expect(
        adminGameFormSchema.safeParse({
          ...validGame,
          price,
        }).success,
      ).toBe(false);
    },
  );

  it.each([
    '0,01',
    '149,90',
    '21474836,47',
  ])(
    'should accept a valid price: %s',
    (price) => {
      expect(
        adminGameFormSchema.safeParse({
          ...validGame,
          price,
        }).success,
      ).toBe(true);
    },
  );

  it.each([
    '0',
    '1',
    '50',
    '1000000',
  ])(
    'should accept a valid stock quantity: %s',
    (stock) => {
      expect(
        adminGameFormSchema.safeParse({
          ...validGame,
          stock,
        }).success,
      ).toBe(true);
    },
  );

  it.each([
    '',
    ' ',
    '-1',
    '1.5',
    '1,5',
    'abc',
    '1e3',
    '1000001',
  ])(
    'should reject an invalid stock quantity: %s',
    (stock) => {
      expect(
        adminGameFormSchema.safeParse({
          ...validGame,
          stock,
        }).success,
      ).toBe(false);
    },
  );

  it('should accept lowercase hexadecimal colors', () => {
    expect(
      adminGameFormSchema.safeParse({
        ...validGame,
        accentColor: '#22d3ee',
      }).success,
    ).toBe(true);
  });
});