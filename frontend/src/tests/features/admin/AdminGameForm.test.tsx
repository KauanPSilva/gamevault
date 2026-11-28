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
  AdminGameForm,
} from '../../../features/admin/components/AdminGameForm';

import type { AdminGame } from '../../../types/admin';

import { gtaGame } from '../../fixtures/games.fixture';

const categoryId =
  '550e8400-e29b-41d4-a716-446655440000';

const coverUrl = '/uploads/games/cover.webp';

const mocks = vi.hoisted(() => ({
  createGame: vi.fn(),
  updateGame: vi.fn(),
  refetchCategories: vi.fn(),
}));

vi.mock(
  '../../../features/admin/admin-games.hooks',
  () => ({
    useCreateAdminGame: () => ({
      mutateAsync: mocks.createGame,
      isPending: false,
    }),

    useUpdateAdminGame: () => ({
      mutateAsync: mocks.updateGame,
      isPending: false,
    }),
  }),
);

vi.mock(
  '../../../features/catalog/catalog.hooks',
  () => ({
    useCategories: () => ({
      data: {
        categories: [
          {
            id: categoryId,
            name: 'Ação',
            slug: 'action',
            gameCount: 1,
          },
        ],
      },
      isPending: false,
      isError: false,
      refetch: mocks.refetchCategories,
    }),
  }),
);

vi.mock(
  '../../../features/admin/components/AdminImageUpload',
  () => ({
    AdminImageUpload: ({
      type,
      onChange,
    }: {
      type: 'cover' | 'banner';
      onChange: (url: string) => void;
    }) => (
      <button
        type="button"
        onClick={() =>
          onChange(`/uploads/games/${type}.webp`)
        }
      >
        Selecionar {type}
      </button>
    ),
  }),
);

const existingGame: AdminGame = {
  ...gtaGame,
  title: 'GameVault Adventure',
  description: 'An adventure game for testing.',
  price: 14990,
  categoryId,
  category: {
    id: categoryId,
    name: 'Ação',
    slug: 'action',
  },
  imageUrl: coverUrl,
  bannerUrl: null,
  accentColor: '#22D3EE',
  developer: null,
  publisher: null,
  releaseDate: null,
  isActive: true,
  isFeatured: false,
  stock: 50,
  reservedStock: 5,
  availableStock: 45,
  stockStatus: 'available',
  updatedAt: '2026-11-28T12:00:00.000Z',
};

function renderForm(game?: AdminGame) {
  const onClose = vi.fn();
  const onSuccess = vi.fn();

  render(
    <AdminGameForm
      game={game}
      onClose={onClose}
      onSuccess={onSuccess}
    />,
  );

  return {
    onClose,
    onSuccess,
  };
}

async function fillValidForm(
  user: ReturnType<typeof userEvent.setup>,
) {
  await user.type(
    screen.getByLabelText(/^Título/i),
    'GameVault Adventure',
  );

  await user.type(
    screen.getByLabelText(/^Descrição/i),
    'An adventure game for testing.',
  );

  await user.selectOptions(
    screen.getByLabelText(/^Categoria/i),
    categoryId,
  );

  await user.type(
    screen.getByLabelText(/^Preço/i),
    '149,90',
  );

  await user.click(
    screen.getByRole('button', {
      name: 'Selecionar cover',
    }),
  );
}

