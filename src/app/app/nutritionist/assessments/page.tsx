import { redirect } from 'next/navigation';
import { Suspense } from 'react';
import { NutritionalAssessmentsPanel } from '@/components/nutrition/NutritionalAssessmentsPanel';
import { getCurrentIdentity } from '@/modules/identity';
import { getNutritionistAssessmentsData } from '@/modules/nutrition';

async function NutritionistAssessmentsInner() {
  const identity = await getCurrentIdentity();
  if (!identity) redirect('/login');
  if (!identity.roles.includes('nutritionist')) redirect('/app');

  const data = await getNutritionistAssessmentsData();

  return (
    <NutritionalAssessmentsPanel
      activePatients={data.activePatients}
      assessments={data.assessments}
    />
  );
}

export default function NutritionistAssessmentsPage() {
  return (
    <Suspense fallback={<div className="text-sm text-stone-500">Cargando evaluaciones...</div>}>
      <NutritionistAssessmentsInner />
    </Suspense>
  );
}
