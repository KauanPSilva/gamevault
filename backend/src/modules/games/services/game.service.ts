import { AppError } from '../../../errors/app.error.js';

import {
  GameRepository,
  type GameRecord,
} from '../repositories/game.repository.js';

import type { ListGamesInput } from '../schemas/list-games.schema.js';

export class GameService {
  constructor(
    private readonly gameRepository = new GameRepository(),
  ) {}

  async listGames(input: ListGamesInput) {
    const { games, total } =
      await this.gameRepository.findAll(input);

    const totalPages = Math.ceil(total / input.limit);

    return {
      games: games.map((game) =>
        this.serializeGame(game),
      ),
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

  async getGameBySlug(slug: string) {
    const game = await this.gameRepository.findBySlug(slug);

    if (!game) {
      throw new AppError(
        'Game not found',
        404,
        'GAME_NOT_FOUND',
      );
    }

    return this.serializeGame(game);
  }

  private serializeGame(game: GameRecord) {
    const {
      stock,
      reservedStock,
      ...publicGame
    } = game;

    const availableStock = stock - reservedStock;

    const stockStatus =
      availableStock === 0
        ? 'out'
        : availableStock <= 5
          ? 'low'
          : 'available';

    return {
      ...publicGame,
      availableStock,
      stockStatus,
    };
  }
}