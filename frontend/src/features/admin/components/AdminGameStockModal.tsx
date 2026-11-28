import {
  useState,
  useRef,
  useEffect,
  type FormEvent,
} from 'react';

import {
  Package,
  X,
  LoaderCircle,
  AlertTriangle,
} from 'lucide-react';

import { useUpdateAdminGameStock } from '../admin-games.hooks';

import { getApiErrorMessage } from '../../../utils/api-error';

import type { AdminGame } from '../../../types/admin';

interface AdminGameStockModalProps {
  game: AdminGame;
  onClose: () => void;
  onSuccess: () => void;
}

export function AdminGameStockModal({
  game,
  onClose,
  onSuccess,
}: AdminGameStockModalProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);

  const [stock, setStock] = useState(
    String(game.stock),
  );

  const [errorMessage, setErrorMessage] =
    useState('');

  const mutation = useUpdateAdminGameStock();

  const stockValue = Number(stock);

  const isValid =
    stock.trim() !== '' &&
    Number.isInteger(stockValue) &&
    stockValue >= game.reservedStock &&
    stockValue <= 1_000_000;

  const availableStock = isValid
    ? stockValue - game.reservedStock
    : 0;

  useEffect(() => {
    const dialog = dialogRef.current;

    dialog?.showModal();

    return () => {
      dialog?.close();
    };
  }, []);

  async function handleSubmit(
    event: FormEvent<HTMLFormElement>,
  ) {
    event.preventDefault();

    if (mutation.isPending) {
      return;
    }

    if (!isValid) {
      setErrorMessage(
        'Informe uma quantidade inteira válida, igual ou superior ao estoque reservado.',
      );

      return;
    }

    setErrorMessage('');

    try {
      await mutation.mutateAsync({
        gameId: game.id,
        input: {
          stock: stockValue,
        },
      });

      onSuccess();
    } catch (error) {
      setErrorMessage(
        getApiErrorMessage(
          error,
          'Não foi possível atualizar o estoque.',
        ),
      );
    }
  }

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="stock-modal-title"
      onCancel={(event) => {
        event.preventDefault();

        if (!mutation.isPending) {
          onClose();
        }
      }}
      className="fixed inset-0 m-auto max-h-[90vh] w-[calc(100%-2rem)] max-w-md overflow-y-auto rounded-2xl border border-border bg-surface p-6 text-text-primary shadow-2xl backdrop:bg-black/70 backdrop:backdrop-blur-sm"
    >
      <div className="mb-6 flex items-start justify-between gap-4">
        <div>
          <div className="mb-3 inline-flex rounded-xl bg-primary/10 p-3 text-primary">
            <Package size={24} aria-hidden="true" />
          </div>

          <h2
            id="stock-modal-title"
            className="text-xl font-bold"
          >
            Gerenciar estoque
          </h2>

          <p className="mt-1 text-sm text-text-muted">
            {game.title}
          </p>
        </div>

        <button
          type="button"
          aria-label="Fechar"
          disabled={mutation.isPending}
          onClick={onClose}
          className="rounded-lg p-2 text-text-muted hover:bg-elevated hover:text-text-primary disabled:opacity-50"
        >
          <X size={20} />
        </button>
      </div>

      <form
        onSubmit={handleSubmit}
        className="space-y-5"
      >
        <div className="rounded-xl border border-border bg-background p-4">
          <div className="flex justify-between text-sm">
            <span className="text-text-muted">
              Estoque atual
            </span>

            <strong>{game.stock}</strong>
          </div>

          <div className="mt-3 flex justify-between text-sm">
            <span className="text-text-muted">
              Unidades reservadas
            </span>

            <strong className="text-warning">
              {game.reservedStock}
            </strong>
          </div>
        </div>

        <div>
          <label
            htmlFor="game-stock"
            className="mb-2 block text-sm font-medium"
          >
            Novo estoque total
          </label>

          <input
            id="game-stock"
            type="number"
            min={game.reservedStock}
            max={1_000_000}
            step={1}
            required
            value={stock}
            disabled={mutation.isPending}
            onChange={(event) =>
              setStock(event.target.value)
            }
            className="w-full rounded-xl border border-border bg-background px-4 py-3 outline-none focus:border-primary"
          />

          <p className="mt-2 text-xs text-text-muted">
            Quantidade mínima: {game.reservedStock}
          </p>
        </div>

        <div className="flex items-center justify-between rounded-xl border border-primary/20 bg-primary/5 p-4">
          <span className="text-sm text-text-secondary">
            Novo estoque disponível
          </span>

          <strong className="text-2xl text-primary">
            {isValid ? availableStock : '—'}
          </strong>
        </div>

        {errorMessage && (
          <div
            role="alert"
            className="flex items-start gap-2 rounded-xl border border-danger/30 bg-danger/5 p-3 text-sm text-danger"
          >
            <AlertTriangle
              size={18}
              className="shrink-0"
              aria-hidden="true"
            />

            {errorMessage}
          </div>
        )}

        <div className="grid grid-cols-2 gap-3">
          <button
            type="button"
            disabled={mutation.isPending}
            onClick={onClose}
            className="rounded-xl border border-border px-4 py-3 text-sm font-medium text-text-secondary hover:bg-elevated disabled:opacity-50"
          >
            Cancelar
          </button>

          <button
            type="submit"
            disabled={!isValid || mutation.isPending}
            className="flex items-center justify-center gap-2 rounded-xl bg-primary px-4 py-3 text-sm font-bold text-background hover:brightness-110 disabled:opacity-50"
          >
            {mutation.isPending && (
              <LoaderCircle
                size={16}
                className="animate-spin"
                aria-hidden="true"
              />
            )}

            Salvar estoque
          </button>
        </div>
      </form>
    </dialog>
  );
}