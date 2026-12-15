import { redirect } from 'next/navigation';
import { Suspense } from 'react';
import { RoutineBuilderPanel } from '@/components/coaching/RoutineBuilderPanel';
import { getTrainerRoutinesData } from '@/modules/coaching';
import { getCurrentIdentity } from '@/modules/identity';

async function TrainerRoutinesInner() {
  const identity = await getCurrentIdentity();
  if (!identity) redirect('/login');
  if (!identity.roles.includes('trainer')) redirect('/app');

  const data = await getTrainerRoutinesData();

  return (
    <RoutineBuilderPanel
      activeClients={data.activeClients}
      programs={data.programs}
      routines={data.routines}
      exerciseOptions={data.exerciseOptions}
    />
  );
}

export default function TrainerRoutinesPage() {
  return (
    <Suspense fallback={<div className="text-sm text-stone-500">Cargando rutinas...</div>}>
      <TrainerRoutinesInner />
    </Suspense>
  );
}
