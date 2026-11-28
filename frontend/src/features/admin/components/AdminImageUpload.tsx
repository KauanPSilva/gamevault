import {
  useId,
  useRef,
  type ChangeEvent,
} from 'react';

import {
  ImagePlus,
  Upload,
  Trash2,
  LoaderCircle,
  AlertTriangle,
} from 'lucide-react';

import { useState } from 'react';

import { GameImage } from '../../../components/games/GameImage';

import { useUploadGameImage } from '../admin-games.hooks';

import {
  MAX_GAME_IMAGE_SIZE,
  ALLOWED_GAME_IMAGE_TYPES,
} from '../admin-games.schema';

import { getApiErrorMessage } from '../../../utils/api-error';

import type { GameImageType } from '../../../types/admin';

interface AdminImageUploadProps {
  type: GameImageType;
  value: string;
  onChange: (url: string) => void;
  onUploadingChange: (uploading: boolean) => void;
  disabled?: boolean;
  error?: string;
}

export function AdminImageUpload({
  type,
  value,
  onChange,
  onUploadingChange,
  disabled = false,
  error,
}: AdminImageUploadProps) {
  const inputId = useId();

  const inputRef = useRef<HTMLInputElement>(null);

  const uploadLock = useRef(false);

  const [uploadError, setUploadError] =
    useState('');

  const mutation = useUploadGameImage();

  const isCover = type === 'cover';

  const label = isCover
    ? 'Capa do jogo'
    : 'Banner do jogo';

  const dimensions = isCover
    ? '600 × 900 px'
    : '1920 × 1080 px';

  const isDisabled =
    disabled || mutation.isPending;

  async function handleFileChange(
    event: ChangeEvent<HTMLInputElement>,
  ) {
    const file = event.target.files?.[0];

    event.target.value = '';

    if (!file || uploadLock.current || disabled) {
      return;
    }

    setUploadError('');

    if (
      !ALLOWED_GAME_IMAGE_TYPES.includes(file.type)
    ) {
      setUploadError(
        'Selecione uma imagem JPEG, PNG ou WebP.',
      );

      return;
    }

    if (file.size > MAX_GAME_IMAGE_SIZE) {
      setUploadError(
        'A imagem deve possuir no máximo 5 MB.',
      );

      return;
    }

    uploadLock.current = true;
    onUploadingChange(true);

    try {
      const result = await mutation.mutateAsync({
        type,
        file,
      });

      onChange(result.image.url);
    } catch (uploadError) {
      setUploadError(
        getApiErrorMessage(
          uploadError,
          'Não foi possível enviar a imagem.',
        ),
      );
    } finally {
      uploadLock.current = false;
      onUploadingChange(false);
    }
  }

  const displayedError = uploadError || error;

  return (
    <div className="min-w-0 space-y-3">
      <div>
        <label
          htmlFor={inputId}
          className="block text-sm font-semibold text-text-primary"
        >
          {label}

          {isCover && (
            <span className="ml-1 text-danger">
              *
            </span>
          )}
        </label>

        <p className="mt-1 text-xs text-text-muted">
          Resolução recomendada: {dimensions}
        </p>
      </div>

      <input
        ref={inputRef}
        id={inputId}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        disabled={isDisabled}
        onChange={handleFileChange}
        className="sr-only"
      />

      <div
        className={`relative overflow-hidden rounded-xl border border-dashed border-border bg-background ${
          isCover
            ? 'aspect-[2/3] max-w-64'
            : 'aspect-video'
        }`}
      >
        {value ? (
          <GameImage
            src={value}
            alt={`Prévia: ${label}`}
            className="h-full w-full object-cover"
          />
        ) : (
          <button
            type="button"
            disabled={isDisabled}
            onClick={() =>
              inputRef.current?.click()
            }
            className="flex h-full w-full flex-col items-center justify-center gap-3 p-4 text-text-muted transition-colors hover:bg-primary/5 hover:text-primary disabled:opacity-50"
          >
            <ImagePlus
              size={36}
              aria-hidden="true"
            />

            <span className="text-center text-sm font-medium">
              Selecionar imagem
            </span>

            <span className="text-xs">
              JPEG, PNG ou WebP
            </span>
          </button>
        )}

        {mutation.isPending && (
          <div
            role="status"
            className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-black/75 text-white"
          >
            <LoaderCircle
              size={32}
              className="animate-spin text-primary"
              aria-hidden="true"
            />

            <span className="text-sm">
              Processando imagem...
            </span>
          </div>
        )}
      </div>

      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          disabled={isDisabled}
          onClick={() =>
            inputRef.current?.click()
          }
          className="inline-flex items-center gap-2 rounded-lg border border-border px-3 py-2 text-xs font-medium text-text-secondary hover:border-primary hover:text-primary disabled:opacity-50"
        >
          <Upload size={15} aria-hidden="true" />

          {value
            ? 'Substituir imagem'
            : 'Enviar imagem'}
        </button>

        {value && (
          <button
            type="button"
            disabled={isDisabled}
            onClick={() => {
              setUploadError('');
              onChange('');
            }}
            className="inline-flex items-center gap-2 rounded-lg border border-danger/30 px-3 py-2 text-xs font-medium text-danger hover:bg-danger/10 disabled:opacity-50"
          >
            <Trash2
              size={15}
              aria-hidden="true"
            />

            Remover
          </button>
        )}
      </div>

      <p className="text-xs text-text-muted">
        Até 5 MB. Conversão automática para WebP.
      </p>

      {displayedError && (
        <p
          role="alert"
          className="flex items-start gap-2 text-xs text-danger"
        >
          <AlertTriangle
            size={16}
            className="shrink-0"
            aria-hidden="true"
          />

          {displayedError}
        </p>
      )}
    </div>
  );
}