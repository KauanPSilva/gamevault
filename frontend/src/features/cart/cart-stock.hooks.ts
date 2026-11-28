import { useQueries } from '@tanstack/react-query';
import { isAxiosError } from 'axios';

import {
  catalogKeys,
} from '../catalog/catalog.hooks';

import {
  catalogService,
} from '../catalog/catalog.service';

interface CartStockItem {
  gameId: string;
  slug: string;
}

export function useCartStock(
  items: CartStockItem[],
) {
  const queries = useQueries({
    queries: items.map((item) => ({
      queryKey: catalogKeys.game(item.slug),

      queryFn: ({ signal }) =>
        catalogService.getGameBySlug(
          item.slug,
          signal,
        ),

      staleTime: 0,

      refetchOnMount: 'always' as const,

      refetchOnWindowFocus: true,
    })),
  });

  const unavailableGameIds = new Set<string>();

  const gamesById = new Map<
    string,
    NonNullable<
      (typeof queries)[number]['data']
    >['game']
  >();

  let hasError = false;

  queries.forEach((query, index) => {
    const item = items[index];

    if (!item) {
      return;
    }

    if (query.isError) {
      if (
        isAxiosError(query.error) &&
        query.error.response?.status === 404
      ) {
        unavailableGameIds.add(item.gameId);
      } else {
        hasError = true;
      }

      return;
    }

    const game = query.data?.game;

    if (!game) {
      return;
    }

    gamesById.set(item.gameId, game);

    if (
      game.id !== item.gameId ||
      game.availableStock <= 0 ||
      game.stockStatus === 'out'
    ) {
      unavailableGameIds.add(item.gameId);
    }
  });

  return {
    gamesById,

    unavailableGameIds,

    hasUnavailableItems:
      unavailableGameIds.size > 0,

    isChecking: queries.some(
      (query) =>
        query.isPending || query.isFetching,
    ),

    hasError,

    refetch: () =>
      Promise.all(
        queries.map((query) => query.refetch()),
      ),
  };
}