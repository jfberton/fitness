import { redirect } from 'next/navigation';
import { Suspense } from 'react';
import { ClientNutritionPanel } from '@/components/nutrition/ClientNutritionPanel';
import { getCurrentIdentity } from '@/modules/identity';
import { getClientNutritionData } from '@/modules/nutrition';

async function ClientNutritionInner() {
  const identity = await getCurrentIdentity();
  if (!identity) redirect('/login');

  const data = await getClientNutritionData();

  return (
    <ClientNutritionPanel
      activePlan={data.activePlan}
      equivalentFoodsPool={data.equivalentFoodsPool}
      logs={data.logs}
    />
  );
}

export default function ClientNutritionPage() {
  return (
    <Suspense fallback={<div className="text-sm text-stone-500">Cargando nutrición...</div>}>
      <ClientNutritionInner />
    </Suspense>
  );
}
