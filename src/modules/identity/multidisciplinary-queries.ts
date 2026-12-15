import { createClient } from '@/lib/supabase/server';
import type { ConsentScope } from './types';

export interface MultidisciplinaryRoutineSummary {
  id: string;
  title: string;
  dayOfWeek: number | null;
  exerciseCount: number;
}

export interface MultidisciplinarySessionSummary {
  id: string;
  performedAt: string;
  durationMinutes: number | null;
  setsCount: number;
  perceivedRpe: number | null;
  clientNotes: string | null;
}

export interface MultidisciplinaryNutritionPlanSummary {
  id: string;
  title: string;
  dailyCaloriesTarget: number | null;
  mealsCount: number;
  notes: string | null;
}

export interface MultidisciplinaryNutritionLogSummary {
  id: string;
  loggedDate: string;
  adherenceScore: number | null;
  waterMl: number | null;
  notes: string | null;
}

export interface MultidisciplinaryPhysicalAssessmentSummary {
  id: string;
  assessedAt: string;
  weightKg: number | null;
  bodyFatPct: number | null;
  waistCm: number | null;
  notes: string | null;
}

export interface MultidisciplinaryClinicalNoteSummary {
  id: string;
  assessedAt: string;
  dietaryHistory: string | null;
  clinicalNotes: string | null;
}

export interface MultidisciplinaryClientViewData {
  clientId: string;
  clientName: string;
  countryCode: string;
  preferredCurrency: string;
  hasTrainingLink: boolean;
  hasNutritionLink: boolean;
  grantedScopes: ConsentScope[];
  access: {
    workouts: boolean;
    nutritionPlans: boolean;
    anthropometry: boolean;
    clinicalNotes: boolean;
  };
  routines: MultidisciplinaryRoutineSummary[];
  sessions: MultidisciplinarySessionSummary[];
  activeNutritionPlan: MultidisciplinaryNutritionPlanSummary | null;
  nutritionLogs: MultidisciplinaryNutritionLogSummary[];
  physicalAssessments: MultidisciplinaryPhysicalAssessmentSummary[];
  clinicalAssessments: MultidisciplinaryClinicalNoteSummary[];
}

