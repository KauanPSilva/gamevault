import {
  describe,
  it,
  expect,
  vi,
  beforeEach,
  afterEach,
} from 'vitest';

import {
  render,
  screen,
} from '@testing-library/react';

import { ErrorBoundary } from '../../components/ui/ErrorBoundary';

function BrokenComponent(): never {
  throw new Error('Simulated rendering error');
}

describe('ErrorBoundary', () => {
  beforeEach(() => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('should render children when no error occurs', () => {
    render(
      <ErrorBoundary>
        <p>GameVault content</p>
      </ErrorBoundary>,
    );

    expect(
      screen.getByText('GameVault content'),
    ).toBeInTheDocument();
  });

  it('should not display the fallback when children render successfully', () => {
    render(
      <ErrorBoundary>
        <p>GameVault content</p>
      </ErrorBoundary>,
    );

    expect(
      screen.queryByRole('alert'),
    ).not.toBeInTheDocument();
  });

  it('should display the fallback when a child throws an error', () => {
    render(
      <ErrorBoundary>
        <BrokenComponent />
      </ErrorBoundary>,
    );

    expect(
      screen.getByRole('alert'),
    ).toBeInTheDocument();

    expect(
      screen.getByRole('heading', {
        name: 'Algo deu errado',
      }),
    ).toBeInTheDocument();
  });

  it('should provide a retry button after a rendering error', () => {
    render(
      <ErrorBoundary>
        <BrokenComponent />
      </ErrorBoundary>,
    );

    expect(
      screen.getByRole('button', {
        name: 'Tentar novamente',
      }),
    ).toBeEnabled();
  });

  it('should provide a link back to the store', () => {
    render(
      <ErrorBoundary>
        <BrokenComponent />
      </ErrorBoundary>,
    );

    expect(
      screen.getByRole('link', {
        name: 'Voltar à loja',
      }),
    ).toHaveAttribute('href', '/');
  });

  it('should not expose internal error details to the user', () => {
    render(
      <ErrorBoundary>
        <BrokenComponent />
      </ErrorBoundary>,
    );

    expect(
      screen.queryByText('Simulated rendering error'),
    ).not.toBeInTheDocument();
  });
});