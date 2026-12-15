'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import type { BillingCycle, ExternalPaymentMethod } from './types';
import { toMinorUnits } from './utils';

export interface BillingActionState {
  error?: string;
  message?: string;
}

export async function createProfessionalServiceAction(
  discipline: 'training' | 'nutrition',
  _prevState: BillingActionState,
  formData: FormData
): Promise<BillingActionState> {
  const title = String(formData.get('title') ?? '').trim();
  const description = String(formData.get('description') ?? '').trim() || null;
  const priceMajor = String(formData.get('priceMajor') ?? '').trim();
  const currencyCode = String(formData.get('currencyCode') ?? 'USD')
    .trim()
    .toUpperCase()
    .slice(0, 3);
  const billingCycle = (String(formData.get('billingCycle') ?? 'monthly').trim() ||
    'monthly') as BillingCycle;

  const priceMinorUnits = toMinorUnits(priceMajor);
  if (!title || priceMinorUnits < 0) {
    return { error: 'Ingresa un nombre de servicio y un monto válido (ej. 850 o 850.00).' };
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect('/login');

  const { error } = await supabase.from('professional_services').insert({
    professional_id: user.id,
    discipline,
    title,
    description,
    price_minor_units: priceMinorUnits,
    currency_code: currencyCode || 'USD',
    billing_cycle: billingCycle,
    is_active: true,
  });

  if (error) return { error: error.message };

  const target =
    discipline === 'training' ? '/app/trainer/payments' : '/app/nutritionist/payments';
  revalidatePath(target);
  return { message: 'Servicio y tarifa libre guardados.' };
}

export async function toggleServiceActiveAction(
  serviceId: string,
  nextActive: boolean,
  revalidateTarget: string
): Promise<void> {
  const supabase = await createClient();
  await supabase
    .from('professional_services')
    .update({ is_active: nextActive })
    .eq('id', serviceId);
  revalidatePath(revalidateTarget);
}

export async function deleteProfessionalServiceAction(
  serviceId: string,
  revalidateTarget: string
): Promise<void> {
  const supabase = await createClient();
  await supabase.from('professional_services').delete().eq('id', serviceId);
  revalidatePath(revalidateTarget);
}

export async function recordExternalPaymentAsProfessionalAction(
  discipline: 'training' | 'nutrition',
  _prevState: BillingActionState,
  formData: FormData
): Promise<BillingActionState> {
  const clientId = String(formData.get('clientId') ?? '').trim();
  const serviceId = String(formData.get('serviceId') ?? '').trim() || null;
  const method = String(formData.get('paymentMethod') ?? 'cash').trim() as ExternalPaymentMethod;
  const amountMajor = String(formData.get('amountMajor') ?? '').trim();
  const currencyCode = String(formData.get('currencyCode') ?? 'USD')
    .trim()
    .toUpperCase()
    .slice(0, 3);
  const externalReference = String(formData.get('externalReference') ?? '').trim() || null;
  const notes = String(formData.get('notes') ?? '').trim() || null;

  if (!clientId) {
    return { error: 'Selecciona un cliente o paciente activo.' };
  }
  if (method !== 'cash' && method !== 'bank_transfer') {
    return { error: 'Método de pago externo inválido.' };
  }

  const amountMinor = toMinorUnits(amountMajor);
  if (amountMinor <= 0) {
    return { error: 'Ingresa un monto mayor a 0 (ej. 500 o 500.00).' };
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect('/login');

  // Regla #4: Pagos externos SIEMPRE tienen platform_fee_minor = 0
  const { error } = await supabase.from('payment_records').insert({
    client_id: clientId,
    professional_id: user.id,
    service_id: serviceId,
    payment_method: method,
    status: 'recorded',
    currency_code: currencyCode || 'USD',
    amount_minor_units: amountMinor,
    platform_fee_minor: 0,
    net_amount_minor: amountMinor,
    idempotency_key: `ext-pro-${crypto.randomUUID()}`,
    external_reference: externalReference,
    notes,
  });

  if (error) return { error: error.message };

  const target =
    discipline === 'training' ? '/app/trainer/payments' : '/app/nutritionist/payments';
  revalidatePath(target);
  revalidatePath('/app/client/payments');
  return { message: 'Pago externo registrado con 0% de comisión.' };
}

export async function updateExternalPaymentStatusAction(
  paymentId: string,
  nextStatus: 'completed' | 'failed' | 'refunded',
  revalidateTarget: string
): Promise<void> {
  const supabase = await createClient();
  await supabase
    .from('payment_records')
    .update({ status: nextStatus })
    .eq('id', paymentId);

  revalidatePath(revalidateTarget);
  revalidatePath('/app/client/payments');
}

export async function reportExternalPaymentAsClientAction(
  _prevState: BillingActionState,
  formData: FormData
): Promise<BillingActionState> {
  const professionalId = String(formData.get('professionalId') ?? '').trim();
  const method = String(formData.get('paymentMethod') ?? 'bank_transfer').trim() as ExternalPaymentMethod;
  const amountMajor = String(formData.get('amountMajor') ?? '').trim();
  const currencyCode = String(formData.get('currencyCode') ?? 'USD')
    .trim()
    .toUpperCase()
    .slice(0, 3);
  const externalReference = String(formData.get('externalReference') ?? '').trim() || null;
  const notes = String(formData.get('notes') ?? '').trim() || null;

  if (!professionalId) {
    return { error: 'Selecciona el profesional al que pagaste.' };
  }
  if (method !== 'cash' && method !== 'bank_transfer') {
    return { error: 'Solo puedes reportar efectivo o transferencia externa.' };
  }

  const amountMinor = toMinorUnits(amountMajor);
  if (amountMinor <= 0) {
    return { error: 'Ingresa un monto válido mayor a 0.' };
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect('/login');

  // El cliente reporta en estado 'pending' (verificado por RLS 0002) con 0 comisión (Regla #4)
  const { error } = await supabase.from('payment_records').insert({
    client_id: user.id,
    professional_id: professionalId,
    payment_method: method,
    status: 'pending',
    currency_code: currencyCode || 'USD',
    amount_minor_units: amountMinor,
    platform_fee_minor: 0,
    net_amount_minor: amountMinor,
    idempotency_key: `ext-cli-${crypto.randomUUID()}`,
    external_reference: externalReference,
    notes,
  });

  if (error) return { error: error.message };

  revalidatePath('/app/client/payments');
  revalidatePath('/app/trainer/payments');
  revalidatePath('/app/nutritionist/payments');
  return {
    message: 'Pago reportado en estado pendiente. Tu profesional podrá confirmarlo.',
  };
}
