import {
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from 'vitest';

import {
  render,
  screen,
  waitFor,
} from '@testing-library/react';

import userEvent from '@testing-library/user-event';

import {
  AdminImageUpload,
} from '../../../features/admin/components/AdminImageUpload';

import {
  MAX_GAME_IMAGE_SIZE,
} from '../../../features/admin/admin-games.schema';

import type {
  GameImageType,
} from '../../../types/admin';

const mocks = vi.hoisted(() => ({
  uploadImage: vi.fn(),
  isPending: false,
}));

vi.mock(
  '../../../features/admin/admin-games.hooks',
  () => ({
    useUploadGameImage: () => ({
      mutateAsync: mocks.uploadImage,
      isPending: mocks.isPending,
    }),
  }),
);

const uploadedUrl =
  '/uploads/games/uploaded-image.webp';

function renderUpload(
  options: {
    type?: GameImageType;
    value?: string;
    disabled?: boolean;
    error?: string;
  } = {},
) {
  const onChange = vi.fn();
  const onUploadingChange = vi.fn();

  render(
    <AdminImageUpload
      type={options.type ?? 'cover'}
      value={options.value ?? ''}
      disabled={options.disabled}
      error={options.error}
      onChange={onChange}
      onUploadingChange={onUploadingChange}
    />,
  );

  return {
    onChange,
    onUploadingChange,
  };
}

function createImage(
  type = 'image/png',
  size = 1024,
) {
  return new File(
    [new Uint8Array(size)],
    'game-image.png',
    { type },
  );
}

describe('AdminImageUpload', () => {
  beforeEach(() => {
    vi.resetAllMocks();

    mocks.isPending = false;

    mocks.uploadImage.mockResolvedValue({
      image: {
        url: uploadedUrl,
        type: 'cover',
        format: 'webp',
        width: 600,
        height: 900,
        size: 1024,
      },
    });
  });

  it('should display cover upload information', () => {
    renderUpload();

    expect(
      screen.getByLabelText(/^Capa do jogo/i),
    ).toBeInTheDocument();

    expect(
      screen.getByText(
        'Resolução recomendada: 600 × 900 px',
      ),
    ).toBeInTheDocument();
  });

  it('should display banner upload information', () => {
    renderUpload({
      type: 'banner',
    });

    expect(
      screen.getByLabelText(/^Banner do jogo/i),
    ).toBeInTheDocument();

    expect(
      screen.getByText(
        'Resolução recomendada: 1920 × 1080 px',
      ),
    ).toBeInTheDocument();
  });

  it.each([
    'image/jpeg',
    'image/png',
    'image/webp',
  ])(
    'should accept supported image format: %s',
    async (mimeType) => {
      const user = userEvent.setup();

      const { onChange } = renderUpload();

      const file = createImage(mimeType);

      await user.upload(
        screen.getByLabelText(/^Capa do jogo/i),
        file,
      );

      await waitFor(() => {
        expect(mocks.uploadImage).toHaveBeenCalledWith({
          type: 'cover',
          file,
        });

        expect(onChange).toHaveBeenCalledWith(
          uploadedUrl,
        );
      });
    },
  );

  it('should upload a banner using the correct image type', async () => {
    const user = userEvent.setup();

    renderUpload({
      type: 'banner',
    });

    const file = createImage();

    await user.upload(
      screen.getByLabelText(/^Banner do jogo/i),
      file,
    );

    await waitFor(() => {
      expect(mocks.uploadImage).toHaveBeenCalledWith({
        type: 'banner',
        file,
      });
    });
  });

  it('should reject unsupported image formats', async () => {
    const user = userEvent.setup({
      applyAccept: false,
    });

    const { onChange } = renderUpload();

    const file = new File(
      ['invalid image'],
      'image.gif',
      { type: 'image/gif' },
    );

    await user.upload(
      screen.getByLabelText(/^Capa do jogo/i),
      file,
    );

    expect(
      screen.getByRole('alert'),
    ).toHaveTextContent(
      'Selecione uma imagem JPEG, PNG ou WebP.',
    );

    expect(
      mocks.uploadImage,
    ).not.toHaveBeenCalled();

    expect(onChange).not.toHaveBeenCalled();
  });

  it('should reject images larger than 5 MB', async () => {
    const user = userEvent.setup();

    renderUpload();

    const file = createImage(
      'image/png',
      MAX_GAME_IMAGE_SIZE + 1,
    );

    await user.upload(
      screen.getByLabelText(/^Capa do jogo/i),
      file,
    );

    expect(
      screen.getByRole('alert'),
    ).toHaveTextContent(
      'A imagem deve possuir no máximo 5 MB.',
    );

    expect(
      mocks.uploadImage,
    ).not.toHaveBeenCalled();
  });

  it('should accept images at the maximum file size', async () => {
    const user = userEvent.setup();

    renderUpload();

    const file = createImage(
      'image/png',
      MAX_GAME_IMAGE_SIZE,
    );

    await user.upload(
      screen.getByLabelText(/^Capa do jogo/i),
      file,
    );

    await waitFor(() => {
      expect(mocks.uploadImage).toHaveBeenCalledWith({
        type: 'cover',
        file,
      });
    });
  });

  it('should notify the parent about upload progress', async () => {
    const user = userEvent.setup();

    const { onUploadingChange } = renderUpload();

    await user.upload(
      screen.getByLabelText(/^Capa do jogo/i),
      createImage(),
    );

    await waitFor(() => {
      expect(
        onUploadingChange,
      ).toHaveBeenNthCalledWith(1, true);

      expect(
        onUploadingChange,
      ).toHaveBeenNthCalledWith(2, false);
    });
  });

  it('should display an existing image preview', () => {
    renderUpload({
      value: uploadedUrl,
    });

    expect(
      screen.getByRole('img', {
        name: 'Prévia: Capa do jogo',
      }),
    ).toBeInTheDocument();

    expect(
      screen.getByRole('button', {
        name: 'Substituir imagem',
      }),
    ).toBeInTheDocument();
  });

  it('should remove the selected image', async () => {
    const user = userEvent.setup();

    const { onChange } = renderUpload({
      value: uploadedUrl,
    });

    await user.click(
      screen.getByRole('button', {
        name: 'Remover',
      }),
    );

    expect(onChange).toHaveBeenCalledWith('');
  });

  it('should display an error when upload fails', async () => {
    const user = userEvent.setup();

    mocks.uploadImage.mockRejectedValueOnce(
      new Error('Upload failed'),
    );

    const {
      onChange,
      onUploadingChange,
    } = renderUpload();

    await user.upload(
      screen.getByLabelText(/^Capa do jogo/i),
      createImage(),
    );

    expect(
      await screen.findByRole('alert'),
    ).toHaveTextContent(
      'Não foi possível enviar a imagem.',
    );

    expect(onChange).not.toHaveBeenCalled();

    expect(
      onUploadingChange,
    ).toHaveBeenLastCalledWith(false);
  });

  it('should disable controls while uploading', () => {
    mocks.isPending = true;

    renderUpload({
      value: uploadedUrl,
    });

    expect(
      screen.getByRole('status'),
    ).toHaveTextContent(
      'Processando imagem...',
    );

    expect(
      screen.getByLabelText(/^Capa do jogo/i),
    ).toBeDisabled();

    expect(
      screen.getByRole('button', {
        name: 'Substituir imagem',
      }),
    ).toBeDisabled();

    expect(
      screen.getByRole('button', {
        name: 'Remover',
      }),
    ).toBeDisabled();
  });

  it('should respect the disabled property', () => {
    renderUpload({
      disabled: true,
    });

    expect(
      screen.getByLabelText(/^Capa do jogo/i),
    ).toBeDisabled();

    expect(
        screen.getByRole('button', {
            name: /^Selecionar imagem/i,
        }),
    ).toBeDisabled();

    expect(
      screen.getByRole('button', {
        name: 'Enviar imagem',
      }),
    ).toBeDisabled();
  });

  it('should display validation errors from the parent form', () => {
    renderUpload({
      error: 'Selecione uma capa para o jogo.',
    });

    expect(
      screen.getByRole('alert'),
    ).toHaveTextContent(
      'Selecione uma capa para o jogo.',
    );
  });
});