'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import type { LoggedSetInput } from './types';

export interface CoachingActionState {
  error?: string;
  message?: string;
}

function parseOptionalNumber(val: FormDataEntryValue | null): number | null {
  const str = String(val ?? '').trim();
  if (!str) return null;
  const parsed = Number(str);
  return Number.isFinite(parsed) ? parsed : null;
}

export async function createCustomExerciseAction(
  _prevState: CoachingActionState,
  formData: FormData
): Promise<CoachingActionState> {
  const name = String(formData.get('name') ?? '').trim();
  const bodyPart = String(formData.get('bodyPart') ?? '').trim() || 'full_body';
  const equipment = String(formData.get('equipment') ?? '').trim() || null;
  const difficulty = String(formData.get('difficulty') ?? '').trim() || null;
  const externalVideoUrl = String(formData.get('externalVideoUrl') ?? '').trim() || null;
  const instructionsRaw = String(formData.get('instructions') ?? '').trim();
  const tipsRaw = String(formData.get('tips') ?? '').trim();

  if (!name) {
    return { error: 'El nombre del ejercicio es obligatorio.' };
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect('/login');

  const instructionsList = instructionsRaw
    ? instructionsRaw
        .split('\n')
        .map((s) => s.trim())
        .filter(Boolean)
    : [];
  const tips = tipsRaw
    ? tipsRaw
        .split('\n')
        .map((s) => s.trim())
        .filter(Boolean)
    : [];

  const { error } = await supabase.from('exercises').insert({
    created_by: user.id,
    is_global: false,
    name,
    muscle_group: bodyPart,
    body_part: bodyPart,
    equipment,
    difficulty:
      difficulty === 'beginner' || difficulty === 'intermediate' || difficulty === 'advanced'
        ? difficulty
        : null,
    external_video_url: externalVideoUrl,
    instructions: instructionsRaw || null,
    instructions_list: instructionsList,
    tips,
  });

  if (error) {
    return { error: error.message };
  }

  revalidatePath('/app/trainer/exercises');
  revalidatePath('/app/trainer/routines');
  return { message: 'Ejercicio personalizado guardado.' };
}

export interface DeleteExerciseResult {
  ok: boolean;
  error?: string;
  usedInRoutines?: Array<{ id: string; title: string; clientName: string | null }>;
}

export async function deleteCustomExerciseAction(
  exerciseId: string
): Promise<DeleteExerciseResult> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect('/login');

  const { data: refs, error: refsError } = await supabase
    .from('routine_exercises')
    .select('routine_id')
    .eq('exercise_id', exerciseId);

  if (refsError) {
    return { ok: false, error: refsError.message };
  }

  const routineIds = Array.from(
    new Set((refs ?? []).map((r) => r.routine_id).filter(Boolean))
  );

  if (routineIds.length > 0) {
    const { data: routines } = await supabase
      .from('workout_routines')
      .select('id, title, client_id')
      .in('id', routineIds);

    const clientIds = Array.from(
      new Set((routines ?? []).map((r) => r.client_id).filter(Boolean))
    );
    const clientNameMap = new Map<string, string>();
    if (clientIds.length > 0) {
      const { data: profiles } = await supabase
        .from('profiles')
        .select('id, full_name')
        .in('id', clientIds);
      for (const p of profiles ?? []) {
        clientNameMap.set(p.id, p.full_name);
      }
    }

    const usedInRoutines = (routines ?? []).map((r) => ({
      id: r.id,
      title: r.title,
      clientName: r.client_id ? (clientNameMap.get(r.client_id) ?? 'Cliente') : null,
    }));

    return {
      ok: false,
      error:
        'No se puede eliminar este ejercicio porque está asignado en las siguientes rutinas:',
      usedInRoutines,
    };
  }

  const { error } = await supabase
    .from('exercises')
    .delete()
    .eq('id', exerciseId)
    .eq('created_by', user.id)
    .eq('is_global', false);

  if (error) {
    return { ok: false, error: error.message };
  }

  revalidatePath('/app/trainer/exercises');
  revalidatePath('/app/trainer/routines');
  return { ok: true };
}

