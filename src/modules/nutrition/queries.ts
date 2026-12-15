import { createClient } from '@/lib/supabase/server';
import type {
  ActivePatientOption,
  FoodItem,
  MacrosTarget,
  MealSlot,
  NutritionalAnthropometry,
  NutritionalAssessmentItem,
  NutritionLogHabits,
  NutritionLogItem,
  NutritionPlanItem,
  NutritionPlanMealDetail,
  RecipeIngredient,
  RecipeItem,
} from './types';
import { MEAL_SLOT_ORDER } from './utils';

function hasSupabaseEnv(): boolean {
  return Boolean(
    process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  );
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function mapFoodRow(row: any): FoodItem {
  return {
    id: row.id,
    slug: row.slug ?? null,
    createdBy: row.created_by ?? null,
    isGlobal: Boolean(row.is_global),
    name: row.name,
    equivalentGroup: row.equivalent_group ?? null,
    servingSizeG: Number(row.serving_size_g),
    caloriesKcal: Number(row.calories_kcal),
    proteinG: Number(row.protein_g),
    carbsG: Number(row.carbs_g),
    fatG: Number(row.fat_g),
    fiberG: Number(row.fiber_g),
  };
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function mapRecipeRow(row: any): RecipeItem {
  return {
    id: row.id,
    createdBy: row.created_by ?? null,
    isGlobal: Boolean(row.is_global),
    title: row.title,
    instructions: row.instructions ?? null,
    ingredients: Array.isArray(row.ingredients_json)
      ? (row.ingredients_json as RecipeIngredient[])
      : [],
    prepMinutes: row.prep_minutes ?? null,
  };
}

export async function getFoodAndRecipeLibrary(params?: {
  search?: string;
  equivalentGroup?: string;
}): Promise<{
  foods: FoodItem[];
  recipes: RecipeItem[];
}> {
  if (!hasSupabaseEnv()) return { foods: [], recipes: [] };

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { foods: [], recipes: [] };

  let foodQuery = supabase
    .from('foods')
    .select('*')
    .order('is_global', { ascending: true })
    .order('name', { ascending: true });

  const search = params?.search?.trim();
  if (search) {
    foodQuery = foodQuery.ilike('name', `%${search}%`);
  }
  if (params?.equivalentGroup) {
    foodQuery = foodQuery.eq('equivalent_group', params.equivalentGroup);
  }

  let recipeQuery = supabase
    .from('recipes')
    .select('*')
    .order('created_at', { ascending: false });

  if (search) {
    recipeQuery = recipeQuery.ilike('title', `%${search}%`);
  }

  const [{ data: foodRows }, { data: recipeRows }] = await Promise.all([
    foodQuery.limit(200),
    recipeQuery.limit(100),
  ]);

  return {
    foods: (foodRows ?? []).map(mapFoodRow),
    recipes: (recipeRows ?? []).map(mapRecipeRow),
  };
}

async function getActivePatientsForNutritionist(
  userId: string
): Promise<ActivePatientOption[]> {
  const supabase = await createClient();
  const { data: links } = await supabase
    .from('client_professional_links')
    .select('client_id')
    .eq('professional_id', userId)
    .eq('discipline', 'nutrition')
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

async function mapPlansWithMeals(
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  rawPlans: any[],
  clientNameMap: Map<string, string>
): Promise<NutritionPlanItem[]> {
  if (rawPlans.length === 0) return [];
  const supabase = await createClient();
  const planIds = rawPlans.map((p) => p.id);

  const { data: rawMeals } = await supabase
    .from('nutrition_plan_meals')
    .select('*, foods(*), recipes(*)')
    .in('plan_id', planIds)
    .order('sort_order', { ascending: true });

  const mealsByPlan = new Map<string, NutritionPlanMealDetail[]>();
  for (const row of rawMeals ?? []) {
    const detail: NutritionPlanMealDetail = {
      id: row.id,
      planId: row.plan_id,
      mealSlot: row.meal_slot as MealSlot,
      sortOrder: row.sort_order,
      foodId: row.food_id,
      recipeId: row.recipe_id,
      quantity: Number(row.quantity),
      unit: row.unit,
      notes: row.notes,
      food: row.foods ? mapFoodRow(row.foods) : null,
      recipe: row.recipes ? mapRecipeRow(row.recipes) : null,
    };
    const arr = mealsByPlan.get(row.plan_id) ?? [];
    arr.push(detail);
    mealsByPlan.set(row.plan_id, arr);
  }

  for (const list of mealsByPlan.values()) {
    list.sort(
      (a, b) =>
        MEAL_SLOT_ORDER.indexOf(a.mealSlot) - MEAL_SLOT_ORDER.indexOf(b.mealSlot) ||
        a.sortOrder - b.sortOrder
    );
  }

  return rawPlans.map((p) => ({
    id: p.id,
    nutritionistId: p.nutritionist_id,
    clientId: p.client_id,
    clientName: clientNameMap.get(p.client_id) ?? 'Paciente',
    title: p.title,
    dailyCaloriesTarget: p.daily_calories_target,
    macrosTarget: (p.macros_target_json as MacrosTarget) ?? {
      proteinG: null,
      carbsG: null,
      fatG: null,
    },
    notes: p.notes,
    isActive: Boolean(p.is_active),
    createdAt: p.created_at,
    meals: mealsByPlan.get(p.id) ?? [],
  }));
}

export async function getNutritionistPlansData(): Promise<{
  activePatients: ActivePatientOption[];
  plans: NutritionPlanItem[];
  foods: FoodItem[];
  recipes: RecipeItem[];
}> {
  if (!hasSupabaseEnv()) {
    return { activePatients: [], plans: [], foods: [], recipes: [] };
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return { activePatients: [], plans: [], foods: [], recipes: [] };
  }

  const [activePatients, { data: rawPlans }, library] = await Promise.all([
    getActivePatientsForNutritionist(user.id),
    supabase
      .from('nutrition_plans')
      .select('*')
      .eq('nutritionist_id', user.id)
      .order('created_at', { ascending: false }),
    getFoodAndRecipeLibrary(),
  ]);

  const patientNameMap = new Map(activePatients.map((p) => [p.clientId, p.clientName]));
  const plans = await mapPlansWithMeals(rawPlans ?? [], patientNameMap);

  return {
    activePatients,
    plans,
    foods: library.foods,
    recipes: library.recipes,
  };
}

export async function getNutritionistAssessmentsData(): Promise<{
  activePatients: ActivePatientOption[];
  assessments: NutritionalAssessmentItem[];
}> {
  if (!hasSupabaseEnv()) {
    return { activePatients: [], assessments: [] };
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return { activePatients: [], assessments: [] };
  }

  const [activePatients, { data: rawAssessments }] = await Promise.all([
    getActivePatientsForNutritionist(user.id),
    supabase
      .from('nutritional_assessments')
      .select('*')
      .eq('nutritionist_id', user.id)
      .order('assessed_at', { ascending: false })
      .limit(50),
  ]);

  const patientNameMap = new Map(activePatients.map((p) => [p.clientId, p.clientName]));
  const assessments: NutritionalAssessmentItem[] = (rawAssessments ?? []).map((a) => ({
    id: a.id,
    clientId: a.client_id,
    clientName: patientNameMap.get(a.client_id) ?? 'Paciente',
    nutritionistId: a.nutritionist_id,
    assessedAt: a.assessed_at,
    anthropometry: (a.anthropometry_json as NutritionalAnthropometry) ?? {},
    dietaryHistory: a.dietary_history,
    clinicalNotes: a.clinical_notes,
  }));

  return { activePatients, assessments };
}

export async function getClientNutritionData(): Promise<{
  activePlan: NutritionPlanItem | null;
  equivalentFoodsPool: FoodItem[];
  logs: NutritionLogItem[];
}> {
  if (!hasSupabaseEnv()) {
    return { activePlan: null, equivalentFoodsPool: [], logs: [] };
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return { activePlan: null, equivalentFoodsPool: [], logs: [] };
  }

  const [{ data: rawPlans }, { data: foodRows }, { data: logRows }] = await Promise.all([
    supabase
      .from('nutrition_plans')
      .select('*')
      .eq('client_id', user.id)
      .eq('is_active', true)
      .order('created_at', { ascending: false })
      .limit(1),
    supabase.from('foods').select('*').order('name', { ascending: true }).limit(200),
    supabase
      .from('nutrition_logs')
      .select('*')
      .eq('client_id', user.id)
      .order('logged_date', { ascending: false })
      .limit(14),
  ]);

  const plans = await mapPlansWithMeals(rawPlans ?? [], new Map());
  const logs: NutritionLogItem[] = (logRows ?? []).map((l) => ({
    id: l.id,
    clientId: l.client_id,
    planId: l.plan_id,
    loggedDate: l.logged_date,
    adherenceScore: l.adherence_score,
    waterMl: l.water_ml,
    habits: (l.habits_json as NutritionLogHabits) ?? {},
    notes: l.notes,
  }));

  return {
    activePlan: plans[0] ?? null,
    equivalentFoodsPool: (foodRows ?? []).map(mapFoodRow),
    logs,
  };
}
