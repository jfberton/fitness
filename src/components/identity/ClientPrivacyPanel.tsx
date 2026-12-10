'use client';

import { useTransition } from 'react';
import {
  SketchApple,
  SketchDumbbell,
  SketchShieldConsent,
} from '@/components/sketch/SketchIllustrations';
import {
  toggleDataSharingConsentAction,
  updateLinkStatusAction,
} from '@/modules/identity/links-actions';
import type {
  ClientLinkItem,
  ConsentRecord,
  ConsentScope,
} from '@/modules/identity/types';

const CONSENT_SCOPES: Array<{
  scope: ConsentScope;
  label: string;
  description: string;
}> = [
  {
    scope: 'anthropometry',
    label: 'Medidas corporales y progreso físico',
    description: 'Peso, porcentaje de grasa, medidas y fotos de progreso.',
  },
  {
    scope: 'workouts',
    label: 'Rutinas y sesiones de entrenamiento',
    description: 'Programas asignados, series, cargas y adherencia de entreno.',
  },
  {
    scope: 'nutrition_plans',
    label: 'Planes nutricionales y adherencia',
    description: 'Menús, objetivos de calorías/macros y registros diarios.',
  },
  {
    scope: 'clinical_notes',
    label: 'Notas clínicas y evaluaciones nutricionales',
    description: 'Historia dietética y observaciones clínicas del especialista.',
  },
];

interface ClientPrivacyPanelProps {
  links: ClientLinkItem[];
  consents: ConsentRecord[];
}