export async function removeExerciseFromRoutinesAndDeleteAction(
  exerciseId: string
): Promise<DeleteExerciseResult> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect('/login');

  const { data: myRoutines, error: routinesErr } = await supabase
    .from('workout_routines')
    .select('id')
    .eq('trainer_id', user.id);

  if (routinesErr) {
    return { ok: false, error: routinesErr.message };
  }

  const myRoutineIds = (myRoutines ?? []).map((r) => r.id);
  if (myRoutineIds.length > 0) {
    const { error: unlinkErr } = await supabase
      .from('routine_exercises')
      .delete()
      .eq('exercise_id', exerciseId)
      .in('routine_id', myRoutineIds);

    if (unlinkErr) {
      return { ok: false, error: unlinkErr.message };
    }
  }

  const { error: delErr } = await supabase
    .from('exercises')
    .delete()
    .eq('id', exerciseId)
    .eq('created_by', user.id)
    .eq('is_global', false);

  if (delErr) {
    return { ok: false, error: delErr.message };
  }

  revalidatePath('/app/trainer/exercises');
  revalidatePath('/app/trainer/routines');
  revalidatePath('/app/client/training');
  return { ok: true };
}

export async function createWorkoutProgramAction(
  _prevState: CoachingActionState,
  formData: FormData
): Promise<CoachingActionState> {
  const title = String(formData.get('title') ?? '').trim();
  const description = String(formData.get('description') ?? '').trim() || null;
  const clientId = String(formData.get('clientId') ?? '').trim() || null;
  const durationWeeks = parseOptionalNumber(formData.get('durationWeeks'));

  if (!title) {
    return { error: 'El título del programa es obligatorio.' };
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect('/login');

  const { error } = await supabase.from('workout_programs').insert({
    trainer_id: user.id,
    client_id: clientId,
    title,
    description,
    duration_weeks: durationWeeks ? Math.max(1, Math.round(durationWeeks)) : null,
    is_template: !clientId,
  });

  if (error) {
    return { error: error.message };
  }

  revalidatePath('/app/trainer/routines');
  return { message: 'Programa creado correctamente.' };
}

export async function updateWorkoutProgramAction(
  _prevState: CoachingActionState,
  formData: FormData
): Promise<CoachingActionState> {
  const programId = String(formData.get('programId') ?? '').trim();
  const title = String(formData.get('title') ?? '').trim();
  const description = String(formData.get('description') ?? '').trim() || null;
  const durationWeeks = parseOptionalNumber(formData.get('durationWeeks'));

  if (!programId || !title) {
    return { error: 'El título del programa es obligatorio.' };
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect('/login');

  const { error } = await supabase
    .from('workout_programs')
    .update({
      title,
      description,
      duration_weeks: durationWeeks ? Math.max(1, Math.round(durationWeeks)) : null,
    })
    .eq('id', programId)
    .eq('trainer_id', user.id);

  if (error) {
    return { error: error.message };
  }

  revalidatePath('/app/trainer/routines');
  return { message: 'Programa actualizado correctamente.' };
}

export async function deleteWorkoutProgramAction(programId: string): Promise<void> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect('/login');

  await supabase
    .from('workout_programs')
    .delete()
    .eq('id', programId)
    .eq('trainer_id', user.id);

  revalidatePath('/app/trainer/routines');
}

export async function createWorkoutRoutineAction(
  _prevState: CoachingActionState,
  formData: FormData
): Promise<CoachingActionState> {
  const title = String(formData.get('title') ?? '').trim();
  const programId = String(formData.get('programId') ?? '').trim() || null;
  const clientId = String(formData.get('clientId') ?? '').trim() || null;
  const dayOfWeek = parseOptionalNumber(formData.get('dayOfWeek'));
  const notes = String(formData.get('notes') ?? '').trim() || null;

  if (!title) {
    return { error: 'El nombre de la rutina es obligatorio.' };
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect('/login');

  const { error } = await supabase.from('workout_routines').insert({
    trainer_id: user.id,
    program_id: programId,
    client_id: clientId,
    title,
    day_of_week: dayOfWeek && dayOfWeek >= 1 && dayOfWeek <= 7 ? Math.round(dayOfWeek) : null,
    notes,
    is_active: true,
  });

  if (error) {
    return { error: error.message };
  }

  revalidatePath('/app/trainer/routines');
  revalidatePath('/app/client/training');
  return { message: 'Rutina creada. Ahora puedes agregar ejercicios.' };
}

export async function addExerciseToRoutineAction(
  _prevState: CoachingActionState,
  formData: FormData
): Promise<CoachingActionState> {
  const routineId = String(formData.get('routineId') ?? '').trim();
  const exerciseId = String(formData.get('exerciseId') ?? '').trim();
  const targetSets = parseOptionalNumber(formData.get('targetSets')) ?? 3;
  const targetReps = String(formData.get('targetReps') ?? '').trim() || '10-12';
  const restSeconds = parseOptionalNumber(formData.get('restSeconds'));
  const targetRir = parseOptionalNumber(formData.get('targetRir'));
  const targetRpe = parseOptionalNumber(formData.get('targetRpe'));
  const notes = String(formData.get('notes') ?? '').trim() || null;

  if (!routineId || !exerciseId) {
    return { error: 'Selecciona una rutina y un ejercicio.' };
  }

  const supabase = await createClient();
  const { count } = await supabase
    .from('routine_exercises')
    .select('id', { count: 'exact', head: true })
    .eq('routine_id', routineId);

  const { error } = await supabase.from('routine_exercises').insert({
    routine_id: routineId,
    exercise_id: exerciseId,
    sort_order: count ?? 0,
    target_sets: Math.max(1, Math.round(targetSets)),
    target_reps: targetReps,
    rest_seconds: restSeconds !== null ? Math.max(0, Math.round(restSeconds)) : null,
    target_rir: targetRir !== null ? Math.min(10, Math.max(0, Math.round(targetRir))) : null,
    target_rpe: targetRpe !== null ? Math.min(10, Math.max(1, targetRpe)) : null,
    notes,
  });

  if (error) {
    return { error: error.message };
  }

  revalidatePath('/app/trainer/routines');
  revalidatePath('/app/client/training');
  return { message: 'Ejercicio agregado a la rutina.' };
}

export async function removeRoutineExerciseAction(routineExerciseId: string): Promise<void> {
  const supabase = await createClient();
  await supabase.from('routine_exercises').delete().eq('id', routineExerciseId);
  revalidatePath('/app/trainer/routines');
  revalidatePath('/app/client/training');
}

export async function deleteWorkoutRoutineAction(routineId: string): Promise<void> {
  const supabase = await createClient();
  await supabase.from('workout_routines').delete().eq('id', routineId);
  revalidatePath('/app/trainer/routines');
  revalidatePath('/app/client/training');
}

export async function logWorkoutSessionAction(
  _prevState: CoachingActionState,
  formData: FormData
): Promise<CoachingActionState> {
  const routineId = String(formData.get('routineId') ?? '').trim() || null;
  const durationMinutes = parseOptionalNumber(formData.get('durationMinutes'));
  const perceivedRpe = parseOptionalNumber(formData.get('perceivedRpe'));
  const clientNotes = String(formData.get('clientNotes') ?? '').trim() || null;
  const loggedSetsRaw = String(formData.get('loggedSetsJson') ?? '[]');

  let loggedSets: LoggedSetInput[] = [];
  try {
    const parsed = JSON.parse(loggedSetsRaw);
    if (Array.isArray(parsed)) {
      loggedSets = parsed;
    }
  } catch {
    return { error: 'Formato inválido en las series registradas.' };
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect('/login');

  const { error } = await supabase.from('workout_sessions').insert({
    client_id: user.id,
    routine_id: routineId,
    duration_minutes:
      durationMinutes !== null ? Math.max(0, Math.round(durationMinutes)) : null,
    logged_sets: loggedSets,
    perceived_rpe:
      perceivedRpe !== null ? Math.min(10, Math.max(1, perceivedRpe)) : null,
    client_notes: clientNotes,
  });

  if (error) {
    return { error: error.message };
  }

  revalidatePath('/app/client/training');
  return { message: '¡Entrenamiento guardado en tu historial!' };
}

export async function createPhysicalAssessmentAction(
  _prevState: CoachingActionState,
  formData: FormData
): Promise<CoachingActionState> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect('/login');

  const targetClientId = String(formData.get('clientId') ?? '').trim() || user.id;
  const assessedAt =
    String(formData.get('assessedAt') ?? '').trim() ||
    new Date().toISOString().slice(0, 10);
  const weightKg = parseOptionalNumber(formData.get('weightKg'));
  const bodyFatPct = parseOptionalNumber(formData.get('bodyFatPct'));
  const notes = String(formData.get('notes') ?? '').trim() || null;
  const photoKey = String(formData.get('photoR2Key') ?? '').trim();

  const measurements = {
    waistCm: parseOptionalNumber(formData.get('waistCm')),
    hipCm: parseOptionalNumber(formData.get('hipCm')),
    chestCm: parseOptionalNumber(formData.get('chestCm')),
    armCm: parseOptionalNumber(formData.get('armCm')),
    thighCm: parseOptionalNumber(formData.get('thighCm')),
  };

  const { error } = await supabase.from('physical_assessments').insert({
    client_id: targetClientId,
    assessed_by: user.id,
    assessed_at: assessedAt,
    weight_kg: weightKg,
    body_fat_pct: bodyFatPct,
    measurements_json: measurements,
    progress_photo_r2_keys: photoKey ? [photoKey] : [],
    notes,
  });

  if (error) {
    return { error: error.message };
  }

  revalidatePath('/app/trainer/assessments');
  revalidatePath('/app/client/training');
  return { message: 'Evaluación física registrada correctamente.' };
}

export async function updatePhysicalAssessmentAction(
  _prevState: CoachingActionState,
  formData: FormData
): Promise<CoachingActionState> {
  const assessmentId = String(formData.get('assessmentId') ?? '').trim();
  const assessedAt = String(formData.get('assessedAt') ?? '').trim();
  const weightKg = parseOptionalNumber(formData.get('weightKg'));
  const bodyFatPct = parseOptionalNumber(formData.get('bodyFatPct'));
  const notes = String(formData.get('notes') ?? '').trim() || null;

  if (!assessmentId) {
    return { error: 'Evaluación no encontrada.' };
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect('/login');

  const measurements = {
    waistCm: parseOptionalNumber(formData.get('waistCm')),
    hipCm: parseOptionalNumber(formData.get('hipCm')),
    chestCm: parseOptionalNumber(formData.get('chestCm')),
    armCm: parseOptionalNumber(formData.get('armCm')),
    thighCm: parseOptionalNumber(formData.get('thighCm')),
  };

  const payload: Record<string, unknown> = {
    weight_kg: weightKg,
    body_fat_pct: bodyFatPct,
    measurements_json: measurements,
    notes,
  };
  if (assessedAt) {
    payload.assessed_at = assessedAt;
  }

  const { error } = await supabase
    .from('physical_assessments')
    .update(payload)
    .eq('id', assessmentId)
    .eq('assessed_by', user.id);

  if (error) {
    return { error: error.message };
  }

  revalidatePath('/app/trainer/assessments');
  revalidatePath('/app/client/training');
  return { message: 'Evaluación física actualizada correctamente.' };
}

export async function deletePhysicalAssessmentAction(assessmentId: string): Promise<void> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect('/login');

  await supabase
    .from('physical_assessments')
    .delete()
    .eq('id', assessmentId)
    .eq('assessed_by', user.id);

  revalidatePath('/app/trainer/assessments');
  revalidatePath('/app/client/training');
}
