import {
  afterAll,
  beforeAll,
  describe,
  expect,
  it,
} from 'vitest';

import request from 'supertest';

import { randomUUID } from 'node:crypto';

import app from '../../src/app.js';

import { prisma } from '../../src/config/database.js';

import { generateToken } from '../../src/utils/jwt.js';

const suffix = randomUUID();

const adminId = randomUUID();
const customerId = randomUUID();
const categoryId = randomUUID();

const adminToken = generateToken({
  id: adminId,
  role: 'ADMIN',
});

const customerToken = generateToken({
  id: customerId,
  role: 'CUSTOMER',
});

function gameInput(overrides = {}) {
  return {
    title: `Test Game ${randomUUID()}`,
    description: 'Game created by integration tests.',
    price: 14990,
    categoryId,
    imageUrl: '/images/games/test/cover.webp',
    bannerUrl: '/images/games/test/banner.webp',
    accentColor: '#22D3EE',
    developer: 'Test Studio',
    publisher: 'Test Publisher',
    releaseDate: '2026-01-01',
    isFeatured: false,
    isActive: true,
    stock: 50,
    ...overrides,
  };
}

async function createGame(overrides = {}) {
  const response = await request(app)
    .post('/admin/games')
    .set('Authorization', `Bearer ${adminToken}`)
    .send(gameInput(overrides));

  expect(response.status).toBe(201);

  return response.body.game;
}

beforeAll(async () => {
  await prisma.user.createMany({
    data: [
      {
        id: adminId,
        name: 'Test Administrator',
        email: `admin-${suffix}@test.com`,
        passwordHash: 'test-password-hash',
        role: 'ADMIN',
      },
      {
        id: customerId,
        name: 'Test Customer',
        email: `customer-${suffix}@test.com`,
        passwordHash: 'test-password-hash',
        role: 'CUSTOMER',
      },
    ],
  });

  await prisma.category.create({
    data: {
      id: categoryId,
      name: `Test Category ${suffix}`,
      slug: `test-category-${suffix}`,
    },
  });
});

afterAll(async () => {
  await prisma.$transaction([
    prisma.game.deleteMany({
      where: { categoryId },
    }),

    prisma.category.deleteMany({
      where: { id: categoryId },
    }),

    prisma.user.deleteMany({
      where: {
        id: {
          in: [adminId, customerId],
        },
      },
    }),
  ]);

  await prisma.$disconnect();
});

