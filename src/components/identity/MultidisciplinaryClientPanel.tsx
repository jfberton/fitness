'use client';

import Link from 'next/link';
import { useState } from 'react';
import {
  SketchApple,
  SketchDumbbell,
  SketchNotebook,
  SketchShieldConsent,
} from '@/components/sketch/SketchIllustrations';
import type { MultidisciplinaryClientViewData } from '@/modules/identity/multidisciplinary-queries';
import type { ConsentScope } from '@/modules/identity/types';

const SCOPE_META: Array<{ scope: ConsentScope; label: string }> = [
  { scope: 'anthropometry', label: 'Antropometría' },
  { scope: 'workouts', label: 'Entrenamiento' },
  { scope: 'nutrition_plans', label: 'Planes Nutrición' },
  { scope: 'clinical_notes', label: 'Notas Clínicas' },
];

function ConsentLockedState({ disciplineName }: { disciplineName: string }) {
  return (
    <div className="rounded-2xl border-2 border-dashed border-stone-300 bg-white p-8 text-center">
      <SketchShieldConsent className="mx-auto h-11 w-11 text-stone-400" />
      <p className="mt-3 text-sm font-bold text-stone-800">Acceso restringido (Regla #13)</p>
      <p className="mx-auto mt-1 max-w-md text-xs text-stone-500">
        El paciente no ha autorizado compartir sus datos de <strong>{disciplineName}</strong>.
        Cuando active el permiso desde su panel de privacidad, aparecerán aquí automáticamente.
      </p>
    </div>
  );
}

export function MultidisciplinaryClientPanel({
  data,
}: {
  data: MultidisciplinaryClientViewData;
}) {
  const [tab, setTab] = useState<'workouts' | 'nutrition' | 'anthropometry' | 'clinical'>(
    data.hasTrainingLink ? 'workouts' : 'nutrition'
  );

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between gap-3">
        <Link
          href={data.hasTrainingLink ? '/app/trainer/clients' : '/app/nutritionist/patients'}
          className="text-xs font-semibold text-stone-600 hover:text-stone-900 underline underline-offset-4"
        >
          ← Volver a cartera
        </Link>
        <div className="flex gap-1.5">
          {data.hasTrainingLink && (
            <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-[11px] font-semibold text-amber-900">
              Entrenamiento activo
            </span>
          )}
          {data.hasNutritionLink && (
            <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-900">
              Nutrición activa
            </span>
          )}
        </div>
      </div>

      {/* Cabecera 360 */}
      <section className="rounded-2xl border-2 border-stone-900 bg-white p-5 shadow-[4px_4px_0px_#1c1917]">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-wider text-stone-500">
              Ficha Multidisciplinaria 360°
            </p>
            <h1 className="mt-0.5 text-2xl font-bold text-stone-900">{data.clientName}</h1>
            <p className="text-xs text-stone-500">
              País: {data.countryCode} • Moneda preferida: {data.preferredCurrency}
            </p>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {SCOPE_META.map(({ scope, label }) => {
              const granted = data.grantedScopes.includes(scope);
              return (
                <span
                  key={scope}
                  className={`rounded-full border px-2.5 py-1 text-[11px] font-semibold ${
                    granted
                      ? 'border-emerald-400 bg-emerald-50 text-emerald-900'
                      : 'border-stone-200 bg-stone-50 text-stone-400'
                  }`}
                >
                  {granted ? '✓ ' : '✕ '}
                  {label}
                </span>
              );
            })}
          </div>
        </div>
      </section>

      {/* Pestañas */}
      <div className="grid grid-cols-2 gap-1 rounded-xl border-2 border-stone-900 bg-white p-1 sm:grid-cols-4">
        {[
          { key: 'workouts' as const, label: 'Entrenamiento' },
          { key: 'nutrition' as const, label: 'Nutrición' },
          { key: 'anthropometry' as const, label: 'Antropometría' },
          { key: 'clinical' as const, label: 'Notas Clínicas' },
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

      {/* TAB 1: ENTRENAMIENTO */}
      {tab === 'workouts' &&
        (!data.access.workouts ? (
          <ConsentLockedState disciplineName="entrenamiento" />
        ) : (
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="rounded-2xl border-2 border-stone-900 bg-white p-4 space-y-3">
              <div className="flex items-center gap-2">
                <SketchDumbbell className="h-5 w-5 text-amber-700" />
                <h2 className="text-sm font-bold text-stone-900">
                  Rutinas activas ({data.routines.length})
                </h2>
              </div>
              {data.routines.length === 0 ? (
                <p className="text-xs text-stone-500">Sin rutinas activas registradas.</p>
              ) : (
                <ul className="divide-y divide-stone-100">
                  {data.routines.map((r) => (
                    <li key={r.id} className="py-2 flex justify-between text-xs">
                      <span className="font-semibold text-stone-900">{r.title}</span>
                      <span className="text-stone-500">{r.exerciseCount} ejercicios</span>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            <div className="rounded-2xl border-2 border-stone-900 bg-white p-4 space-y-3">
              <h2 className="text-sm font-bold text-stone-900">
                Últimas sesiones ({data.sessions.length})
              </h2>
              {data.sessions.length === 0 ? (
                <p className="text-xs text-stone-500">Sin entrenamientos registrados aún.</p>
              ) : (
                <ul className="divide-y divide-stone-100">
                  {data.sessions.map((s) => (
                    <li key={s.id} className="py-2 text-xs space-y-0.5">
                      <div className="flex justify-between font-semibold text-stone-900">
                        <span>{new Date(s.performedAt).toLocaleDateString('es-MX')}</span>
                        <span>{s.setsCount} series</span>
                      </div>
                      <p className="text-stone-500">
                        {s.durationMinutes ? `${s.durationMinutes} min` : 'Duración n/a'}
                        {s.perceivedRpe ? ` • RPE ${s.perceivedRpe}` : ''}
                      </p>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        ))}

      {/* TAB 2: NUTRICIÓN */}
      {tab === 'nutrition' &&
        (!data.access.nutritionPlans ? (
          <ConsentLockedState disciplineName="planes nutricionales y adherencia" />
        ) : (
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="rounded-2xl border-2 border-stone-900 bg-white p-4 space-y-2">
              <div className="flex items-center gap-2">
                <SketchApple className="h-5 w-5 text-emerald-700" />
                <h2 className="text-sm font-bold text-stone-900">Plan nutricional activo</h2>
              </div>
              {!data.activeNutritionPlan ? (
                <p className="text-xs text-stone-500">Sin plan nutricional activo.</p>
              ) : (
                <div className="text-xs space-y-1">
                  <p className="font-semibold text-stone-900">
                    {data.activeNutritionPlan.title}
                  </p>
                  <p className="text-stone-600">
                    {data.activeNutritionPlan.dailyCaloriesTarget
                      ? `Meta: ${data.activeNutritionPlan.dailyCaloriesTarget} kcal/día • `
                      : ''}
                    {data.activeNutritionPlan.mealsCount} alimentos/recetas asignados
                  </p>
                </div>
              )}
            </div>

            <div className="rounded-2xl border-2 border-stone-900 bg-white p-4 space-y-2">
              <h2 className="text-sm font-bold text-stone-900">
                Adherencia reciente ({data.nutritionLogs.length})
              </h2>
              {data.nutritionLogs.length === 0 ? (
                <p className="text-xs text-stone-500">Sin registros diarios aún.</p>
              ) : (
                <ul className="divide-y divide-stone-100">
                  {data.nutritionLogs.map((l) => (
                    <li key={l.id} className="py-2 flex justify-between text-xs">
                      <span className="font-semibold text-stone-900">{l.loggedDate}</span>
                      <span className="text-stone-600">
                        Adherencia {l.adherenceScore ?? '-'}/5
                        {l.waterMl !== null ? ` • ${l.waterMl} ml` : ''}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        ))}

      {/* TAB 3: ANTROPOMETRÍA */}
      {tab === 'anthropometry' &&
        (!data.access.anthropometry ? (
          <ConsentLockedState disciplineName="antropometría y progreso físico" />
        ) : (
          <div className="rounded-2xl border-2 border-stone-900 bg-white p-4 space-y-3">
            <h2 className="text-sm font-bold text-stone-900">
              Evaluaciones físicas ({data.physicalAssessments.length})
            </h2>
            {data.physicalAssessments.length === 0 ? (
              <p className="text-xs text-stone-500">Sin evaluaciones físicas registradas.</p>
            ) : (
              <div className="divide-y divide-stone-100">
                {data.physicalAssessments.map((a) => (
                  <div key={a.id} className="py-2.5 text-xs">
                    <p className="font-semibold text-stone-900">{a.assessedAt}</p>
                    <p className="text-stone-600">
                      {a.weightKg !== null ? `Peso: ${a.weightKg} kg ` : ''}
                      {a.bodyFatPct !== null ? `• Grasa: ${a.bodyFatPct}% ` : ''}
                      {a.waistCm !== null ? `• Cintura: ${a.waistCm} cm` : ''}
                    </p>
                    {a.notes && <p className="text-stone-500 mt-0.5">{a.notes}</p>}
                  </div>
                ))}
              </div>
            )}
          </div>
        ))}

      {/* TAB 4: NOTAS CLÍNICAS */}
      {tab === 'clinical' &&
        (!data.access.clinicalNotes ? (
          <ConsentLockedState disciplineName="notas clínicas y evaluación nutricional" />
        ) : (
          <div className="rounded-2xl border-2 border-stone-900 bg-white p-4 space-y-3">
            <div className="flex items-center gap-2">
              <SketchNotebook className="h-5 w-5 text-stone-700" />
              <h2 className="text-sm font-bold text-stone-900">
                Evaluaciones nutricionales y notas clínicas ({data.clinicalAssessments.length})
              </h2>
            </div>
            {data.clinicalAssessments.length === 0 ? (
              <p className="text-xs text-stone-500">Sin notas clínicas registradas.</p>
            ) : (
              <div className="divide-y divide-stone-100">
                {data.clinicalAssessments.map((c) => (
                  <div key={c.id} className="py-2.5 text-xs space-y-1">
                    <p className="font-semibold text-stone-900">{c.assessedAt}</p>
                    {c.dietaryHistory && (
                      <p className="text-stone-700">
                        <strong>Historia dietética:</strong> {c.dietaryHistory}
                      </p>
                    )}
                    {c.clinicalNotes && (
                      <p className="rounded-lg bg-emerald-50/70 px-2.5 py-1.5 text-emerald-950">
                        <strong>Nota clínica:</strong> {c.clinicalNotes}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        ))}
    </div>
  );
}
