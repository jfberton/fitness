'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useActionState, useState, useTransition } from 'react';
import { ExerciseAnimator } from '@/components/coaching/ExerciseAnimator';
import { SketchDumbbell } from '@/components/sketch/SketchIllustrations';
import {
  createCustomExerciseAction,
  deleteCustomExerciseAction,
  removeExerciseFromRoutinesAndDeleteAction,
  type CoachingActionState,
  type DeleteExerciseResult,
} from '@/modules/coaching/actions';
import type { ExerciseItem } from '@/modules/coaching/types';

const DIFFICULTY_LABELS: Record<string, string> = {
  beginner: 'Principiante',
  intermediate: 'Intermedio',
  advanced: 'Avanzado',
};

const BODY_PART_LABELS: Record<string, string> = {
  chest: 'Pecho',
  back: 'Espalda',
  shoulders: 'Hombros',
  upper_arms: 'Brazos',
  forearms: 'Antebrazos',
  core: 'Core / Abdomen',
  upper_legs: 'Piernas',
  lower_legs: 'Pantorrillas',
  full_body: 'Cuerpo completo',
  cardio: 'Cardio',
};

const initialActionState: CoachingActionState = {};

interface ExerciseLibraryPanelProps {
  items: ExerciseItem[];
  total: number;
  page: number;
  pageSize: number;
  bodyParts: string[];
  currentUserId: string;
  initialSearch: string;
  initialBodyPart: string;
  initialDifficulty: string;
  initialOnlyMine: boolean;
}

