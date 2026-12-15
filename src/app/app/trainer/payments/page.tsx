import { redirect } from 'next/navigation';
import { Suspense } from 'react';
import { ProfessionalBillingPanel } from '@/components/billing/ProfessionalBillingPanel';
import { getProfessionalBillingData } from '@/modules/billing';
import { getCurrentIdentity } from '@/modules/identity';

async function TrainerPaymentsInner() {
  const identity = await getCurrentIdentity();
  if (!identity) redirect('/login');
  if (!identity.roles.includes('trainer')) redirect('/app');

  const data = await getProfessionalBillingData('training');

  return (
    <ProfessionalBillingPanel
      discipline="training"
      services={data.services}
      payments={data.payments}
      activeClients={data.activeClients}
      preferredCurrency={data.preferredCurrency}
    />
  );
}

export default function TrainerPaymentsPage() {
  return (
    <Suspense fallback={<div className="text-sm text-stone-500">Cargando pagos...</div>}>
      <TrainerPaymentsInner />
    </Suspense>
  );
}
