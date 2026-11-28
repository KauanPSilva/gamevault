import type { Game, Pagination } from './game';

export interface AdminGateway {
  id: string;
  name: string;
  code: string;
  description: string | null;
  isActive: boolean;
  isImplemented: boolean;
  environment: 'sandbox';
  createdAt: string;
  updatedAt: string;
}

export interface AdminGatewaysResponse {
  gateways: AdminGateway[];
}

export interface AdminGatewayResponse {
  gateway: AdminGateway;
}

export interface UpdateGatewayStatusInput {
  isActive: boolean;
}

export type AdminGameStockStatus =
  | 'available'
  | 'low'
  | 'out';

export interface AdminGame extends Game {
  categoryId: string;
  isActive: boolean;
  stock: number;
  reservedStock: number;
  availableStock: number;
  stockStatus: AdminGameStockStatus;
  updatedAt: string;
}

export interface AdminGameFilters {
  search?: string;
  categoryId?: string;
  status?: 'all' | 'active' | 'inactive';
  stockStatus?: 'all' | AdminGameStockStatus;
  page?: number;
  limit?: number;
}

export interface AdminGamesResponse {
  games: AdminGame[];
  pagination: Pagination;
}

export interface AdminGameResponse {
  game: AdminGame;
}

export interface AdminGameFields {
  title: string;
  description: string;
  price: number;
  categoryId: string;
  developer: string | null;
  publisher: string | null;
  releaseDate: string | null;
  imageUrl: string;
  bannerUrl: string | null;
  accentColor: string;
  isFeatured: boolean;
  isActive: boolean;
}

export interface CreateAdminGameInput
  extends AdminGameFields {
  stock: number;
}

export type UpdateAdminGameInput =
  Partial<AdminGameFields>;

export interface UpdateAdminGameStockInput {
  stock: number;
}

export type GameImageType = 'cover' | 'banner';

export interface UploadedGameImage {
  url: string;
  type: GameImageType;
  format: 'webp';
  width: number;
  height: number;
  size: number;
}

export interface UploadGameImageResponse {
  image: UploadedGameImage;
}