import {
  describe,
  it,
  expect,
  vi,
  beforeEach,
} from 'vitest';

import { GameService } from '../../../src/modules/games/services/game.service.js';
import type { GameRepository } from '../../../src/modules/games/repositories/game.repository.js';
import type { ListGamesInput } from '../../../src/modules/games/schemas/list-games.schema.js';

const mockGame = {
  id: 'game-001',
  title: 'Grand Theft Auto VI',
  slug: 'grand-theft-auto-vi',
  description: 'Explore Vice City.',
  price: 34990,
  imageUrl: '/images/games/gta-vi/cover.webp',
  bannerUrl: '/images/games/gta-vi/banner.webp',
  accentColor: '#F472B6',
  isFeatured: true,
  developer: 'Rockstar Games',
  publisher: 'Rockstar Games',
  stock: 50,
  reservedStock: 3,
  releaseDate: null,
  createdAt: new Date('2026-11-27'),
  category: {
    id: 'category-001',
    name: 'Ação',
    slug: 'action',
  },
};

const expectedPublicGame = {
  ...Object.fromEntries(
    Object.entries(mockGame).filter(
      ([key]) =>
        key !== 'stock' &&
        key !== 'reservedStock',
    ),
  ),
  availableStock: 47,
  stockStatus: 'available',
};

const defaultInput: ListGamesInput = {
  page: 1,
  limit: 12,
  sort: 'newest',
};

describe('GameService', () => {
  const repository = {
    findAll: vi.fn<GameRepository['findAll']>(),
    findBySlug: vi.fn<GameRepository['findBySlug']>(),
  };

  const service = new GameService(repository);

  beforeEach(() => {
    vi.resetAllMocks();
  });

  describe('listGames', () => {
    it('should return games with pagination metadata', async () => {
      repository.findAll.mockResolvedValue({
        games: [mockGame],
        total: 20,
      });

      const result = await service.listGames(defaultInput);

      expect(result.games).toEqual([expectedPublicGame]);

      expect(result.pagination).toEqual({
        page: 1,
        limit: 12,
        total: 20,
        totalPages: 2,
        hasNextPage: true,
        hasPreviousPage: false,
      });
    });

    it('should forward filters to the repository', async () => {
      const input: ListGamesInput = {
        ...defaultInput,
        search: 'GTA',
        category: 'action',
        featured: true,
        sort: 'price_asc',
      };

      repository.findAll.mockResolvedValue({
        games: [],
        total: 0,
      });

      await service.listGames(input);

      expect(repository.findAll).toHaveBeenCalledOnce();
      expect(repository.findAll).toHaveBeenCalledWith(input);
    });

    it('should correctly calculate the last page', async () => {
      repository.findAll.mockResolvedValue({
        games: [mockGame],
        total: 20,
      });

      const result = await service.listGames({
        ...defaultInput,
        page: 2,
      });

      expect(result.pagination.totalPages).toBe(2);
      expect(result.pagination.hasNextPage).toBe(false);
      expect(result.pagination.hasPreviousPage).toBe(true);
    });

    it('should return an empty list when no games match', async () => {
      repository.findAll.mockResolvedValue({
        games: [],
        total: 0,
      });

      const result = await service.listGames(defaultInput);

      expect(result.games).toEqual([]);

      expect(result.pagination).toEqual({
        page: 1,
        limit: 12,
        total: 0,
        totalPages: 0,
        hasNextPage: false,
        hasPreviousPage: false,
      });
    });

    it('should return an empty list for an out-of-range page', async () => {
      repository.findAll.mockResolvedValue({
        games: [],
        total: 20,
      });

      const result = await service.listGames({
        ...defaultInput,
        page: 10,
      });

      expect(result.games).toEqual([]);
      expect(result.pagination.totalPages).toBe(2);
      expect(result.pagination.hasNextPage).toBe(false);
      expect(result.pagination.hasPreviousPage).toBe(true);
    });

    it('should propagate repository errors', async () => {
      repository.findAll.mockRejectedValue(
        new Error('Database unavailable'),
      );

      await expect(
        service.listGames(defaultInput),
      ).rejects.toThrow('Database unavailable');
    });
  });
  describe('stock availability', () => {
  it.each([
    {
      stock: 50,
      reservedStock: 3,
      availableStock: 47,
      stockStatus: 'available',
    },
    {
      stock: 10,
      reservedStock: 4,
      availableStock: 6,
      stockStatus: 'available',
    },
    {
      stock: 10,
      reservedStock: 5,
      availableStock: 5,
      stockStatus: 'low',
    },
    {
      stock: 10,
      reservedStock: 9,
      availableStock: 1,
      stockStatus: 'low',
    },
    {
      stock: 10,
      reservedStock: 10,
      availableStock: 0,
      stockStatus: 'out',
    },
    {
      stock: 0,
      reservedStock: 0,
      availableStock: 0,
      stockStatus: 'out',
    },
  ])(
    'should return $stockStatus when $availableStock units are available',
    async ({
      stock,
      reservedStock,
      availableStock,
      stockStatus,
    }) => {
      repository.findBySlug.mockResolvedValue({
        ...mockGame,
        stock,
        reservedStock,
      });

      const result = await service.getGameBySlug(
        mockGame.slug,
      );

      expect(result.availableStock).toBe(
        availableStock,
      );

      expect(result.stockStatus).toBe(stockStatus);

      expect(result).not.toHaveProperty('stock');

      expect(result).not.toHaveProperty(
        'reservedStock',
      );
    },
  );

  it('should serialize stock availability for every game in the catalog', async () => {
    repository.findAll.mockResolvedValue({
      games: [
        {
          ...mockGame,
          stock: 50,
          reservedStock: 3,
        },
        {
          ...mockGame,
          id: 'game-002',
          slug: 'second-game',
          stock: 10,
          reservedStock: 7,
        },
        {
          ...mockGame,
          id: 'game-003',
          slug: 'third-game',
          stock: 5,
          reservedStock: 5,
        },
      ],
      total: 3,
    });

    const result = await service.listGames(
      defaultInput,
    );

    expect(
      result.games.map((game) => ({
        availableStock: game.availableStock,
        stockStatus: game.stockStatus,
      })),
    ).toEqual([
      {
        availableStock: 47,
        stockStatus: 'available',
      },
      {
        availableStock: 3,
        stockStatus: 'low',
      },
      {
        availableStock: 0,
        stockStatus: 'out',
      },
    ]);

    for (const game of result.games) {
      expect(game).not.toHaveProperty('stock');

      expect(game).not.toHaveProperty(
        'reservedStock',
      );
    }
  });
});

  describe('getGameBySlug', () => {
    it('should return a game by its slug', async () => {
      repository.findBySlug.mockResolvedValue(mockGame);

      const result = await service.getGameBySlug(
        'grand-theft-auto-vi',
      );

      expect(result).toEqual(expectedPublicGame);

      expect(repository.findBySlug).toHaveBeenCalledWith(
        'grand-theft-auto-vi',
      );
    });

    it('should throw a 404 error when the game is not found', async () => {
      repository.findBySlug.mockResolvedValue(null);

      await expect(
        service.getGameBySlug('unknown-game'),
      ).rejects.toMatchObject({
        message: 'Game not found',
        statusCode: 404,
        code: 'GAME_NOT_FOUND',
      });
    });

    it('should propagate repository errors', async () => {
      repository.findBySlug.mockRejectedValue(
        new Error('Database unavailable'),
      );

      await expect(
        service.getGameBySlug('grand-theft-auto-vi'),
      ).rejects.toThrow('Database unavailable');
    });
  });
});