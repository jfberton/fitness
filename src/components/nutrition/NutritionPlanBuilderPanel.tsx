'use client';

import { useActionState, useState, useTransition } from 'react';
import {
  SketchApple,
  SketchNotebook,
} from '@/components/sketch/SketchIllustrations';
import {
  addMealToPlanAction,
  createNutritionPlanAction,
  deleteNutritionPlanAction,
  removeMealFromPlanAction,
  type NutritionActionState,
} from '@/modules/nutrition/actions';
import type {
  ActivePatientOption,
  FoodItem,
  NutritionPlanItem,
  RecipeItem,
} from '@/modules/nutrition/types';
import {
  computePlanTotals,
  MEAL_SLOT_LABELS,
  MEAL_SLOT_ORDER,
} from '@/modules/nutrition/utils';

const initialState: NutritionActionState = {};

interface NutritionPlanBuilderPanelProps {
  activePatients: ActivePatientOption[];
  plans: NutritionPlanItem[];
  foods: FoodItem[];
  recipes: RecipeItem[];
}

function MacroProgressBar({
  label,
  current,
  target,
  unit,
  barColor,
}: {
  label: string;
  current: number;
  target: number | null;
  unit: string;
  barColor: string;
}) {
  const pct = target && target > 0 ? Math.min(100, Math.round((current / target) * 100)) : 0;
  return (
    <div className="space-y-1">
      <div className="flex items-center justify-between text-[11px]">
        <span className="font-semibold text-stone-700">{label}</span>
        <span className="text-stone-600">
          {current}
          {target ? ` / ${target}` : ''} {unit}
        </span>
      </div>
      <div className="h-2 w-full overflow-hidden rounded-full bg-stone-200">
        <div
          className={`h-full rounded-full transition-all ${barColor}`}
          style={{ width: `${target ? pct : 100}%` }}
        />
      </div>
    </div>
  );
}

