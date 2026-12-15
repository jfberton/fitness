export type CurrencyCode = 'MXN' | 'USD' | 'ARS' | 'EUR' | 'COP' | 'CLP';
export type BillingCycle = 'one_time' | 'weekly' | 'monthly' | 'package';
export type ExternalPaymentMethod = 'cash' | 'bank_transfer';
export type PaymentMethod = ExternalPaymentMethod | 'gateway';
export type PaymentStatus = 'pending' | 'recorded' | 'completed' | 'failed' | 'refunded';

export interface ProfessionalServiceItem {
  id: string;
  professionalId: string;
  discipline: 'training' | 'nutrition';
  title: string;
  description: string | null;
  priceMinorUnits: number;
  currencyCode: string;
  billingCycle: BillingCycle;
  isActive: boolean;
}

export interface PaymentRecordItem {
  id: string;
  clientId: string;
  clientName?: string;
  professionalId: string;
  professionalName?: string;
  serviceId: string | null;
  serviceTitle?: string | null;
  paymentMethod: PaymentMethod;
  status: PaymentStatus;
  currencyCode: string;
  amountMinorUnits: number;
  platformFeeMinor: number;
  netAmountMinor: number;
  idempotencyKey: string;
  externalReference: string | null;
  paidAt: string;
  notes: string | null;
}

export interface CurrencySummary {
  currencyCode: string;
  totalGrossMinor: number;
  totalPlatformFeeMinor: number;
  totalNetMinor: number;
  count: number;
}

export interface ActiveCounterpartyOption {
  id: string;
  name: string;
  discipline?: 'training' | 'nutrition';
}