export function ClientPrivacyPanel({ links, consents }: ClientPrivacyPanelProps) {
  const [isPending, startTransition] = useTransition();

  const pendingInvites = links.filter((l) => l.status === 'pending');
  const activeTrainers = links.filter(
    (l) => l.status === 'active' && l.discipline === 'training'
  );
  const activeNutritionists = links.filter(
    (l) => l.status === 'active' && l.discipline === 'nutrition'
  );
  const activeAll = [...activeTrainers, ...activeNutritionists];
  const pausedLinks = links.filter((l) => l.status === 'paused');

  const getConsent = (professionalId: string, scope: ConsentScope) =>
    consents.find(
      (c) => c.granteeProfessionalId === professionalId && c.scope === scope
    );

  return (
    <div className="space-y-6">
      {/* Cabecera */}
      <div className="rounded-2xl border-2 border-stone-900 bg-white p-5 shadow-[3px_3px_0px_#1c1917]">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h1 className="text-xl font-bold tracking-tight text-stone-900">
              Privacidad y Consentimientos
            </h1>
            <p className="mt-1 text-xs leading-relaxed text-stone-600">
              <strong>Regla #13:</strong> Tus datos clínicos, nutricionales y físicos son
              tuyos. Ningún profesional puede ver información de otra disciplina sin tu
              autorización explícita, y puedes revocarla en cualquier momento con efecto
              inmediato.
            </p>
          </div>
          <SketchShieldConsent className="h-10 w-10 shrink-0 text-emerald-700" />
        </div>
      </div>

      {/* Sección 1: Invitaciones pendientes */}
      <section className="space-y-3">
        <h2 className="text-sm font-bold uppercase tracking-wide text-stone-700">
          1. Invitaciones pendientes ({pendingInvites.length})
        </h2>

        {pendingInvites.length === 0 ? (
          <div className="rounded-2xl border border-stone-200 bg-white p-5 text-xs text-stone-500">
            No tienes solicitudes pendientes de entrenadores o nutriólogos.
          </div>
        ) : (
          <div className="space-y-3">
            {pendingInvites.map((inv) => {
              const isTrainer = inv.discipline === 'training';
              return (
                <div
                  key={inv.id}
                  className="rounded-2xl border-2 border-amber-400 bg-amber-50/50 p-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="flex items-center gap-3">
                    <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-stone-900 bg-white">
                      {isTrainer ? (
                        <SketchDumbbell className="h-6 w-6 text-amber-700" />
                      ) : (
                        <SketchApple className="h-6 w-6 text-emerald-700" />
                      )}
                    </span>
                    <div>
                      <p className="font-semibold text-stone-900">{inv.professionalName}</p>
                      <p className="text-xs text-stone-600">
                        {isTrainer ? 'Entrenador personal' : 'Nutriólogo'}
                        {inv.professionalHeadline ? ` • ${inv.professionalHeadline}` : ''}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      disabled={isPending}
                      onClick={() =>
                        startTransition(() =>
                          updateLinkStatusAction(inv.id, 'active', '/app/client/privacy')
                        )
                      }
                      className="rounded-xl border-2 border-stone-900 bg-emerald-600 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-emerald-700 cursor-pointer"
                    >
                      Aceptar
                    </button>
                    <button
                      type="button"
                      disabled={isPending}
                      onClick={() =>
                        startTransition(() =>
                          updateLinkStatusAction(inv.id, 'ended', '/app/client/privacy')
                        )
                      }
                      className="rounded-xl border border-stone-300 bg-white px-3.5 py-1.5 text-xs font-semibold text-stone-700 hover:border-stone-900 cursor-pointer"
                    >
                      Rechazar
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Sección 2: Mis profesionales activos */}
      <section className="space-y-3">
        <h2 className="text-sm font-bold uppercase tracking-wide text-stone-700">
          2. Mis profesionales activos ({activeAll.length})
        </h2>

        {activeAll.length === 0 ? (
          <div className="rounded-2xl border border-stone-200 bg-white p-5 text-xs text-stone-500">
            Aún no estás vinculado con ningún entrenador ni nutriólogo activo.
          </div>
        ) : (
          <div className="grid gap-3 sm:grid-cols-2">
            {[
              { title: 'Entrenadores', items: activeTrainers, Icon: SketchDumbbell },
              { title: 'Nutriólogos', items: activeNutritionists, Icon: SketchApple },
            ].map(({ title, items, Icon }) => (
              <div key={title} className="rounded-2xl border border-stone-300 bg-white p-4">
                <div className="mb-3 flex items-center gap-2">
                  <Icon className="h-5 w-5 text-stone-700" />
                  <h3 className="text-sm font-bold text-stone-900">{title}</h3>
                </div>
                {items.length === 0 ? (
                  <p className="text-xs text-stone-400">Sin vínculo activo en esta área.</p>
                ) : (
                  <div className="space-y-2.5">
                    {items.map((link) => (
                      <div
                        key={link.id}
                        className="rounded-xl border border-stone-200 bg-stone-50/70 p-3"
                      >
                        <p className="text-sm font-semibold text-stone-900">
                          {link.professionalName}
                        </p>
                        {link.professionalHeadline && (
                          <p className="text-[11px] text-stone-500">
                            {link.professionalHeadline}
                          </p>
                        )}
                        <div className="mt-2.5 flex gap-2">
                          <button
                            type="button"
                            disabled={isPending}
                            onClick={() =>
                              startTransition(() =>
                                updateLinkStatusAction(
                                  link.id,
                                  'paused',
                                  '/app/client/privacy'
                                )
                              )
                            }
                            className="rounded-lg border border-stone-300 bg-white px-2.5 py-1 text-[11px] font-medium text-stone-700 hover:border-stone-900 cursor-pointer"
                          >
                            Pausar
                          </button>
                          <button
                            type="button"
                            disabled={isPending}
                            onClick={() =>
                              startTransition(() =>
                                updateLinkStatusAction(
                                  link.id,
                                  'ended',
                                  '/app/client/privacy'
                                )
                              )
                            }
                            className="rounded-lg border border-red-200 bg-white px-2.5 py-1 text-[11px] font-medium text-red-700 hover:bg-red-50 cursor-pointer"
                          >
                            Finalizar vínculo
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}

        {pausedLinks.length > 0 && (
          <div className="rounded-2xl border border-stone-200 bg-stone-50 p-4 space-y-2">
            <p className="text-xs font-semibold text-stone-600">Vínculos en pausa</p>
            {pausedLinks.map((link) => (
              <div
                key={link.id}
                className="flex items-center justify-between rounded-xl bg-white px-3 py-2 border border-stone-200"
              >
                <span className="text-xs font-medium text-stone-800">
                  {link.professionalName} (
                  {link.discipline === 'training' ? 'Entrenamiento' : 'Nutrición'})
                </span>
                <button
                  type="button"
                  disabled={isPending}
                  onClick={() =>
                    startTransition(() =>
                      updateLinkStatusAction(link.id, 'active', '/app/client/privacy')
                    )
                  }
                  className="rounded-lg border border-stone-900 px-2.5 py-1 text-[11px] font-semibold text-stone-900 cursor-pointer"
                >
                  Reactivar
                </button>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Sección 3: Matriz de Consentimientos Compartidos (Regla #13) */}
      <section className="space-y-3">
        <h2 className="text-sm font-bold uppercase tracking-wide text-stone-700">
          3. Matriz de Consentimientos Compartidos
        </h2>

        {activeAll.length === 0 ? (
          <div className="rounded-2xl border border-stone-200 bg-white p-5 text-xs text-stone-500">
            Cuando tengas profesionales activos, aquí podrás decidir qué módulos compartes con
            cada uno.
          </div>
        ) : (
          <div className="space-y-4">
            {activeAll.map((link) => (
              <div
                key={link.id}
                className="rounded-2xl border-2 border-stone-900 bg-white p-5 space-y-4"
              >
                <div className="flex items-center justify-between border-b border-stone-200 pb-3">
                  <div>
                    <p className="font-bold text-stone-900">{link.professionalName}</p>
                    <p className="text-xs text-stone-500">
                      {link.discipline === 'training' ? 'Entrenador' : 'Nutriólogo'}
                    </p>
                  </div>
                  <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-900">
                    Vínculo activo
                  </span>
                </div>

                <div className="divide-y divide-stone-100">
                  {CONSENT_SCOPES.map(({ scope, label, description }) => {
                    const record = getConsent(link.professionalId, scope);
                    const granted = Boolean(record?.isGranted && !record?.revokedAt);
                    const lastChange = granted ? record?.grantedAt : record?.revokedAt;

                    return (
                      <div
                        key={scope}
                        className="flex items-center justify-between gap-4 py-3 first:pt-0 last:pb-0"
                      >
                        <div>
                          <p className="text-sm font-medium text-stone-900">{label}</p>
                          <p className="text-xs text-stone-500">{description}</p>
                          {lastChange && (
                            <p className="mt-0.5 text-[11px] text-stone-400">
                              {granted ? 'Autorizado' : 'Revocado'} el{' '}
                              {new Date(lastChange).toLocaleDateString('es-MX')}
                            </p>
                          )}
                        </div>

                        <button
                          type="button"
                          role="switch"
                          aria-checked={granted}
                          disabled={isPending}
                          onClick={() =>
                            startTransition(() =>
                              toggleDataSharingConsentAction(
                                link.professionalId,
                                scope,
                                !granted
                              )
                            )
                          }
                          className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full border-2 border-stone-900 transition cursor-pointer ${
                            granted ? 'bg-emerald-500' : 'bg-stone-200'
                          }`}
                        >
                          <span
                            className={`inline-block h-4 w-4 transform rounded-full bg-white border border-stone-900 transition ${
                              granted ? 'translate-x-5' : 'translate-x-0.5'
                            }`}
                          />
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
