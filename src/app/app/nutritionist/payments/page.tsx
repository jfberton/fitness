import { redirect } from 'next/navigation';
import { Suspense } from 'react';
import { ProfessionalBillingPanel } from '@/components/billing/ProfessionalBillingPanel';
import { getProfessionalBillingData } from '@/modules/billing';
import { getCurrentIdentity } from '@/modules/identity';

async function NutritionistPaymentsInner() {
  const identity = await getCurrentIdentity();
  if (!identity) redirect('/login');
  if (!identity.roles.includes('nutritionist')) redirect('/app');

  const data = await getProfessionalBillingData('nutrition');

  return (
    <ProfessionalBillingPanel
      discipline="nutrition"
      services={data.services}
      payments={data.payments}
      activeClients={data.activeClients}
      preferredCurrency={data.preferredCurrency}
    />
  );
}

export default function NutritionistPaymentsPage() {
  return (
    <Suspense fallback={<div className="text-sm text-stone-500">Cargando pagos...</div>}>
      <NutritionistPaymentsInner />
    </Suspense>
  );
}
