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
  AdminGameStockModal,
} from '../../../features/admin/components/AdminGameStockModal';

import type { AdminGame } from '../../../types/admin';

import { gtaGame } from '../../fixtures/games.fixture';

const mocks = vi.hoisted(() => ({
  updateStock: vi.fn(),
  isPending: false,
}));

vi.mock(
  '../../../features/admin/admin-games.hooks',
  () => ({
    useUpdateAdminGameStock: () => ({
      mutateAsync: mocks.updateStock,
      isPending: mocks.isPending,
    }),
  }),
);

const existingGame: AdminGame = {
  ...gtaGame,
  categoryId: gtaGame.category.id,
  isActive: true,
  stock: 50,
  reservedStock: 5,
  availableStock: 45,
  stockStatus: 'available',
  updatedAt: '2026-11-28T12:00:00.000Z',
};

function renderModal(
  game: AdminGame = existingGame,
) {
  const onClose = vi.fn();
  const onSuccess = vi.fn();

  render(
    <AdminGameStockModal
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

async function changeStock(
  user: ReturnType<typeof userEvent.setup>,
  value: string,
) {
  const input = screen.getByLabelText(
    'Novo estoque total',
  );

  await user.clear(input);

  if (value !== '') {
    await user.type(input, value);
  }
}

describe('AdminGameStockModal', () => {
  beforeEach(() => {
    vi.resetAllMocks();

    mocks.isPending = false;

    HTMLDialogElement.prototype.showModal = function () {
      this.setAttribute('open', '');
    };

    HTMLDialogElement.prototype.close = function () {
      this.removeAttribute('open');
    };

    mocks.updateStock.mockResolvedValue({
      game: existingGame,
    });
  });

  it('should display current inventory information', () => {
    renderModal();

    expect(
      screen.getByRole('heading', {
        name: 'Gerenciar estoque',
      }),
    ).toBeInTheDocument();

    expect(
      screen.getByText(existingGame.title),
    ).toBeInTheDocument();

    expect(
      screen.getByLabelText('Novo estoque total'),
    ).toHaveValue(50);

    expect(
      screen.getByText('Quantidade mínima: 5'),
    ).toBeInTheDocument();

    expect(
      screen.getByText('45'),
    ).toBeInTheDocument();
  });

  it('should calculate available stock dynamically', async () => {
    const user = userEvent.setup();

    renderModal();

    await changeStock(user, '30');

    expect(
      screen.getByText('25'),
    ).toBeInTheDocument();
  });

  it('should submit a valid stock quantity', async () => {
    const user = userEvent.setup();

    const { onSuccess } = renderModal();

    await changeStock(user, '100');

    await user.click(
      screen.getByRole('button', {
        name: 'Salvar estoque',
      }),
    );

    await waitFor(() => {
      expect(mocks.updateStock).toHaveBeenCalledWith({
        gameId: existingGame.id,
        input: {
          stock: 100,
        },
      });

      expect(onSuccess).toHaveBeenCalledTimes(1);
    });
  });

  it.each([
    '',
    '0',
    '4',
    '-1',
    '5.5',
    '1000001',
  ])(
    'should reject an invalid stock quantity: %s',
    async (quantity) => {
      const user = userEvent.setup();

      renderModal();

      await changeStock(user, quantity);

      expect(
        screen.getByRole('button', {
          name: 'Salvar estoque',
        }),
      ).toBeDisabled();

      expect(
        mocks.updateStock,
      ).not.toHaveBeenCalled();
    },
  );

  it('should accept stock equal to reserved units', async () => {
    const user = userEvent.setup();

    renderModal();

    await changeStock(user, '5');

    expect(
      screen.getByText('0'),
    ).toBeInTheDocument();

    expect(
      screen.getByRole('button', {
        name: 'Salvar estoque',
      }),
    ).toBeEnabled();

    await user.click(
      screen.getByRole('button', {
        name: 'Salvar estoque',
      }),
    );

    await waitFor(() => {
      expect(mocks.updateStock).toHaveBeenCalledWith({
        gameId: existingGame.id,
        input: {
          stock: 5,
        },
      });
    });
  });

  it('should accept zero stock when no units are reserved', async () => {
    const user = userEvent.setup();

    renderModal({
      ...existingGame,
      reservedStock: 0,
      availableStock: 50,
    });

    await changeStock(user, '0');

    expect(
      screen.getByRole('button', {
        name: 'Salvar estoque',
      }),
    ).toBeEnabled();

    await user.click(
      screen.getByRole('button', {
        name: 'Salvar estoque',
      }),
    );

    await waitFor(() => {
      expect(mocks.updateStock).toHaveBeenCalledWith({
        gameId: existingGame.id,
        input: {
          stock: 0,
        },
      });
    });
  });

  it('should accept the maximum stock quantity', async () => {
    const user = userEvent.setup();

    renderModal();

    await changeStock(user, '1000000');

    expect(
      screen.getByRole('button', {
        name: 'Salvar estoque',
      }),
    ).toBeEnabled();
  });

  it('should display an error when updating stock fails', async () => {
    const user = userEvent.setup();

    mocks.updateStock.mockRejectedValueOnce(
      new Error('Request failed'),
    );

    const { onSuccess } = renderModal();

    await user.click(
      screen.getByRole('button', {
        name: 'Salvar estoque',
      }),
    );

    expect(
      await screen.findByRole('alert'),
    ).toHaveTextContent(
      'Não foi possível atualizar o estoque.',
    );

    expect(onSuccess).not.toHaveBeenCalled();
  });

  it('should disable controls while saving', () => {
    mocks.isPending = true;

    renderModal();

    expect(
      screen.getByLabelText('Novo estoque total'),
    ).toBeDisabled();

    expect(
      screen.getByRole('button', {
        name: 'Salvar estoque',
      }),
    ).toBeDisabled();

    expect(
      screen.getByRole('button', {
        name: 'Cancelar',
      }),
    ).toBeDisabled();

    expect(
      screen.getByRole('button', {
        name: 'Fechar',
      }),
    ).toBeDisabled();
  });

  it('should close without updating stock when cancelled', async () => {
    const user = userEvent.setup();

    const { onClose } = renderModal();

    await user.click(
      screen.getByRole('button', {
        name: 'Cancelar',
      }),
    );

    expect(onClose).toHaveBeenCalledTimes(1);

    expect(
      mocks.updateStock,
    ).not.toHaveBeenCalled();
  });
});