describe('Admin games integration', () => {
  it('should reject unauthenticated requests', async () => {
    const response = await request(app)
      .get('/admin/games');

    expect(response.status).toBe(401);
  });

  it('should prevent customers from managing games', async () => {
    const response = await request(app)
      .post('/admin/games')
      .set('Authorization', `Bearer ${customerToken}`)
      .send(gameInput());

    expect(response.status).toBe(403);
  });

  it('should create a game with initial stock', async () => {
    const game = await createGame();

    expect(game.stock).toBe(50);
    expect(game.reservedStock).toBe(0);
    expect(game.availableStock).toBe(50);
    expect(game.stockStatus).toBe('available');
    expect(game.isActive).toBe(true);
    expect(game.category.id).toBe(categoryId);
  });

  it('should retrieve a game by ID', async () => {
    const game = await createGame();

    const response = await request(app)
      .get(`/admin/games/${game.id}`)
      .set('Authorization', `Bearer ${adminToken}`);

    expect(response.status).toBe(200);
    expect(response.body.game.id).toBe(game.id);
  });

  it('should reject duplicate game slugs', async () => {
    const title = `Duplicate Game ${randomUUID()}`;

    await createGame({ title });

    const response = await request(app)
      .post('/admin/games')
      .set('Authorization', `Bearer ${adminToken}`)
      .send(gameInput({ title }));

    expect(response.status).toBe(409);

    expect(response.body.error.code).toBe(
      'GAME_SLUG_CONFLICT',
    );
  });

  it('should reject invalid categories', async () => {
    const response = await request(app)
      .post('/admin/games')
      .set('Authorization', `Bearer ${adminToken}`)
      .send(gameInput({
        categoryId: randomUUID(),
      }));

    expect(response.status).toBe(404);

    expect(response.body.error.code).toBe(
      'CATEGORY_NOT_FOUND',
    );
  });

  it('should reject negative stock', async () => {
    const response = await request(app)
      .post('/admin/games')
      .set('Authorization', `Bearer ${adminToken}`)
      .send(gameInput({ stock: -1 }));

    expect(response.status).toBe(400);
  });

  it('should reject direct reserved stock manipulation', async () => {
    const response = await request(app)
      .post('/admin/games')
      .set('Authorization', `Bearer ${adminToken}`)
      .send(gameInput({ reservedStock: 10 }));

    expect(response.status).toBe(400);
  });

  it('should reject arbitrary external image URLs', async () => {
    const response = await request(app)
      .post('/admin/games')
      .set('Authorization', `Bearer ${adminToken}`)
      .send(gameInput({
        imageUrl: 'https://example.com/image.webp',
      }));

    expect(response.status).toBe(400);
  });

  it('should update game details without changing its slug', async () => {
    const game = await createGame();

    const response = await request(app)
      .patch(`/admin/games/${game.id}`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        title: 'Updated Game Title',
        price: 9990,
        accentColor: '#FF0000',
      });

    expect(response.status).toBe(200);

    expect(response.body.game.title).toBe(
      'Updated Game Title',
    );

    expect(response.body.game.slug).toBe(game.slug);
    expect(response.body.game.price).toBe(9990);
    expect(response.body.game.accentColor).toBe('#FF0000');
  });

  it('should deactivate a game without deleting it', async () => {
    const game = await createGame();

    const response = await request(app)
      .delete(`/admin/games/${game.id}`)
      .set('Authorization', `Bearer ${adminToken}`);

    expect(response.status).toBe(200);
    expect(response.body.game.isActive).toBe(false);

    const storedGame = await prisma.game.findUnique({
      where: { id: game.id },
    });

    expect(storedGame).not.toBeNull();
    expect(storedGame?.isActive).toBe(false);

    const catalogResponse = await request(app)
      .get(`/games/${game.slug}`);

    expect(catalogResponse.status).toBe(404);
  });

  it('should reactivate an inactive game', async () => {
    const game = await createGame({
      isActive: false,
    });

    const response = await request(app)
      .patch(`/admin/games/${game.id}`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        isActive: true,
      });

    expect(response.status).toBe(200);
    expect(response.body.game.isActive).toBe(true);

    const catalogResponse = await request(app)
      .get(`/games/${game.slug}`);

    expect(catalogResponse.status).toBe(200);
  });

  it('should update game stock', async () => {
    const game = await createGame();

    const response = await request(app)
      .patch(`/admin/games/${game.id}/stock`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        stock: 3,
      });

    expect(response.status).toBe(200);
    expect(response.body.game.stock).toBe(3);
    expect(response.body.game.availableStock).toBe(3);
    expect(response.body.game.stockStatus).toBe('low');
  });

  it('should prevent stock reduction below reserved units', async () => {
    const game = await createGame();

    await prisma.game.update({
      where: { id: game.id },
      data: {
        reservedStock: 10,
      },
    });

    const response = await request(app)
      .patch(`/admin/games/${game.id}/stock`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        stock: 5,
      });

    expect(response.status).toBe(409);

    expect(response.body.error.code).toBe(
      'STOCK_BELOW_RESERVED',
    );

    const storedGame = await prisma.game.findUniqueOrThrow({
      where: { id: game.id },
    });

    expect(storedGame.stock).toBe(50);
    expect(storedGame.reservedStock).toBe(10);
  });

  it('should allow stock equal to reserved units', async () => {
    const game = await createGame();

    await prisma.game.update({
      where: { id: game.id },
      data: {
        reservedStock: 10,
      },
    });

    const response = await request(app)
      .patch(`/admin/games/${game.id}/stock`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        stock: 10,
      });

    expect(response.status).toBe(200);
    expect(response.body.game.availableStock).toBe(0);
    expect(response.body.game.stockStatus).toBe('out');
  });

  it('should filter games by available stock', async () => {
    const game = await createGame({
      stock: 0,
    });

    const response = await request(app)
      .get('/admin/games')
      .query({
        categoryId,
        stockStatus: 'out',
        limit: 50,
      })
      .set('Authorization', `Bearer ${adminToken}`);

    expect(response.status).toBe(200);

    expect(response.body.games).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          id: game.id,
        }),
      ]),
    );

    expect(
      response.body.games.every(
        (item: { availableStock: number }) =>
          item.availableStock === 0,
      ),
    ).toBe(true);
  });

  it('should return paginated games', async () => {
    const response = await request(app)
      .get('/admin/games')
      .query({
        categoryId,
        page: 1,
        limit: 2,
      })
      .set('Authorization', `Bearer ${adminToken}`);

    expect(response.status).toBe(200);
    expect(response.body.games).toHaveLength(2);
    expect(response.body.pagination.page).toBe(1);
    expect(response.body.pagination.limit).toBe(2);
    expect(response.body.pagination.hasNextPage).toBe(true);
  });

  it('should return 404 for nonexistent games', async () => {
    const response = await request(app)
      .get(`/admin/games/${randomUUID()}`)
      .set('Authorization', `Bearer ${adminToken}`);

    expect(response.status).toBe(404);

    expect(response.body.error.code).toBe(
      'GAME_NOT_FOUND',
    );
  });
});