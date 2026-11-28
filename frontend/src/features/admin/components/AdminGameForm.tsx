import {
  useEffect,
  useRef,
  useState,
} from 'react';

import {
  useForm,
  useWatch,
} from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';

import {
  Gamepad2,
  X,
  Save,
  LoaderCircle,
  AlertTriangle,
} from 'lucide-react';

import {
  useCreateAdminGame,
  useUpdateAdminGame,
} from '../admin-games.hooks';

import { useCategories } from '../../catalog/catalog.hooks';

import {
  adminGameFormSchema,
  parseGamePrice,
  type AdminGameFormValues,
} from '../admin-games.schema';

import { AdminImageUpload } from './AdminImageUpload';

import { getApiErrorMessage } from '../../../utils/api-error';

import type {
  AdminGame,
  AdminGameFields,
} from '../../../types/admin';

interface AdminGameFormProps {
  game?: AdminGame;
  onClose: () => void;
  onSuccess: (game: AdminGame) => void;
}

const fieldClass =
  'w-full rounded-xl border border-border bg-background px-4 py-3 text-sm text-text-primary outline-none transition-colors focus:border-primary disabled:opacity-50';

const labelClass =
  'mb-2 block text-sm font-medium text-text-secondary';

const sectionClass =
  'space-y-5 rounded-2xl border border-border bg-surface p-5 sm:p-6';

function FieldError({
  message,
}: {
  message?: string;
}) {
  if (!message) {
    return null;
  }

  return (
    <p role="alert" className="mt-1.5 text-xs text-danger">
      {message}
    </p>
  );
}

function getDefaultValues(
  game?: AdminGame,
): AdminGameFormValues {
  return {
    title: game?.title ?? '',
    description: game?.description ?? '',

    price: game
      ? (game.price / 100).toFixed(2).replace('.', ',')
      : '',

    categoryId: game?.categoryId ?? '',
    developer: game?.developer ?? '',
    publisher: game?.publisher ?? '',

    releaseDate:
      game?.releaseDate?.slice(0, 10) ?? '',

    imageUrl: game?.imageUrl ?? '',
    bannerUrl: game?.bannerUrl ?? '',
    accentColor: game?.accentColor ?? '#22D3EE',
    stock: String(game?.stock ?? 50),
    isFeatured: game?.isFeatured ?? false,
    isActive: game?.isActive ?? true,
  };
}

