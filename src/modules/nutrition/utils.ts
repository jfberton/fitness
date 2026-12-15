import type {
  FoodItem,
  GroceryListItem,
  MealSlot,
  NutritionPlanMealDetail,
} from './types';

export const EQUIVALENT_GROUP_LABELS: Record<string, string> = {
  proteina_magra: 'Proteína magra',
  cereal_sin_grasa: 'Cereal / Leguminosa',
  grasa_saludable: 'Grasa saludable',
  verdura: 'Verdura',
  fruta: 'Fruta',
  lacteo: 'Lácteo',
};

export const MEAL_SLOT_ORDER: MealSlot[] = [
  'desayuno',
  'colacion_am',
  'almuerzo',
  'merienda',
  'cena',
  'colacion_pm',
];

export const MEAL_SLOT_LABELS: Record<MealSlot, string> = {
  desayuno: 'Desayuno',
  colacion_am: 'Colación AM',
  almuerzo: 'Almuerzo / Comida',
  merienda: 'Merienda / Colación PM',
  cena: 'Cena',
  colacion_pm: 'Colación nocturna',
};

export interface PlanMacrosTotals {
  calories: number;
  proteinG: number;
  carbsG: number;
  fatG: number;
  fiberG: number;
}

export function computePlanTotals(meals: NutritionPlanMealDetail[]): PlanMacrosTotals {
  let calories = 0;
  let proteinG = 0;
  let carbsG = 0;
  let fatG = 0;
  let fiberG = 0;

  for (const meal of meals) {
    const qty = meal.quantity || 1;
    if (meal.food) {
      calories += meal.food.caloriesKcal * qty;
      proteinG += meal.food.proteinG * qty;
      carbsG += meal.food.carbsG * qty;
      fatG += meal.food.fatG * qty;
      fiberG += meal.food.fiberG * qty;
    } else if (meal.recipe) {
      for (const ing of meal.recipe.ingredients) {
        calories += (ing.caloriesKcal ?? 0) * qty;
        proteinG += (ing.proteinG ?? 0) * qty;
        carbsG += (ing.carbsG ?? 0) * qty;
        fatG += (ing.fatG ?? 0) * qty;
      }
    }
  }

  return {
    calories: Math.round(calories),
    proteinG: Math.round(proteinG * 10) / 10,
    carbsG: Math.round(carbsG * 10) / 10,
    fatG: Math.round(fatG * 10) / 10,
    fiberG: Math.round(fiberG * 10) / 10,
  };
}

export function findEquivalentFoods(
  currentFoodId: string,
  equivalentGroup: string | null,
  allFoods: FoodItem[]
): FoodItem[] {
  if (!equivalentGroup) return [];
  return allFoods.filter(
    (f) => f.id !== currentFoodId && f.equivalentGroup === equivalentGroup
  );
}

export function generateGroceryList(
  meals: NutritionPlanMealDetail[],
  days: 1 | 7
): GroceryListItem[] {
  const map = new Map<string, GroceryListItem>();

  const addItem = (
    name: string,
    category: string,
    qty: number,
    unit: string
  ) => {
    const cleanName = name.trim();
    if (!cleanName) return;
    const cleanUnit = (unit || 'porción').trim().toLowerCase();
    const key = `${cleanName.toLowerCase()}::${cleanUnit}`;
    const existing = map.get(key);
    const amount = qty * days;

    if (existing) {
      existing.totalQuantity = Math.round((existing.totalQuantity + amount) * 100) / 100;
    } else {
      map.set(key, {
        key,
        name: cleanName,
        category,
        categoryLabel: EQUIVALENT_GROUP_LABELS[category] ?? 'Ingredientes de receta',
        totalQuantity: Math.round(amount * 100) / 100,
        unit: cleanUnit,
      });
    }
  };

  for (const meal of meals) {
    const mealQty = meal.quantity || 1;
    if (meal.food) {
      const unitLabel =
        meal.unit === 'portion'
          ? `porción (${meal.food.servingSizeG} g)`
          : meal.unit;
      addItem(
        meal.food.name,
        meal.food.equivalentGroup ?? 'otros',
        mealQty,
        unitLabel
      );
    } else if (meal.recipe) {
      if (meal.recipe.ingredients.length > 0) {
        for (const ing of meal.recipe.ingredients) {
          addItem(
            ing.name,
            'ingredientes_receta',
            (ing.quantity || 1) * mealQty,
            ing.unit || 'unidad'
          );
        }
      } else {
        addItem(meal.recipe.title, 'ingredientes_receta', mealQty, meal.unit);
      }
    }
  }

  return Array.from(map.values()).sort((a, b) =>
    a.categoryLabel.localeCompare(b.categoryLabel) || a.name.localeCompare(b.name)
  );
}
