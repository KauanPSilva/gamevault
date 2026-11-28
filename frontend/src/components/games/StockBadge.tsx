import {
  CheckCircle2,
  AlertTriangle,
  PackageX,
} from 'lucide-react';

import type { GameStockStatus } from '../../types/game';

interface StockBadgeProps {
  availableStock: number;
  stockStatus: GameStockStatus;
  className?: string;
}

export function StockBadge({
  availableStock,
  stockStatus,
  className = '',
}: StockBadgeProps) {
  const config = {
    available: {
      label: 'Disponível',
      icon: CheckCircle2,
      style:
        'border-success/30 bg-success/10 text-success',
    },
    low: {
      label:
        availableStock === 1
          ? 'Última unidade'
          : `Últimas ${availableStock} unidades`,
      icon: AlertTriangle,
      style:
        'border-warning/30 bg-warning/10 text-warning',
    },
    out: {
      label: 'Esgotado',
      icon: PackageX,
      style:
        'border-danger/30 bg-danger/10 text-danger',
    },
  }[stockStatus];

  const Icon = config.icon;

  return (
    <span
      className={`inline-flex w-fit items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-semibold ${config.style} ${className}`}
    >
      <Icon size={14} aria-hidden="true" />
      {config.label}
    </span>
  );
}