describe('AdminGameForm', () => {
  beforeEach(() => {
    vi.resetAllMocks();

    HTMLDialogElement.prototype.showModal = function () {
      this.setAttribute('open', '');
    };

    HTMLDialogElement.prototype.close = function () {
      this.removeAttribute('open');
    };

    mocks.createGame.mockResolvedValue({
      game: existingGame,
    });

    mocks.updateGame.mockResolvedValue({
      game: existingGame,
    });
  });

  it('should display the game creation form', () => {
    renderForm();

    expect(
      screen.getByRole('heading', {
        name: 'Cadastrar novo jogo',
      }),
    ).toBeInTheDocument();

    expect(
      screen.getByLabelText(/^Estoque inicial/i),
    ).toHaveValue(50);
  });

  it('should create a game with valid data', async () => {
    const user = userEvent.setup();

    const { onSuccess } = renderForm();

    await fillValidForm(user);

    await user.click(
      screen.getByRole('button', {
        name: 'Cadastrar jogo',
      }),
    );

    await waitFor(() => {
      expect(mocks.createGame).toHaveBeenCalledWith({
        title: 'GameVault Adventure',
        description: 'An adventure game for testing.',
        price: 14990,
        categoryId,
        developer: null,
        publisher: null,
        releaseDate: null,
        imageUrl: coverUrl,
        bannerUrl: null,
        accentColor: '#22D3EE',
        isFeatured: false,
        isActive: true,
        stock: 50,
      });
    });

    expect(onSuccess).toHaveBeenCalledWith(
      existingGame,
    );

    expect(mocks.updateGame).not.toHaveBeenCalled();
  });

  it('should submit a custom initial stock', async () => {
    const user = userEvent.setup();

    renderForm();

    await fillValidForm(user);

    const stockInput = screen.getByLabelText(
      /^Estoque inicial/i,
    );

    await user.clear(stockInput);
    await user.type(stockInput, '25');

    await user.click(
      screen.getByRole('button', {
        name: 'Cadastrar jogo',
      }),
    );

    await waitFor(() => {
      expect(mocks.createGame).toHaveBeenCalledWith(
        expect.objectContaining({
          stock: 25,
        }),
      );
    });
  });

  it('should populate existing game data when editing', () => {
    renderForm(existingGame);

    expect(
      screen.getByRole('heading', {
        name: 'Editar jogo',
      }),
    ).toBeInTheDocument();

    expect(
      screen.getByLabelText(/^Título/i),
    ).toHaveValue(existingGame.title);

    expect(
      screen.getByLabelText(/^Preço/i),
    ).toHaveValue('149,90');

    expect(
      screen.getByLabelText(/^Categoria/i),
    ).toHaveValue(categoryId);

    expect(
      screen.getByText('45 disponíveis'),
    ).toBeInTheDocument();
  });

  it('should not allow changing stock through the edit form', () => {
    renderForm(existingGame);

    expect(
      screen.queryByLabelText(/^Estoque inicial/i),
    ).not.toBeInTheDocument();

    expect(
      screen.getByText(
        /Utilize o gerenciamento de estoque/i,
      ),
    ).toBeInTheDocument();
  });

  it('should update a game without submitting stock', async () => {
    const user = userEvent.setup();

    const { onSuccess } = renderForm(existingGame);

    const titleInput = screen.getByLabelText(
      /^Título/i,
    );

    await user.clear(titleInput);

    await user.type(
      titleInput,
      'GameVault Adventure II',
    );

    await user.click(
      screen.getByRole('button', {
        name: 'Salvar alterações',
      }),
    );

    await waitFor(() => {
      expect(mocks.updateGame).toHaveBeenCalledWith({
        gameId: existingGame.id,
        input: expect.objectContaining({
          title: 'GameVault Adventure II',
          price: 14990,
        }),
      });
    });

    const submittedInput =
      mocks.updateGame.mock.calls[0][0].input;

    expect(submittedInput).not.toHaveProperty('stock');

    expect(submittedInput).not.toHaveProperty(
      'reservedStock',
    );

    expect(mocks.createGame).not.toHaveBeenCalled();

    expect(onSuccess).toHaveBeenCalledWith(
      existingGame,
    );
  });

  it('should reject an incomplete form', async () => {
    const user = userEvent.setup();

    renderForm();

    await user.click(
      screen.getByRole('button', {
        name: 'Cadastrar jogo',
      }),
    );

    expect(
      await screen.findByText(
        'Revise os campos destacados antes de salvar.',
      ),
    ).toBeInTheDocument();

    expect(mocks.createGame).not.toHaveBeenCalled();
  });

  it('should display an error when creation fails', async () => {
    const user = userEvent.setup();

    mocks.createGame.mockRejectedValueOnce(
      new Error('Request failed'),
    );

    const { onSuccess } = renderForm();

    await fillValidForm(user);

    await user.click(
      screen.getByRole('button', {
        name: 'Cadastrar jogo',
      }),
    );

    expect(
      await screen.findByText(
        'Não foi possível salvar o jogo.',
      ),
    ).toBeInTheDocument();

    expect(onSuccess).not.toHaveBeenCalled();
  });

  it('should close the form when cancelled', async () => {
    const user = userEvent.setup();

    const { onClose } = renderForm();

    await user.click(
      screen.getByRole('button', {
        name: 'Cancelar',
      }),
    );

    expect(onClose).toHaveBeenCalledTimes(1);

    expect(mocks.createGame).not.toHaveBeenCalled();
    expect(mocks.updateGame).not.toHaveBeenCalled();
  });
});