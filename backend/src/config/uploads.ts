import path from 'node:path';

export const uploadsDirectory = path.resolve(
  process.cwd(),
  process.env.NODE_ENV === 'test'
    ? 'uploads-test'
    : 'uploads',
);

export const gameUploadsDirectory = path.join(
  uploadsDirectory,
  'games',
);

export const MAX_IMAGE_FILE_SIZE = 5 * 1024 * 1024;

export const MAX_IMAGE_PIXELS = 25_000_000;

export const GAME_IMAGE_CONFIG = {
  cover: {
    width: 600,
    height: 900,
    quality: 85,
  },

  banner: {
    width: 1920,
    height: 1080,
    quality: 85,
  },
} as const;

export type GameImageType =
  keyof typeof GAME_IMAGE_CONFIG;