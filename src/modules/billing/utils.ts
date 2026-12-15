import type {
  BillingCycle,
  CurrencyCode,
  CurrencySummary,
  PaymentMethod,
  PaymentRecordItem,
  PaymentStatus,
} from './types';

export const SUPPORTED_CURRENCIES: Array<{ code: CurrencyCode; label: string }> = [
  { code: 'MXN', label: 'MXN ($ Peso Mexicano)' },
  { code: 'USD', label: 'USD ($ Dólar)' },
  { code: 'ARS', label: 'ARS ($ Peso Argentino)' },
  { code: 'EUR', label: 'EUR (€ Euro)' },
  { code: 'COP', label: 'COP ($ Peso Colombiano)' },
  { code: 'CLP', label: 'CLP ($ Peso Chileno)' },
];

export const BILLING_CYCLE_LABELS: Record<BillingCycle, string> = {
  one_time: 'Pago único',
  weekly: 'Semanal',
  monthly: 'Mensual',
  package: 'Paquete',
};

export const PAYMENT_METHOD_LABELS: Record<PaymentMethod, string> = {
  cash: 'Efectivo',
  bank_transfer: 'Transferencia bancaria',
  gateway: 'Pasarela integrada',
};

export const PAYMENT_STATUS_LABELS: Record<PaymentStatus, string> = {
  pending: 'Pendiente de confirmar',
  recorded: 'Registrado',
  completed: 'Completado',
  failed: 'Rechazado',
  refunded: 'Reembolsado',
};

/**
 * Convierte un monto decimal ingresado en texto (ej. "1250.50") a unidades mínimas enteras (centavos)
 * sin errores de aritmética binaria de punto flotante.
 */
export function toMinorUnits(rawAmount: string): number {
  const normalized = rawAmount.trim().replace(/,/g, '.');
  if (!/^\d+(\.\d{1,2})?$/.test(normalized)) {
    return -1;
  }
  const [wholePart, fracPart = ''] = normalized.split('.');
  const paddedFrac = (fracPart + '00').slice(0, 2);
  return Number(wholePart) * 100 + Number(paddedFrac);
}

export function formatMinorUnits(amountMinor: number, currencyCode: string): string {
  const major = amountMinor / 100;
  try {
    return new Intl.NumberFormat('es-MX', {
      style: 'currency',
      currency: currencyCode || 'USD',
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(major);
  } catch {
    return `${major.toFixed(2)} ${currencyCode}`;
  }
}

export function summarizeByCurrency(payments: PaymentRecordItem[]): CurrencySummary[] {
  const map = new Map<string, CurrencySummary>();

  for (const p of payments) {
    if (p.status !== 'recorded' && p.status !== 'completed') continue;
    const existing = map.get(p.currencyCode);
    if (existing) {
      existing.totalGrossMinor += p.amountMinorUnits;
      existing.totalPlatformFeeMinor += p.platformFeeMinor;
      existing.totalNetMinor += p.netAmountMinor;
      existing.count += 1;
    } else {
      map.set(p.currencyCode, {
        currencyCode: p.currencyCode,
        totalGrossMinor: p.amountMinorUnits,
        totalPlatformFeeMinor: p.platformFeeMinor,
        totalNetMinor: p.netAmountMinor,
        count: 1,
      });
    }
  }

  return Array.from(map.values()).sort((a, b) =>
    a.currencyCode.localeCompare(b.currencyCode)
  );
}
