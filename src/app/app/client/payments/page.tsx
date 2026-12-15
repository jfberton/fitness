import { redirect } from 'next/navigation';
import { Suspense } from 'react';
import { ClientPaymentsPanel } from '@/components/billing/ClientPaymentsPanel';
import { getClientPaymentsData } from '@/modules/billing';
import { getCurrentIdentity } from '@/modules/identity';

async function ClientPaymentsInner() {
  const identity = await getCurrentIdentity();
  if (!identity) redirect('/login');

  const data = await getClientPaymentsData();

  return (
    <ClientPaymentsPanel
      payments={data.payments}
      activeProfessionals={data.activeProfessionals}
      preferredCurrency={data.preferredCurrency}
    />
  );
}

export default function ClientPaymentsPage() {
  return (
    <Suspense fallback={<div className="text-sm text-stone-500">Cargando pagos...</div>}>
      <ClientPaymentsInner />
    </Suspense>
  );
}
