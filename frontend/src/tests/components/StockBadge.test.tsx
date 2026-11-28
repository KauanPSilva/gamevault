import { describe, it, expect } from 'vitest';

import {
  render,
  screen,
} from '@testing-library/react';

import {
  StockBadge,
} from '../../components/games/StockBadge';

describe('StockBadge', () => {
  it('should display available stock', () => {
    render(
      <StockBadge
        availableStock={50}
        stockStatus="available"
      />,
    );

    expect(
      screen.getByText('Disponível'),
    ).toBeInTheDocument();
  });

  it('should display available status above the low stock threshold', () => {
    render(
      <StockBadge
        availableStock={6}
        stockStatus="available"
      />,
    );

    expect(
      screen.getByText('Disponível'),
    ).toBeInTheDocument();
  });

  it.each([2, 3, 4, 5])(
    'should display a low stock warning for %i units',
    (quantity) => {
      render(
        <StockBadge
          availableStock={quantity}
          stockStatus="low"
        />,
      );

      expect(
        screen.getByText(
          `Últimas ${quantity} unidades`,
        ),
      ).toBeInTheDocument();
    },
  );

  it('should display a warning for the last unit', () => {
    render(
      <StockBadge
        availableStock={1}
        stockStatus="low"
      />,
    );

    expect(
      screen.getByText(/última unidade/i),
    ).toBeInTheDocument();
  });

  it('should display an out-of-stock status', () => {
    render(
      <StockBadge
        availableStock={0}
        stockStatus="out"
      />,
    );

    expect(
      screen.getByText('Esgotado'),
    ).toBeInTheDocument();
  });

  it('should support custom CSS classes', () => {
    render(
      <StockBadge
        availableStock={50}
        stockStatus="available"
        className="mt-5"
      />,
    );

    expect(
      screen.getByText('Disponível'),
    ).toHaveClass('mt-5');
  });
});