export function ExerciseLibraryPanel({
  items,
  total,
  page,
  pageSize,
  bodyParts,
  currentUserId,
  initialSearch,
  initialBodyPart,
  initialDifficulty,
  initialOnlyMine,
}: ExerciseLibraryPanelProps) {
  const router = useRouter();
  const [search, setSearch] = useState(initialSearch);
  const [bodyPart, setBodyPart] = useState(initialBodyPart);
  const [difficulty, setDifficulty] = useState(initialDifficulty);
  const [onlyMine, setOnlyMine] = useState(initialOnlyMine);
  const [selectedExercise, setSelectedExercise] = useState<ExerciseItem | null>(null);
  const [deleteFeedback, setDeleteFeedback] = useState<DeleteExerciseResult | null>(null);
  const [createOpen, setCreateOpen] = useState(false);
  const [isPending, startTransition] = useTransition();

  const [createState, createFormAction, isCreating] = useActionState(
    createCustomExerciseAction,
    initialActionState
  );

  const totalPages = Math.max(1, Math.ceil(total / pageSize));

  const applyFilters = (overrides?: {
    search?: string;
    bodyPart?: string;
    difficulty?: string;
    onlyMine?: boolean;
    page?: number;
  }) => {
    const q = new URLSearchParams();
    const s = overrides?.search ?? search;
    const bp = overrides?.bodyPart ?? bodyPart;
    const diff = overrides?.difficulty ?? difficulty;
    const mine = overrides?.onlyMine ?? onlyMine;
    const pg = overrides?.page ?? 1;

    if (s.trim()) q.set('q', s.trim());
    if (bp) q.set('bodyPart', bp);
    if (diff) q.set('difficulty', diff);
    if (mine) q.set('mine', '1');
    if (pg > 1) q.set('page', String(pg));

    const qs = q.toString();
    router.push(qs ? `/app/trainer/exercises?${qs}` : '/app/trainer/exercises');
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-stone-900">
            Biblioteca de Ejercicios ({total})
          </h1>
          <p className="text-xs text-stone-500">
            Catálogo base ilustrado + tus ejercicios personalizados con enlace de video propio.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setCreateOpen(true)}
          className="inline-flex items-center justify-center rounded-xl border-2 border-stone-900 bg-amber-300 px-4 py-2 text-sm font-bold text-stone-900 shadow-[2px_2px_0px_#1c1917] hover:bg-amber-200 cursor-pointer"
        >
          + Crear ejercicio personalizado
        </button>
      </div>

      {/* Filtros */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          applyFilters({ page: 1 });
        }}
        className="grid gap-3 rounded-2xl border-2 border-stone-900 bg-white p-4 sm:grid-cols-12"
      >
        <input
          type="search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Buscar por nombre (ej. sentadilla, press, abdominal)..."
          className="sm:col-span-4 rounded-xl border border-stone-300 px-3 py-2 text-sm outline-none focus:border-stone-900"
        />

        <select
          value={bodyPart}
          onChange={(e) => {
            setBodyPart(e.target.value);
            applyFilters({ bodyPart: e.target.value, page: 1 });
          }}
          className="sm:col-span-3 rounded-xl border border-stone-300 bg-white px-3 py-2 text-sm outline-none focus:border-stone-900"
        >
          <option value="">Todos los grupos musculares</option>
          {bodyParts.map((bp) => (
            <option key={bp} value={bp}>
              {BODY_PART_LABELS[bp] ?? bp}
            </option>
          ))}
        </select>

        <select
          value={difficulty}
          onChange={(e) => {
            setDifficulty(e.target.value);
            applyFilters({ difficulty: e.target.value, page: 1 });
          }}
          className="sm:col-span-2 rounded-xl border border-stone-300 bg-white px-3 py-2 text-sm outline-none focus:border-stone-900"
        >
          <option value="">Cualquier nivel</option>
          <option value="beginner">Principiante</option>
          <option value="intermediate">Intermedio</option>
          <option value="advanced">Avanzado</option>
        </select>

        <label className="sm:col-span-2 flex items-center gap-2 text-xs font-medium text-stone-700 cursor-pointer">
          <input
            type="checkbox"
            checked={onlyMine}
            onChange={(e) => {
              setOnlyMine(e.target.checked);
              applyFilters({ onlyMine: e.target.checked, page: 1 });
            }}
            className="h-4 w-4 rounded border-stone-300"
          />
          Solo propios
        </label>

        <button
          type="submit"
          className="sm:col-span-1 rounded-xl bg-stone-900 px-3 py-2 text-xs font-semibold text-white hover:bg-stone-800 cursor-pointer"
        >
          Buscar
        </button>
      </form>

      {/* Grid de ejercicios */}
      {items.length === 0 ? (
        <div className="rounded-2xl border-2 border-dashed border-stone-300 bg-white p-10 text-center">
          <SketchDumbbell className="mx-auto h-12 w-12 text-stone-400" />
          <p className="mt-3 text-sm font-semibold text-stone-800">
            No se encontraron ejercicios con esos filtros
          </p>
          <p className="mt-1 text-xs text-stone-500">
            Si aún no cargaste el catálogo base, ejecuta <code>seed_repdb_exercises.sql</code> en
            Supabase o crea tu primer ejercicio personalizado.
          </p>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {items.map((ex) => {
            const isMine = ex.createdBy === currentUserId && !ex.isGlobal;
            return (
              <div
                key={ex.id}
                onClick={() => {
                  setDeleteFeedback(null);
                  setSelectedExercise(ex);
                }}
                className="group cursor-pointer rounded-2xl border-2 border-stone-900 bg-white p-3.5 transition hover:-translate-y-0.5 hover:shadow-[4px_4px_0px_#1c1917]"
              >
                <ExerciseAnimator
                  name={ex.name}
                  startImageKey={ex.startImageKey}
                  peakImageKey={ex.peakImageKey}
                  externalVideoUrl={ex.externalVideoUrl}
                />

                <div className="mt-3 space-y-1.5">
                  <div className="flex items-start justify-between gap-2">
                    <h2 className="text-sm font-bold leading-snug text-stone-900 group-hover:underline">
                      {ex.name}
                    </h2>
                    {isMine && (
                      <span className="shrink-0 rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-semibold text-amber-900">
                        Propio
                      </span>
                    )}
                  </div>

                  <div className="flex flex-wrap gap-1">
                    {ex.bodyPart && (
                      <span className="rounded-full bg-stone-100 px-2 py-0.5 text-[10px] font-medium text-stone-700">
                        {BODY_PART_LABELS[ex.bodyPart] ?? ex.bodyPart}
                      </span>
                    )}
                    {ex.difficulty && (
                      <span className="rounded-full bg-sky-50 px-2 py-0.5 text-[10px] font-medium text-sky-800">
                        {DIFFICULTY_LABELS[ex.difficulty] ?? ex.difficulty}
                      </span>
                    )}
                    {ex.met !== null && (
                      <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-medium text-emerald-800">
                        {ex.met} MET
                      </span>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Paginación */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between rounded-xl border border-stone-200 bg-white px-4 py-2.5 text-xs">
          <span className="text-stone-600">
            Página {page} de {totalPages}
          </span>
          <div className="flex gap-2">
            <button
              type="button"
              disabled={page <= 1}
              onClick={() => applyFilters({ page: page - 1 })}
              className="rounded-lg border border-stone-300 px-3 py-1 font-medium disabled:opacity-40 cursor-pointer"
            >
              Anterior
            </button>
            <button
              type="button"
              disabled={page >= totalPages}
              onClick={() => applyFilters({ page: page + 1 })}
              className="rounded-lg border border-stone-300 px-3 py-1 font-medium disabled:opacity-40 cursor-pointer"
            >
              Siguiente
            </button>
          </div>
        </div>
      )}

      {/* Atribución obligatoria RepDB Free Tier */}
      <footer className="pt-2 text-center text-xs text-stone-500">
        Exercise data by{' '}
        <Link
          href="https://repdb.co"
          target="_blank"
          rel="noopener noreferrer"
          className="font-medium underline hover:text-stone-900"
        >
          RepDB (repdb.co)
        </Link>
      </footer>

      {/* Modal de detalle del ejercicio */}
      {selectedExercise && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-stone-950/50 p-4">
          <div className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-2xl border-2 border-stone-900 bg-white p-6 shadow-[4px_4px_0px_#1c1917]">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h2 className="text-xl font-bold text-stone-900">{selectedExercise.name}</h2>
                {selectedExercise.nameEn && (
                  <p className="text-xs text-stone-400">{selectedExercise.nameEn}</p>
                )}
              </div>
              <button
                type="button"
                onClick={() => {
                  setDeleteFeedback(null);
                  setSelectedExercise(null);
                }}
                className="rounded-lg px-2 py-1 text-sm font-bold text-stone-500 hover:text-stone-900 cursor-pointer"
              >
                ✕
              </button>
            </div>

            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <ExerciseAnimator
                name={selectedExercise.name}
                startImageKey={selectedExercise.startImageKey}
                peakImageKey={selectedExercise.peakImageKey}
                externalVideoUrl={selectedExercise.externalVideoUrl}
              />
              <div className="space-y-2 text-xs text-stone-700">
                {selectedExercise.description && (
                  <p className="leading-relaxed">{selectedExercise.description}</p>
                )}
                {selectedExercise.primaryMuscles.length > 0 && (
                  <p>
                    <strong>Músculos principales:</strong>{' '}
                    {selectedExercise.primaryMuscles.join(', ')}
                  </p>
                )}
                {selectedExercise.secondaryMuscles.length > 0 && (
                  <p>
                    <strong>Secundarios:</strong>{' '}
                    {selectedExercise.secondaryMuscles.join(', ')}
                  </p>
                )}
              </div>
            </div>

            {selectedExercise.instructionsList.length > 0 && (
              <div className="mt-4">
                <h3 className="text-xs font-bold uppercase tracking-wide text-stone-700">
                  Ejecución paso a paso
                </h3>
                <ol className="mt-1.5 list-decimal space-y-1 pl-4 text-xs text-stone-700">
                  {selectedExercise.instructionsList.map((step, idx) => (
                    <li key={idx}>{step}</li>
                  ))}
                </ol>
              </div>
            )}

            {selectedExercise.tips.length > 0 && (
              <div className="mt-4 rounded-xl border border-amber-200 bg-amber-50/60 p-3">
                <h3 className="text-xs font-bold text-amber-900">Consejos técnicos</h3>
                <ul className="mt-1 list-disc space-y-1 pl-4 text-xs text-amber-950">
                  {selectedExercise.tips.map((tip, idx) => (
                    <li key={idx}>{tip}</li>
                  ))}
                </ul>
              </div>
            )}

            {selectedExercise.createdBy === currentUserId && !selectedExercise.isGlobal && (
              <div className="mt-5 space-y-3 border-t border-stone-200 pt-3">
                {deleteFeedback && !deleteFeedback.ok && (
                  <div className="rounded-xl border-2 border-amber-400 bg-amber-50 p-3.5 text-xs text-amber-950 space-y-2">
                    <p className="font-bold">{deleteFeedback.error}</p>
                    {deleteFeedback.usedInRoutines && deleteFeedback.usedInRoutines.length > 0 && (
                      <ul className="list-disc space-y-1 pl-4">
                        {deleteFeedback.usedInRoutines.map((r) => (
                          <li key={r.id}>
                            <span className="font-semibold">{r.title}</span>{' '}
                            <span className="text-amber-800">
                              ({r.clientName ? `Cliente: ${r.clientName}` : 'Plantilla'})
                            </span>
                          </li>
                        ))}
                      </ul>
                    )}
                    <div className="flex flex-wrap items-center gap-2 pt-1">
                      <Link
                        href="/app/trainer/routines"
                        className="rounded-lg border border-stone-900 bg-white px-3 py-1.5 font-semibold text-stone-900 hover:bg-stone-100"
                      >
                        Ir a Rutinas
                      </Link>
                      {deleteFeedback.usedInRoutines && deleteFeedback.usedInRoutines.length > 0 && (
                        <button
                          type="button"
                          disabled={isPending}
                          onClick={() =>
                            startTransition(async () => {
                              const res = await removeExerciseFromRoutinesAndDeleteAction(
                                selectedExercise.id
                              );
                              if (res.ok) {
                                setDeleteFeedback(null);
                                setSelectedExercise(null);
                              } else {
                                setDeleteFeedback(res);
                              }
                            })
                          }
                          className="rounded-lg border-2 border-red-600 bg-red-600 px-3 py-1.5 font-semibold text-white hover:bg-red-700 cursor-pointer disabled:opacity-60"
                        >
                          {isPending
                            ? 'Eliminando...'
                            : 'Quitar de estas rutinas y eliminar'}
                        </button>
                      )}
                    </div>
                  </div>
                )}

                <div className="flex justify-end">
                  <button
                    type="button"
                    disabled={isPending}
                    onClick={() =>
                      startTransition(async () => {
                        const res = await deleteCustomExerciseAction(selectedExercise.id);
                        if (res.ok) {
                          setDeleteFeedback(null);
                          setSelectedExercise(null);
                        } else {
                          setDeleteFeedback(res);
                        }
                      })
                    }
                    className="rounded-xl border border-red-300 px-3 py-1.5 text-xs font-semibold text-red-700 hover:bg-red-50 cursor-pointer disabled:opacity-60"
                  >
                    {isPending ? 'Verificando...' : 'Eliminar ejercicio propio'}
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Modal crear ejercicio personalizado */}
      {createOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-stone-950/50 p-4">
          <div className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl border-2 border-stone-900 bg-white p-6 shadow-[4px_4px_0px_#1c1917]">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold text-stone-900">
                Nuevo ejercicio personalizado
              </h2>
              <button
                type="button"
                onClick={() => setCreateOpen(false)}
                className="rounded-lg px-2 py-1 text-sm font-bold text-stone-500 hover:text-stone-900 cursor-pointer"
              >
                ✕
              </button>
            </div>
            <p className="mt-1 text-xs text-stone-500">
              Visible únicamente para ti y los clientes a los que se lo asignes.
            </p>

            <form action={createFormAction} className="mt-4 space-y-3">
              <div>
                <label className="block text-xs font-medium text-stone-700">Nombre *</label>
                <input
                  name="name"
                  required
                  placeholder="Ej. Sentadilla búlgara con mancuerna"
                  className="mt-1 w-full rounded-xl border border-stone-300 px-3 py-2 text-sm outline-none focus:border-stone-900"
                />
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-medium text-stone-700">
                    Grupo muscular
                  </label>
                  <select
                    name="bodyPart"
                    className="mt-1 w-full rounded-xl border border-stone-300 bg-white px-3 py-2 text-sm"
                  >
                    {Object.entries(BODY_PART_LABELS).map(([k, v]) => (
                      <option key={k} value={k}>
                        {v}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-medium text-stone-700">Dificultad</label>
                  <select
                    name="difficulty"
                    className="mt-1 w-full rounded-xl border border-stone-300 bg-white px-3 py-2 text-sm"
                  >
                    <option value="beginner">Principiante</option>
                    <option value="intermediate">Intermedio</option>
                    <option value="advanced">Avanzado</option>
                  </select>
                </div>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-medium text-stone-700">
                    Equipamiento
                  </label>
                  <input
                    name="equipment"
                    placeholder="Ej. Mancuernas, Barra, Banda"
                    className="mt-1 w-full rounded-xl border border-stone-300 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-stone-700">
                    Video propio (URL MP4/YouTube)
                  </label>
                  <input
                    name="externalVideoUrl"
                    type="url"
                    placeholder="https://..."
                    className="mt-1 w-full rounded-xl border border-stone-300 px-3 py-2 text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-stone-700">
                  Instrucciones (una por línea)
                </label>
                <textarea
                  name="instructions"
                  rows={3}
                  className="mt-1 w-full rounded-xl border border-stone-300 px-3 py-2 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-stone-700">
                  Tips técnicos (uno por línea)
                </label>
                <textarea
                  name="tips"
                  rows={2}
                  className="mt-1 w-full rounded-xl border border-stone-300 px-3 py-2 text-sm"
                />
              </div>

              {createState.error && (
                <p className="rounded-xl border border-red-300 bg-red-50 px-3 py-2 text-xs text-red-700">
                  {createState.error}
                </p>
              )}
              {createState.message && (
                <p className="rounded-xl border border-emerald-300 bg-emerald-50 px-3 py-2 text-xs text-emerald-800">
                  {createState.message}
                </p>
              )}

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setCreateOpen(false)}
                  className="rounded-xl border border-stone-300 px-4 py-2 text-xs font-semibold cursor-pointer"
                >
                  Cerrar
                </button>
                <button
                  type="submit"
                  disabled={isCreating}
                  className="rounded-xl border-2 border-stone-900 bg-stone-900 px-4 py-2 text-xs font-semibold text-white cursor-pointer"
                >
                  {isCreating ? 'Guardando...' : 'Guardar ejercicio'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
