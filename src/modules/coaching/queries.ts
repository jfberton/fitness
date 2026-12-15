import { createR2PresignedUrl } from '@/lib/storage/r2';
import { createClient } from '@/lib/supabase/server';
import type {
  ActiveClientOption,
  ExerciseDifficulty,
  ExerciseItem,
  ExerciseOption,
  LoggedSetInput,
  PhysicalAssessmentItem,
  PhysicalMeasurements,
  RoutineExerciseDetail,
  WorkoutProgramItem,
  WorkoutRoutineItem,
  WorkoutSessionItem,
} from './types';

function hasSupabaseEnv(): boolean {
  return Boolean(
    process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  );
}

function hasR2Env(): boolean {
  return Boolean(
    process.env.R2_ACCOUNT_ID &&
      process.env.R2_ACCESS_KEY_ID &&
      process.env.R2_SECRET_ACCESS_KEY
  );
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function mapExerciseRow(row: any): ExerciseItem {
  return {
    id: row.id,
    slug: row.slug ?? null,
    createdBy: row.created_by ?? null,
    isGlobal: Boolean(row.is_global),
    name: row.name,
    nameEn: row.name_en ?? null,
    description: row.description ?? null,
    muscleGroup: row.muscle_group,
    bodyPart: row.body_part ?? null,
    primaryMuscles: Array.isArray(row.primary_muscles) ? row.primary_muscles : [],
    secondaryMuscles: Array.isArray(row.secondary_muscles) ? row.secondary_muscles : [],
    equipment: row.equipment ?? null,
    category: row.category ?? null,
    difficulty: (row.difficulty as ExerciseDifficulty | null) ?? null,
    isBodyweight: Boolean(row.is_bodyweight),
    isUnilateral: Boolean(row.is_unilateral),
    met: row.met !== null && row.met !== undefined ? Number(row.met) : null,
    instructions: row.instructions ?? null,
    instructionsList: Array.isArray(row.instructions_list) ? row.instructions_list : [],
    tips: Array.isArray(row.tips) ? row.tips : [],
    startImageKey: row.start_image_key ?? null,
    peakImageKey: row.peak_image_key ?? null,
    externalVideoUrl: row.external_video_url ?? null,
  };
}

export async function listExercises(params: {
  search?: string;
  bodyPart?: string;
  difficulty?: string;
  onlyMine?: boolean;
  page?: number;
  pageSize?: number;
}): Promise<{
  items: ExerciseItem[];
  total: number;
  bodyParts: string[];
}> {
  if (!hasSupabaseEnv()) {
    return { items: [], total: 0, bodyParts: [] };
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { items: [], total: 0, bodyParts: [] };
  }

  const page = Math.max(1, params.page ?? 1);
  const pageSize = Math.min(48, Math.max(6, params.pageSize ?? 24));
  const from = (page - 1) * pageSize;
  const to = from + pageSize - 1;

  let query = supabase
    .from('exercises')
    .select('*', { count: 'exact' })
    .order('is_global', { ascending: true })
    .order('name', { ascending: true });

  const search = params.search?.trim();
  if (search) {
    query = query.or(`name.ilike.%${search}%,name_en.ilike.%${search}%,muscle_group.ilike.%${search}%`);
  }

  if (params.bodyPart) {
    query = query.eq('body_part', params.bodyPart);
  }

  if (
    params.difficulty === 'beginner' ||
    params.difficulty === 'intermediate' ||
    params.difficulty === 'advanced'
  ) {
    query = query.eq('difficulty', params.difficulty);
  }

  if (params.onlyMine) {
    query = query.eq('created_by', user.id);
  }

  const [{ data, count }, { data: bpRows }] = await Promise.all([
    query.range(from, to),
    supabase.from('exercises').select('body_part').not('body_part', 'is', null),
  ]);

  const bodyParts = Array.from(
    new Set((bpRows ?? []).map((r) => r.body_part).filter((v): v is string => Boolean(v)))
  ).sort();

  return {
    items: (data ?? []).map(mapExerciseRow),
    total: count ?? 0,
    bodyParts,
  };
}

async function getActiveClientsForTrainer(userId: string): Promise<ActiveClientOption[]> {
  const supabase = await createClient();
  const { data: links } = await supabase
    .from('client_professional_links')
    .select('client_id')
    .eq('professional_id', userId)
    .eq('discipline', 'training')
    .eq('status', 'active');

  const clientIds = Array.from(new Set((links ?? []).map((l) => l.client_id)));
  if (clientIds.length === 0) return [];

  const { data: profiles } = await supabase
    .from('profiles')
    .select('id, full_name')
    .in('id', clientIds)
    .order('full_name', { ascending: true });

  return (profiles ?? []).map((p) => ({
    clientId: p.id,
    clientName: p.full_name,
  }));
}

async function mapRoutinesWithExercises(
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  rawRoutines: any[],
  clientNameMap: Map<string, string>
): Promise<WorkoutRoutineItem[]> {
  if (rawRoutines.length === 0) return [];
  const supabase = await createClient();
  const routineIds = rawRoutines.map((r) => r.id);

  const { data: rawItems } = await supabase
    .from('routine_exercises')
    .select(
      'id, routine_id, exercise_id, sort_order, target_sets, target_reps, rest_seconds, target_rir, target_rpe, notes, exercises(id, name, start_image_key, peak_image_key, external_video_url, instructions_list, tips)'
    )
    .in('routine_id', routineIds)
    .order('sort_order', { ascending: true });

  const itemsByRoutine = new Map<string, RoutineExerciseDetail[]>();
  for (const row of rawItems ?? []) {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const ex = row.exercises as any;
    const detail: RoutineExerciseDetail = {
      id: row.id,
      routineId: row.routine_id,
      exerciseId: row.exercise_id,
      exerciseName: ex?.name ?? 'Ejercicio',
      startImageKey: ex?.start_image_key ?? null,
      peakImageKey: ex?.peak_image_key ?? null,
      externalVideoUrl: ex?.external_video_url ?? null,
      instructionsList: Array.isArray(ex?.instructions_list) ? ex.instructions_list : [],
      tips: Array.isArray(ex?.tips) ? ex.tips : [],
      sortOrder: row.sort_order,
      targetSets: row.target_sets,
      targetReps: row.target_reps,
      restSeconds: row.rest_seconds,
      targetRir: row.target_rir,
      targetRpe: row.target_rpe !== null ? Number(row.target_rpe) : null,
      notes: row.notes,
    };
    const arr = itemsByRoutine.get(row.routine_id) ?? [];
    arr.push(detail);
    itemsByRoutine.set(row.routine_id, arr);
  }

  return rawRoutines.map((r) => ({
    id: r.id,
    programId: r.program_id,
    trainerId: r.trainer_id,
    clientId: r.client_id,
    clientName: r.client_id ? (clientNameMap.get(r.client_id) ?? 'Cliente') : null,
    title: r.title,
    dayOfWeek: r.day_of_week,
    notes: r.notes,
    isActive: Boolean(r.is_active),
    createdAt: r.created_at,
    exercises: itemsByRoutine.get(r.id) ?? [],
  }));
}

export async function getTrainerRoutinesData(): Promise<{
  activeClients: ActiveClientOption[];
  programs: WorkoutProgramItem[];
  routines: WorkoutRoutineItem[];
  exerciseOptions: ExerciseOption[];
}> {
  if (!hasSupabaseEnv()) {
    return { activeClients: [], programs: [], routines: [], exerciseOptions: [] };
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { activeClients: [], programs: [], routines: [], exerciseOptions: [] };
  }

  const [activeClients, { data: rawPrograms }, { data: rawRoutines }, { data: rawExercises }] =
    await Promise.all([
      getActiveClientsForTrainer(user.id),
      supabase
        .from('workout_programs')
        .select('*')
        .eq('trainer_id', user.id)
        .order('created_at', { ascending: false }),
      supabase
        .from('workout_routines')
        .select('*')
        .eq('trainer_id', user.id)
        .order('created_at', { ascending: false }),
      supabase
        .from('exercises')
        .select('id, name, body_part, muscle_group')
        .order('name', { ascending: true })
        .limit(800),
    ]);

  const clientNameMap = new Map(activeClients.map((c) => [c.clientId, c.clientName]));

  const programs: WorkoutProgramItem[] = (rawPrograms ?? []).map((p) => ({
    id: p.id,
    trainerId: p.trainer_id,
    clientId: p.client_id,
    clientName: p.client_id ? (clientNameMap.get(p.client_id) ?? 'Cliente') : null,
    title: p.title,
    description: p.description,
    durationWeeks: p.duration_weeks,
    isTemplate: Boolean(p.is_template),
    createdAt: p.created_at,
  }));

  const routines = await mapRoutinesWithExercises(rawRoutines ?? [], clientNameMap);

  const exerciseOptions: ExerciseOption[] = (rawExercises ?? []).map((e) => ({
    id: e.id,
    name: e.name,
    bodyPart: e.body_part,
    muscleGroup: e.muscle_group,
  }));

  return { activeClients, programs, routines, exerciseOptions };
}

async function signAssessmentPhotos(keys: string[]): Promise<string[]> {
  if (!keys.length || !hasR2Env()) return [];
  const urls = await Promise.all(
    keys.map(async (key) => {
      try {
        return await createR2PresignedUrl({
          key,
          method: 'GET',
          bucketType: 'private',
          expiresInSeconds: 300,
        });
      } catch {
        return null;
      }
    })
  );
  return urls.filter((u): u is string => Boolean(u));
}

export async function getClientTrainingData(): Promise<{
  routines: WorkoutRoutineItem[];
  sessions: WorkoutSessionItem[];
  assessments: PhysicalAssessmentItem[];
}> {
  if (!hasSupabaseEnv()) {
    return { routines: [], sessions: [], assessments: [] };
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { routines: [], sessions: [], assessments: [] };
  }

  const [{ data: rawRoutines }, { data: rawSessions }, { data: rawAssessments }] =
    await Promise.all([
      supabase
        .from('workout_routines')
        .select('*')
        .eq('client_id', user.id)
        .eq('is_active', true)
        .order('day_of_week', { ascending: true }),
      supabase
        .from('workout_sessions')
        .select('*')
        .eq('client_id', user.id)
        .order('performed_at', { ascending: false })
        .limit(30),
      supabase
        .from('physical_assessments')
        .select('*')
        .eq('client_id', user.id)
        .order('assessed_at', { ascending: false })
        .limit(30),
    ]);

  const routines = await mapRoutinesWithExercises(rawRoutines ?? [], new Map());
  const routineTitleMap = new Map(routines.map((r) => [r.id, r.title]));

  const sessions: WorkoutSessionItem[] = (rawSessions ?? []).map((s) => ({
    id: s.id,
    clientId: s.client_id,
    routineId: s.routine_id,
    routineTitle: s.routine_id ? (routineTitleMap.get(s.routine_id) ?? 'Sesión') : 'Sesión libre',
    performedAt: s.performed_at,
    durationMinutes: s.duration_minutes,
    loggedSets: Array.isArray(s.logged_sets) ? (s.logged_sets as LoggedSetInput[]) : [],
    perceivedRpe: s.perceived_rpe !== null ? Number(s.perceived_rpe) : null,
    clientNotes: s.client_notes,
  }));

  const assessments: PhysicalAssessmentItem[] = await Promise.all(
    (rawAssessments ?? []).map(async (a) => {
      const keys = Array.isArray(a.progress_photo_r2_keys) ? a.progress_photo_r2_keys : [];
      return {
        id: a.id,
        clientId: a.client_id,
        assessedBy: a.assessed_by,
        assessedAt: a.assessed_at,
        weightKg: a.weight_kg !== null ? Number(a.weight_kg) : null,
        bodyFatPct: a.body_fat_pct !== null ? Number(a.body_fat_pct) : null,
        measurements: (a.measurements_json as PhysicalMeasurements) ?? {},
        progressPhotoR2Keys: keys,
        signedPhotoUrls: await signAssessmentPhotos(keys),
        notes: a.notes,
      };
    })
  );

  return { routines, sessions, assessments };
}

export async function getTrainerAssessmentsData(): Promise<{
  activeClients: ActiveClientOption[];
  assessments: PhysicalAssessmentItem[];
}> {
  if (!hasSupabaseEnv()) {
    return { activeClients: [], assessments: [] };
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { activeClients: [], assessments: [] };
  }

  const [activeClients, { data: rawAssessments }] = await Promise.all([
    getActiveClientsForTrainer(user.id),
    supabase
      .from('physical_assessments')
      .select('*')
      .neq('client_id', user.id)
      .order('assessed_at', { ascending: false })
      .limit(50),
  ]);

  const clientNameMap = new Map(activeClients.map((c) => [c.clientId, c.clientName]));

  const assessments: PhysicalAssessmentItem[] = await Promise.all(
    (rawAssessments ?? []).map(async (a) => {
      const keys = Array.isArray(a.progress_photo_r2_keys) ? a.progress_photo_r2_keys : [];
      return {
        id: a.id,
        clientId: a.client_id,
        clientName: clientNameMap.get(a.client_id) ?? 'Cliente',
        assessedBy: a.assessed_by,
        assessedAt: a.assessed_at,
        weightKg: a.weight_kg !== null ? Number(a.weight_kg) : null,
        bodyFatPct: a.body_fat_pct !== null ? Number(a.body_fat_pct) : null,
        measurements: (a.measurements_json as PhysicalMeasurements) ?? {},
        progressPhotoR2Keys: keys,
        signedPhotoUrls: await signAssessmentPhotos(keys),
        notes: a.notes,
      };
    })
  );

  return { activeClients, assessments };
}
