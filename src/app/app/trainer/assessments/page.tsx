import { redirect } from 'next/navigation';
import { Suspense } from 'react';
import { AssessmentsPanel } from '@/components/coaching/AssessmentsPanel';
import { getTrainerAssessmentsData } from '@/modules/coaching';
import { getCurrentIdentity } from '@/modules/identity';

async function TrainerAssessmentsInner() {
  const identity = await getCurrentIdentity();
  if (!identity) redirect('/login');
  if (!identity.roles.includes('trainer')) redirect('/app');

  const data = await getTrainerAssessmentsData();

  return (
    <AssessmentsPanel
      activeClients={data.activeClients}
      assessments={data.assessments}
      currentUserId={identity.userId}
    />
  );
}

export default function TrainerAssessmentsPage() {
  return (
    <Suspense fallback={<div className="text-sm text-stone-500">Cargando evaluaciones...</div>}>
      <TrainerAssessmentsInner />
    </Suspense>
  );
}
