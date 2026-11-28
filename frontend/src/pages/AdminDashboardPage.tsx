import { useState } from 'react';

import {
  ShieldCheck,
  CreditCard,
  Gamepad2,
} from 'lucide-react';

import { AdminGatewaysPanel } from '../features/admin/components/AdminGatewaysPanel';

import { AdminGamesPanel } from '../features/admin/components/AdminGamesPanel';

type AdminTab = 'gateways' | 'games';

export function AdminDashboardPage() {
  const [activeTab, setActiveTab] =
    useState<AdminTab>('gateways');

  function tabClass(tab: AdminTab) {
    return `inline-flex items-center justify-center gap-2 rounded-xl border px-5 py-3 text-sm font-semibold transition-colors ${
      activeTab === tab
        ? 'border-primary/30 bg-primary/10 text-primary'
        : 'border-transparent text-text-muted hover:bg-elevated hover:text-text-primary'
    }`;
  }

  return (
    <section className="mx-auto w-full max-w-7xl px-5 py-10 lg:px-10 lg:py-14">
      <header className="mb-8">
        <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary/10 px-3 py-1.5 text-xs font-semibold text-primary">
          <ShieldCheck
            size={16}
            aria-hidden="true"
          />

          Área administrativa
        </div>

        <h1 className="text-3xl font-bold tracking-tight text-text-primary sm:text-4xl">
          Painel administrativo
        </h1>

        <p className="mt-3 max-w-2xl text-sm leading-relaxed text-text-muted sm:text-base">
          Gerencie as integrações de pagamento,
          o catálogo de jogos e o estoque do
          GameVault.
        </p>
      </header>

      <nav
        aria-label="Seções administrativas"
        className="mb-8 grid grid-cols-2 gap-2 rounded-2xl border border-border bg-surface p-2 sm:flex"
      >
        <button
          type="button"
          aria-pressed={activeTab === 'gateways'}
          className={tabClass('gateways')}
          onClick={() => setActiveTab('gateways')}
        >
          <CreditCard size={18} aria-hidden="true" />
          Gateways
        </button>

        <button
          type="button"
          aria-pressed={activeTab === 'games'}
          className={tabClass('games')}
          onClick={() => setActiveTab('games')}
        >
          <Gamepad2 size={18} aria-hidden="true" />
          Jogos
        </button>
      </nav>

      {activeTab === 'gateways' ? (
        <AdminGatewaysPanel />
      ) : (
        <AdminGamesPanel />
      )}
    </section>
  );
}