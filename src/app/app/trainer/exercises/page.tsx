import { redirect } from 'next/navigation';
import { Suspense } from 'react';
import { ExerciseLibraryPanel } from '@/components/coaching/ExerciseLibraryPanel';
import { listExercises } from '@/modules/coaching';
import { getCurrentIdentity } from '@/modules/identity';

async function TrainerExercisesInner({
  searchParamsPromise,
}: {
  searchParamsPromise: Promise<{
    q?: string;
    bodyPart?: string;
    difficulty?: string;
    mine?: string;
    page?: string;
  }>;
}) {
  const identity = await getCurrentIdentity();
  if (!identity) redirect('/login');
  if (!identity.roles.includes('trainer')) redirect('/app');

  const sp = await searchParamsPromise;
  const page = Math.max(1, Number(sp.page ?? '1') || 1);
  const pageSize = 24;

  const { items, total, bodyParts } = await listExercises({
    search: sp.q,
    bodyPart: sp.bodyPart,
    difficulty: sp.difficulty,
    onlyMine: sp.mine === '1',
    page,
    pageSize,
  });

  return (
    <ExerciseLibraryPanel
      items={items}
      total={total}
      page={page}
      pageSize={pageSize}
      bodyParts={bodyParts}
      currentUserId={identity.userId}
      initialSearch={sp.q ?? ''}
      initialBodyPart={sp.bodyPart ?? ''}
      initialDifficulty={sp.difficulty ?? ''}
      initialOnlyMine={sp.mine === '1'}
    />
  );
}

export default function TrainerExercisesPage({
  searchParams,
}: {
  searchParams: Promise<{
    q?: string;
    bodyPart?: string;
    difficulty?: string;
    mine?: string;
    page?: string;
  }>;
}) {
  return (
    <Suspense fallback={<div className="text-sm text-stone-500">Cargando biblioteca...</div>}>
      <TrainerExercisesInner searchParamsPromise={searchParams} />
    </Suspense>
  );
}
