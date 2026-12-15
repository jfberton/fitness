'use client';

import { useActionState, useState, useTransition } from 'react';
import {
  SketchApple,
  SketchNotebook,
} from '@/components/sketch/SketchIllustrations';
import {
  createCustomFoodAction,
  createRecipeAction,
  deleteCustomFoodAction,
  deleteRecipeAction,
  type NutritionActionState,
} from '@/modules/nutrition/actions';
import type {
  FoodItem,
  RecipeIngredient,
  RecipeItem,
} from '@/modules/nutrition/types';
import { EQUIVALENT_GROUP_LABELS } from '@/modules/nutrition/utils';

const initialState: NutritionActionState = {};

interface FoodLibraryPanelProps {
  foods: FoodItem[];
  recipes: RecipeItem[];
  currentUserId: string;
}

export function FoodLibraryPanel({
  foods,
  recipes,
  currentUserId,
}: FoodLibraryPanelProps) {
  const [tab, setTab] = useState<'foods' | 'recipes'>('foods');
  const [search, setSearch] = useState('');
  const [groupFilter, setGroupFilter] = useState('');
  const [foodModalOpen, setFoodModalOpen] = useState(false);
  const [recipeModalOpen, setRecipeModalOpen] = useState(false);
  const [isPending, startTransition] = useTransition();

  // Ingredientes dinámicos en el modal de receta
  const [ingredients, setIngredients] = useState<RecipeIngredient[]>([
    { name: '', quantity: 1, unit: 'porción', caloriesKcal: 0, proteinG: 0, carbsG: 0, fatG: 0 },
  ]);

  const [foodState, foodAction, isSavingFood] = useActionState(
    createCustomFoodAction,
    initialState
  );
  const [recipeState, recipeAction, isSavingRecipe] = useActionState(
    createRecipeAction,
    initialState
  );

  const q = search.trim().toLowerCase();
  const filteredFoods = foods.filter((f) => {
    const matchesSearch = !q || f.name.toLowerCase().includes(q);
    const matchesGroup = !groupFilter || f.equivalentGroup === groupFilter;
    return matchesSearch && matchesGroup;
  });

  const filteredRecipes = recipes.filter(
    (r) => !q || r.title.toLowerCase().includes(q)
  );

  const updateIngredient = (
    idx: number,
    field: keyof RecipeIngredient,
    value: string
  ) => {
    setIngredients((prev) =>
      prev.map((ing, i) => {
        if (i !== idx) return ing;
        if (field === 'name' || field === 'unit') {
          return { ...ing, [field]: value };
        }
        return { ...ing, [field]: Number(value) || 0 };
      })
    );
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-stone-900">
            Alimentos, Equivalentes y Recetas
          </h1>
          <p className="text-xs text-stone-500">
            Catálogo base con grupos equivalentes + tus alimentos y recetas personalizadas.
          </p>
        </div>

        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => setFoodModalOpen(true)}
            className="rounded-xl border-2 border-stone-900 bg-emerald-600 px-3.5 py-2 text-xs font-bold text-white shadow-[2px_2px_0px_#1c1917] hover:bg-emerald-700 cursor-pointer"
          >
            + Nuevo alimento
          </button>
          <button
            type="button"
            onClick={() => setRecipeModalOpen(true)}
            className="rounded-xl border-2 border-stone-900 bg-amber-300 px-3.5 py-2 text-xs font-bold text-stone-900 shadow-[2px_2px_0px_#1c1917] hover:bg-amber-200 cursor-pointer"
          >
            + Nueva receta
          </button>
        </div>
      </div>

      {/* Pestañas + Buscador */}
      <div className="flex flex-col gap-3 rounded-2xl border-2 border-stone-900 bg-white p-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="inline-flex rounded-xl border border-stone-300 bg-stone-100 p-1">
          <button
            type="button"
            onClick={() => setTab('foods')}
            className={`rounded-lg px-3.5 py-1.5 text-xs font-semibold cursor-pointer ${
              tab === 'foods' ? 'bg-stone-900 text-white' : 'text-stone-600'
            }`}
          >
            Alimentos ({filteredFoods.length})
          </button>
          <button
            type="button"
            onClick={() => setTab('recipes')}
            className={`rounded-lg px-3.5 py-1.5 text-xs font-semibold cursor-pointer ${
              tab === 'recipes' ? 'bg-stone-900 text-white' : 'text-stone-600'
            }`}
          >
            Recetas ({filteredRecipes.length})
          </button>
        </div>

        <div className="flex flex-1 flex-col gap-2 sm:flex-row sm:justify-end">
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={
              tab === 'foods' ? 'Buscar alimento...' : 'Buscar receta...'
            }
            className="sm:w-60 rounded-xl border border-stone-300 px-3 py-1.5 text-sm outline-none focus:border-stone-900"
          />

          {tab === 'foods' && (
            <select
              value={groupFilter}
              onChange={(e) => setGroupFilter(e.target.value)}
              className="rounded-xl border border-stone-300 bg-white px-3 py-1.5 text-sm outline-none focus:border-stone-900"
            >
              <option value="">Todos los grupos equivalentes</option>
              {Object.entries(EQUIVALENT_GROUP_LABELS).map(([k, label]) => (
                <option key={k} value={k}>
                  {label}
                </option>
              ))}
            </select>
          )}
        </div>
      </div>

      {/* TAB ALIMENTOS */}
      {tab === 'foods' && (
        <>
          {filteredFoods.length === 0 ? (
            <div className="rounded-2xl border-2 border-dashed border-stone-300 bg-white p-10 text-center">
              <SketchApple className="mx-auto h-12 w-12 text-stone-400" />
              <p className="mt-3 text-sm font-semibold text-stone-800">
                No se encontraron alimentos
              </p>
              <p className="mt-1 text-xs text-stone-500">
                Ejecuta <code>0005_nutrition_seed_and_rls.sql</code> en Supabase para cargar los
                60 alimentos base o crea uno personalizado.
              </p>
            </div>
          ) : (
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {filteredFoods.map((f) => {
                const isMine = !f.isGlobal && f.createdBy === currentUserId;
                return (
                  <div
                    key={f.id}
                    className="rounded-2xl border-2 border-stone-900 bg-white p-4 flex flex-col justify-between gap-2"
                  >
                    <div>
                      <div className="flex items-start justify-between gap-2">
                        <h2 className="text-sm font-bold text-stone-900">{f.name}</h2>
                        {isMine && (
                          <span className="shrink-0 rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-semibold text-amber-900">
                            Propio
                          </span>
                        )}
                      </div>
                      <p className="mt-0.5 text-xs text-stone-500">
                        {f.equivalentGroup
                          ? (EQUIVALENT_GROUP_LABELS[f.equivalentGroup] ?? f.equivalentGroup)
                          : 'General'}{' '}
                        • Porción: {f.servingSizeG} g
                      </p>
                    </div>

                    <div className="mt-2 flex items-center justify-between border-t border-stone-100 pt-2 text-xs">
                      <span className="font-bold text-stone-900">{f.caloriesKcal} kcal</span>
                      <span className="text-stone-600">
                        P {f.proteinG}g • C {f.carbsG}g • G {f.fatG}g
                      </span>
                    </div>

                    {isMine && (
                      <button
                        type="button"
                        disabled={isPending}
                        onClick={() => startTransition(() => deleteCustomFoodAction(f.id))}
                        className="self-end text-[11px] font-medium text-red-600 hover:underline cursor-pointer"
                      >
                        Eliminar
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </>
      )}

      {/* TAB RECETAS */}
      {tab === 'recipes' && (
        <>
          {filteredRecipes.length === 0 ? (
            <div className="rounded-2xl border-2 border-dashed border-stone-300 bg-white p-10 text-center">
              <SketchNotebook className="mx-auto h-12 w-12 text-stone-400" />
              <p className="mt-3 text-sm font-semibold text-stone-800">
                Aún no tienes recetas registradas
              </p>
              <p className="mt-1 text-xs text-stone-500">
                Crea recetas con sus ingredientes para usarlas en tus planes y alimentar la lista
                de súper automática.
              </p>
            </div>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2">
              {filteredRecipes.map((r) => {
                const isMine = !r.isGlobal && r.createdBy === currentUserId;
                return (
                  <div
                    key={r.id}
                    className="rounded-2xl border-2 border-stone-900 bg-white p-4 space-y-2"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <h2 className="font-bold text-stone-900">{r.title}</h2>
                        {r.prepMinutes !== null && (
                          <p className="text-xs text-stone-500">
                            Preparación: {r.prepMinutes} min
                          </p>
                        )}
                      </div>
                      {isMine && (
                        <button
                          type="button"
                          disabled={isPending}
                          onClick={() => startTransition(() => deleteRecipeAction(r.id))}
                          className="text-xs text-red-600 hover:underline cursor-pointer"
                        >
                          Eliminar
                        </button>
                      )}
                    </div>

                    {r.ingredients.length > 0 && (
                      <ul className="list-disc pl-4 text-xs text-stone-700 space-y-0.5">
                        {r.ingredients.map((ing, idx) => (
                          <li key={idx}>
                            {ing.name} — {ing.quantity} {ing.unit}
                          </li>
                        ))}
                      </ul>
                    )}

                    {r.instructions && (
                      <p className="rounded-xl bg-stone-50 p-2.5 text-xs text-stone-600 whitespace-pre-line">
                        {r.instructions}
                      </p>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </>
      )}

      {/* MODAL NUEVO ALIMENTO */}
      {foodModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-stone-950/50 p-4">
          <div className="w-full max-w-md rounded-2xl border-2 border-stone-900 bg-white p-6 shadow-[4px_4px_0px_#1c1917]">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold text-stone-900">Nuevo alimento propio</h2>
              <button
                type="button"
                onClick={() => setFoodModalOpen(false)}
                className="text-sm font-bold text-stone-500 hover:text-stone-900 cursor-pointer"
              >
                ✕
              </button>
            </div>

            <form action={foodAction} className="mt-4 space-y-3">
              <div>
                <label className="block text-xs font-medium text-stone-700">Nombre *</label>
                <input
                  name="name"
                  required
                  placeholder="Ej. Queso Oaxaca ligero"
                  className="mt-1 w-full rounded-xl border border-stone-300 px-3 py-2 text-sm"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-stone-700">
                    Grupo equivalente
                  </label>
                  <select
                    name="equivalentGroup"
                    className="mt-1 w-full rounded-xl border border-stone-300 bg-white px-3 py-2 text-sm"
                  >
                    {Object.entries(EQUIVALENT_GROUP_LABELS).map(([k, label]) => (
                      <option key={k} value={k}>
                        {label}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-stone-700">Porción (g)</label>
                  <input
                    name="servingSizeG"
                    type="number"
                    step="0.5"
                    defaultValue={100}
                    required
                    className="mt-1 w-full rounded-xl border border-stone-300 px-3 py-2 text-sm"
                  />
                </div>
              </div>

              <div className="grid grid-cols-4 gap-2">
                <div>
                  <label className="block text-[11px] font-medium text-stone-700">Kcal</label>
                  <input
                    name="caloriesKcal"
                    type="number"
                    step="0.5"
                    defaultValue={100}
                    required
                    className="mt-1 w-full rounded-lg border border-stone-300 px-2 py-1.5 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-medium text-stone-700">Prot (g)</label>
                  <input
                    name="proteinG"
                    type="number"
                    step="0.1"
                    defaultValue={0}
                    className="mt-1 w-full rounded-lg border border-stone-300 px-2 py-1.5 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-medium text-stone-700">Carb (g)</label>
                  <input
                    name="carbsG"
                    type="number"
                    step="0.1"
                    defaultValue={0}
                    className="mt-1 w-full rounded-lg border border-stone-300 px-2 py-1.5 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-medium text-stone-700">Grasa (g)</label>
                  <input
                    name="fatG"
                    type="number"
                    step="0.1"
                    defaultValue={0}
                    className="mt-1 w-full rounded-lg border border-stone-300 px-2 py-1.5 text-sm"
                  />
                </div>
              </div>

              {foodState.error && <p className="text-xs text-red-600">{foodState.error}</p>}
              {foodState.message && (
                <p className="text-xs text-emerald-700">{foodState.message}</p>
              )}

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setFoodModalOpen(false)}
                  className="rounded-xl border border-stone-300 px-4 py-2 text-xs font-semibold cursor-pointer"
                >
                  Cerrar
                </button>
                <button
                  type="submit"
                  disabled={isSavingFood}
                  className="rounded-xl border-2 border-stone-900 bg-stone-900 px-4 py-2 text-xs font-semibold text-white cursor-pointer"
                >
                  {isSavingFood ? 'Guardando...' : 'Guardar alimento'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL NUEVA RECETA */}
      {recipeModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-stone-950/50 p-4">
          <div className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl border-2 border-stone-900 bg-white p-6 shadow-[4px_4px_0px_#1c1917]">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold text-stone-900">Nueva receta</h2>
              <button
                type="button"
                onClick={() => setRecipeModalOpen(false)}
                className="text-sm font-bold text-stone-500 hover:text-stone-900 cursor-pointer"
              >
                ✕
              </button>
            </div>

            <form action={recipeAction} className="mt-4 space-y-3">
              <input
                type="hidden"
                name="ingredientsJson"
                value={JSON.stringify(ingredients.filter((i) => i.name.trim()))}
              />

              <div className="grid gap-3 sm:grid-cols-3">
                <div className="sm:col-span-2">
                  <label className="block text-xs font-medium text-stone-700">Título *</label>
                  <input
                    name="title"
                    required
                    placeholder="Ej. Bowl de avena con frutos rojos"
                    className="mt-1 w-full rounded-xl border border-stone-300 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-stone-700">Minutos</label>
                  <input
                    name="prepMinutes"
                    type="number"
                    min={0}
                    defaultValue={10}
                    className="mt-1 w-full rounded-xl border border-stone-300 px-3 py-2 text-sm"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-semibold text-stone-700">
                    Ingredientes (alimentan la lista de súper)
                  </label>
                  <button
                    type="button"
                    onClick={() =>
                      setIngredients((prev) => [
                        ...prev,
                        {
                          name: '',
                          quantity: 1,
                          unit: 'porción',
                          caloriesKcal: 0,
                          proteinG: 0,
                          carbsG: 0,
                          fatG: 0,
                        },
                      ])
                    }
                    className="text-xs font-semibold text-emerald-700 underline cursor-pointer"
                  >
                    + Agregar ingrediente
                  </button>
                </div>

                {ingredients.map((ing, idx) => (
                  <div key={idx} className="grid grid-cols-12 gap-1.5 items-center">
                    <input
                      placeholder="Ingrediente"
                      value={ing.name}
                      onChange={(e) => updateIngredient(idx, 'name', e.target.value)}
                      className="col-span-5 rounded-lg border border-stone-300 px-2 py-1.5 text-xs"
                    />
                    <input
                      type="number"
                      step="0.5"
                      placeholder="Cant."
                      value={ing.quantity}
                      onChange={(e) => updateIngredient(idx, 'quantity', e.target.value)}
                      className="col-span-2 rounded-lg border border-stone-300 px-2 py-1.5 text-xs"
                    />
                    <input
                      placeholder="Unidad"
                      value={ing.unit}
                      onChange={(e) => updateIngredient(idx, 'unit', e.target.value)}
                      className="col-span-3 rounded-lg border border-stone-300 px-2 py-1.5 text-xs"
                    />
                    <input
                      type="number"
                      placeholder="kcal"
                      value={ing.caloriesKcal ?? 0}
                      onChange={(e) => updateIngredient(idx, 'caloriesKcal', e.target.value)}
                      className="col-span-2 rounded-lg border border-stone-300 px-2 py-1.5 text-xs"
                      title="Calorías totales del ingrediente"
                    />
                  </div>
                ))}
              </div>

              <div>
                <label className="block text-xs font-medium text-stone-700">
                  Preparación
                </label>
                <textarea
                  name="instructions"
                  rows={3}
                  placeholder="Pasos de preparación..."
                  className="mt-1 w-full rounded-xl border border-stone-300 px-3 py-2 text-sm"
                />
              </div>

              {recipeState.error && <p className="text-xs text-red-600">{recipeState.error}</p>}
              {recipeState.message && (
                <p className="text-xs text-emerald-700">{recipeState.message}</p>
              )}

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setRecipeModalOpen(false)}
                  className="rounded-xl border border-stone-300 px-4 py-2 text-xs font-semibold cursor-pointer"
                >
                  Cerrar
                </button>
                <button
                  type="submit"
                  disabled={isSavingRecipe}
                  className="rounded-xl border-2 border-stone-900 bg-stone-900 px-4 py-2 text-xs font-semibold text-white cursor-pointer"
                >
                  {isSavingRecipe ? 'Guardando...' : 'Guardar receta'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
