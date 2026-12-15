export type EquivalentGroup =
  | 'proteina_magra'
  | 'cereal_sin_grasa'
  | 'grasa_saludable'
  | 'verdura'
  | 'fruta'
  | 'lacteo';

export type MealSlot =
  | 'desayuno'
  | 'colacion_am'
  | 'almuerzo'
  | 'merienda'
  | 'cena'
  | 'colacion_pm';

export interface FoodItem {
  id: string;
  slug: string | null;
  createdBy: string | null;
  isGlobal: boolean;
  name: string;
  equivalentGroup: string | null;
  servingSizeG: number;
  caloriesKcal: number;
  proteinG: number;
  carbsG: number;
  fatG: number;
  fiberG: number;
}

export interface RecipeIngredient {
  name: string;
  quantity: number;
  unit: string;
  caloriesKcal?: number;
  proteinG?: number;
  carbsG?: number;
  fatG?: number;
}

export interface RecipeItem {
  id: string;
  createdBy: string | null;
  isGlobal: boolean;
  title: string;
  instructions: string | null;
  ingredients: RecipeIngredient[];
  prepMinutes: number | null;
}

export interface MacrosTarget {
  proteinG: number | null;
  carbsG: number | null;
  fatG: number | null;
}

export interface NutritionPlanMealDetail {
  id: string;
  planId: string;
  mealSlot: MealSlot;
  sortOrder: number;
  foodId: string | null;
  recipeId: string | null;
  quantity: number;
  unit: string;
  notes: string | null;
  food: FoodItem | null;
  recipe: RecipeItem | null;
}

export interface NutritionPlanItem {
  id: string;
  nutritionistId: string;
  clientId: string;
  clientName?: string;
  title: string;
  dailyCaloriesTarget: number | null;
  macrosTarget: MacrosTarget;
  notes: string | null;
  isActive: boolean;
  createdAt: string;
  meals: NutritionPlanMealDetail[];
}

export interface GroceryListItem {
  key: string;
  name: string;
  category: string;
  categoryLabel: string;
  totalQuantity: number;
  unit: string;
}

export interface NutritionLogHabits {
  sleepHours?: number | null;
  steps?: number | null;
  mealsCompleted?: number | null;
}

export interface NutritionLogItem {
  id: string;
  clientId: string;
  planId: string | null;
  loggedDate: string;
  adherenceScore: number | null;
  waterMl: number | null;
  habits: NutritionLogHabits;
  notes: string | null;
}

export interface NutritionalAnthropometry {
  weightKg?: number | null;
  heightCm?: number | null;
  waistCm?: number | null;
  bodyFatPct?: number | null;
}

export interface NutritionalAssessmentItem {
  id: string;
  clientId: string;
  clientName?: string;
  nutritionistId: string;
  assessedAt: string;
  anthropometry: NutritionalAnthropometry;
  dietaryHistory: string | null;
  clinicalNotes: string | null;
}

export interface ActivePatientOption {
  clientId: string;
  clientName: string;
}
