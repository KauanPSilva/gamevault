import {
  afterAll,
  beforeAll,
  describe,
  expect,
  it,
} from 'vitest';

import request from 'supertest';

import sharp from 'sharp';

import { randomUUID } from 'node:crypto';

import { rm } from 'node:fs/promises';

import app from '../../src/app.js';

import { prisma } from '../../src/config/database.js';

import {
  uploadsDirectory,
  MAX_IMAGE_FILE_SIZE,
} from '../../src/config/uploads.js';

import { generateToken } from '../../src/utils/jwt.js';

const adminId = randomUUID();
const customerId = randomUUID();

let adminToken: string;
let customerToken: string;

let coverImage: Buffer;
let bannerImage: Buffer;

describe('Administrative image uploads', () => {
  beforeAll(async () => {
    await prisma.user.createMany({
      data: [
        {
          id: adminId,
          name: 'Image Test Admin',
          email: `${adminId}@test.local`,
          passwordHash: 'test-password-hash',
          role: 'ADMIN',
        },
        {
          id: customerId,
          name: 'Image Test Customer',
          email: `${customerId}@test.local`,
          passwordHash: 'test-password-hash',
          role: 'CUSTOMER',
        },
      ],
    });

    adminToken = generateToken({
      id: adminId,
      role: 'ADMIN',
    });

    customerToken = generateToken({
      id: customerId,
      role: 'CUSTOMER',
    });

    coverImage = await sharp({
      create: {
        width: 1200,
        height: 1800,
        channels: 3,
        background: '#22D3EE',
      },
    })
      .png()
      .toBuffer();

    bannerImage = await sharp({
      create: {
        width: 3840,
        height: 2160,
        channels: 3,
        background: '#0B1120',
      },
    })
      .jpeg()
      .toBuffer();
  });

  afterAll(async () => {
    try {
      await prisma.user.deleteMany({
        where: {
          id: {
            in: [adminId, customerId],
          },
        },
      });

      await rm(uploadsDirectory, {
        recursive: true,
        force: true,
      });
    } finally {
      await prisma.$disconnect();
    }
  });

  it('rejects unauthenticated uploads', async () => {
    await request(app)
      .post('/admin/images/cover')
      .attach('image', coverImage, 'cover.png')
      .expect(401);
  });

  it('rejects customer uploads', async () => {
    await request(app)
      .post('/admin/images/cover')
      .set('Authorization', `Bearer ${customerToken}`)
      .attach('image', coverImage, 'cover.png')
      .expect(403);
  });

  it('rejects requests without an image', async () => {
    const response = await request(app)
      .post('/admin/images/cover')
      .set('Authorization', `Bearer ${adminToken}`)
      .expect(400);

    expect(response.body.error.code)
      .toBe('IMAGE_REQUIRED');
  });

  it('rejects unsupported image types', async () => {
    await request(app)
      .post('/admin/images/invalid')
      .set('Authorization', `Bearer ${adminToken}`)
      .attach('image', coverImage, 'cover.png')
      .expect(400);
  });

  it('rejects unsupported file formats', async () => {
    const response = await request(app)
      .post('/admin/images/cover')
      .set('Authorization', `Bearer ${adminToken}`)
      .attach('image', Buffer.from('invalid'), 'file.txt')
      .expect(400);

    expect(response.body.error.code)
      .toBe('INVALID_IMAGE_FORMAT');
  });

  it('rejects fake images with valid extensions', async () => {
    const response = await request(app)
      .post('/admin/images/cover')
      .set('Authorization', `Bearer ${adminToken}`)
      .attach('image', Buffer.from('not an image'), {
        filename: 'fake.png',
        contentType: 'image/png',
      })
      .expect(400);

    expect(response.body.error.code)
      .toBe('INVALID_IMAGE_CONTENT');
  });

  it('rejects files larger than 5 MB', async () => {
    const oversizedFile = Buffer.alloc(
      MAX_IMAGE_FILE_SIZE + 1,
    );

    const response = await request(app)
      .post('/admin/images/cover')
      .set('Authorization', `Bearer ${adminToken}`)
      .attach('image', oversizedFile, {
        filename: 'large.png',
        contentType: 'image/png',
      })
      .expect(413);

    expect(response.body.error.code)
      .toBe('IMAGE_TOO_LARGE');
  });

  it('rejects multiple images in one request', async () => {
    await request(app)
      .post('/admin/images/cover')
      .set('Authorization', `Bearer ${adminToken}`)
      .attach('image', coverImage, 'first.png')
      .attach('image', coverImage, 'second.png')
      .expect(400);
  });

  it('processes and publicly serves a cover image', async () => {
    const response = await request(app)
      .post('/admin/images/cover')
      .set('Authorization', `Bearer ${adminToken}`)
      .attach('image', coverImage, 'cover.png')
      .expect(201);

    const image = response.body.image;

    expect(image).toMatchObject({
      type: 'cover',
      format: 'webp',
      width: 600,
      height: 900,
    });

    expect(image.size).toBeGreaterThan(0);

    expect(image.url).toMatch(
      /^\/uploads\/games\/[a-f0-9-]+\.webp$/,
    );

    const downloaded = await request(app)
      .get(image.url)
      .expect(200)
      .expect('Content-Type', /image\/webp/);

    expect(
      downloaded.headers['cross-origin-resource-policy'],
    ).toBe('cross-origin');

    const metadata = await sharp(
      downloaded.body,
    ).metadata();

    expect(metadata.format).toBe('webp');
    expect(metadata.width).toBe(600);
    expect(metadata.height).toBe(900);
  });

  it('processes a banner image', async () => {
    const response = await request(app)
      .post('/admin/images/banner')
      .set('Authorization', `Bearer ${adminToken}`)
      .attach('image', bannerImage, 'banner.jpg')
      .expect(201);

    expect(response.body.image).toMatchObject({
      type: 'banner',
      format: 'webp',
      width: 1920,
      height: 1080,
    });
  });

  it('does not enlarge small images', async () => {
    const smallImage = await sharp({
      create: {
        width: 100,
        height: 150,
        channels: 3,
        background: '#22D3EE',
      },
    })
      .png()
      .toBuffer();

    const response = await request(app)
      .post('/admin/images/cover')
      .set('Authorization', `Bearer ${adminToken}`)
      .attach('image', smallImage, 'small.png')
      .expect(201);

    expect(response.body.image).toMatchObject({
      width: 100,
      height: 150,
    });
  });

  it('returns 404 for nonexistent images', async () => {
    await request(app)
      .get(`/uploads/games/${randomUUID()}.webp`)
      .expect(404);
  });
});