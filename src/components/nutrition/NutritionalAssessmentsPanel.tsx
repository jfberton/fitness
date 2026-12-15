'use client';

import { useActionState } from 'react';
import {
  SketchNotebook,
  SketchShieldConsent,
} from '@/components/sketch/SketchIllustrations';
import {
  createNutritionalAssessmentAction,
  type NutritionActionState,
} from '@/modules/nutrition/actions';
import type {
  ActivePatientOption,
  NutritionalAssessmentItem,
} from '@/modules/nutrition/types';

const initialState: NutritionActionState = {};

interface NutritionalAssessmentsPanelProps {
  activePatients: ActivePatientOption[];
  assessments: NutritionalAssessmentItem[];
}

export function NutritionalAssessmentsPanel({
  activePatients,
  assessments,
}: NutritionalAssessmentsPanelProps) {
  const [state, formAction, isPending] = useActionState(
    createNutritionalAssessmentAction,
    initialState
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-stone-900">
            Evaluaciones Nutricionales e Historia Clínica
          </h1>
          <p className="text-xs text-stone-500">
            Registro clínico y antropométrico de tus pacientes activos.
          </p>
        </div>

        <div className="flex items-center gap-2 rounded-xl border border-emerald-300 bg-emerald-50 px-3 py-2 text-xs text-emerald-950 max-w-md">
          <SketchShieldConsent className="h-5 w-5 shrink-0 text-emerald-700" />
          <span>
            <strong>Regla #13:</strong> Las notas clínicas (<code>clinical_notes</code>) son
            estrictamente privadas y solo otros profesionales con consentimiento explícito del
            paciente pueden consultarlas.
          </span>
        </div>
      </div>

      <form
        action={formAction}
        className="space-y-4 rounded-2xl border-2 border-stone-900 bg-white p-5"
      >
        <h2 className="text-sm font-bold text-stone-900">Nueva evaluación nutricional</h2>

        {activePatients.length === 0 ? (
          <p className="rounded-xl border border-amber-300 bg-amber-50 p-3 text-xs text-amber-900">
            Aún no tienes pacientes activos vinculados en Nutrición. Invita uno desde la
            sección Pacientes.
          </p>
        ) : (
          <>
            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-medium text-stone-700">Paciente</label>
                <select
                  name="clientId"
                  required
                  className="mt-1 w-full rounded-xl border border-stone-300 bg-white px-3 py-2 text-sm"
                >
                  {activePatients.map((p) => (
                    <option key={p.clientId} value={p.clientId}>
                      {p.clientName}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-stone-700">Fecha</label>
                <input
                  name="assessedAt"
                  type="date"
                  defaultValue={new Date().toISOString().slice(0, 10)}
                  className="mt-1 w-full rounded-xl border border-stone-300 px-3 py-2 text-sm"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              <div>
                <label className="block text-xs font-medium text-stone-700">Peso (kg)</label>
                <input
                  name="weightKg"
                  type="number"
                  step="0.1"
                  className="mt-1 w-full rounded-xl border border-stone-300 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-stone-700">
                  Estatura (cm)
                </label>
                <input
                  name="heightCm"
                  type="number"
                  step="0.5"
                  className="mt-1 w-full rounded-xl border border-stone-300 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-stone-700">Cintura (cm)</label>
                <input
                  name="waistCm"
                  type="number"
                  step="0.5"
                  className="mt-1 w-full rounded-xl border border-stone-300 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-stone-700">% Grasa</label>
                <input
                  name="bodyFatPct"
                  type="number"
                  step="0.1"
                  className="mt-1 w-full rounded-xl border border-stone-300 px-3 py-2 text-sm"
                />
              </div>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-medium text-stone-700">
                  Historia dietética / recordatorio 24h
                </label>
                <textarea
                  name="dietaryHistory"
                  rows={3}
                  placeholder="Alergias, intolerancias, horarios habituales, preferencias..."
                  className="mt-1 w-full rounded-xl border border-stone-300 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-stone-700">
                  Notas clínicas privadas (protegido por Regla #13)
                </label>
                <textarea
                  name="clinicalNotes"
                  rows={3}
                  placeholder="Diagnóstico nutricional, objetivos clínicos, bioquímicos..."
                  className="mt-1 w-full rounded-xl border border-stone-300 px-3 py-2 text-sm"
                />
              </div>
            </div>

            {state.error && <p className="text-xs text-red-600">{state.error}</p>}
            {state.message && (
              <p className="text-xs text-emerald-700 font-semibold">{state.message}</p>
            )}

            <button
              type="submit"
              disabled={isPending}
              className="rounded-xl border-2 border-stone-900 bg-stone-900 px-4 py-2 text-xs font-semibold text-white cursor-pointer"
            >
              {isPending ? 'Guardando...' : 'Guardar evaluación nutricional'}
            </button>
          </>
        )}
      </form>

      {/* Historial */}
      <div className="rounded-2xl border-2 border-stone-900 bg-white overflow-hidden">
        {assessments.length === 0 ? (
          <div className="p-8 text-center">
            <SketchNotebook className="mx-auto h-10 w-10 text-stone-400" />
            <p className="mt-2 text-xs text-stone-500">
              Aún no hay evaluaciones nutricionales registradas.
            </p>
          </div>
        ) : (
          <div className="divide-y divide-stone-200">
            {assessments.map((a) => (
              <div key={a.id} className="p-4 space-y-1.5">
                <div className="flex items-center justify-between">
                  <p className="font-bold text-sm text-stone-900">
                    {a.clientName ?? 'Paciente'} • {a.assessedAt}
                  </p>
                  <span className="text-xs text-stone-500">
                    {a.anthropometry.weightKg ? `${a.anthropometry.weightKg} kg` : ''}
                    {a.anthropometry.waistCm ? ` • Cintura ${a.anthropometry.waistCm} cm` : ''}
                  </span>
                </div>
                {a.dietaryHistory && (
                  <p className="text-xs text-stone-700">
                    <strong>Historia dietética:</strong> {a.dietaryHistory}
                  </p>
                )}
                {a.clinicalNotes && (
                  <p className="rounded-lg bg-emerald-50/70 px-2.5 py-1.5 text-xs text-emerald-950">
                    <strong>Nota clínica:</strong> {a.clinicalNotes}
                  </p>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
