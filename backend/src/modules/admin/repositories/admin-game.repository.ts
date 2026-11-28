import { prisma } from '../../../config/database.js';

import { Prisma } from '../../../generated/prisma/client.js';

import { AppError } from '../../../errors/app.error.js';

import type {
  CreateAdminGameInput,
  UpdateAdminGameInput,
  ListAdminGamesInput,
} from '../schemas/admin-game.schema.js';

const adminGameSelect = {
  id: true,
  title: true,
  slug: true,
  description: true,
  price: true,
  imageUrl: true,
  bannerUrl: true,
  accentColor: true,
  developer: true,
  publisher: true,
  releaseDate: true,
  isFeatured: true,
  isActive: true,
  stock: true,
  reservedStock: true,
  categoryId: true,
  createdAt: true,
  updatedAt: true,

  category: {
    select: {
      id: true,
      name: true,
      slug: true,
    },
  },
} satisfies Prisma.GameSelect;

export type AdminGameRecord =
  Prisma.GameGetPayload<{
    select: typeof adminGameSelect;
  }>;

export class AdminGameRepository {
  async findAll(input: ListAdminGamesInput) {
    const {
      search,
      categoryId,
      status,
      stockStatus,
      page,
      limit,
    } = input;

    return prisma.$transaction(
      async (transaction) => {
        const where: Prisma.GameWhereInput = {};

        if (search) {
          where.OR = [
            {
              title: {
                contains: search,
                mode: 'insensitive',
              },
            },
            {
              developer: {
                contains: search,
                mode: 'insensitive',
              },
            },
            {
              publisher: {
                contains: search,
                mode: 'insensitive',
              },
            },
          ];
        }

        if (categoryId) {
          where.categoryId = categoryId;
        }

        if (status !== 'all') {
          where.isActive = status === 'active';
        }

        if (stockStatus !== 'all') {
          const conditions = {
            available: Prisma.sql`
              "stock" - "reservedStock" > 5
            `,

            low: Prisma.sql`
              "stock" - "reservedStock" BETWEEN 1 AND 5
            `,

            out: Prisma.sql`
              "stock" - "reservedStock" = 0
            `,
          };

          const matchingGames =
            await transaction.$queryRaw<
              { id: string }[]
            >`
              SELECT "id"
              FROM "Game"
              WHERE ${conditions[stockStatus]}
            `;

          where.id = {
            in: matchingGames.map((game) => game.id),
          };
        }

        const games = await transaction.game.findMany({
          where,

          select: adminGameSelect,

          orderBy: [
            { title: 'asc' },
            { id: 'asc' },
          ],

          skip: (page - 1) * limit,
          take: limit,
        });

        const total = await transaction.game.count({
          where,
        });

        return {
          games,
          total,
        };
      },

      {
        isolationLevel:
          Prisma.TransactionIsolationLevel.RepeatableRead,
      },
    );
  }

  async findById(id: string) {
    return prisma.game.findUnique({
      where: { id },
      select: adminGameSelect,
    });
  }

  async findBySlug(slug: string) {
    return prisma.game.findUnique({
      where: { slug },
      select: { id: true },
    });
  }

  async categoryExists(id: string): Promise<boolean> {
    const category = await prisma.category.findUnique({
      where: { id },
      select: { id: true },
    });

    return category !== null;
  }

  async create(
    input: CreateAdminGameInput,
    slug: string,
  ) {
    return prisma.game.create({
      data: {
        ...input,
        slug,
        reservedStock: 0,

        releaseDate: input.releaseDate
          ? new Date(`${input.releaseDate}T00:00:00.000Z`)
          : null,
      },

      select: adminGameSelect,
    });
  }

  async update(
    id: string,
    input: UpdateAdminGameInput,
  ) {
    const { releaseDate, ...fields } = input;

    return prisma.game.update({
      where: { id },

      data: {
        ...fields,

        ...(releaseDate !== undefined
          ? {
              releaseDate: releaseDate
                ? new Date(`${releaseDate}T00:00:00.000Z`)
                : null,
            }
          : {}),
      },

      select: adminGameSelect,
    });
  }

  async deactivate(id: string) {
    return prisma.game.update({
      where: { id },

      data: {
        isActive: false,
      },

      select: adminGameSelect,
    });
  }

  async updateStock(
    id: string,
    stock: number,
  ) {
    return prisma.$transaction(
      async (transaction) => {
        const result = await transaction.game.updateMany({
          where: {
            id,

            reservedStock: {
              lte: stock,
            },
          },

          data: {
            stock,
          },
        });

        if (result.count !== 1) {
          const game = await transaction.game.findUnique({
            where: { id },

            select: {
              id: true,
              reservedStock: true,
            },
          });

          if (!game) {
            throw new AppError(
              'Game not found',
              404,
              'GAME_NOT_FOUND',
            );
          }

          throw new AppError(
            'Stock cannot be lower than reserved stock',
            409,
            'STOCK_BELOW_RESERVED',
          );
        }

        return transaction.game.findUniqueOrThrow({
          where: { id },
          select: adminGameSelect,
        });
      },

      {
        isolationLevel:
          Prisma.TransactionIsolationLevel.Serializable,
      },
    );
  }
}