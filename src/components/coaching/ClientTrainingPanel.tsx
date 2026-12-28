'use client';

import { useActionState, useState } from 'react';
import { ExerciseAnimator } from '@/components/coaching/ExerciseAnimator';
import {
  SketchDumbbell,
  SketchNotebook,
} from '@/components/sketch/SketchIllustrations';
import {
  createPhysicalAssessmentAction,
  logWorkoutSessionAction,
  type CoachingActionState,
} from '@/modules/coaching/actions';
import type {
  LoggedSetInput,
  PhysicalAssessmentItem,
  WorkoutRoutineItem,
  WorkoutSessionItem,
} from '@/modules/coaching/types';

const initialState: CoachingActionState = {};

interface ClientTrainingPanelProps {
  routines: WorkoutRoutineItem[];
  sessions: WorkoutSessionItem[];
  assessments: PhysicalAssessmentItem[];
}

function buildInitialSets(routine: WorkoutRoutineItem | null): LoggedSetInput[] {
  if (!routine) return [];
  const sets: LoggedSetInput[] = [];
  for (const ex of routine.exercises) {
    for (let i = 1; i <= ex.targetSets; i++) {
      sets.push({
        exerciseId: ex.exerciseId,
        exerciseName: ex.exerciseName,
        setNumber: i,
        reps: 10,
        weightKg: 0,
        rir: ex.targetRir,
        rpe: ex.targetRpe,
      });
    }
  }
  return sets;
}

