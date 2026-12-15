import { redirect } from 'next/navigation';
import { Suspense } from 'react';
import { ClientTrainingPanel } from '@/components/coaching/ClientTrainingPanel';
import { getClientTrainingData } from '@/modules/coaching';
import { getCurrentIdentity } from '@/modules/identity';

async function ClientTrainingInner() {
  const identity = await getCurrentIdentity();
  if (!identity) redirect('/login');

  const data = await getClientTrainingData();

  return (
    <ClientTrainingPanel
      routines={data.routines}
      sessions={data.sessions}
      assessments={data.assessments}
    />
  );
}

export default function ClientTrainingPage() {
  return (
    <Suspense fallback={<div className="text-sm text-stone-500">Cargando entrenamiento...</div>}>
      <ClientTrainingInner />
    </Suspense>
  );
}
