'use client';

import { useActionState, useState, useTransition } from 'react';
import { ExerciseAnimator } from '@/components/coaching/ExerciseAnimator';
import { SketchNotebook } from '@/components/sketch/SketchIllustrations';
import {
  addExerciseToRoutineAction,
  createWorkoutProgramAction,
  createWorkoutRoutineAction,
  deleteWorkoutProgramAction,
  deleteWorkoutRoutineAction,
  removeRoutineExerciseAction,
  updateWorkoutProgramAction,
  type CoachingActionState,
} from '@/modules/coaching/actions';
import type {
  ActiveClientOption,
  ExerciseOption,
  WorkoutProgramItem,
  WorkoutRoutineItem,
} from '@/modules/coaching/types';

const DAY_NAMES: Record<number, string> = {
  1: 'Lunes',
  2: 'Martes',
  3: 'Miércoles',
  4: 'Jueves',
  5: 'Viernes',
  6: 'Sábado',
  7: 'Domingo',
};

const BODY_PART_SEARCH_LABELS: Record<string, string> = {
  chest: 'pecho',
  back: 'espalda',
  shoulders: 'hombros',
  upper_arms: 'brazos biceps triceps',
  forearms: 'antebrazos',
  core: 'core abdomen',
  upper_legs: 'piernas cuadriceps femorales gluteos',
  lower_legs: 'pantorrillas gemelos',
  full_body: 'cuerpo completo',
  cardio: 'cardio',
};

const initialState: CoachingActionState = {};

interface RoutineBuilderPanelProps {
  activeClients: ActiveClientOption[];
  programs: WorkoutProgramItem[];
  routines: WorkoutRoutineItem[];
  exerciseOptions: ExerciseOption[];
}

