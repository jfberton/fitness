import { redirect } from 'next/navigation';
import { Suspense } from 'react';
import { NutritionPlanBuilderPanel } from '@/components/nutrition/NutritionPlanBuilderPanel';
import { getCurrentIdentity } from '@/modules/identity';
import { getNutritionistPlansData } from '@/modules/nutrition';

async function NutritionistPlansInner() {
  const identity = await getCurrentIdentity();
  if (!identity) redirect('/login');
  if (!identity.roles.includes('nutritionist')) redirect('/app');

  const data = await getNutritionistPlansData();

  return (
    <NutritionPlanBuilderPanel
      activePatients={data.activePatients}
      plans={data.plans}
      foods={data.foods}
      recipes={data.recipes}
    />
  );
}

export default function NutritionistPlansPage() {
  return (
    <Suspense fallback={<div className="text-sm text-stone-500">Cargando planes...</div>}>
      <NutritionistPlansInner />
    </Suspense>
  );
}
