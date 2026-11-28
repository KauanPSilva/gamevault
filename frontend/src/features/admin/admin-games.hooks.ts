import {
  useMutation,
  useQuery,
  useQueryClient,
  keepPreviousData,
} from '@tanstack/react-query';

import { useAuth } from '../../hooks/useAuth';

import { adminGamesService } from './admin-games.service';

import { catalogKeys } from '../catalog/catalog.hooks';

import type {
  AdminGameFilters,
  CreateAdminGameInput,
  UpdateAdminGameInput,
  UpdateAdminGameStockInput,
  GameImageType,
} from '../../types/admin';

export const adminGameKeys = {
  all: ['admin', 'games'] as const,

  list: (filters: AdminGameFilters) =>
    [...adminGameKeys.all, 'list', filters] as const,

  detail: (gameId: string) =>
    [...adminGameKeys.all, 'detail', gameId] as const,
};

export function useAdminGames(
  filters: AdminGameFilters = {},
) {
  const { isAuthenticated, isAdmin } = useAuth();

  return useQuery({
    queryKey: adminGameKeys.list(filters),

    queryFn: ({ signal }) =>
      adminGamesService.getGames(filters, signal),

    enabled: isAuthenticated && isAdmin,

    placeholderData: keepPreviousData,

    staleTime: 0,
  });
}

export function useAdminGame(gameId: string) {
  const { isAuthenticated, isAdmin } = useAuth();

  return useQuery({
    queryKey: adminGameKeys.detail(gameId),

    queryFn: ({ signal }) =>
      adminGamesService.getGame(gameId, signal),

    enabled:
      isAuthenticated &&
      isAdmin &&
      Boolean(gameId),

    staleTime: 0,
  });
}

function useInvalidateGameQueries() {
  const queryClient = useQueryClient();

  return async () => {
    await Promise.all([
      queryClient.invalidateQueries({
        queryKey: adminGameKeys.all,
      }),

      queryClient.invalidateQueries({
        queryKey: catalogKeys.all,
      }),
    ]);
  };
}

export function useCreateAdminGame() {
  const invalidate = useInvalidateGameQueries();

  return useMutation({
    mutationFn: (input: CreateAdminGameInput) =>
      adminGamesService.createGame(input),

    retry: false,

    onSuccess: invalidate,
  });
}

export function useUpdateAdminGame() {
  const invalidate = useInvalidateGameQueries();

  return useMutation({
    mutationFn: ({
      gameId,
      input,
    }: {
      gameId: string;
      input: UpdateAdminGameInput;
    }) =>
      adminGamesService.updateGame(gameId, input),

    retry: false,

    onSuccess: invalidate,
  });
}

export function useDeactivateAdminGame() {
  const invalidate = useInvalidateGameQueries();

  return useMutation({
    mutationFn: (gameId: string) =>
      adminGamesService.deactivateGame(gameId),

    retry: false,

    onSuccess: invalidate,
  });
}

export function useUpdateAdminGameStock() {
  const invalidate = useInvalidateGameQueries();

  return useMutation({
    mutationFn: ({
      gameId,
      input,
    }: {
      gameId: string;
      input: UpdateAdminGameStockInput;
    }) =>
      adminGamesService.updateStock(gameId, input),

    retry: false,

    onSuccess: invalidate,
  });
}

export function useUploadGameImage() {
  return useMutation({
    mutationFn: ({
      type,
      file,
    }: {
      type: GameImageType;
      file: File;
    }) =>
      adminGamesService.uploadImage(type, file),

    retry: false,
  });
}