export function RoutineBuilderPanel({
  activeClients,
  programs,
  routines,
  exerciseOptions,
}: RoutineBuilderPanelProps) {
  const [selectedRoutineId, setSelectedRoutineId] = useState<string>(routines[0]?.id ?? '');
  const [selectedProgramFilter, setSelectedProgramFilter] = useState<string>('all');
  const [editingProgramId, setEditingProgramId] = useState<string | null>(null);
  const [exerciseSearch, setExerciseSearch] = useState('');
  const [isPending, startTransition] = useTransition();

  const [progState, progAction, isCreatingProg] = useActionState(
    createWorkoutProgramAction,
    initialState
  );
  const [updateProgState, updateProgAction, isUpdatingProg] = useActionState(
    updateWorkoutProgramAction,
    initialState
  );
  const [routineState, routineAction, isCreatingRoutine] = useActionState(
    createWorkoutRoutineAction,
    initialState
  );
  const [addExState, addExAction, isAddingEx] = useActionState(
    addExerciseToRoutineAction,
    initialState
  );

  const visibleRoutines =
    selectedProgramFilter === 'all'
      ? routines
      : selectedProgramFilter === 'none'
        ? routines.filter((r) => !r.programId)
        : routines.filter((r) => r.programId === selectedProgramFilter);

  const selectedRoutine =
    visibleRoutines.find((r) => r.id === selectedRoutineId) ?? visibleRoutines[0] ?? null;

  const normalizedQuery = exerciseSearch
    .trim()
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');

  const filteredExercises = exerciseOptions
    .filter((ex) => {
      if (!normalizedQuery) return true;
      const bpLabel = ex.bodyPart ? (BODY_PART_SEARCH_LABELS[ex.bodyPart] ?? '') : '';
      const mgLabel = ex.muscleGroup ? (BODY_PART_SEARCH_LABELS[ex.muscleGroup] ?? '') : '';
      const haystack = `${ex.name} ${ex.muscleGroup ?? ''} ${ex.bodyPart ?? ''} ${bpLabel} ${mgLabel}`
        .toLowerCase()
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '');
      return haystack.includes(normalizedQuery);
    })
    .slice(0, 80);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-stone-900">
          Constructor de Programas y Rutinas
        </h1>
        <p className="text-xs text-stone-500">
          Crea plantillas o asigna rutinas directamente a tus clientes activos sin límites.
        </p>
      </div>

      {/* Formularios rápidos: Crear Programa / Crear Rutina */}
      <div className="grid gap-4 lg:grid-cols-2">
        <form
          action={progAction}
          className="space-y-3 rounded-2xl border-2 border-stone-900 bg-white p-4"
        >
          <h2 className="text-sm font-bold text-stone-900">1. Nuevo Programa (opcional)</h2>
          <div className="grid gap-2.5 sm:grid-cols-2">
            <input
              name="title"
              required
              placeholder="Ej. Hipertrofia 8 semanas"
              className="rounded-xl border border-stone-300 px-3 py-2 text-sm outline-none focus:border-stone-900"
            />
            <select
              name="clientId"
              className="rounded-xl border border-stone-300 bg-white px-3 py-2 text-sm"
            >
              <option value="">Plantilla general (sin cliente)</option>
              {activeClients.map((c) => (
                <option key={c.clientId} value={c.clientId}>
                  Cliente: {c.clientName}
                </option>
              ))}
            </select>
          </div>
          <div className="flex gap-2">
            <input
              name="durationWeeks"
              type="number"
              min={1}
              placeholder="Semanas"
              className="w-28 rounded-xl border border-stone-300 px-3 py-2 text-sm"
            />
            <input
              name="description"
              placeholder="Objetivo o notas del programa..."
              className="flex-1 rounded-xl border border-stone-300 px-3 py-2 text-sm"
            />
            <button
              type="submit"
              disabled={isCreatingProg}
              className="rounded-xl border-2 border-stone-900 bg-stone-900 px-4 py-2 text-xs font-semibold text-white cursor-pointer"
            >
              {isCreatingProg ? '...' : 'Crear'}
            </button>
          </div>
          {progState.error && <p className="text-xs text-red-600">{progState.error}</p>}
          {progState.message && <p className="text-xs text-emerald-700">{progState.message}</p>}
        </form>

        <form
          action={routineAction}
          className="space-y-3 rounded-2xl border-2 border-stone-900 bg-white p-4"
        >
          <h2 className="text-sm font-bold text-stone-900">2. Nueva Rutina / Sesión</h2>
          <div className="grid gap-2.5 sm:grid-cols-2">
            <input
              name="title"
              required
              placeholder="Ej. Día A — Empuje y Core"
              className="rounded-xl border border-stone-300 px-3 py-2 text-sm outline-none focus:border-stone-900"
            />
            <select
              name="clientId"
              className="rounded-xl border border-stone-300 bg-white px-3 py-2 text-sm"
            >
              <option value="">Plantilla (sin cliente asignado)</option>
              {activeClients.map((c) => (
                <option key={c.clientId} value={c.clientId}>
                  Asignar a: {c.clientName}
                </option>
              ))}
            </select>
          </div>
          <div className="grid gap-2 sm:grid-cols-3">
            <select
              name="programId"
              className="rounded-xl border border-stone-300 bg-white px-3 py-2 text-sm"
            >
              <option value="">Sin programa</option>
              {programs.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.title}
                </option>
              ))}
            </select>
            <select
              name="dayOfWeek"
              className="rounded-xl border border-stone-300 bg-white px-3 py-2 text-sm"
            >
              <option value="">Cualquier día</option>
              {Object.entries(DAY_NAMES).map(([k, v]) => (
                <option key={k} value={k}>
                  {v}
                </option>
              ))}
            </select>
            <button
              type="submit"
              disabled={isCreatingRoutine}
              className="rounded-xl border-2 border-stone-900 bg-amber-300 px-4 py-2 text-xs font-bold text-stone-900 hover:bg-amber-200 cursor-pointer"
            >
              {isCreatingRoutine ? 'Creando...' : '+ Crear rutina'}
            </button>
          </div>
          {routineState.error && <p className="text-xs text-red-600">{routineState.error}</p>}
          {routineState.message && (
            <p className="text-xs text-emerald-700">{routineState.message}</p>
          )}
        </form>
      </div>

      {/* Mis Programas (administración y filtro) */}
      {programs.length > 0 && (
        <section className="rounded-2xl border-2 border-stone-900 bg-white p-4 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-sm font-bold text-stone-900">
              Mis Programas ({programs.length})
            </h2>
            <div className="flex flex-wrap gap-1.5">
              <button
                type="button"
                onClick={() => setSelectedProgramFilter('all')}
                className={`rounded-lg px-2.5 py-1 text-[11px] font-semibold cursor-pointer ${
                  selectedProgramFilter === 'all'
                    ? 'bg-stone-900 text-white'
                    : 'border border-stone-300 text-stone-600 hover:border-stone-900'
                }`}
              >
                Todas ({routines.length})
              </button>
              <button
                type="button"
                onClick={() => setSelectedProgramFilter('none')}
                className={`rounded-lg px-2.5 py-1 text-[11px] font-semibold cursor-pointer ${
                  selectedProgramFilter === 'none'
                    ? 'bg-stone-900 text-white'
                    : 'border border-stone-300 text-stone-600 hover:border-stone-900'
                }`}
              >
                Sin programa ({routines.filter((r) => !r.programId).length})
              </button>
            </div>
          </div>

          <div className="grid gap-3 md:grid-cols-2">
            {programs.map((prog) => {
              const linkedCount = routines.filter((r) => r.programId === prog.id).length;
              const isEditing = editingProgramId === prog.id;
              const isFiltered = selectedProgramFilter === prog.id;

              return (
                <div
                  key={prog.id}
                  className={`rounded-xl border p-3.5 space-y-2 ${
                    isFiltered
                      ? 'border-stone-900 bg-amber-50/60'
                      : 'border-stone-200 bg-stone-50/50'
                  }`}
                >
                  {isEditing ? (
                    <form
                      action={async (fd) => {
                        await updateProgAction(fd);
                        setEditingProgramId(null);
                      }}
                      className="space-y-2"
                    >
                      <input type="hidden" name="programId" value={prog.id} />
                      <input
                        name="title"
                        required
                        defaultValue={prog.title}
                        className="w-full rounded-lg border border-stone-300 bg-white px-2.5 py-1.5 text-xs font-semibold"
                      />
                      <div className="flex gap-2">
                        <input
                          name="durationWeeks"
                          type="number"
                          min={1}
                          defaultValue={prog.durationWeeks ?? ''}
                          placeholder="Semanas"
                          className="w-24 rounded-lg border border-stone-300 bg-white px-2.5 py-1.5 text-xs"
                        />
                        <input
                          name="description"
                          defaultValue={prog.description ?? ''}
                          placeholder="Objetivo o notas..."
                          className="flex-1 rounded-lg border border-stone-300 bg-white px-2.5 py-1.5 text-xs"
                        />
                      </div>
                      <div className="flex gap-2">
                        <button
                          type="submit"
                          disabled={isUpdatingProg}
                          className="rounded-lg border border-stone-900 bg-stone-900 px-3 py-1 text-[11px] font-semibold text-white cursor-pointer"
                        >
                          {isUpdatingProg ? 'Guardando...' : 'Guardar'}
                        </button>
                        <button
                          type="button"
                          onClick={() => setEditingProgramId(null)}
                          className="rounded-lg border border-stone-300 bg-white px-3 py-1 text-[11px] font-medium text-stone-700 cursor-pointer"
                        >
                          Cancelar
                        </button>
                      </div>
                    </form>
                  ) : (
                    <>
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <p className="font-bold text-sm text-stone-900">{prog.title}</p>
                          <p className="text-[11px] text-stone-500">
                            {prog.clientName ? `Cliente: ${prog.clientName}` : 'Plantilla general'}
                            {prog.durationWeeks ? ` • ${prog.durationWeeks} sem.` : ''}
                            {` • ${linkedCount} ${linkedCount === 1 ? 'rutina' : 'rutinas'}`}
                          </p>
                          {prog.description && (
                            <p className="mt-1 text-xs text-stone-600">{prog.description}</p>
                          )}
                        </div>
                      </div>
                      <div className="flex flex-wrap gap-1.5 pt-1">
                        <button
                          type="button"
                          onClick={() =>
                            setSelectedProgramFilter(isFiltered ? 'all' : prog.id)
                          }
                          className="rounded-lg border border-stone-300 bg-white px-2.5 py-1 text-[11px] font-medium text-stone-700 hover:border-stone-900 cursor-pointer"
                        >
                          {isFiltered ? 'Ver todas' : 'Filtrar rutinas'}
                        </button>
                        <button
                          type="button"
                          onClick={() => setEditingProgramId(prog.id)}
                          className="rounded-lg border border-stone-300 bg-white px-2.5 py-1 text-[11px] font-medium text-stone-700 hover:border-stone-900 cursor-pointer"
                        >
                          Editar
                        </button>
                        <button
                          type="button"
                          disabled={isPending}
                          onClick={() => {
                            if (selectedProgramFilter === prog.id) {
                              setSelectedProgramFilter('all');
                            }
                            startTransition(() => deleteWorkoutProgramAction(prog.id));
                          }}
                          className="rounded-lg border border-red-200 bg-white px-2.5 py-1 text-[11px] font-medium text-red-700 hover:bg-red-50 cursor-pointer"
                        >
                          Eliminar
                        </button>
                      </div>
                    </>
                  )}
                </div>
              );
            })}
          </div>
          {updateProgState.error && (
            <p className="text-xs text-red-600">{updateProgState.error}</p>
          )}
          {updateProgState.message && (
            <p className="text-xs text-emerald-700">{updateProgState.message}</p>
          )}
        </section>
      )}

      {/* Editor de Rutina Seleccionada */}
      <div className="grid gap-5 lg:grid-cols-12">
        {/* Listado de rutinas */}
        <div className="lg:col-span-4 space-y-2">
          <h2 className="text-xs font-bold uppercase tracking-wider text-stone-500">
            Mis Rutinas ({visibleRoutines.length})
          </h2>

          {visibleRoutines.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-stone-300 bg-white p-6 text-center">
              <SketchNotebook className="mx-auto h-10 w-10 text-stone-400" />
              <p className="mt-2 text-xs text-stone-500">
                {routines.length === 0
                  ? 'Crea tu primera rutina arriba para empezar a añadir ejercicios.'
                  : 'No hay rutinas asociadas a este filtro de programa.'}
              </p>
            </div>
          ) : (
            <div className="space-y-2">
              {visibleRoutines.map((r) => {
                const active = selectedRoutine?.id === r.id;
                const progTitle = r.programId
                  ? programs.find((p) => p.id === r.programId)?.title
                  : null;
                return (
                  <button
                    key={r.id}
                    type="button"
                    onClick={() => setSelectedRoutineId(r.id)}
                    className={`w-full text-left rounded-2xl border-2 p-3.5 transition cursor-pointer ${
                      active
                        ? 'border-stone-900 bg-amber-50/70 shadow-[3px_3px_0px_#1c1917]'
                        : 'border-stone-200 bg-white hover:border-stone-400'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <p className="font-bold text-sm text-stone-900">{r.title}</p>
                      <span className="rounded-full bg-stone-100 px-2 py-0.5 text-[10px] font-semibold text-stone-700">
                        {r.exercises.length} ej.
                      </span>
                    </div>
                    <p className="mt-1 text-xs text-stone-500">
                      {r.clientName ? `Cliente: ${r.clientName}` : 'Plantilla reutilizable'}
                      {r.dayOfWeek ? ` • ${DAY_NAMES[r.dayOfWeek]}` : ''}
                    </p>
                    {progTitle && (
                      <p className="mt-0.5 text-[10px] font-medium text-amber-800">
                        Programa: {progTitle}
                      </p>
                    )}
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Detalle y constructor */}
        <div className="lg:col-span-8">
          {!selectedRoutine ? (
            <div className="rounded-2xl border border-stone-200 bg-white p-8 text-center text-sm text-stone-500">
              Selecciona o crea una rutina para editar sus ejercicios.
            </div>
          ) : (
            <div className="space-y-4 rounded-2xl border-2 border-stone-900 bg-white p-5">
              <div className="flex items-start justify-between gap-3 border-b border-stone-200 pb-3">
                <div>
                  <h2 className="text-lg font-bold text-stone-900">{selectedRoutine.title}</h2>
                  <p className="text-xs text-stone-500">
                    {selectedRoutine.clientName
                      ? `Asignada a ${selectedRoutine.clientName}`
                      : 'Plantilla'}
                  </p>
                </div>
                <button
                  type="button"
                  disabled={isPending}
                  onClick={() =>
                    startTransition(() => deleteWorkoutRoutineAction(selectedRoutine.id))
                  }
                  className="rounded-lg border border-red-200 px-2.5 py-1 text-xs font-medium text-red-700 hover:bg-red-50 cursor-pointer"
                >
                  Eliminar rutina
                </button>
              </div>

              {/* Form para añadir ejercicio */}
              <form
                action={addExAction}
                className="space-y-3 rounded-xl border border-stone-200 bg-stone-50/70 p-4"
              >
                <input type="hidden" name="routineId" value={selectedRoutine.id} />
                <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
                  <input
                    type="search"
                    value={exerciseSearch}
                    onChange={(e) => setExerciseSearch(e.target.value)}
                    placeholder="Buscar por nombre o músculo (ej. piernas)..."
                    className="sm:w-64 rounded-lg border border-stone-300 bg-white px-3 py-1.5 text-xs outline-none focus:border-stone-900"
                  />
                  <select
                    name="exerciseId"
                    required
                    className="flex-1 rounded-lg border border-stone-300 bg-white px-3 py-1.5 text-xs outline-none focus:border-stone-900"
                  >
                    <option value="">Selecciona ejercicio ({filteredExercises.length})...</option>
                    {filteredExercises.map((ex) => (
                      <option key={ex.id} value={ex.id}>
                        {ex.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="grid grid-cols-2 gap-2 sm:grid-cols-5">
                  <div>
                    <label className="block text-[10px] font-semibold text-stone-600">
                      Series
                    </label>
                    <input
                      name="targetSets"
                      type="number"
                      min={1}
                      defaultValue={3}
                      required
                      className="mt-0.5 w-full rounded-lg border border-stone-300 bg-white px-2.5 py-1.5 text-xs"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-semibold text-stone-600">
                      Reps objetivo
                    </label>
                    <input
                      name="targetReps"
                      defaultValue="10-12"
                      required
                      className="mt-0.5 w-full rounded-lg border border-stone-300 bg-white px-2.5 py-1.5 text-xs"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-semibold text-stone-600">
                      Descanso (seg)
                    </label>
                    <input
                      name="restSeconds"
                      type="number"
                      min={0}
                      defaultValue={90}
                      className="mt-0.5 w-full rounded-lg border border-stone-300 bg-white px-2.5 py-1.5 text-xs"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-semibold text-stone-600">
                      RIR obj.
                    </label>
                    <input
                      name="targetRir"
                      type="number"
                      min={0}
                      max={10}
                      placeholder="2"
                      className="mt-0.5 w-full rounded-lg border border-stone-300 bg-white px-2.5 py-1.5 text-xs"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-semibold text-stone-600">
                      RPE obj.
                    </label>
                    <input
                      name="targetRpe"
                      type="number"
                      step="0.5"
                      min={1}
                      max={10}
                      placeholder="8"
                      className="mt-0.5 w-full rounded-lg border border-stone-300 bg-white px-2.5 py-1.5 text-xs"
                    />
                  </div>
                </div>

                <div className="flex gap-2">
                  <input
                    name="notes"
                    placeholder="Notas para el alumno (tempo, agarre, etc.)"
                    className="flex-1 rounded-lg border border-stone-300 bg-white px-3 py-1.5 text-xs"
                  />
                  <button
                    type="submit"
                    disabled={isAddingEx}
                    className="rounded-lg border-2 border-stone-900 bg-stone-900 px-3.5 py-1.5 text-xs font-semibold text-white cursor-pointer"
                  >
                    {isAddingEx ? 'Agregando...' : '+ Añadir'}
                  </button>
                </div>

                {addExState.error && <p className="text-xs text-red-600">{addExState.error}</p>}
              </form>

              {/* Ejercicios de la rutina */}
              {selectedRoutine.exercises.length === 0 ? (
                <p className="py-6 text-center text-xs text-stone-500">
                  Esta rutina aún no tiene ejercicios.
                </p>
              ) : (
                <div className="divide-y divide-stone-200">
                  {selectedRoutine.exercises.map((item, idx) => (
                    <div key={item.id} className="flex items-center justify-between gap-3 py-3">
                      <div className="flex items-center gap-3">
                        <ExerciseAnimator
                          name={item.exerciseName}
                          startImageKey={item.startImageKey}
                          peakImageKey={item.peakImageKey}
                          externalVideoUrl={item.externalVideoUrl}
                          compact
                        />
                        <div>
                          <p className="text-sm font-bold text-stone-900">
                            {idx + 1}. {item.exerciseName}
                          </p>
                          <p className="text-xs text-stone-600">
                            {item.targetSets} series × {item.targetReps} reps
                            {item.restSeconds !== null ? ` • ${item.restSeconds}s desc.` : ''}
                            {item.targetRir !== null ? ` • RIR ${item.targetRir}` : ''}
                            {item.targetRpe !== null ? ` • RPE ${item.targetRpe}` : ''}
                          </p>
                          {item.notes && (
                            <p className="mt-0.5 text-[11px] text-stone-500">{item.notes}</p>
                          )}
                        </div>
                      </div>

                      <button
                        type="button"
                        disabled={isPending}
                        onClick={() =>
                          startTransition(() => removeRoutineExerciseAction(item.id))
                        }
                        className="rounded-lg border border-stone-300 px-2.5 py-1 text-xs text-stone-600 hover:border-red-400 hover:text-red-700 cursor-pointer"
                      >
                        Quitar
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
