import { useState } from 'react';

import {
  Plus,
  Search,
  Gamepad2,
  RefreshCw,
  LoaderCircle,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';

import {
  useAdminGames,
  useUpdateAdminGame,
  useDeactivateAdminGame,
} from '../admin-games.hooks';

import { useCategories } from '../../catalog/catalog.hooks';

import { AdminGameCard } from './AdminGameCard';
import { AdminGameStockModal } from './AdminGameStockModal';
import { AdminGameForm } from './AdminGameForm';

import { ErrorState } from '../../../components/ui/ErrorState';

import { getApiErrorMessage } from '../../../utils/api-error';

import type {
  AdminGame,
  AdminGameFilters,
} from '../../../types/admin';



const fieldClass =
  'w-full rounded-xl border border-border bg-background px-4 py-3 text-sm text-text-primary outline-none focus:border-primary';

export function AdminGamesPanel() {
  const [isFormOpen, setIsFormOpen] =
    useState(false);

  const [editingGame, setEditingGame] =
    useState<AdminGame | undefined>(undefined);

  function handleCreate() {
    setEditingGame(undefined);
    setIsFormOpen(true);
  }

  function handleEdit(game: AdminGame) {
    setEditingGame(game);
    setIsFormOpen(true);
  }

  function handleCloseForm() {
    setIsFormOpen(false);
    setEditingGame(undefined);
  }

  const [search, setSearch] = useState('');

  const [filters, setFilters] =
    useState<AdminGameFilters>({
      page: 1,
      limit: 9,
      status: 'all',
      stockStatus: 'all',
    });

  const [stockGame, setStockGame] =
    useState<AdminGame | null>(null);

  const [successMessage, setSuccessMessage] =
    useState('');

  const [errorMessage, setErrorMessage] =
    useState('');

  const gamesQuery = useAdminGames(filters);

  const categoriesQuery = useCategories();

  const updateMutation = useUpdateAdminGame();

  const deactivateMutation =
    useDeactivateAdminGame();

  const isUpdating =
    updateMutation.isPending ||
    deactivateMutation.isPending;

  const games = gamesQuery.data?.games ?? [];

  const pagination = gamesQuery.data?.pagination;

  function updateFilters(
    changes: Partial<AdminGameFilters>,
  ) {
    setFilters((current) => ({
      ...current,
      ...changes,
      page: 1,
    }));
  }

  async function handleToggle(game: AdminGame) {
    if (isUpdating) {
      return;
    }

    const confirmed = window.confirm(
      game.isActive
        ? `Deseja desativar ${game.title}? O jogo deixará de aparecer na loja.`
        : `Deseja reativar ${game.title}?`,
    );

    if (!confirmed) {
      return;
    }

    setSuccessMessage('');
    setErrorMessage('');

    try {
      if (game.isActive) {
        await deactivateMutation.mutateAsync(
          game.id,
        );
      } else {
        await updateMutation.mutateAsync({
          gameId: game.id,
          input: {
            isActive: true,
          },
        });
      }

      setSuccessMessage(
        `${game.title} ${
          game.isActive
            ? 'desativado'
            : 'reativado'
        } com sucesso.`,
      );
    } catch (error) {
      setErrorMessage(
        getApiErrorMessage(
          error,
          'Não foi possível atualizar o jogo.',
        ),
      );

      void gamesQuery.refetch();
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-text-primary">
            Gerenciamento de jogos
          </h2>

          <p className="mt-1 text-sm text-text-muted">
            Gerencie o catálogo e o estoque da loja.
          </p>
        </div>

        <button
          type="button"
          onClick={handleCreate}
          disabled={isUpdating}
          className="inline-flex items-center gap-2 rounded-xl bg-primary px-5 py-3 text-sm font-bold text-background transition-all hover:brightness-110 disabled:opacity-50"
        >
          <Plus size={20} aria-hidden="true" />
          Novo jogo
        </button>
      </div>

      <div className="rounded-2xl border border-border bg-surface p-5">
        <form
          onSubmit={(event) => {
            event.preventDefault();

            updateFilters({
              search: search.trim() || undefined,
            });
          }}
          className="flex gap-2"
        >
          <div className="relative flex-1">
            <Search
              size={18}
              className="absolute left-4 top-1/2 -translate-y-1/2 text-text-muted"
              aria-hidden="true"
            />

            <input
              aria-label="Buscar jogos"
              placeholder="Buscar por título, desenvolvedora..."
              value={search}
              maxLength={150}
              onChange={(event) =>
                setSearch(event.target.value)
              }
              className={`${fieldClass} pl-11`}
            />
          </div>

          <button
            type="submit"
            className="rounded-xl border border-primary/30 bg-primary/10 px-4 text-sm font-medium text-primary hover:bg-primary/20"
          >
            Buscar
          </button>
        </form>

        <div className="mt-4 grid gap-3 sm:grid-cols-3">
          <label className="space-y-2">
            <span className="text-xs font-medium text-text-muted">
              Categoria
            </span>

            <select
              value={filters.categoryId ?? ''}
              onChange={(event) =>
                updateFilters({
                  categoryId:
                    event.target.value || undefined,
                })
              }
              className={fieldClass}
            >
              <option value="">
                Todas as categorias
              </option>

              {categoriesQuery.data?.categories.map(
                (category) => (
                  <option
                    key={category.id}
                    value={category.id}
                  >
                    {category.name}
                  </option>
                ),
              )}
            </select>
          </label>

          <label className="space-y-2">
            <span className="text-xs font-medium text-text-muted">
              Publicação
            </span>

            <select
              value={filters.status ?? 'all'}
              onChange={(event) =>
                updateFilters({
                  status: event.target.value as
                    AdminGameFilters['status'],
                })
              }
              className={fieldClass}
            >
              <option value="all">Todos</option>
              <option value="active">Ativos</option>
              <option value="inactive">Inativos</option>
            </select>
          </label>

          <label className="space-y-2">
            <span className="text-xs font-medium text-text-muted">
              Estoque
            </span>

            <select
              value={filters.stockStatus ?? 'all'}
              onChange={(event) =>
                updateFilters({
                  stockStatus: event.target.value as
                    AdminGameFilters['stockStatus'],
                })
              }
              className={fieldClass}
            >
              <option value="all">Todos</option>
              <option value="available">
                Disponível
              </option>
              <option value="low">
                Estoque baixo
              </option>
              <option value="out">
                Sem estoque
              </option>
            </select>
          </label>
        </div>

        <button
          type="button"
          onClick={() => {
            setSearch('');

            setFilters({
              page: 1,
              limit: 9,
              status: 'all',
              stockStatus: 'all',
            });
          }}
          className="mt-4 text-sm text-text-muted hover:text-primary"
        >
          Limpar filtros
        </button>
      </div>

      {successMessage && (
        <div
          role="status"
          className="rounded-xl border border-success/30 bg-success/5 p-4 text-sm text-success"
        >
          {successMessage}
        </div>
      )}

      {errorMessage && (
        <div
          role="alert"
          className="rounded-xl border border-danger/30 bg-danger/5 p-4 text-sm text-danger"
        >
          {errorMessage}
        </div>
      )}

      <div className="flex items-center justify-between gap-4">
        <p className="text-sm text-text-muted">
          {pagination
            ? `${pagination.total} jogo(s) encontrado(s)`
            : 'Catálogo de jogos'}
        </p>

        <button
          type="button"
          disabled={
            gamesQuery.isFetching || isUpdating
          }
          onClick={() => void gamesQuery.refetch()}
          className="inline-flex items-center gap-2 rounded-lg border border-border px-3 py-2 text-sm text-text-secondary hover:text-primary disabled:opacity-50"
        >
          <RefreshCw
            size={16}
            className={
              gamesQuery.isFetching
                ? 'animate-spin'
                : ''
            }
            aria-hidden="true"
          />

          Atualizar
        </button>
      </div>

      {gamesQuery.isPending ? (
        <div
          role="status"
          aria-label="Carregando jogos"
          className="flex min-h-64 items-center justify-center"
        >
          <LoaderCircle
            size={32}
            className="animate-spin text-primary"
          />
        </div>
      ) : gamesQuery.isError ? (
        <ErrorState
          title="Não foi possível carregar os jogos"
          message="Verifique sua conexão e tente novamente."
          onRetry={() => void gamesQuery.refetch()}
        />
      ) : games.length === 0 ? (
        <div className="rounded-2xl border border-border bg-surface p-10 text-center">
          <Gamepad2
            size={48}
            className="mx-auto mb-4 text-text-muted"
            aria-hidden="true"
          />

          <h3 className="text-lg font-semibold text-text-primary">
            Nenhum jogo encontrado
          </h3>

          <p className="mt-2 text-sm text-text-muted">
            Altere os filtros ou cadastre um novo jogo.
          </p>
        </div>
      ) : (
        <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {games.map((game) => (
            <AdminGameCard
              key={game.id}
              game={game}
              disabled={
                isUpdating ||
                gamesQuery.isPlaceholderData
              }
              onEdit={handleEdit}
              onStock={setStockGame}
              onToggle={handleToggle}
            />
          ))}
        </div>
      )}

      {pagination &&
        (pagination.totalPages > 1 ||
          (filters.page ?? 1) > 1) && (
          <div className="flex items-center justify-center gap-4">
            <button
              type="button"
              aria-label="Página anterior"
              disabled={
                !pagination.hasPreviousPage ||
                gamesQuery.isFetching
              }
              onClick={() =>
                setFilters((current) => ({
                  ...current,
                  page: Math.max(
                    1,
                    (current.page ?? 1) - 1,
                  ),
                }))
              }
              className="rounded-lg border border-border p-2 text-text-secondary hover:text-primary disabled:opacity-30"
            >
              <ChevronLeft size={20} />
            </button>

            <span className="text-sm text-text-muted">
              Página {pagination.page} de{' '}
              {Math.max(1, pagination.totalPages)}
            </span>

            <button
              type="button"
              aria-label="Próxima página"
              disabled={
                !pagination.hasNextPage ||
                gamesQuery.isFetching
              }
              onClick={() =>
                setFilters((current) => ({
                  ...current,
                  page: (current.page ?? 1) + 1,
                }))
              }
              className="rounded-lg border border-border p-2 text-text-secondary hover:text-primary disabled:opacity-30"
            >
              <ChevronRight size={20} />
            </button>
          </div>
        )}

        {isFormOpen && (
            <AdminGameForm
                key={editingGame?.id ?? 'new-game'}
                game={editingGame}
                onClose={handleCloseForm}
                onSuccess={(savedGame) => {
                setSuccessMessage(
                    `${savedGame.title} ${
                    editingGame
                        ? 'atualizado'
                        : 'cadastrado'
                    } com sucesso.`,
                );

                setErrorMessage('');

                if (!editingGame) {
                    setSearch('');

                    setFilters({
                    page: 1,
                    limit: 9,
                    status: 'all',
                    stockStatus: 'all',
                    });
                }

                handleCloseForm();
                }}
            />
            )}

      {stockGame && (
        <AdminGameStockModal
          key={stockGame.id}
          game={stockGame}
          onClose={() => setStockGame(null)}
          onSuccess={() => {
            setSuccessMessage(
              `Estoque de ${stockGame.title} atualizado com sucesso.`,
            );

            setErrorMessage('');
            setStockGame(null);
          }}
        />
      )}
    </div>
  );
}