export function NutritionPlanBuilderPanel({
  activePatients,
  plans,
  foods,
  recipes,
}: NutritionPlanBuilderPanelProps) {
  const [selectedPlanId, setSelectedPlanId] = useState<string>(plans[0]?.id ?? '');
  const [itemSearch, setItemSearch] = useState('');
  const [isPending, startTransition] = useTransition();

  const [planState, planAction, isCreatingPlan] = useActionState(
    createNutritionPlanAction,
    initialState
  );
  const [mealState, mealAction, isAddingMeal] = useActionState(
    addMealToPlanAction,
    initialState
  );

  const selectedPlan = plans.find((p) => p.id === selectedPlanId) ?? plans[0] ?? null;
  const totals = selectedPlan ? computePlanTotals(selectedPlan.meals) : null;

  const q = itemSearch.trim().toLowerCase();
  const filteredFoods = foods.filter((f) => !q || f.name.toLowerCase().includes(q));
  const filteredRecipes = recipes.filter((r) => !q || r.title.toLowerCase().includes(q));

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-stone-900">
          Constructor de Planes Nutricionales
        </h1>
        <p className="text-xs text-stone-500">
          Asigna objetivos calóricos y de macros por paciente y organiza sus tiempos de comida.
        </p>
      </div>

      {/* Formulario crear plan */}
      <form
        action={planAction}
        className="space-y-3 rounded-2xl border-2 border-stone-900 bg-white p-5"
      >
        <h2 className="text-sm font-bold text-stone-900">Nuevo plan nutricional</h2>

        {activePatients.length === 0 ? (
          <p className="rounded-xl border border-amber-300 bg-amber-50 p-3 text-xs text-amber-900">
            Necesitas al menos un paciente activo en Nutrición para crear un plan.
          </p>
        ) : (
          <>
            <div className="grid gap-3 sm:grid-cols-2">
              <select
                name="clientId"
                required
                className="rounded-xl border border-stone-300 bg-white px-3 py-2 text-sm"
              >
                {activePatients.map((p) => (
                  <option key={p.clientId} value={p.clientId}>
                    Paciente: {p.clientName}
                  </option>
                ))}
              </select>
              <input
                name="title"
                required
                placeholder="Ej. Plan Recomposición Corporal — Fase 1"
                className="rounded-xl border border-stone-300 px-3 py-2 text-sm"
              />
            </div>

            <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-5">
              <div>
                <label className="block text-[10px] font-semibold text-stone-600">
                  Calorías obj.
                </label>
                <input
                  name="dailyCaloriesTarget"
                  type="number"
                  placeholder="2000"
                  className="mt-0.5 w-full rounded-lg border border-stone-300 px-2.5 py-1.5 text-xs"
                />
              </div>
              <div>
                <label className="block text-[10px] font-semibold text-stone-600">
                  Proteína (g)
                </label>
                <input
                  name="proteinTargetG"
                  type="number"
                  placeholder="140"
                  className="mt-0.5 w-full rounded-lg border border-stone-300 px-2.5 py-1.5 text-xs"
                />
              </div>
              <div>
                <label className="block text-[10px] font-semibold text-stone-600">
                  Carbos (g)
                </label>
                <input
                  name="carbsTargetG"
                  type="number"
                  placeholder="210"
                  className="mt-0.5 w-full rounded-lg border border-stone-300 px-2.5 py-1.5 text-xs"
                />
              </div>
              <div>
                <label className="block text-[10px] font-semibold text-stone-600">
                  Grasas (g)
                </label>
                <input
                  name="fatTargetG"
                  type="number"
                  placeholder="65"
                  className="mt-0.5 w-full rounded-lg border border-stone-300 px-2.5 py-1.5 text-xs"
                />
              </div>
              <button
                type="submit"
                disabled={isCreatingPlan}
                className="self-end rounded-xl border-2 border-stone-900 bg-emerald-600 px-4 py-2 text-xs font-bold text-white hover:bg-emerald-700 cursor-pointer"
              >
                {isCreatingPlan ? 'Creando...' : '+ Crear plan'}
              </button>
            </div>
          </>
        )}

        {planState.error && <p className="text-xs text-red-600">{planState.error}</p>}
        {planState.message && (
          <p className="text-xs text-emerald-700 font-semibold">{planState.message}</p>
        )}
      </form>

      {/* Editor del plan seleccionado */}
      <div className="grid gap-5 lg:grid-cols-12">
        <div className="lg:col-span-4 space-y-2">
          <h2 className="text-xs font-bold uppercase tracking-wider text-stone-500">
            Planes Creados ({plans.length})
          </h2>

          {plans.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-stone-300 bg-white p-6 text-center">
              <SketchApple className="mx-auto h-10 w-10 text-stone-400" />
              <p className="mt-2 text-xs text-stone-500">
                Crea tu primer plan arriba para armar las comidas del día.
              </p>
            </div>
          ) : (
            <div className="space-y-2">
              {plans.map((p) => {
                const active = selectedPlan?.id === p.id;
                return (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => setSelectedPlanId(p.id)}
                    className={`w-full text-left rounded-2xl border-2 p-3.5 transition cursor-pointer ${
                      active
                        ? 'border-stone-900 bg-emerald-50/70 shadow-[3px_3px_0px_#1c1917]'
                        : 'border-stone-200 bg-white hover:border-stone-400'
                    }`}
                  >
                    <p className="font-bold text-sm text-stone-900">{p.title}</p>
                    <p className="mt-0.5 text-xs text-stone-600">
                      {p.clientName}
                      {p.dailyCaloriesTarget ? ` • Meta ${p.dailyCaloriesTarget} kcal` : ''}
                    </p>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        <div className="lg:col-span-8">
          {!selectedPlan || !totals ? (
            <div className="rounded-2xl border border-stone-200 bg-white p-8 text-center">
              <SketchNotebook className="mx-auto h-10 w-10 text-stone-400" />
              <p className="mt-2 text-sm text-stone-500">
                Selecciona o crea un plan nutricional para añadir comidas.
              </p>
            </div>
          ) : (
            <div className="space-y-5 rounded-2xl border-2 border-stone-900 bg-white p-5">
              <div className="flex items-start justify-between gap-3 border-b border-stone-200 pb-3">
                <div>
                  <h2 className="text-lg font-bold text-stone-900">{selectedPlan.title}</h2>
                  <div className="mt-0.5 flex flex-wrap items-center gap-2">
                    <p className="text-xs text-stone-500">
                      Paciente: {selectedPlan.clientName}
                    </p>
                    <span className="rounded-full bg-emerald-50 border border-emerald-200 px-2 py-0.5 text-[10px] font-medium text-emerald-800">
                      Guardado automático al añadir o quitar comidas
                    </span>
                  </div>
                </div>
                <button
                  type="button"
                  disabled={isPending}
                  onClick={() =>
                    startTransition(() => deleteNutritionPlanAction(selectedPlan.id))
                  }
                  className="rounded-lg border border-red-200 px-2.5 py-1 text-xs font-medium text-red-700 hover:bg-red-50 cursor-pointer"
                >
                  Eliminar plan
                </button>
              </div>

              {/* Comparativa Macros en vivo */}
              <div className="grid gap-3 rounded-xl border border-stone-200 bg-stone-50/80 p-4 sm:grid-cols-2">
                <MacroProgressBar
                  label="Calorías totales"
                  current={totals.calories}
                  target={selectedPlan.dailyCaloriesTarget}
                  unit="kcal"
                  barColor="bg-stone-900"
                />
                <MacroProgressBar
                  label="Proteína"
                  current={totals.proteinG}
                  target={selectedPlan.macrosTarget.proteinG ?? null}
                  unit="g"
                  barColor="bg-emerald-600"
                />
                <MacroProgressBar
                  label="Carbohidratos"
                  current={totals.carbsG}
                  target={selectedPlan.macrosTarget.carbsG ?? null}
                  unit="g"
                  barColor="bg-amber-500"
                />
                <MacroProgressBar
                  label="Grasas"
                  current={totals.fatG}
                  target={selectedPlan.macrosTarget.fatG ?? null}
                  unit="g"
                  barColor="bg-sky-600"
                />
              </div>

              {/* Formulario agregar alimento o receta */}
              <form
                action={mealAction}
                className="space-y-3 rounded-xl border border-stone-200 bg-amber-50/30 p-4"
              >
                <input type="hidden" name="planId" value={selectedPlan.id} />

                <div className="grid gap-2 sm:grid-cols-3">
                  <select
                    name="mealSlot"
                    className="rounded-lg border border-stone-300 bg-white px-3 py-1.5 text-xs font-medium"
                  >
                    {MEAL_SLOT_ORDER.map((slot) => (
                      <option key={slot} value={slot}>
                        {MEAL_SLOT_LABELS[slot]}
                      </option>
                    ))}
                  </select>

                  <input
                    type="search"
                    value={itemSearch}
                    onChange={(e) => setItemSearch(e.target.value)}
                    placeholder="Filtrar alimento o receta..."
                    className="rounded-lg border border-stone-300 bg-white px-3 py-1.5 text-xs"
                  />

                  <select
                    name="itemRef"
                    required
                    className="rounded-lg border border-stone-300 bg-white px-3 py-1.5 text-xs"
                  >
                    <option value="">Selecciona alimento / receta...</option>
                    <optgroup label="Alimentos">
                      {filteredFoods.slice(0, 80).map((f) => (
                        <option key={f.id} value={`food:${f.id}`}>
                          {f.name} ({f.caloriesKcal} kcal / {f.servingSizeG}g)
                        </option>
                      ))}
                    </optgroup>
                    {filteredRecipes.length > 0 && (
                      <optgroup label="Recetas">
                        {filteredRecipes.map((r) => (
                          <option key={r.id} value={`recipe:${r.id}`}>
                            [Receta] {r.title}
                          </option>
                        ))}
                      </optgroup>
                    )}
                  </select>
                </div>

                <div className="grid gap-2 sm:grid-cols-4">
                  <input
                    name="quantity"
                    type="number"
                    step="0.25"
                    min={0.1}
                    defaultValue={1}
                    className="rounded-lg border border-stone-300 bg-white px-3 py-1.5 text-xs"
                    placeholder="Cantidad"
                  />
                  <input
                    name="unit"
                    defaultValue="porción"
                    className="rounded-lg border border-stone-300 bg-white px-3 py-1.5 text-xs"
                    placeholder="Unidad (ej. porción, taza)"
                  />
                  <input
                    name="notes"
                    className="rounded-lg border border-stone-300 bg-white px-3 py-1.5 text-xs"
                    placeholder="Indicaciones opcionales..."
                  />
                  <button
                    type="submit"
                    disabled={isAddingMeal}
                    className="rounded-lg border-2 border-stone-900 bg-stone-900 px-3 py-1.5 text-xs font-semibold text-white cursor-pointer"
                  >
                    {isAddingMeal ? 'Agregando...' : '+ Añadir comida'}
                  </button>
                </div>

                {mealState.error && <p className="text-xs text-red-600">{mealState.error}</p>}
              </form>

              {/* Comidas por horario */}
              <div className="space-y-3">
                {MEAL_SLOT_ORDER.map((slot) => {
                  const slotMeals = selectedPlan.meals.filter((m) => m.mealSlot === slot);
                  if (slotMeals.length === 0) return null;

                  return (
                    <div key={slot} className="rounded-xl border border-stone-200 overflow-hidden">
                      <div className="bg-stone-100 px-3.5 py-2 text-xs font-bold text-stone-800">
                        {MEAL_SLOT_LABELS[slot]}
                      </div>
                      <div className="divide-y divide-stone-100">
                        {slotMeals.map((m) => {
                          const label = m.food?.name ?? m.recipe?.title ?? 'Elemento';
                          const kcal = m.food
                            ? Math.round(m.food.caloriesKcal * m.quantity)
                            : null;
                          return (
                            <div
                              key={m.id}
                              className="flex items-center justify-between gap-2 px-3.5 py-2.5 text-xs"
                            >
                              <div>
                                <p className="font-semibold text-stone-900">{label}</p>
                                <p className="text-stone-500">
                                  {m.quantity} {m.unit === 'portion' ? 'porción(es)' : m.unit}
                                  {kcal !== null ? ` • ${kcal} kcal` : ''}
                                  {m.notes ? ` • ${m.notes}` : ''}
                                </p>
                              </div>
                              <button
                                type="button"
                                disabled={isPending}
                                onClick={() =>
                                  startTransition(() => removeMealFromPlanAction(m.id))
                                }
                                className="text-red-600 hover:underline cursor-pointer"
                              >
                                Quitar
                              </button>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
