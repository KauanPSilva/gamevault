import { Prisma } from '../../../generated/prisma/client.js';

import { AppError } from '../../../errors/app.error.js';

export class InventoryRepository {
  async reserve(
    transaction: Prisma.TransactionClient,
    paymentId: string,
    gameIds: string[],
  ): Promise<void> {
    const sortedGameIds = [...gameIds].sort();

    for (const gameId of sortedGameIds) {
      const result = await transaction.game.updateMany({
        where: {
          id: gameId,
          isActive: true,

          stock: {
            gt: transaction.game.fields.reservedStock,
          },
        },

        data: {
          reservedStock: {
            increment: 1,
          },
        },
      });

      if (result.count !== 1) {
        throw new AppError(
          'One or more games are out of stock or unavailable',
          409,
          'INSUFFICIENT_STOCK',
        );
      }

      await transaction.stockReservation.create({
        data: {
          paymentId,
          gameId,
          status: 'RESERVED',
        },
      });
    }
  }

  async consume(
    transaction: Prisma.TransactionClient,
    paymentId: string,
  ): Promise<void> {
    await this.finalize(
      transaction,
      paymentId,
      'CONSUMED',
    );
  }

  async release(
    transaction: Prisma.TransactionClient,
    paymentId: string,
  ): Promise<void> {
    await this.finalize(
      transaction,
      paymentId,
      'RELEASED',
    );
  }

  private async finalize(
    transaction: Prisma.TransactionClient,
    paymentId: string,
    status: 'CONSUMED' | 'RELEASED',
  ): Promise<void> {
    const reservations =
      await transaction.stockReservation.findMany({
        where: {
          paymentId,
          status: 'RESERVED',
        },

        orderBy: {
          gameId: 'asc',
        },
      });

    for (const reservation of reservations) {
      const updatedReservation =
        await transaction.stockReservation.updateMany({
          where: {
            id: reservation.id,
            status: 'RESERVED',
          },

          data: {
            status,
          },
        });

      if (updatedReservation.count !== 1) {
        throw new AppError(
          'Stock reservation conflict',
          409,
          'STOCK_RESERVATION_CONFLICT',
        );
      }

      const updatedGame =
        await transaction.game.updateMany({
          where: {
            id: reservation.gameId,

            reservedStock: {
              gt: 0,
            },
          },

          data: {
            reservedStock: {
              decrement: 1,
            },

            ...(status === 'CONSUMED'
              ? {
                  stock: {
                    decrement: 1,
                  },
                }
              : {}),
          },
        });

      if (updatedGame.count !== 1) {
        throw new AppError(
          'Invalid inventory state',
          500,
          'INVALID_INVENTORY_STATE',
        );
      }
    }
  }
}