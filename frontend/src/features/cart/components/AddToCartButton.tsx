import { Link } from 'react-router-dom';
import { useOwnedGames } from '../../library/library.hooks';
import { LibraryBig } from 'lucide-react';

import {
  ShoppingCart,
  Check,
  ArrowRight,
} from 'lucide-react';

import { useCart } from '../../../hooks/useCart';

import type { Game } from '../../../types/game';

interface AddToCartButtonProps {
  game: Game;
}

export function AddToCartButton({
  game,
}: AddToCartButtonProps) {
  const { addItem, hasItem, itemCount } = useCart();

  const isInCart = hasItem(game.id);
  const isCartFull = itemCount >= 50;
  const isOutOfStock =
    game.availableStock <= 0 ||
    game.stockStatus === 'out';
  const { ownedGameIds } = useOwnedGames();

  const isOwned = ownedGameIds.has(game.id);

  if (isOwned) {
    return (
      <div className="space-y-3">
        <div
          role="status"
          className="flex items-center justify-center gap-2 rounded-xl border border-success/20 bg-success/10 px-4 py-3 text-sm font-semibold text-success"
        >
          <LibraryBig size={18} />
          Este jogo já está na sua biblioteca
        </div>

        <Link
          to="/library"
          className="accent-button flex w-full items-center justify-center gap-2 rounded-xl px-6 py-4 font-semibold"
        >
          <LibraryBig size={20} />
          Acessar minha biblioteca
        </Link>
      </div>
    );
  }

  if (isOutOfStock) {
    return (
      <div className="space-y-3">
        <button
          type="button"
          disabled
          className="flex w-full cursor-not-allowed items-center justify-center gap-2 rounded-xl border border-danger/30 bg-danger/10 px-4 py-3.5 font-bold text-danger"
        >
          <ShoppingCart
            size={20}
            aria-hidden="true"
          />

          Jogo esgotado
        </button>

        <p className="text-center text-xs text-text-muted">
          Este jogo está temporariamente indisponível.
        </p>

        {isInCart && (
          <Link
            to="/cart"
            className="flex w-full items-center justify-center gap-2 rounded-xl border border-border px-4 py-3 text-sm font-semibold transition-colors hover:bg-elevated"
          >
            Ir para o carrinho
            <ArrowRight
              size={18}
              aria-hidden="true"
            />
          </Link>
        )}
      </div>
    );
  }

  if (isInCart) {
    return (
      <div className="space-y-3">
        <div
          role="status"
          className="flex items-center justify-center gap-2 rounded-xl border border-success/30 bg-success/10 px-4 py-3.5 font-semibold text-success"
        >
          <Check size={20} aria-hidden="true" />
          Adicionado ao carrinho
        </div>

        <Link
          to="/cart"
          className="accent-button flex w-full items-center justify-center gap-2 rounded-xl px-4 py-3.5 font-bold"
        >
          Ir para o carrinho
          <ArrowRight size={20} aria-hidden="true" />
        </Link>
      </div>
    );
  }

  return (
    <button
      type="button"
      disabled={isCartFull}
      onClick={() => addItem(game)}
      className="accent-button flex w-full items-center justify-center gap-2 rounded-xl px-4 py-3.5 font-bold disabled:cursor-not-allowed disabled:opacity-50"
    >
      <ShoppingCart size={20} aria-hidden="true" />

      {isCartFull
        ? 'Carrinho cheio'
        : 'Adicionar ao carrinho'}
    </button>
  );
}