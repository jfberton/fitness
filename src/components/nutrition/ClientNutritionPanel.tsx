'use client';

import { useActionState, useState } from 'react';
import {
  SketchApple,
  SketchNotebook,
} from '@/components/sketch/SketchIllustrations';
import {
  upsertNutritionLogAction,
  type NutritionActionState,
} from '@/modules/nutrition/actions';
import type {
  FoodItem,
  NutritionLogItem,
  NutritionPlanItem,
} from '@/modules/nutrition/types';
import {
  computePlanTotals,
  EQUIVALENT_GROUP_LABELS,
  findEquivalentFoods,
  generateGroceryList,
  MEAL_SLOT_LABELS,
  MEAL_SLOT_ORDER,
} from '@/modules/nutrition/utils';

const initialState: NutritionActionState = {};

interface ClientNutritionPanelProps {
  activePlan: NutritionPlanItem | null;
  equivalentFoodsPool: FoodItem[];
  logs: NutritionLogItem[];
}

export function ClientNutritionPanel({
  activePlan,
  equivalentFoodsPool,
  logs,
}: ClientNutritionPanelProps) {
  const [tab, setTab] = useState<'plan' | 'grocery' | 'log'>('plan');
  const [groceryDays, setGroceryDays] = useState<1 | 7>(7);
  const [checkedKeys, setCheckedKeys] = useState<Record<string, boolean>>({});
  const [equivalentTarget, setEquivalentTarget] = useState<FoodItem | null>(null);

  const [logState, logAction, isSavingLog] = useActionState(
    upsertNutritionLogAction,
    initialState
  );

  const totals = activePlan ? computePlanTotals(activePlan.meals) : null;
  const groceryItems = activePlan ? generateGroceryList(activePlan.meals, groceryDays) : [];
  const equivalentOptions = equivalentTarget
    ? findEquivalentFoods(
        equivalentTarget.id,
        equivalentTarget.equivalentGroup,
        equivalentFoodsPool
      )
    : [];

  const toggleCheck = (key: string) => {
    setCheckedKeys((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-xl font-bold tracking-tight text-stone-900">Mi Nutrición</h1>
        <p className="text-xs text-stone-500">
          Consulta tu plan diario, equivalentes, lista de súper automática y registro de
          hábitos.
        </p>
      </div>

      {/* Navegación mobile-first */}
      <div className="grid grid-cols-3 rounded-xl border-2 border-stone-900 bg-white p-1">
        {[
          { key: 'plan' as const, label: 'Mi Plan' },
          { key: 'grocery' as const, label: `Lista Súper (${groceryItems.length})` },
          { key: 'log' as const, label: 'Registro Diario' },
        ].map((item) => (
          <button
            key={item.key}
            type="button"
            onClick={() => setTab(item.key)}
            className={`rounded-lg py-2 text-xs font-semibold transition cursor-pointer ${
              tab === item.key ? 'bg-stone-900 text-white' : 'text-stone-600'
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      {/* TAB 1: MI PLAN */}
      {tab === 'plan' && (
        <div className="space-y-4">
          {!activePlan || !totals ? (
            <div className="rounded-2xl border-2 border-dashed border-stone-300 bg-white p-8 text-center">
              <SketchApple className="mx-auto h-12 w-12 text-stone-400" />
              <p className="mt-3 text-sm font-semibold text-stone-800">
                Aún no tienes un plan nutricional asignado
              </p>
              <p className="mt-1 text-xs text-stone-500">
                Cuando tu nutriólogo active tu plan, aquí verás tus comidas y equivalentes.
              </p>
            </div>
          ) : (
            <>
              <div className="rounded-2xl border-2 border-stone-900 bg-white p-4">
                <p className="text-xs font-semibold uppercase tracking-wide text-emerald-800">
                  Plan activo
                </p>
                <h2 className="text-base font-bold text-stone-900">{activePlan.title}</h2>
                <div className="mt-3 grid grid-cols-4 gap-2 text-center">
                  <div className="rounded-xl bg-stone-100 p-2">
                    <p className="text-xs font-bold text-stone-900">{totals.calories}</p>
                    <p className="text-[10px] text-stone-500">kcal</p>
                  </div>
                  <div className="rounded-xl bg-emerald-50 p-2">
                    <p className="text-xs font-bold text-emerald-900">{totals.proteinG} g</p>
                    <p className="text-[10px] text-emerald-700">Prot</p>
                  </div>
                  <div className="rounded-xl bg-amber-50 p-2">
                    <p className="text-xs font-bold text-amber-900">{totals.carbsG} g</p>
                    <p className="text-[10px] text-amber-700">Carbs</p>
                  </div>
                  <div className="rounded-xl bg-sky-50 p-2">
                    <p className="text-xs font-bold text-sky-900">{totals.fatG} g</p>
                    <p className="text-[10px] text-sky-700">Grasas</p>
                  </div>
                </div>
              </div>

              {MEAL_SLOT_ORDER.map((slot) => {
                const slotMeals = activePlan.meals.filter((m) => m.mealSlot === slot);
                if (slotMeals.length === 0) return null;

                return (
                  <div
                    key={slot}
                    className="rounded-2xl border-2 border-stone-900 bg-white overflow-hidden"
                  >
                    <div className="border-b border-stone-200 bg-amber-50/70 px-4 py-2 text-xs font-bold text-stone-900">
                      {MEAL_SLOT_LABELS[slot]}
                    </div>
                    <div className="divide-y divide-stone-100">
                      {slotMeals.map((m) => (
                        <div key={m.id} className="p-3.5 flex items-start justify-between gap-3">
                          <div>
                            <p className="text-sm font-semibold text-stone-900">
                              {m.food?.name ?? m.recipe?.title ?? 'Comida'}
                            </p>
                            <p className="text-xs text-stone-600">
                              {m.quantity}{' '}
                              {m.unit === 'portion' && m.food
                                ? `porción (${m.food.servingSizeG} g)`
                                : m.unit}
                              {m.food
                                ? ` • ${Math.round(m.food.caloriesKcal * m.quantity)} kcal`
                                : ''}
                            </p>
                            {m.notes && (
                              <p className="mt-0.5 text-[11px] text-stone-500">{m.notes}</p>
                            )}
                          </div>

                          {m.food?.equivalentGroup && (
                            <button
                              type="button"
                              onClick={() => setEquivalentTarget(m.food)}
                              className="shrink-0 rounded-lg border border-emerald-300 bg-emerald-50 px-2.5 py-1 text-[11px] font-semibold text-emerald-900 hover:bg-emerald-100 cursor-pointer"
                            >
                              Ver equivalentes
                            </button>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                );
              })}
            </>
          )}
        </div>
      )}

      {/* TAB 2: LISTA DE SÚPER AUTOMÁTICA */}
      {tab === 'grocery' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between rounded-2xl border-2 border-stone-900 bg-white p-4">
            <div>
              <p className="text-sm font-bold text-stone-900">Lista de súper automática</p>
              <p className="text-xs text-stone-500">
                Calculada desde tu plan activo agrupando alimentos repetidos.
              </p>
            </div>
            <div className="inline-flex rounded-xl border border-stone-300 bg-stone-100 p-1">
              {([1, 7] as const).map((d) => (
                <button
                  key={d}
                  type="button"
                  onClick={() => setGroceryDays(d)}
                  className={`rounded-lg px-2.5 py-1 text-xs font-semibold cursor-pointer ${
                    groceryDays === d ? 'bg-stone-900 text-white' : 'text-stone-600'
                  }`}
                >
                  {d === 1 ? '1 día' : '7 días'}
                </button>
              ))}
            </div>
          </div>

          {groceryItems.length === 0 ? (
            <div className="rounded-2xl border border-stone-200 bg-white p-8 text-center text-xs text-stone-500">
              Necesitas un plan activo con comidas asignadas para generar la lista de súper.
            </div>
          ) : (
            <div className="rounded-2xl border-2 border-stone-900 bg-white divide-y divide-stone-100 overflow-hidden">
              {groceryItems.map((item) => {
                const checked = Boolean(checkedKeys[item.key]);
                return (
                  <label
                    key={item.key}
                    className="flex cursor-pointer items-center justify-between gap-3 px-4 py-3 hover:bg-stone-50"
                  >
                    <div className="flex items-center gap-3">
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() => toggleCheck(item.key)}
                        className="h-4 w-4 rounded border-stone-400"
                      />
                      <div>
                        <p
                          className={`text-sm font-medium ${
                            checked ? 'line-through text-stone-400' : 'text-stone-900'
                          }`}
                        >
                          {item.name}
                        </p>
                        <p className="text-[11px] text-stone-500">{item.categoryLabel}</p>
                      </div>
                    </div>
                    <span className="text-xs font-semibold text-stone-700">
                      {item.totalQuantity} {item.unit}
                    </span>
                  </label>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* TAB 3: REGISTRO DIARIO DE ADHERENCIA Y HÁBITOS */}
      {tab === 'log' && (
        <div className="space-y-4">
          <form
            action={logAction}
            className="rounded-2xl border-2 border-stone-900 bg-white p-4 space-y-3"
          >
            <input type="hidden" name="planId" value={activePlan?.id ?? ''} />

            <h2 className="text-sm font-bold text-stone-900">
              ¿Cómo fue tu alimentación hoy?
            </h2>

            <div className="grid grid-cols-2 gap-2.5">
              <div>
                <label className="block text-[11px] font-medium text-stone-600">Fecha</label>
                <input
                  name="loggedDate"
                  type="date"
                  defaultValue={new Date().toISOString().slice(0, 10)}
                  className="mt-0.5 w-full rounded-lg border border-stone-300 px-2.5 py-1.5 text-sm"
                />
              </div>
              <div>
                <label className="block text-[11px] font-medium text-stone-600">
                  Adherencia (1 a 5)
                </label>
                <select
                  name="adherenceScore"
                  defaultValue="5"
                  className="mt-0.5 w-full rounded-lg border border-stone-300 bg-white px-2.5 py-1.5 text-sm"
                >
                  <option value="5">5 — Excelente (100%)</option>
                  <option value="4">4 — Muy bien</option>
                  <option value="3">3 — Regular</option>
                  <option value="2">2 — Difícil</option>
                  <option value="1">1 — No seguí el plan</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-2">
              <div>
                <label className="block text-[11px] font-medium text-stone-600">
                  Agua (ml)
                </label>
                <input
                  name="waterMl"
                  type="number"
                  step="250"
                  defaultValue={2000}
                  className="mt-0.5 w-full rounded-lg border border-stone-300 px-2.5 py-1.5 text-sm"
                />
              </div>
              <div>
                <label className="block text-[11px] font-medium text-stone-600">
                  Sueño (hrs)
                </label>
                <input
                  name="sleepHours"
                  type="number"
                  step="0.5"
                  placeholder="7.5"
                  className="mt-0.5 w-full rounded-lg border border-stone-300 px-2.5 py-1.5 text-sm"
                />
              </div>
              <div>
                <label className="block text-[11px] font-medium text-stone-600">Pasos</label>
                <input
                  name="steps"
                  type="number"
                  step="500"
                  placeholder="8000"
                  className="mt-0.5 w-full rounded-lg border border-stone-300 px-2.5 py-1.5 text-sm"
                />
              </div>
            </div>

            <input
              name="notes"
              placeholder="Saciedad, energía, antojos o comentarios para tu nutriólogo..."
              className="w-full rounded-lg border border-stone-300 px-3 py-2 text-xs"
            />

            {logState.error && <p className="text-xs text-red-600">{logState.error}</p>}
            {logState.message && (
              <p className="text-xs font-semibold text-emerald-700">{logState.message}</p>
            )}

            <button
              type="submit"
              disabled={isSavingLog}
              className="w-full rounded-xl border-2 border-stone-900 bg-emerald-600 py-2.5 text-xs font-bold text-white hover:bg-emerald-700 cursor-pointer"
            >
              {isSavingLog ? 'Guardando...' : 'Guardar registro de hoy'}
            </button>
          </form>

          {/* Historial reciente */}
          <div className="rounded-2xl border-2 border-stone-900 bg-white overflow-hidden">
            {logs.length === 0 ? (
              <div className="p-6 text-center">
                <SketchNotebook className="mx-auto h-9 w-9 text-stone-400" />
                <p className="mt-2 text-xs text-stone-500">
                  Sin registros diarios todavía.
                </p>
              </div>
            ) : (
              <div className="divide-y divide-stone-100">
                {logs.map((l) => (
                  <div key={l.id} className="p-3.5 space-y-1">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-bold text-stone-900">{l.loggedDate}</span>
                      <span className="rounded-full bg-emerald-100 px-2 py-0.5 font-semibold text-emerald-900">
                        Adherencia: {l.adherenceScore ?? '-'}/5
                      </span>
                    </div>
                    <p className="text-xs text-stone-600">
                      {l.waterMl !== null ? `Agua: ${l.waterMl} ml` : ''}
                      {l.habits.sleepHours ? ` • Sueño: ${l.habits.sleepHours} h` : ''}
                      {l.habits.steps ? ` • ${l.habits.steps} pasos` : ''}
                    </p>
                    {l.notes && <p className="text-xs text-stone-500 italic">{l.notes}</p>}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* MODAL DE EQUIVALENTES */}
      {equivalentTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-stone-950/50 p-4">
          <div className="max-h-[85vh] w-full max-w-md overflow-y-auto rounded-2xl border-2 border-stone-900 bg-white p-5 shadow-[4px_4px_0px_#1c1917]">
            <div className="flex items-start justify-between gap-2">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-wide text-emerald-700">
                  {EQUIVALENT_GROUP_LABELS[equivalentTarget.equivalentGroup ?? ''] ??
                    'Equivalentes'}
                </p>
                <h2 className="text-base font-bold text-stone-900">
                  Opciones equivalentes a {equivalentTarget.name}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setEquivalentTarget(null)}
                className="text-sm font-bold text-stone-500 hover:text-stone-900 cursor-pointer"
              >
                ✕
              </button>
            </div>

            <div className="mt-4 divide-y divide-stone-100">
              {equivalentOptions.length === 0 ? (
                <p className="py-4 text-xs text-stone-500">
                  No hay otras opciones registradas en este grupo equivalente.
                </p>
              ) : (
                equivalentOptions.map((opt) => (
                  <div key={opt.id} className="py-2.5 flex items-center justify-between text-xs">
                    <div>
                      <p className="font-semibold text-stone-900">{opt.name}</p>
                      <p className="text-stone-500">Porción: {opt.servingSizeG} g</p>
                    </div>
                    <span className="font-bold text-stone-700">{opt.caloriesKcal} kcal</span>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
