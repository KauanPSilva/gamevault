import {
  Pencil,
  Package,
  Power,
} from 'lucide-react';

import { GameImage } from '../../../components/games/GameImage';

import type { AdminGame } from '../../../types/admin';

interface AdminGameCardProps {
  game: AdminGame;
  disabled?: boolean;
  onEdit: (game: AdminGame) => void;
  onStock: (game: AdminGame) => void;
  onToggle: (game: AdminGame) => void;
}

const stockStyles = {
  available: 'border-success/30 bg-success/10 text-success',
  low: 'border-warning/30 bg-warning/10 text-warning',
  out: 'border-danger/30 bg-danger/10 text-danger',
};

const stockLabels = {
  available: 'Disponível',
  low: 'Estoque baixo',
  out: 'Sem estoque',
};

const currencyFormatter = new Intl.NumberFormat(
  'pt-BR',
  {
    style: 'currency',
    currency: 'BRL',
  },
);

export function AdminGameCard({
  game,
  disabled = false,
  onEdit,
  onStock,
  onToggle,
}: AdminGameCardProps) {
  return (
    <article className="overflow-hidden rounded-2xl border border-border bg-surface transition-colors hover:border-primary/30">
      <div className="flex gap-4 p-4">
        <GameImage
          src={game.imageUrl}
          alt={`Capa de ${game.title}`}
          className="h-32 w-24 shrink-0 rounded-lg object-cover"
        />

        <div className="min-w-0 flex-1">
          <div className="mb-2 flex flex-wrap gap-2">
            <span
              className={`rounded-full px-2.5 py-1 text-xs font-medium ${
                game.isActive
                  ? 'bg-success/10 text-success'
                  : 'bg-elevated text-text-muted'
              }`}
            >
              {game.isActive ? 'Ativo' : 'Inativo'}
            </span>

            {game.isFeatured && (
              <span className="rounded-full bg-primary/10 px-2.5 py-1 text-xs font-medium text-primary">
                Destaque
              </span>
            )}
          </div>

          <h3 className="truncate text-lg font-bold text-text-primary">
            {game.title}
          </h3>

          <p className="mt-1 text-xs text-text-muted">
            {game.category.name}
          </p>

          <p className="mt-3 text-lg font-semibold text-primary">
            {currencyFormatter.format(game.price / 100)}
          </p>
        </div>
      </div>

      <div className="border-t border-border p-4">
        <div className="mb-4 flex items-center justify-between gap-2">
          <span className="flex items-center gap-2 text-sm font-medium text-text-secondary">
            <Package size={16} aria-hidden="true" />
            Estoque
          </span>

          <span
            className={`rounded-full border px-2.5 py-1 text-xs font-medium ${stockStyles[game.stockStatus]}`}
          >
            {stockLabels[game.stockStatus]}
          </span>
        </div>

        <div className="grid grid-cols-3 gap-2">
          <div className="rounded-lg bg-background p-3 text-center">
            <p className="text-xs text-text-muted">
              Total
            </p>

            <p className="mt-1 text-lg font-bold text-text-primary">
              {game.stock}
            </p>
          </div>

          <div className="rounded-lg bg-background p-3 text-center">
            <p className="text-xs text-text-muted">
              Reservado
            </p>

            <p className="mt-1 text-lg font-bold text-warning">
              {game.reservedStock}
            </p>
          </div>

          <div className="rounded-lg bg-background p-3 text-center">
            <p className="text-xs text-text-muted">
              Disponível
            </p>

            <p className="mt-1 text-lg font-bold text-success">
              {game.availableStock}
            </p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-2 border-t border-border p-4">
        <button
          type="button"
          disabled={disabled}
          onClick={() => onEdit(game)}
          className="flex items-center justify-center gap-2 rounded-lg border border-border px-2 py-2.5 text-xs font-medium text-text-secondary transition-colors hover:border-primary hover:text-primary disabled:opacity-50"
        >
          <Pencil size={14} aria-hidden="true" />
          Editar
        </button>

        <button
          type="button"
          disabled={disabled}
          onClick={() => onStock(game)}
          className="flex items-center justify-center gap-2 rounded-lg border border-border px-2 py-2.5 text-xs font-medium text-text-secondary transition-colors hover:border-primary hover:text-primary disabled:opacity-50"
        >
          <Package size={14} aria-hidden="true" />
          Estoque
        </button>

        <button
          type="button"
          disabled={disabled}
          onClick={() => onToggle(game)}
          className={`flex items-center justify-center gap-2 rounded-lg border px-2 py-2.5 text-xs font-medium transition-colors disabled:opacity-50 ${
            game.isActive
              ? 'border-danger/30 text-danger hover:bg-danger/10'
              : 'border-success/30 text-success hover:bg-success/10'
          }`}
        >
          <Power size={14} aria-hidden="true" />

          {game.isActive ? 'Desativar' : 'Ativar'}
        </button>
      </div>
    </article>
  );
}