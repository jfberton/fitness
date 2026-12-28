'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import type { MealSlot, RecipeIngredient } from './types';

export interface NutritionActionState {
  error?: string;
  message?: string;
}

function parseOptionalNumber(val: FormDataEntryValue | null): number | null {
  const str = String(val ?? '').trim();
  if (!str) return null;
  const n = Number(str);
  return Number.isFinite(n) ? n : null;
}

export async function createCustomFoodAction(
  _prevState: NutritionActionState,
  formData: FormData
): Promise<NutritionActionState> {
  const name = String(formData.get('name') ?? '').trim();
  const equivalentGroup = String(formData.get('equivalentGroup') ?? '').trim() || null;
  const servingSizeG = parseOptionalNumber(formData.get('servingSizeG')) ?? 100;
  const caloriesKcal = parseOptionalNumber(formData.get('caloriesKcal')) ?? 0;
  const proteinG = parseOptionalNumber(formData.get('proteinG')) ?? 0;
  const carbsG = parseOptionalNumber(formData.get('carbsG')) ?? 0;
  const fatG = parseOptionalNumber(formData.get('fatG')) ?? 0;
  const fiberG = parseOptionalNumber(formData.get('fiberG')) ?? 0;

  if (!name || servingSizeG <= 0) {
    return { error: 'Nombre y tamaño de porción válido son obligatorios.' };
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect('/login');

  const { error } = await supabase.from('foods').insert({
    created_by: user.id,
    is_global: false,
    name,
    equivalent_group: equivalentGroup,
    serving_size_g: servingSizeG,
    calories_kcal: Math.max(0, caloriesKcal),
    protein_g: Math.max(0, proteinG),
    carbs_g: Math.max(0, carbsG),
    fat_g: Math.max(0, fatG),
    fiber_g: Math.max(0, fiberG),
  });

  if (error) return { error: error.message };

  revalidatePath('/app/nutritionist/foods');
  revalidatePath('/app/nutritionist/plans');
  return { message: 'Alimento personalizado guardado.' };
}

export async function deleteCustomFoodAction(foodId: string): Promise<void> {
  const supabase = await createClient();
  await supabase.from('foods').delete().eq('id', foodId);
  revalidatePath('/app/nutritionist/foods');
  revalidatePath('/app/nutritionist/plans');
}

export async function createRecipeAction(
  _prevState: NutritionActionState,
  formData: FormData
): Promise<NutritionActionState> {
  const title = String(formData.get('title') ?? '').trim();
  const prepMinutes = parseOptionalNumber(formData.get('prepMinutes'));
  const instructions = String(formData.get('instructions') ?? '').trim() || null;
  const ingredientsJsonRaw = String(formData.get('ingredientsJson') ?? '[]');

  if (!title) {
    return { error: 'El título de la receta es obligatorio.' };
  }

  let ingredients: RecipeIngredient[] = [];
  try {
    const parsed = JSON.parse(ingredientsJsonRaw);
    if (Array.isArray(parsed)) {
      ingredients = parsed;
    }
  } catch {
    return { error: 'Formato inválido en ingredientes.' };
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect('/login');

  const { error } = await supabase.from('recipes').insert({
    created_by: user.id,
    is_global: false,
    title,
    prep_minutes: prepMinutes !== null ? Math.max(0, Math.round(prepMinutes)) : null,
    ingredients_json: ingredients,
    instructions,
  });

  if (error) return { error: error.message };

  revalidatePath('/app/nutritionist/foods');
  revalidatePath('/app/nutritionist/plans');
  return { message: 'Receta guardada correctamente.' };
}

export async function deleteRecipeAction(recipeId: string): Promise<void> {
  const supabase = await createClient();
  await supabase.from('recipes').delete().eq('id', recipeId);
  revalidatePath('/app/nutritionist/foods');
  revalidatePath('/app/nutritionist/plans');
}

export async function createNutritionPlanAction(
  _prevState: NutritionActionState,
  formData: FormData
): Promise<NutritionActionState> {
  const clientId = String(formData.get('clientId') ?? '').trim();
  const title = String(formData.get('title') ?? '').trim();
  const dailyCaloriesTarget = parseOptionalNumber(formData.get('dailyCaloriesTarget'));
  const proteinG = parseOptionalNumber(formData.get('proteinTargetG'));
  const carbsG = parseOptionalNumber(formData.get('carbsTargetG'));
  const fatG = parseOptionalNumber(formData.get('fatTargetG'));
  const notes = String(formData.get('notes') ?? '').trim() || null;

  if (!clientId || !title) {
    return { error: 'Selecciona un paciente activo y escribe un título.' };
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect('/login');

  const { error } = await supabase.from('nutrition_plans').insert({
    nutritionist_id: user.id,
    client_id: clientId,
    title,
    daily_calories_target:
      dailyCaloriesTarget !== null ? Math.max(1, Math.round(dailyCaloriesTarget)) : null,
    macros_target_json: {
      proteinG,
      carbsG,
      fatG,
    },
    notes,
    is_active: true,
  });

  if (error) return { error: error.message };

  revalidatePath('/app/nutritionist/plans');
  revalidatePath('/app/client/nutrition');
  return { message: 'Plan nutricional creado.' };
}

export async function deleteNutritionPlanAction(planId: string): Promise<void> {
  const supabase = await createClient();
  await supabase.from('nutrition_plans').delete().eq('id', planId);
  revalidatePath('/app/nutritionist/plans');
  revalidatePath('/app/client/nutrition');
}

export async function addMealToPlanAction(
  _prevState: NutritionActionState,
  formData: FormData
): Promise<NutritionActionState> {
  const planId = String(formData.get('planId') ?? '').trim();
  const mealSlot = (String(formData.get('mealSlot') ?? 'desayuno').trim() ||
    'desayuno') as MealSlot;
  const itemRef = String(formData.get('itemRef') ?? '').trim();
  const quantity = parseOptionalNumber(formData.get('quantity')) ?? 1;
  const unit = String(formData.get('unit') ?? 'portion').trim() || 'portion';
  const notes = String(formData.get('notes') ?? '').trim() || null;

  if (!planId || !itemRef) {
    return { error: 'Selecciona un plan y un alimento o receta.' };
  }

  const [kind, itemId] = itemRef.split(':');
  if (!itemId || (kind !== 'food' && kind !== 'recipe')) {
    return { error: 'Selección de alimento o receta inválida.' };
  }

  const supabase = await createClient();
  const { count } = await supabase
    .from('nutrition_plan_meals')
    .select('id', { count: 'exact', head: true })
    .eq('plan_id', planId);

  const { error } = await supabase.from('nutrition_plan_meals').insert({
    plan_id: planId,
    meal_slot: mealSlot,
    sort_order: count ?? 0,
    food_id: kind === 'food' ? itemId : null,
    recipe_id: kind === 'recipe' ? itemId : null,
    quantity: Math.max(0.1, quantity),
    unit,
    notes,
  });

  if (error) return { error: error.message };

  revalidatePath('/app/nutritionist/plans');
  revalidatePath('/app/client/nutrition');
  return { message: 'Comida agregada al plan.' };
}

export async function removeMealFromPlanAction(mealId: string): Promise<void> {
  const supabase = await createClient();
  await supabase.from('nutrition_plan_meals').delete().eq('id', mealId);
  revalidatePath('/app/nutritionist/plans');
  revalidatePath('/app/client/nutrition');
}

export async function upsertNutritionLogAction(
  _prevState: NutritionActionState,
  formData: FormData
): Promise<NutritionActionState> {
  const planId = String(formData.get('planId') ?? '').trim() || null;
  const loggedDate =
    String(formData.get('loggedDate') ?? '').trim() ||
    new Date().toISOString().slice(0, 10);
  const adherenceScore = parseOptionalNumber(formData.get('adherenceScore'));
  const waterMl = parseOptionalNumber(formData.get('waterMl'));
  const sleepHours = parseOptionalNumber(formData.get('sleepHours'));
  const steps = parseOptionalNumber(formData.get('steps'));
  const mealsCompleted = parseOptionalNumber(formData.get('mealsCompleted'));
  const notes = String(formData.get('notes') ?? '').trim() || null;

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect('/login');

  const { error } = await supabase.from('nutrition_logs').upsert(
    {
      client_id: user.id,
      plan_id: planId,
      logged_date: loggedDate,
      adherence_score:
        adherenceScore !== null
          ? Math.min(5, Math.max(1, Math.round(adherenceScore)))
          : null,
      water_ml: waterMl !== null ? Math.max(0, Math.round(waterMl)) : null,
      habits_json: {
        sleepHours,
        steps,
        mealsCompleted,
      },
      notes,
    },
    { onConflict: 'client_id,logged_date' }
  );

  if (error) return { error: error.message };

  revalidatePath('/app/client/nutrition');
  return { message: 'Registro diario guardado correctamente.' };
}

export async function createNutritionalAssessmentAction(
  _prevState: NutritionActionState,
  formData: FormData
): Promise<NutritionActionState> {
  const clientId = String(formData.get('clientId') ?? '').trim();
  const assessedAt =
    String(formData.get('assessedAt') ?? '').trim() ||
    new Date().toISOString().slice(0, 10);
  const dietaryHistory = String(formData.get('dietaryHistory') ?? '').trim() || null;
  const clinicalNotes = String(formData.get('clinicalNotes') ?? '').trim() || null;

  if (!clientId) {
    return { error: 'Selecciona un paciente activo.' };
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect('/login');

  const { error } = await supabase.from('nutritional_assessments').insert({
    client_id: clientId,
    nutritionist_id: user.id,
    assessed_at: assessedAt,
    anthropometry_json: {
      weightKg: parseOptionalNumber(formData.get('weightKg')),
      heightCm: parseOptionalNumber(formData.get('heightCm')),
      waistCm: parseOptionalNumber(formData.get('waistCm')),
      bodyFatPct: parseOptionalNumber(formData.get('bodyFatPct')),
    },
    dietary_history: dietaryHistory,
    clinical_notes: clinicalNotes,
  });

  if (error) return { error: error.message };

  revalidatePath('/app/nutritionist/assessments');
  return { message: 'Evaluación nutricional registrada.' };
}

export async function updateNutritionalAssessmentAction(
  _prevState: NutritionActionState,
  formData: FormData
): Promise<NutritionActionState> {
  const assessmentId = String(formData.get('assessmentId') ?? '').trim();
  const assessedAt = String(formData.get('assessedAt') ?? '').trim();
  const dietaryHistory = String(formData.get('dietaryHistory') ?? '').trim() || null;
  const clinicalNotes = String(formData.get('clinicalNotes') ?? '').trim() || null;

  if (!assessmentId) {
    return { error: 'Evaluación no encontrada.' };
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect('/login');

  const payload: Record<string, unknown> = {
    anthropometry_json: {
      weightKg: parseOptionalNumber(formData.get('weightKg')),
      heightCm: parseOptionalNumber(formData.get('heightCm')),
      waistCm: parseOptionalNumber(formData.get('waistCm')),
      bodyFatPct: parseOptionalNumber(formData.get('bodyFatPct')),
    },
    dietary_history: dietaryHistory,
    clinical_notes: clinicalNotes,
  };
  if (assessedAt) {
    payload.assessed_at = assessedAt;
  }

  const { error } = await supabase
    .from('nutritional_assessments')
    .update(payload)
    .eq('id', assessmentId)
    .eq('nutritionist_id', user.id);

  if (error) return { error: error.message };

  revalidatePath('/app/nutritionist/assessments');
  return { message: 'Evaluación nutricional actualizada.' };
}

export async function deleteNutritionalAssessmentAction(
  assessmentId: string
): Promise<void> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect('/login');

  await supabase
    .from('nutritional_assessments')
    .delete()
    .eq('id', assessmentId)
    .eq('nutritionist_id', user.id);

  revalidatePath('/app/nutritionist/assessments');
}
