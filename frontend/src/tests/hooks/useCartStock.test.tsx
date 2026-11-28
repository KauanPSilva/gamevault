import {
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from 'vitest';

import {
  renderHook,
  waitFor,
  act,
} from '@testing-library/react';

import {
  QueryClient,
  QueryClientProvider,
} from '@tanstack/react-query';

import type { ReactNode } from 'react';

import {
  useCartStock,
} from '../../features/cart/cart-stock.hooks';

import {
  catalogService,
} from '../../features/catalog/catalog.service';

import {
  gtaGame,
  cyberpunkGame,
} from '../fixtures/games.fixture';

vi.mock(
  '../../features/catalog/catalog.service',
  () => ({
    catalogService: {
      getGameBySlug: vi.fn(),
    },
  }),
);

const gtaItem = {
  gameId: gtaGame.id,
  slug: gtaGame.slug,
};

const cyberpunkItem = {
  gameId: cyberpunkGame.id,
  slug: cyberpunkGame.slug,
};

function createWrapper() {
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: {
        retry: false,
        gcTime: Infinity,
        refetchOnWindowFocus: false,
      },
    },
  });

  return function Wrapper({
    children,
  }: {
    children: ReactNode;
  }) {
    return (
      <QueryClientProvider client={queryClient}>
        {children}
      </QueryClientProvider>
    );
  };
}

