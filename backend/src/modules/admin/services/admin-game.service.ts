import { Prisma } from '../../../generated/prisma/client.js';

import { AppError } from '../../../errors/app.error.js';

import { generateSlug } from '../../../utils/slug.js';

import {
  AdminGameRepository,
  type AdminGameRecord,
} from '../repositories/admin-game.repository.js';

import type {
  CreateAdminGameInput,
  UpdateAdminGameInput,
  UpdateAdminGameStockInput,
  ListAdminGamesInput,
} from '../schemas/admin-game.schema.js';

export class AdminGameService {
  constructor(
    private readonly repository = new AdminGameRepository(),
  ) {}

  async listGames(input: ListAdminGamesInput) {
    const { games, total } =
      await this.repository.findAll(input);

    const totalPages = Math.ceil(total / input.limit);

    return {
      games: games.map((game) => this.serialize(game)),

      pagination: {
        page: input.page,
        limit: input.limit,
        total,
        totalPages,
        hasNextPage: input.page < totalPages,
        hasPreviousPage: input.page > 1,
      },
    };
  }

  async getGame(id: string) {
    const game = await this.requireGame(id);

    return {
      game: this.serialize(game),
    };
  }

  async createGame(input: CreateAdminGameInput) {
    await this.validateCategory(input.categoryId);

    const slug = generateSlug(input.title);

    if (!slug) {
      throw new AppError(
        'Unable to generate a valid game slug',
        400,
        'INVALID_GAME_SLUG',
      );
    }

    const existingGame =
      await this.repository.findBySlug(slug);

    if (existingGame) {
      throw new AppError(
        'A game with this slug already exists',
        409,
        'GAME_SLUG_CONFLICT',
      );
    }

    try {
      const game = await this.repository.create(
        input,
        slug,
      );

      return {
        game: this.serialize(game),
      };
    } catch (error) {
      this.handleDatabaseError(error);
    }
  }

  async updateGame(
    id: string,
    input: UpdateAdminGameInput,
  ) {
    await this.requireGame(id);

    if (input.categoryId !== undefined) {
      await this.validateCategory(input.categoryId);
    }

    try {
      const game = await this.repository.update(
        id,
        input,
      );

      return {
        game: this.serialize(game),
      };
    } catch (error) {
      this.handleDatabaseError(error);
    }
  }

  async deactivateGame(id: string) {
    const existingGame = await this.requireGame(id);

    if (!existingGame.isActive) {
      return {
        game: this.serialize(existingGame),
      };
    }

    try {
      const game = await this.repository.deactivate(id);

      return {
        game: this.serialize(game),
      };
    } catch (error) {
      this.handleDatabaseError(error);
    }
  }

  async updateGameStock(
    id: string,
    input: UpdateAdminGameStockInput,
  ) {
    try {
      const game = await this.repository.updateStock(
        id,
        input.stock,
      );

      return {
        game: this.serialize(game),
      };
    } catch (error) {
      this.handleDatabaseError(error);
    }
  }

  private async requireGame(id: string) {
    const game = await this.repository.findById(id);

    if (!game) {
      throw new AppError(
        'Game not found',
        404,
        'GAME_NOT_FOUND',
      );
    }

    return game;
  }

  private async validateCategory(id: string) {
    const exists =
      await this.repository.categoryExists(id);

    if (!exists) {
      throw new AppError(
        'Category not found',
        404,
        'CATEGORY_NOT_FOUND',
      );
    }
  }

  private serialize(game: AdminGameRecord) {
    const availableStock =
      game.stock - game.reservedStock;

    const stockStatus =
      availableStock === 0
        ? 'out'
        : availableStock <= 5
          ? 'low'
          : 'available';

    return {
      ...game,
      availableStock,
      stockStatus,
    };
  }

  private handleDatabaseError(error: unknown): never {
    if (
      error instanceof Prisma.PrismaClientKnownRequestError
    ) {
      switch (error.code) {
        case 'P2002':
          throw new AppError(
            'A game with this slug already exists',
            409,
            'GAME_SLUG_CONFLICT',
          );

        case 'P2003':
          throw new AppError(
            'Invalid game category',
            400,
            'INVALID_CATEGORY',
          );

        case 'P2025':
          throw new AppError(
            'Game not found',
            404,
            'GAME_NOT_FOUND',
          );

        case 'P2034':
          throw new AppError(
            'Concurrent inventory modification. Please try again',
            409,
            'INVENTORY_CONFLICT',
          );
      }
    }

    throw error;
  }
}