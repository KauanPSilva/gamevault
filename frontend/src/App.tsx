import { lazy } from 'react';

import {
  BrowserRouter,
  Routes,
  Route,
} from 'react-router-dom';

import { ThemeProvider } from './contexts/ThemeProvider';

import { MainLayout } from './components/layout/MainLayout';
import { ProtectedRoute } from './components/auth/ProtectedRoute';
import { AdminRoute } from './components/auth/AdminRoute';

import { StorePage } from './pages/StorePage';

const NotFoundPage = lazy(() =>
  import('./pages/NotFoundPage').then((module) => ({
    default: module.NotFoundPage,
  })),
);

const GameDetailsPage = lazy(() =>
  import('./pages/GameDetailsPage').then((module) => ({
    default: module.GameDetailsPage,
  })),
);

const LoginPage = lazy(() =>
  import('./pages/LoginPage').then((module) => ({
    default: module.LoginPage,
  })),
);

const RegisterPage = lazy(() =>
  import('./pages/RegisterPage').then((module) => ({
    default: module.RegisterPage,
  })),
);

const CartPage = lazy(() =>
  import('./pages/CartPage').then((module) => ({
    default: module.CartPage,
  })),
);

const CheckoutPage = lazy(() =>
  import('./pages/CheckoutPage').then((module) => ({
    default: module.CheckoutPage,
  })),
);

const LibraryPage = lazy(() =>
  import('./pages/LibraryPage').then((module) => ({
    default: module.LibraryPage,
  })),
);

const OrdersPage = lazy(() =>
  import('./pages/OrdersPage').then((module) => ({
    default: module.OrdersPage,
  })),
);

const AdminDashboardPage = lazy(() =>
  import('./pages/AdminDashboardPage').then((module) => ({
    default: module.AdminDashboardPage,
  })),
);

function App() {
  return (
    <ThemeProvider>
      <BrowserRouter>
        <Routes>
          <Route element={<MainLayout />}>
            <Route index element={<StorePage />} />

            <Route
              path="games/:slug"
              element={<GameDetailsPage />}
            />

            <Route
              path="login"
              element={<LoginPage />}
            />

            <Route
              path="register"
              element={<RegisterPage />}
            />

            <Route
              path="cart"
              element={<CartPage />}
            />

            <Route element={<ProtectedRoute />}>
              <Route
                path="checkout"
                element={<CheckoutPage />}
              />

              <Route
                path="library"
                element={<LibraryPage />}
              />

              <Route
                path="orders"
                element={<OrdersPage />}
              />

              <Route element={<AdminRoute />}>
                <Route
                  path="admin"
                  element={<AdminDashboardPage />}
                />
              </Route>
            </Route>

            <Route
              path="*"
              element={<NotFoundPage />}
            />
          </Route>
        </Routes>
      </BrowserRouter>
    </ThemeProvider>
  );
}

export default App;