export function AdminGameForm({
  game,
  onClose,
  onSuccess,
}: AdminGameFormProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);

  const submitLock = useRef(false);

  const isEditing = Boolean(game);

  const [errorMessage, setErrorMessage] =
    useState('');

  const [coverUploading, setCoverUploading] =
    useState(false);

  const [bannerUploading, setBannerUploading] =
    useState(false);

  const categoriesQuery = useCategories();

  const createMutation = useCreateAdminGame();

  const updateMutation = useUpdateAdminGame();

  const {
    register,
    handleSubmit,
    setValue,
    control,
    formState: { errors },
  } = useForm<AdminGameFormValues>({
    resolver: zodResolver(adminGameFormSchema),
    defaultValues: getDefaultValues(game),
  });

  const imageUrl = useWatch({
    control,
    name: 'imageUrl',
    });

    const bannerUrl = useWatch({
    control,
    name: 'bannerUrl',
    });

    const accentColor = useWatch({
    control,
    name: 'accentColor',
    });

  const validAccentColor =
    /^#[0-9a-fA-F]{6}$/.test(accentColor)
      ? accentColor
      : '#22D3EE';

  const isSaving =
    createMutation.isPending ||
    updateMutation.isPending;

  const isUploading =
    coverUploading || bannerUploading;

  const isBusy = isSaving || isUploading;

  useEffect(() => {
    const dialog = dialogRef.current;

    dialog?.showModal();

    return () => {
      dialog?.close();
    };
  }, []);

  async function onSubmit(
    values: AdminGameFormValues,
  ) {
    if (isBusy || submitLock.current) {
      return;
    }

    submitLock.current = true;
    setErrorMessage('');

    const input: AdminGameFields = {
      title: values.title,
      description: values.description,
      price: parseGamePrice(values.price),
      categoryId: values.categoryId,
      developer: values.developer || null,
      publisher: values.publisher || null,
      releaseDate: values.releaseDate || null,
      imageUrl: values.imageUrl,
      bannerUrl: values.bannerUrl || null,
      accentColor: values.accentColor.toUpperCase(),
      isFeatured: values.isFeatured,
      isActive: values.isActive,
    };

    try {
      const result = game
        ? await updateMutation.mutateAsync({
            gameId: game.id,
            input,
          })
        : await createMutation.mutateAsync({
            ...input,
            stock: Number(values.stock),
          });

      onSuccess(result.game);
    } catch (error) {
      setErrorMessage(
        getApiErrorMessage(
          error,
          'Não foi possível salvar o jogo.',
        ),
      );
    } finally {
      submitLock.current = false;
    }
  }

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="admin-game-form-title"
      onCancel={(event) => {
        event.preventDefault();

        if (!isBusy) {
          onClose();
        }
      }}
      className="fixed inset-0 m-auto max-h-[92vh] w-[calc(100%-2rem)] max-w-4xl overflow-y-auto rounded-2xl border border-border bg-background text-text-primary shadow-2xl backdrop:bg-black/75 backdrop:backdrop-blur-sm"
    >
      <div className="sticky top-0 z-20 flex items-center justify-between gap-4 border-b border-border bg-background p-5 sm:p-6">
        <div className="flex items-center gap-4">
          <div className="rounded-xl bg-primary/10 p-3 text-primary">
            <Gamepad2
              size={26}
              aria-hidden="true"
            />
          </div>

          <div>
            <h2
              id="admin-game-form-title"
              className="text-xl font-bold sm:text-2xl"
            >
              {isEditing
                ? 'Editar jogo'
                : 'Cadastrar novo jogo'}
            </h2>

            <p className="mt-1 text-sm text-text-muted">
              {isEditing
                ? game?.title
                : 'Adicione um novo título ao catálogo.'}
            </p>
          </div>
        </div>

        <button
          type="button"
          aria-label="Fechar formulário"
          disabled={isBusy}
          onClick={onClose}
          className="rounded-lg p-2 text-text-muted hover:bg-elevated hover:text-text-primary disabled:opacity-50"
        >
          <X size={22} aria-hidden="true" />
        </button>
      </div>

      <form
        noValidate
        onSubmit={(event) => {
            void handleSubmit(onSubmit)(event);
        }}
        className="space-y-6 p-5 sm:p-6"
        >
        <fieldset
          disabled={isSaving}
          className="min-w-0 space-y-6"
        >
          <section className={sectionClass}>
            <div>
              <h3 className="text-lg font-bold">
                Informações gerais
              </h3>

              <p className="mt-1 text-sm text-text-muted">
                Dados que serão exibidos na loja.
              </p>
            </div>

            <div>
              <label
                htmlFor="admin-game-title"
                className={labelClass}
              >
                Título *
              </label>

              <input
                id="admin-game-title"
                {...register('title')}
                maxLength={150}
                placeholder="Ex.: Grand Theft Auto VI"
                className={fieldClass}
              />

              <FieldError
                message={errors.title?.message}
              />
            </div>

            <div>
              <label
                htmlFor="admin-game-description"
                className={labelClass}
              >
                Descrição *
              </label>

              <textarea
                id="admin-game-description"
                {...register('description')}
                rows={5}
                maxLength={5000}
                placeholder="Descreva o jogo..."
                className={`${fieldClass} resize-y`}
              />

              <FieldError
                message={errors.description?.message}
              />
            </div>

            <div className="grid gap-5 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="admin-game-category"
                  className={labelClass}
                >
                  Categoria *
                </label>

                <select
                  id="admin-game-category"
                  {...register('categoryId')}
                  disabled={categoriesQuery.isPending}
                  className={fieldClass}
                >
                  <option value="">
                    {categoriesQuery.isPending
                      ? 'Carregando categorias...'
                      : 'Selecione uma categoria'}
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

                <FieldError
                  message={errors.categoryId?.message}
                />

                {categoriesQuery.isError && (
                  <button
                    type="button"
                    onClick={() =>
                      void categoriesQuery.refetch()
                    }
                    className="mt-2 text-xs text-danger underline"
                  >
                    Falha ao carregar. Tentar novamente.
                  </button>
                )}
              </div>

              <div>
                <label
                  htmlFor="admin-game-price"
                  className={labelClass}
                >
                  Preço (R$) *
                </label>

                <input
                  id="admin-game-price"
                  {...register('price')}
                  inputMode="decimal"
                  placeholder="149,90"
                  className={fieldClass}
                />

                <FieldError
                  message={errors.price?.message}
                />
              </div>

              <div>
                <label
                  htmlFor="admin-game-developer"
                  className={labelClass}
                >
                  Desenvolvedora
                </label>

                <input
                  id="admin-game-developer"
                  {...register('developer')}
                  maxLength={150}
                  placeholder="Ex.: Rockstar Games"
                  className={fieldClass}
                />

                <FieldError
                  message={errors.developer?.message}
                />
              </div>

              <div>
                <label
                  htmlFor="admin-game-publisher"
                  className={labelClass}
                >
                  Distribuidora
                </label>

                <input
                  id="admin-game-publisher"
                  {...register('publisher')}
                  maxLength={150}
                  className={fieldClass}
                />

                <FieldError
                  message={errors.publisher?.message}
                />
              </div>

              <div>
                <label
                  htmlFor="admin-game-release-date"
                  className={labelClass}
                >
                  Data de lançamento
                </label>

                <input
                  id="admin-game-release-date"
                  type="date"
                  {...register('releaseDate')}
                  className={`${fieldClass} scheme-dark`}
                />

                <FieldError
                  message={errors.releaseDate?.message}
                />
              </div>

              {!isEditing ? (
                <div>
                  <label
                    htmlFor="admin-game-stock"
                    className={labelClass}
                  >
                    Estoque inicial *
                  </label>

                  <input
                    id="admin-game-stock"
                    type="number"
                    min={0}
                    max={1_000_000}
                    step={1}
                    {...register('stock')}
                    className={fieldClass}
                  />

                  <FieldError
                    message={errors.stock?.message}
                  />
                </div>
              ) : (
                <div>
                  <p className={labelClass}>
                    Estoque atual
                  </p>

                  <div className="rounded-xl border border-border bg-background p-3">
                    <p className="font-semibold text-primary">
                      {game?.availableStock} disponíveis
                    </p>

                    <p className="mt-1 text-xs text-text-muted">
                      Utilize o gerenciamento de estoque
                      para alterar a quantidade.
                    </p>
                  </div>
                </div>
              )}
            </div>
          </section>

          <section className={sectionClass}>
            <div>
              <h3 className="text-lg font-bold">
                Identidade visual
              </h3>

              <p className="mt-1 text-sm text-text-muted">
                Personalize a apresentação do jogo.
              </p>
            </div>

            <div className="grid items-start gap-6 sm:grid-cols-[1fr_2fr]">
              <AdminImageUpload
                type="cover"
                value={imageUrl}
                disabled={isSaving}
                error={errors.imageUrl?.message}
                onUploadingChange={setCoverUploading}
                onChange={(url) =>
                  setValue('imageUrl', url, {
                    shouldValidate: true,
                    shouldDirty: true,
                  })
                }
              />

              <AdminImageUpload
                type="banner"
                value={bannerUrl}
                disabled={isSaving}
                error={errors.bannerUrl?.message}
                onUploadingChange={setBannerUploading}
                onChange={(url) =>
                  setValue('bannerUrl', url, {
                    shouldValidate: true,
                    shouldDirty: true,
                  })
                }
              />
            </div>

            <div className="border-t border-border pt-5">
              <label
                htmlFor="admin-game-accent-color"
                className={labelClass}
              >
                Cor do glow *
              </label>

              <p className="mb-4 text-xs text-text-muted">
                Escolha a cor de destaque utilizada
                nos efeitos visuais do jogo.
              </p>

              <div className="flex items-center gap-3">
                <input
                  type="color"
                  aria-label="Selecionar cor do glow"
                  value={validAccentColor}
                  onChange={(event) =>
                    setValue(
                      'accentColor',
                      event.target.value.toUpperCase(),
                      {
                        shouldValidate: true,
                        shouldDirty: true,
                      },
                    )
                  }
                  className="h-12 w-16 cursor-pointer rounded-lg border border-border bg-background p-1"
                />

                <input
                  id="admin-game-accent-color"
                  {...register('accentColor')}
                  maxLength={7}
                  placeholder="#22D3EE"
                  className={`${fieldClass} max-w-48 font-mono uppercase`}
                />
              </div>

              <FieldError
                message={errors.accentColor?.message}
              />

              <div
                className="mt-5 flex min-h-28 items-center justify-center rounded-xl border bg-background p-6"
                style={{
                  borderColor: `${validAccentColor}80`,
                  boxShadow: `inset 0 0 35px ${validAccentColor}18, 0 0 25px ${validAccentColor}25`,
                }}
              >
                <span
                  className="font-bold"
                  style={{
                    color: validAccentColor,
                    textShadow: `0 0 15px ${validAccentColor}80`,
                  }}
                >
                  Prévia do efeito glow
                </span>
              </div>
            </div>
          </section>

          <section className={sectionClass}>
            <h3 className="text-lg font-bold">
              Publicação
            </h3>

            <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-border bg-background p-4">
              <input
                type="checkbox"
                {...register('isActive')}
                className="mt-1 h-4 w-4 accent-primary"
              />

              <div>
                <p className="text-sm font-semibold">
                  Publicar na loja
                </p>

                <p className="mt-1 text-xs text-text-muted">
                  Disponibiliza o jogo no catálogo público.
                </p>
              </div>
            </label>

            <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-border bg-background p-4">
              <input
                type="checkbox"
                {...register('isFeatured')}
                className="mt-1 h-4 w-4 accent-primary"
              />

              <div>
                <p className="text-sm font-semibold">
                  Exibir nos destaques
                </p>

                <p className="mt-1 text-xs text-text-muted">
                  Inclui o jogo no carrossel de
                  destaques quando estiver publicado.
                </p>
              </div>
            </label>
          </section>
        </fieldset>

        {errorMessage && (
          <div
            role="alert"
            className="flex items-start gap-3 rounded-xl border border-danger/30 bg-danger/5 p-4 text-sm text-danger"
          >
            <AlertTriangle
              size={20}
              className="shrink-0"
              aria-hidden="true"
            />

            {errorMessage}
          </div>
        )}

        {Object.keys(errors).length > 0 && (
          <p role="alert" className="text-sm text-danger">
            Revise os campos destacados antes de salvar.
          </p>
        )}

        <div className="flex flex-wrap justify-end gap-3 border-t border-border pt-5">
          <button
            type="button"
            disabled={isBusy}
            onClick={onClose}
            className="rounded-xl border border-border px-5 py-3 text-sm font-medium text-text-secondary hover:bg-elevated disabled:opacity-50"
          >
            Cancelar
          </button>

          <button
            type="submit"
            disabled={
              isBusy ||
              categoriesQuery.isPending ||
              categoriesQuery.isError
            }
            className="inline-flex items-center gap-2 rounded-xl bg-primary px-5 py-3 text-sm font-bold text-background hover:brightness-110 disabled:opacity-50"
          >
            {isSaving ? (
              <LoaderCircle
                size={18}
                className="animate-spin"
                aria-hidden="true"
              />
            ) : (
              <Save size={18} aria-hidden="true" />
            )}

            {isSaving
              ? 'Salvando...'
              : isUploading
                ? 'Aguardando imagens...'
                : isEditing
                  ? 'Salvar alterações'
                  : 'Cadastrar jogo'}
          </button>
        </div>
      </form>
    </dialog>
  );
}