import { createClient } from '@/lib/supabase/server';
import type {
  ActiveCounterpartyOption,
  BillingCycle,
  PaymentMethod,
  PaymentRecordItem,
  PaymentStatus,
  ProfessionalServiceItem,
} from './types';

function hasSupabaseEnv(): boolean {
  return Boolean(
    process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  );
}

export async function getProfessionalBillingData(
  discipline: 'training' | 'nutrition'
): Promise<{
  services: ProfessionalServiceItem[];
  payments: PaymentRecordItem[];
  activeClients: ActiveCounterpartyOption[];
  preferredCurrency: string;
}> {
  if (!hasSupabaseEnv()) {
    return { services: [], payments: [], activeClients: [], preferredCurrency: 'USD' };
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { services: [], payments: [], activeClients: [], preferredCurrency: 'USD' };
  }

  const [{ data: myProfile }, { data: serviceRows }, { data: paymentRows }, { data: linkRows }] =
    await Promise.all([
      supabase
        .from('profiles')
        .select('preferred_currency')
        .eq('id', user.id)
        .maybeSingle(),
      supabase
        .from('professional_services')
        .select('*')
        .eq('professional_id', user.id)
        .eq('discipline', discipline)
        .order('created_at', { ascending: false }),
      supabase
        .from('payment_records')
        .select('*')
        .eq('professional_id', user.id)
        .order('paid_at', { ascending: false })
        .limit(100),
      supabase
        .from('client_professional_links')
        .select('client_id')
        .eq('professional_id', user.id)
        .eq('discipline', discipline)
        .eq('status', 'active'),
    ]);

  const allClientIds = Array.from(
    new Set([
      ...(linkRows ?? []).map((l) => l.client_id),
      ...(paymentRows ?? []).map((p) => p.client_id),
    ])
  );

  const clientNameMap = new Map<string, string>();
  if (allClientIds.length > 0) {
    const { data: profiles } = await supabase
      .from('profiles')
      .select('id, full_name')
      .in('id', allClientIds);
    for (const p of profiles ?? []) {
      clientNameMap.set(p.id, p.full_name);
    }
  }

  const serviceTitleMap = new Map<string, string>();
  const services: ProfessionalServiceItem[] = (serviceRows ?? []).map((s) => {
    serviceTitleMap.set(s.id, s.title);
    return {
      id: s.id,
      professionalId: s.professional_id,
      discipline: s.discipline as 'training' | 'nutrition',
      title: s.title,
      description: s.description,
      priceMinorUnits: Number(s.price_minor_units),
      currencyCode: s.currency_code,
      billingCycle: s.billing_cycle as BillingCycle,
      isActive: Boolean(s.is_active),
    };
  });

  const payments: PaymentRecordItem[] = (paymentRows ?? []).map((p) => ({
    id: p.id,
    clientId: p.client_id,
    clientName: clientNameMap.get(p.client_id) ?? 'Cliente',
    professionalId: p.professional_id,
    serviceId: p.service_id,
    serviceTitle: p.service_id ? (serviceTitleMap.get(p.service_id) ?? null) : null,
    paymentMethod: p.payment_method as PaymentMethod,
    status: p.status as PaymentStatus,
    currencyCode: p.currency_code,
    amountMinorUnits: Number(p.amount_minor_units),
    platformFeeMinor: Number(p.platform_fee_minor),
    netAmountMinor: Number(p.net_amount_minor),
    idempotencyKey: p.idempotency_key,
    externalReference: p.external_reference,
    paidAt: p.paid_at,
    notes: p.notes,
  }));

  const activeClients: ActiveCounterpartyOption[] = Array.from(
    new Set((linkRows ?? []).map((l) => l.client_id))
  ).map((id) => ({
    id,
    name: clientNameMap.get(id) ?? 'Cliente',
  }));

  return {
    services,
    payments,
    activeClients,
    preferredCurrency: myProfile?.preferred_currency ?? 'USD',
  };
}

export async function getClientPaymentsData(): Promise<{
  payments: PaymentRecordItem[];
  activeProfessionals: ActiveCounterpartyOption[];
  preferredCurrency: string;
}> {
  if (!hasSupabaseEnv()) {
    return { payments: [], activeProfessionals: [], preferredCurrency: 'USD' };
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { payments: [], activeProfessionals: [], preferredCurrency: 'USD' };
  }

  const [{ data: myProfile }, { data: paymentRows }, { data: linkRows }] =
    await Promise.all([
      supabase
        .from('profiles')
        .select('preferred_currency')
        .eq('id', user.id)
        .maybeSingle(),
      supabase
        .from('payment_records')
        .select('*')
        .eq('client_id', user.id)
        .order('paid_at', { ascending: false })
        .limit(100),
      supabase
        .from('client_professional_links')
        .select('professional_id, discipline')
        .eq('client_id', user.id)
        .eq('status', 'active'),
    ]);

  const profIds = Array.from(
    new Set([
      ...(linkRows ?? []).map((l) => l.professional_id),
      ...(paymentRows ?? []).map((p) => p.professional_id),
    ])
  );

  const profNameMap = new Map<string, string>();
  if (profIds.length > 0) {
    const { data: profiles } = await supabase
      .from('profiles')
      .select('id, full_name')
      .in('id', profIds);
    for (const p of profiles ?? []) {
      profNameMap.set(p.id, p.full_name);
    }
  }

  const serviceIds = Array.from(
    new Set((paymentRows ?? []).map((p) => p.service_id).filter((v): v is string => Boolean(v)))
  );
  const serviceTitleMap = new Map<string, string>();
  if (serviceIds.length > 0) {
    const { data: srvRows } = await supabase
      .from('professional_services')
      .select('id, title')
      .in('id', serviceIds);
    for (const s of srvRows ?? []) {
      serviceTitleMap.set(s.id, s.title);
    }
  }

  const payments: PaymentRecordItem[] = (paymentRows ?? []).map((p) => ({
    id: p.id,
    clientId: p.client_id,
    professionalId: p.professional_id,
    professionalName: profNameMap.get(p.professional_id) ?? 'Profesional',
    serviceId: p.service_id,
    serviceTitle: p.service_id ? (serviceTitleMap.get(p.service_id) ?? null) : null,
    paymentMethod: p.payment_method as PaymentMethod,
    status: p.status as PaymentStatus,
    currencyCode: p.currency_code,
    amountMinorUnits: Number(p.amount_minor_units),
    platformFeeMinor: Number(p.platform_fee_minor),
    netAmountMinor: Number(p.net_amount_minor),
    idempotencyKey: p.idempotency_key,
    externalReference: p.external_reference,
    paidAt: p.paid_at,
    notes: p.notes,
  }));

  const seenProfs = new Set<string>();
  const activeProfessionals: ActiveCounterpartyOption[] = [];
  for (const l of linkRows ?? []) {
    if (seenProfs.has(l.professional_id)) continue;
    seenProfs.add(l.professional_id);
    activeProfessionals.push({
      id: l.professional_id,
      name: profNameMap.get(l.professional_id) ?? 'Profesional',
      discipline: l.discipline as 'training' | 'nutrition',
    });
  }

  return {
    payments,
    activeProfessionals,
    preferredCurrency: myProfile?.preferred_currency ?? 'USD',
  };
}