export async function getMultidisciplinaryClientView(
  clientId: string
): Promise<MultidisciplinaryClientViewData | null> {
  if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY) {
    return null;
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return null;

  const [{ data: activeLinks }, { data: clientProfile }, { data: consentRows }] =
    await Promise.all([
      supabase
        .from('client_professional_links')
        .select('discipline')
        .eq('client_id', clientId)
        .eq('professional_id', user.id)
        .eq('status', 'active'),
      supabase
        .from('profiles')
        .select('id, full_name, country_code, preferred_currency')
        .eq('id', clientId)
        .maybeSingle(),
      supabase
        .from('data_sharing_consents')
        .select('scope')
        .eq('client_id', clientId)
        .eq('grantee_professional_id', user.id)
        .eq('is_granted', true)
        .is('revoked_at', null),
    ]);

  const disciplines = (activeLinks ?? []).map((l) => l.discipline);
  const hasTrainingLink = disciplines.includes('training');
  const hasNutritionLink = disciplines.includes('nutrition');

  if (!hasTrainingLink && !hasNutritionLink) {
    return null;
  }

  const grantedScopes = (consentRows ?? []).map((c) => c.scope as ConsentScope);

  const access = {
    workouts: hasTrainingLink || grantedScopes.includes('workouts'),
    nutritionPlans: hasNutritionLink || grantedScopes.includes('nutrition_plans'),
    anthropometry: hasTrainingLink || grantedScopes.includes('anthropometry'),
    clinicalNotes: hasNutritionLink || grantedScopes.includes('clinical_notes'),
  };

  // Solo consultar módulos autorizados (RLS en PostgreSQL además refuerza el bloqueo)
  const [routinesRes, sessionsRes, nutritionPlansRes, nutritionLogsRes, physicalRes, clinicalRes] =
    await Promise.all([
      access.workouts
        ? supabase
            .from('workout_routines')
            .select('id, title, day_of_week, routine_exercises(id)')
            .eq('client_id', clientId)
            .eq('is_active', true)
        : Promise.resolve({ data: null }),
      access.workouts
        ? supabase
            .from('workout_sessions')
            .select('id, performed_at, duration_minutes, logged_sets, perceived_rpe, client_notes')
            .eq('client_id', clientId)
            .order('performed_at', { ascending: false })
            .limit(10)
        : Promise.resolve({ data: null }),
      access.nutritionPlans
        ? supabase
            .from('nutrition_plans')
            .select('id, title, daily_calories_target, notes, nutrition_plan_meals(id)')
            .eq('client_id', clientId)
            .eq('is_active', true)
            .order('created_at', { ascending: false })
            .limit(1)
        : Promise.resolve({ data: null }),
      access.nutritionPlans
        ? supabase
            .from('nutrition_logs')
            .select('id, logged_date, adherence_score, water_ml, notes')
            .eq('client_id', clientId)
            .order('logged_date', { ascending: false })
            .limit(10)
        : Promise.resolve({ data: null }),
      access.anthropometry
        ? supabase
            .from('physical_assessments')
            .select('id, assessed_at, weight_kg, body_fat_pct, measurements_json, notes')
            .eq('client_id', clientId)
            .order('assessed_at', { ascending: false })
            .limit(10)
        : Promise.resolve({ data: null }),
      access.clinicalNotes
        ? supabase
            .from('nutritional_assessments')
            .select('id, assessed_at, dietary_history, clinical_notes')
            .eq('client_id', clientId)
            .order('assessed_at', { ascending: false })
            .limit(10)
        : Promise.resolve({ data: null }),
    ]);

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const routines: MultidisciplinaryRoutineSummary[] = (routinesRes.data ?? []).map((r: any) => ({
    id: r.id,
    title: r.title,
    dayOfWeek: r.day_of_week,
    exerciseCount: Array.isArray(r.routine_exercises) ? r.routine_exercises.length : 0,
  }));

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const sessions: MultidisciplinarySessionSummary[] = (sessionsRes.data ?? []).map((s: any) => ({
    id: s.id,
    performedAt: s.performed_at,
    durationMinutes: s.duration_minutes,
    setsCount: Array.isArray(s.logged_sets) ? s.logged_sets.length : 0,
    perceivedRpe: s.perceived_rpe !== null ? Number(s.perceived_rpe) : null,
    clientNotes: s.client_notes,
  }));

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const rawPlan = (nutritionPlansRes.data ?? [])[0] as any;
  const activeNutritionPlan: MultidisciplinaryNutritionPlanSummary | null = rawPlan
    ? {
        id: rawPlan.id,
        title: rawPlan.title,
        dailyCaloriesTarget: rawPlan.daily_calories_target,
        mealsCount: Array.isArray(rawPlan.nutrition_plan_meals)
          ? rawPlan.nutrition_plan_meals.length
          : 0,
        notes: rawPlan.notes,
      }
    : null;

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const nutritionLogs: MultidisciplinaryNutritionLogSummary[] = (nutritionLogsRes.data ?? []).map((l: any) => ({
    id: l.id,
    loggedDate: l.logged_date,
    adherenceScore: l.adherence_score,
    waterMl: l.water_ml,
    notes: l.notes,
  }));

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const physicalAssessments: MultidisciplinaryPhysicalAssessmentSummary[] = (physicalRes.data ?? []).map((a: any) => ({
    id: a.id,
    assessedAt: a.assessed_at,
    weightKg: a.weight_kg !== null ? Number(a.weight_kg) : null,
    bodyFatPct: a.body_fat_pct !== null ? Number(a.body_fat_pct) : null,
    waistCm: a.measurements_json?.waistCm ? Number(a.measurements_json.waistCm) : null,
    notes: a.notes,
  }));

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const clinicalAssessments: MultidisciplinaryClinicalNoteSummary[] = (clinicalRes.data ?? []).map((c: any) => ({
    id: c.id,
    assessedAt: c.assessed_at,
    dietaryHistory: c.dietary_history,
    clinicalNotes: c.clinical_notes,
  }));

  return {
    clientId,
    clientName: clientProfile?.full_name ?? 'Cliente / Paciente',
    countryCode: clientProfile?.country_code ?? 'MX',
    preferredCurrency: clientProfile?.preferred_currency ?? 'USD',
    hasTrainingLink,
    hasNutritionLink,
    grantedScopes,
    access,
    routines,
    sessions,
    activeNutritionPlan,
    nutritionLogs,
    physicalAssessments,
    clinicalAssessments,
  };
}
