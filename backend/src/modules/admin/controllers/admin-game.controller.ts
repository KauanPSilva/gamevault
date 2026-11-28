import type { Request, Response } from 'express';

import { AdminGameService } from '../services/admin-game.service.js';

import {
  adminGameIdSchema,
  createAdminGameSchema,
  updateAdminGameSchema,
  updateAdminGameStockSchema,
  listAdminGamesSchema,
} from '../schemas/admin-game.schema.js';

export class AdminGameController {
  constructor(
    private readonly service = new AdminGameService(),
  ) {}

  list = async (
    req: Request,
    res: Response,
  ): Promise<void> => {
    const input = listAdminGamesSchema.parse(req.query);

    const result = await this.service.listGames(input);

    res.setHeader('Cache-Control', 'no-store');
    res.status(200).json(result);
  };

  getById = async (
    req: Request,
    res: Response,
  ): Promise<void> => {
    const { id } = adminGameIdSchema.parse(req.params);

    const result = await this.service.getGame(id);

    res.setHeader('Cache-Control', 'no-store');
    res.status(200).json(result);
  };

  create = async (
    req: Request,
    res: Response,
  ): Promise<void> => {
    const input = createAdminGameSchema.parse(req.body);

    const result = await this.service.createGame(input);

    res.setHeader('Cache-Control', 'no-store');
    res.status(201).json(result);
  };

  update = async (
    req: Request,
    res: Response,
  ): Promise<void> => {
    const { id } = adminGameIdSchema.parse(req.params);

    const input = updateAdminGameSchema.parse(req.body);

    const result = await this.service.updateGame(
      id,
      input,
    );

    res.setHeader('Cache-Control', 'no-store');
    res.status(200).json(result);
  };

  deactivate = async (
    req: Request,
    res: Response,
  ): Promise<void> => {
    const { id } = adminGameIdSchema.parse(req.params);

    const result = await this.service.deactivateGame(id);

    res.setHeader('Cache-Control', 'no-store');
    res.status(200).json(result);
  };

  updateStock = async (
    req: Request,
    res: Response,
  ): Promise<void> => {
    const { id } = adminGameIdSchema.parse(req.params);

    const input =
      updateAdminGameStockSchema.parse(req.body);

    const result = await this.service.updateGameStock(
      id,
      input,
    );

    res.setHeader('Cache-Control', 'no-store');
    res.status(200).json(result);
  };
}