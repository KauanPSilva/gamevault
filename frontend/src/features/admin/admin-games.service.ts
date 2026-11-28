import { api } from '../../services/api';

import type {
  AdminGameFilters,
  AdminGamesResponse,
  AdminGameResponse,
  CreateAdminGameInput,
  UpdateAdminGameInput,
  UpdateAdminGameStockInput,
  GameImageType,
  UploadGameImageResponse,
} from '../../types/admin';

export const adminGamesService = {
  async getGames(
    filters: AdminGameFilters = {},
    signal?: AbortSignal,
  ): Promise<AdminGamesResponse> {
    const { data } = await api.get<AdminGamesResponse>(
      '/admin/games',
      {
        params: filters,
        signal,
      },
    );

    return data;
  },

  async getGame(
    gameId: string,
    signal?: AbortSignal,
  ): Promise<AdminGameResponse> {
    const { data } = await api.get<AdminGameResponse>(
      `/admin/games/${encodeURIComponent(gameId)}`,
      { signal },
    );

    return data;
  },

  async createGame(
    input: CreateAdminGameInput,
  ): Promise<AdminGameResponse> {
    const { data } = await api.post<AdminGameResponse>(
      '/admin/games',
      input,
    );

    return data;
  },

  async updateGame(
    gameId: string,
    input: UpdateAdminGameInput,
  ): Promise<AdminGameResponse> {
    const { data } = await api.patch<AdminGameResponse>(
      `/admin/games/${encodeURIComponent(gameId)}`,
      input,
    );

    return data;
  },

  async deactivateGame(
    gameId: string,
  ): Promise<AdminGameResponse> {
    const { data } = await api.delete<AdminGameResponse>(
      `/admin/games/${encodeURIComponent(gameId)}`,
    );

    return data;
  },

  async updateStock(
    gameId: string,
    input: UpdateAdminGameStockInput,
  ): Promise<AdminGameResponse> {
    const { data } = await api.patch<AdminGameResponse>(
      `/admin/games/${encodeURIComponent(gameId)}/stock`,
      input,
    );

    return data;
  },

  async uploadImage(
    type: GameImageType,
    file: File,
  ): Promise<UploadGameImageResponse> {
    const formData = new FormData();

    formData.append('image', file);

    const { data } =
      await api.post<UploadGameImageResponse>(
        `/admin/images/${type}`,
        formData,
        {
          headers: {
            'Content-Type': 'multipart/form-data',
          },

          timeout: 30000,
        },
      );

    return data;
  },
};