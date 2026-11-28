import { Suspense } from 'react';
import { Outlet } from 'react-router-dom';

import { Header } from './Header';
import { Footer } from './Footer';
import { PageLoader } from '../ui/PageLoader';
import { ErrorBoundary } from '../ui/ErrorBoundary';

export function MainLayout() {
  return (
    <div className="ambient-glow flex min-h-screen flex-col">
      <Header />

      <main className="flex-1">
        <ErrorBoundary>
          <Suspense fallback={<PageLoader />}>
            <Outlet />
          </Suspense>
        </ErrorBoundary>
      </main>

      <Footer />
    </div>
  );
}