export function ClientTrainingPanel({
  routines,
  sessions,
  assessments,
}: ClientTrainingPanelProps) {
  const [tab, setTab] = useState<'workout' | 'history' | 'progress'>('workout');
  const [selectedRoutineId, setSelectedRoutineId] = useState<string>(routines[0]?.id ?? '');
  const selectedRoutine =
    routines.find((r) => r.id === selectedRoutineId) ?? routines[0] ?? null;

  const [loggedSets, setLoggedSets] = useState<LoggedSetInput[]>(() =>
    buildInitialSets(selectedRoutine)
  );
  const [expandedExId, setExpandedExId] = useState<string | null>(null);
  const [expandedSessionId, setExpandedSessionId] = useState<string | null>(null);

  const [sessionState, sessionAction, isLoggingSession] = useActionState(
    logWorkoutSessionAction,
    initialState
  );
  const [assessmentState, assessmentAction, isSavingAssessment] = useActionState(
    createPhysicalAssessmentAction,
    initialState
  );

  const handleSelectRoutine = (routineId: string) => {
    setSelectedRoutineId(routineId);
    const next = routines.find((r) => r.id === routineId) ?? null;
    setLoggedSets(buildInitialSets(next));
  };

  const updateSetField = (
    exerciseId: string,
    setNumber: number,
    field: 'reps' | 'weightKg' | 'rir' | 'rpe',
    value: string
  ) => {
    const num = value === '' ? null : Number(value);
    setLoggedSets((prev) =>
      prev.map((item) => {
        if (item.exerciseId !== exerciseId || item.setNumber !== setNumber) return item;
        if (field === 'reps' || field === 'weightKg') {
          return { ...item, [field]: num ?? 0 };
        }
        return { ...item, [field]: num };
      })
    );
  };

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-xl font-bold tracking-tight text-stone-900">
          Mi Entrenamiento
        </h1>
        <p className="text-xs text-stone-500">
          Ejecuta tus rutinas, registra pesos y lleva el control de tu progreso físico.
        </p>
      </div>

      {/* Pestañas mobile-first */}
      <div className="grid grid-cols-3 rounded-xl border-2 border-stone-900 bg-white p-1">
        {[
          { key: 'workout' as const, label: `Entrenar (${routines.length})` },
          { key: 'history' as const, label: `Historial (${sessions.length})` },
          { key: 'progress' as const, label: `Progreso (${assessments.length})` },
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

      {/* TAB 1: ENTRENAR */}
      {tab === 'workout' && (
        <div className="space-y-4">
          {routines.length === 0 ? (
            <div className="rounded-2xl border-2 border-dashed border-stone-300 bg-white p-8 text-center">
              <SketchDumbbell className="mx-auto h-12 w-12 text-stone-400" />
              <p className="mt-3 text-sm font-semibold text-stone-800">
                Aún no tienes rutinas asignadas
              </p>
              <p className="mt-1 text-xs text-stone-500">
                Cuando tu entrenador te asigne una rutina, aparecerá aquí con sus animaciones y
                registro de series.
              </p>
            </div>
          ) : (
            <>
              <div className="flex gap-2 overflow-x-auto pb-1">
                {routines.map((r) => (
                  <button
                    key={r.id}
                    type="button"
                    onClick={() => handleSelectRoutine(r.id)}
                    className={`shrink-0 rounded-xl border-2 px-3.5 py-2 text-xs font-bold transition cursor-pointer ${
                      selectedRoutine?.id === r.id
                        ? 'border-stone-900 bg-amber-200 text-stone-900'
                        : 'border-stone-300 bg-white text-stone-700'
                    }`}
                  >
                    {r.title}
                  </button>
                ))}
              </div>

              {selectedRoutine && (
                <form action={sessionAction} className="space-y-4">
                  <input type="hidden" name="routineId" value={selectedRoutine.id} />
                  <input
                    type="hidden"
                    name="loggedSetsJson"
                    value={JSON.stringify(loggedSets)}
                  />

                  {selectedRoutine.exercises.map((ex, idx) => {
                    const setsForEx = loggedSets.filter(
                      (s) => s.exerciseId === ex.exerciseId
                    );
                    const expanded = expandedExId === ex.id;

                    return (
                      <div
                        key={ex.id}
                        className="rounded-2xl border-2 border-stone-900 bg-white p-4 space-y-3"
                      >
                        <div className="flex items-start gap-3">
                          <ExerciseAnimator
                            name={ex.exerciseName}
                            startImageKey={ex.startImageKey}
                            peakImageKey={ex.peakImageKey}
                            externalVideoUrl={ex.externalVideoUrl}
                            compact
                          />
                          <div className="flex-1">
                            <h2 className="text-sm font-bold text-stone-900">
                              {idx + 1}. {ex.exerciseName}
                            </h2>
                            <p className="text-xs text-stone-600">
                              Objetivo: {ex.targetSets} × {ex.targetReps}
                              {ex.restSeconds !== null ? ` • ${ex.restSeconds}s desc.` : ''}
                            </p>
                            {ex.notes && (
                              <p className="mt-1 text-[11px] text-amber-900 bg-amber-50 rounded-md px-2 py-0.5 inline-block">
                                {ex.notes}
                              </p>
                            )}
                            {(ex.instructionsList.length > 0 || ex.tips.length > 0) && (
                              <button
                                type="button"
                                onClick={() => setExpandedExId(expanded ? null : ex.id)}
                                className="mt-1.5 block text-[11px] font-semibold text-stone-700 underline cursor-pointer"
                              >
                                {expanded ? 'Ocultar técnica' : 'Ver técnica y tips'}
                              </button>
                            )}
                          </div>
                        </div>

                        {expanded && (
                          <div className="rounded-xl bg-stone-50 p-3 text-xs text-stone-700 space-y-2">
                            {ex.instructionsList.length > 0 && (
                              <ol className="list-decimal pl-4 space-y-1">
                                {ex.instructionsList.map((step, sIdx) => (
                                  <li key={sIdx}>{step}</li>
                                ))}
                              </ol>
                            )}
                            {ex.tips.length > 0 && (
                              <ul className="list-disc pl-4 text-amber-900 space-y-0.5">
                                {ex.tips.map((t, tIdx) => (
                                  <li key={tIdx}>{t}</li>
                                ))}
                              </ul>
                            )}
                          </div>
                        )}

                        <div className="space-y-1.5">
                          <div className="grid grid-cols-5 gap-1.5 text-[10px] font-semibold text-stone-500 px-1">
                            <span>Serie</span>
                            <span>Peso (kg)</span>
                            <span>Reps</span>
                            <span>RIR</span>
                            <span>RPE</span>
                          </div>
                          {setsForEx.map((s) => (
                            <div key={s.setNumber} className="grid grid-cols-5 gap-1.5 items-center">
                              <span className="text-xs font-bold text-stone-700 pl-2">
                                #{s.setNumber}
                              </span>
                              <input
                                type="number"
                                step="0.5"
                                min={0}
                                value={s.weightKg}
                                onChange={(e) =>
                                  updateSetField(
                                    ex.exerciseId,
                                    s.setNumber,
                                    'weightKg',
                                    e.target.value
                                  )
                                }
                                className="rounded-lg border border-stone-300 px-2 py-1.5 text-xs"
                              />
                              <input
                                type="number"
                                min={0}
                                value={s.reps}
                                onChange={(e) =>
                                  updateSetField(
                                    ex.exerciseId,
                                    s.setNumber,
                                    'reps',
                                    e.target.value
                                  )
                                }
                                className="rounded-lg border border-stone-300 px-2 py-1.5 text-xs"
                              />
                              <input
                                type="number"
                                min={0}
                                max={10}
                                value={s.rir ?? ''}
                                placeholder="-"
                                onChange={(e) =>
                                  updateSetField(
                                    ex.exerciseId,
                                    s.setNumber,
                                    'rir',
                                    e.target.value
                                  )
                                }
                                className="rounded-lg border border-stone-300 px-2 py-1.5 text-xs"
                              />
                              <input
                                type="number"
                                step="0.5"
                                min={1}
                                max={10}
                                value={s.rpe ?? ''}
                                placeholder="-"
                                onChange={(e) =>
                                  updateSetField(
                                    ex.exerciseId,
                                    s.setNumber,
                                    'rpe',
                                    e.target.value
                                  )
                                }
                                className="rounded-lg border border-stone-300 px-2 py-1.5 text-xs"
                              />
                            </div>
                          ))}
                        </div>
                      </div>
                    );
                  })}

                  <div className="rounded-2xl border-2 border-stone-900 bg-white p-4 space-y-3">
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="block text-xs font-medium text-stone-700">
                          Duración (min)
                        </label>
                        <input
                          name="durationMinutes"
                          type="number"
                          min={0}
                          placeholder="45"
                          className="mt-1 w-full rounded-xl border border-stone-300 px-3 py-2 text-sm"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-medium text-stone-700">
                          RPE percibido (1-10)
                        </label>
                        <input
                          name="perceivedRpe"
                          type="number"
                          step="0.5"
                          min={1}
                          max={10}
                          placeholder="8"
                          className="mt-1 w-full rounded-xl border border-stone-300 px-3 py-2 text-sm"
                        />
                      </div>
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-stone-700">
                        Notas de la sesión
                      </label>
                      <input
                        name="clientNotes"
                        placeholder="Sensaciones, fatiga, molestia o logro del día..."
                        className="mt-1 w-full rounded-xl border border-stone-300 px-3 py-2 text-sm"
                      />
                    </div>

                    {sessionState.error && (
                      <p className="text-xs text-red-600">{sessionState.error}</p>
                    )}
                    {sessionState.message && (
                      <p className="text-xs text-emerald-700 font-semibold">
                        {sessionState.message}
                      </p>
                    )}

                    <button
                      type="submit"
                      disabled={isLoggingSession}
                      className="w-full rounded-xl border-2 border-stone-900 bg-emerald-600 py-3 text-sm font-bold text-white shadow-[3px_3px_0px_#1c1917] hover:bg-emerald-700 cursor-pointer"
                    >
                      {isLoggingSession ? 'Guardando sesión...' : 'Finalizar y guardar entreno'}
                    </button>
                  </div>
                </form>
              )}
            </>
          )}
        </div>
      )}

      {/* TAB 2: HISTORIAL */}
      {tab === 'history' && (
        <div className="rounded-2xl border-2 border-stone-900 bg-white overflow-hidden">
          {sessions.length === 0 ? (
            <div className="p-8 text-center">
              <SketchNotebook className="mx-auto h-10 w-10 text-stone-400" />
              <p className="mt-2 text-xs text-stone-500">
                Todavía no registras entrenamientos.
              </p>
            </div>
          ) : (
            <div className="divide-y divide-stone-200">
              {sessions.map((s) => {
                const isExpanded = expandedSessionId === s.id;
                const groupedByExercise = s.loggedSets.reduce<
                  Record<string, LoggedSetInput[]>
                >((acc, setItem) => {
                  const key = setItem.exerciseName || 'Ejercicio';
                  if (!acc[key]) acc[key] = [];
                  acc[key].push(setItem);
                  return acc;
                }, {});

                return (
                  <div key={s.id} className="p-4 space-y-2">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="font-bold text-sm text-stone-900">
                          {s.routineTitle ?? 'Sesión'}
                        </p>
                        <p className="text-xs text-stone-600">
                          {s.loggedSets.length} series registradas
                          {s.durationMinutes ? ` • ${s.durationMinutes} min` : ''}
                          {s.perceivedRpe ? ` • RPE ${s.perceivedRpe}` : ''}
                        </p>
                      </div>
                      <div className="flex flex-col items-end gap-1.5 shrink-0">
                        <span className="text-xs text-stone-500">
                          {new Date(s.performedAt).toLocaleDateString('es-MX')}
                        </span>
                        {s.loggedSets.length > 0 && (
                          <button
                            type="button"
                            onClick={() => setExpandedSessionId(isExpanded ? null : s.id)}
                            className="rounded-lg border border-stone-300 bg-white px-2.5 py-1 text-[11px] font-semibold text-stone-700 hover:border-stone-900 cursor-pointer"
                          >
                            {isExpanded ? 'Ocultar detalle' : 'Ver detalle'}
                          </button>
                        )}
                      </div>
                    </div>

                    {s.clientNotes && (
                      <p className="text-xs text-stone-500 italic">{s.clientNotes}</p>
                    )}

                    {isExpanded && (
                      <div className="mt-2 space-y-2.5 rounded-xl border border-stone-200 bg-stone-50/80 p-3">
                        {Object.entries(groupedByExercise).map(([exName, sets]) => (
                          <div key={exName} className="space-y-1">
                            <p className="text-xs font-bold text-stone-900">{exName}</p>
                            <div className="grid gap-1 sm:grid-cols-2">
                              {sets.map((st) => (
                                <div
                                  key={`${st.exerciseId}-${st.setNumber}`}
                                  className="flex items-center justify-between rounded-lg bg-white border border-stone-200 px-2.5 py-1 text-[11px]"
                                >
                                  <span className="font-semibold text-stone-700">
                                    Serie {st.setNumber}
                                  </span>
                                  <span className="text-stone-600">
                                    {st.weightKg} kg × {st.reps} reps
                                    {st.rir !== null && st.rir !== undefined
                                      ? ` • RIR ${st.rir}`
                                      : ''}
                                    {st.rpe !== null && st.rpe !== undefined
                                      ? ` • RPE ${st.rpe}`
                                      : ''}
                                  </span>
                                </div>
                              ))}
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* TAB 3: PROGRESO FÍSICO */}
      {tab === 'progress' && (
        <div className="space-y-4">
          <form
            action={assessmentAction}
            className="rounded-2xl border-2 border-stone-900 bg-white p-4 space-y-3"
          >
            <h2 className="text-sm font-bold text-stone-900">Registrar mi medición</h2>
            <div className="grid grid-cols-3 gap-2">
              <div>
                <label className="block text-[11px] font-medium text-stone-600">Peso (kg)</label>
                <input
                  name="weightKg"
                  type="number"
                  step="0.1"
                  required
                  className="mt-0.5 w-full rounded-lg border border-stone-300 px-2.5 py-1.5 text-sm"
                />
              </div>
              <div>
                <label className="block text-[11px] font-medium text-stone-600">% Grasa</label>
                <input
                  name="bodyFatPct"
                  type="number"
                  step="0.1"
                  className="mt-0.5 w-full rounded-lg border border-stone-300 px-2.5 py-1.5 text-sm"
                />
              </div>
              <div>
                <label className="block text-[11px] font-medium text-stone-600">
                  Cintura (cm)
                </label>
                <input
                  name="waistCm"
                  type="number"
                  step="0.5"
                  className="mt-0.5 w-full rounded-lg border border-stone-300 px-2.5 py-1.5 text-sm"
                />
              </div>
            </div>
            <input
              name="notes"
              placeholder="Notas sobre tu progreso..."
              className="w-full rounded-lg border border-stone-300 px-3 py-1.5 text-xs"
            />
            {assessmentState.error && (
              <p className="text-xs text-red-600">{assessmentState.error}</p>
            )}
            {assessmentState.message && (
              <p className="text-xs text-emerald-700">{assessmentState.message}</p>
            )}
            <button
              type="submit"
              disabled={isSavingAssessment}
              className="w-full rounded-xl border-2 border-stone-900 bg-stone-900 py-2 text-xs font-semibold text-white cursor-pointer"
            >
              {isSavingAssessment ? 'Guardando...' : 'Guardar medición'}
            </button>
          </form>

          <div className="rounded-2xl border-2 border-stone-900 bg-white divide-y divide-stone-200 overflow-hidden">
            {assessments.length === 0 ? (
              <p className="p-6 text-center text-xs text-stone-500">
                Sin mediciones físicas registradas aún.
              </p>
            ) : (
              assessments.map((a) => (
                <div key={a.id} className="p-4">
                  <p className="text-sm font-bold text-stone-900">{a.assessedAt}</p>
                  <p className="text-xs text-stone-600">
                    {a.weightKg !== null ? `Peso: ${a.weightKg} kg ` : ''}
                    {a.bodyFatPct !== null ? `• Grasa: ${a.bodyFatPct}% ` : ''}
                    {a.measurements.waistCm ? `• Cintura: ${a.measurements.waistCm} cm` : ''}
                  </p>
                  {a.notes && <p className="mt-1 text-xs text-stone-500">{a.notes}</p>}
                </div>
              ))
            )}
          </div>
        </div>
      )}

      <footer className="pt-2 text-center text-xs text-stone-500">
        Exercise data by{' '}
        <a
          href="https://repdb.co"
          target="_blank"
          rel="noopener noreferrer"
          className="font-medium underline hover:text-stone-900"
        >
          RepDB (repdb.co)
        </a>
      </footer>
    </div>
  );
}