describe('useCartStock', () => {
  beforeEach(() => {
    vi.resetAllMocks();

    vi.mocked(
      catalogService.getGameBySlug,
    ).mockImplementation(async (slug) => ({
      game:
        slug === gtaGame.slug
          ? gtaGame
          : cyberpunkGame,
    }));
  });

  it('should not request stock for an empty cart', () => {
    const { result } = renderHook(
      () => useCartStock([]),
      {
        wrapper: createWrapper(),
      },
    );

    expect(result.current.isChecking).toBe(false);
    expect(result.current.hasError).toBe(false);

    expect(
      result.current.hasUnavailableItems,
    ).toBe(false);

    expect(
      result.current.gamesById.size,
    ).toBe(0);

    expect(
      catalogService.getGameBySlug,
    ).not.toHaveBeenCalled();
  });

  it('should retrieve stock for an available game', async () => {
    const { result } = renderHook(
      () => useCartStock([gtaItem]),
      {
        wrapper: createWrapper(),
      },
    );

    await waitFor(() => {
      expect(result.current.isChecking).toBe(false);
    });

    expect(
      result.current.gamesById.get(gtaGame.id),
    ).toEqual(gtaGame);

    expect(
      result.current.hasUnavailableItems,
    ).toBe(false);

    expect(result.current.hasError).toBe(false);
  });

  it('should retrieve stock for multiple games', async () => {
    const { result } = renderHook(
      () => useCartStock([
        gtaItem,
        cyberpunkItem,
      ]),
      {
        wrapper: createWrapper(),
      },
    );

    await waitFor(() => {
      expect(result.current.isChecking).toBe(false);
    });

    expect(
      result.current.gamesById.size,
    ).toBe(2);

    expect(
      catalogService.getGameBySlug,
    ).toHaveBeenCalledTimes(2);

    expect(
      result.current.hasUnavailableItems,
    ).toBe(false);
  });

  it('should identify an out-of-stock game', async () => {
    vi.mocked(
      catalogService.getGameBySlug,
    ).mockResolvedValueOnce({
      game: {
        ...gtaGame,
        availableStock: 0,
        stockStatus: 'out',
      },
    });

    const { result } = renderHook(
      () => useCartStock([gtaItem]),
      {
        wrapper: createWrapper(),
      },
    );

    await waitFor(() => {
      expect(
        result.current.hasUnavailableItems,
      ).toBe(true);
    });

    expect(
      result.current.unavailableGameIds.has(
        gtaGame.id,
      ),
    ).toBe(true);

    expect(result.current.hasError).toBe(false);
  });

  it('should allow games with low stock', async () => {
    vi.mocked(
      catalogService.getGameBySlug,
    ).mockResolvedValueOnce({
      game: {
        ...gtaGame,
        availableStock: 1,
        stockStatus: 'low',
      },
    });

    const { result } = renderHook(
      () => useCartStock([gtaItem]),
      {
        wrapper: createWrapper(),
      },
    );

    await waitFor(() => {
      expect(result.current.isChecking).toBe(false);
    });

    expect(
      result.current.hasUnavailableItems,
    ).toBe(false);
  });

  it('should reject a game with a mismatched identifier', async () => {
    vi.mocked(
      catalogService.getGameBySlug,
    ).mockResolvedValueOnce({
      game: cyberpunkGame,
    });

    const { result } = renderHook(
      () => useCartStock([gtaItem]),
      {
        wrapper: createWrapper(),
      },
    );

    await waitFor(() => {
      expect(
        result.current.hasUnavailableItems,
      ).toBe(true);
    });

    expect(
      result.current.unavailableGameIds.has(
        gtaGame.id,
      ),
    ).toBe(true);
  });

  it('should identify removed or inactive games from a 404 response', async () => {
    vi.mocked(
      catalogService.getGameBySlug,
    ).mockRejectedValueOnce({
      isAxiosError: true,
      response: {
        status: 404,
      },
    });

    const { result } = renderHook(
      () => useCartStock([gtaItem]),
      {
        wrapper: createWrapper(),
      },
    );

    await waitFor(() => {
      expect(
        result.current.hasUnavailableItems,
      ).toBe(true);
    });

    expect(
      result.current.unavailableGameIds.has(
        gtaGame.id,
      ),
    ).toBe(true);

    expect(result.current.hasError).toBe(false);
  });

  it('should report server errors', async () => {
    vi.mocked(
      catalogService.getGameBySlug,
    ).mockRejectedValueOnce({
      isAxiosError: true,
      response: {
        status: 500,
      },
    });

    const { result } = renderHook(
      () => useCartStock([gtaItem]),
      {
        wrapper: createWrapper(),
      },
    );

    await waitFor(() => {
      expect(result.current.hasError).toBe(true);
    });

    expect(
      result.current.hasUnavailableItems,
    ).toBe(false);
  });

  it('should report network errors', async () => {
    vi.mocked(
      catalogService.getGameBySlug,
    ).mockRejectedValueOnce(
      new Error('Network error'),
    );

    const { result } = renderHook(
      () => useCartStock([gtaItem]),
      {
        wrapper: createWrapper(),
      },
    );

    await waitFor(() => {
      expect(result.current.hasError).toBe(true);
    });
  });

  it('should indicate when stock verification is pending', async () => {
    vi.mocked(
      catalogService.getGameBySlug,
    ).mockImplementationOnce(
      () => new Promise(() => {}),
    );

    const { result } = renderHook(
      () => useCartStock([gtaItem]),
      {
        wrapper: createWrapper(),
      },
    );

    expect(result.current.isChecking).toBe(true);

    expect(result.current.hasError).toBe(false);
  });

  it('should retry stock verification after an error', async () => {
    vi.mocked(
      catalogService.getGameBySlug,
    ).mockRejectedValueOnce(
      new Error('Network error'),
    );

    const { result } = renderHook(
      () => useCartStock([gtaItem]),
      {
        wrapper: createWrapper(),
      },
    );

    await waitFor(() => {
      expect(result.current.hasError).toBe(true);
    });

    await act(async () => {
      await result.current.refetch();
    });

    await waitFor(() => {
      expect(result.current.hasError).toBe(false);

      expect(result.current.isChecking).toBe(false);

      expect(
        result.current.gamesById.get(gtaGame.id),
      ).toEqual(gtaGame);
    });

    expect(
      catalogService.getGameBySlug,
    ).toHaveBeenCalledTimes(2);
  });

  it('should remove unavailable stock information when a game leaves the cart', async () => {
    vi.mocked(
      catalogService.getGameBySlug,
    ).mockImplementation(async (slug) => ({
      game:
        slug === gtaGame.slug
          ? {
              ...gtaGame,
              availableStock: 0,
              stockStatus: 'out',
            }
          : cyberpunkGame,
    }));

    const { result, rerender } = renderHook(
      ({ items }) => useCartStock(items),
      {
        initialProps: {
          items: [
            gtaItem,
            cyberpunkItem,
          ],
        },
        wrapper: createWrapper(),
      },
    );

    await waitFor(() => {
      expect(result.current.isChecking).toBe(false);

      expect(
        result.current.hasUnavailableItems,
      ).toBe(true);
    });

    rerender({
      items: [cyberpunkItem],
    });

    await waitFor(() => {
      expect(
        result.current.hasUnavailableItems,
      ).toBe(false);

      expect(
        result.current.gamesById.size,
      ).toBe(1);
    });

    expect(
      result.current.gamesById.has(gtaGame.id),
    ).toBe(false);
  });
});