'use client';

import Link from 'next/link';
import { useActionState, useState, useTransition } from 'react';
import {
  SketchApple,
  SketchDumbbell,
  SketchNotebook,
} from '@/components/sketch/SketchIllustrations';
import {
  cancelEmailInvitationAction,
  sendInvitationAction,
  updateLinkStatusAction,
  type LinkActionResult,
} from '@/modules/identity/links-actions';
import type {
  ConsentScope,
  Discipline,
  PendingEmailInvitation,
  PortfolioLinkItem,
} from '@/modules/identity/types';

const SCOPE_LABELS: Record<ConsentScope, string> = {
  anthropometry: 'Antropometría',
  workouts: 'Entrenos',
  nutrition_plans: 'Nutrición',
  clinical_notes: 'Notas clínicas',
};

const initialActionState: LinkActionResult = {};

interface ProfessionalPortfolioPanelProps {
  discipline: Discipline;
  links: PortfolioLinkItem[];
  emailInvitations: PendingEmailInvitation[];
}

export function ProfessionalPortfolioPanel({
  discipline,
  links,
  emailInvitations,
}: ProfessionalPortfolioPanelProps) {
  const [tab, setTab] = useState<'active' | 'pending' | 'archived'>('active');
  const [search, setSearch] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [isPendingTransition, startTransition] = useTransition();

  const revalidateTarget =
    discipline === 'training' ? '/app/trainer/clients' : '/app/nutritionist/patients';

  const boundInviteAction = sendInvitationAction.bind(null, discipline);
  const [inviteState, inviteFormAction, isSendingInvite] = useActionState(
    boundInviteAction,
    initialActionState
  );

  const isTrainer = discipline === 'training';
  const title = isTrainer ? 'Cartera de Clientes' : 'Cartera de Pacientes';
  const personSingular = isTrainer ? 'cliente' : 'paciente';
  const Icon = isTrainer ? SketchDumbbell : SketchApple;

  const query = search.trim().toLowerCase();

  const activeLinks = links.filter(
    (l) => l.status === 'active' && l.clientName.toLowerCase().includes(query)
  );
  const pendingLinks = links.filter(
    (l) => l.status === 'pending' && l.clientName.toLowerCase().includes(query)
  );
  const pendingEmails = emailInvitations.filter((inv) =>
    inv.inviteeEmail.toLowerCase().includes(query)
  );
  const archivedLinks = links.filter(
    (l) =>
      (l.status === 'paused' || l.status === 'ended') &&
      l.clientName.toLowerCase().includes(query)
  );

  const pendingTotal = pendingLinks.length + pendingEmails.length;

  return (
    <div className="space-y-5">
      {/* Cabecera */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-stone-900">{title}</h1>
          <p className="text-xs text-stone-500">
            Gestión gratuita e ilimitada • Los datos de otras disciplinas solo se muestran con
            consentimiento explícito.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setModalOpen(true)}
          className="inline-flex items-center justify-center gap-2 rounded-xl border-2 border-stone-900 bg-amber-300 px-4 py-2 text-sm font-bold text-stone-900 shadow-[2px_2px_0px_#1c1917] transition hover:bg-amber-200 cursor-pointer"
        >
          + Invitar {personSingular}
        </button>
      </div>

      {/* Buscador y Pestañas */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="inline-flex rounded-xl border border-stone-300 bg-white p-1">
          {[
            { key: 'active' as const, label: `Activos (${activeLinks.length})` },
            { key: 'pending' as const, label: `Pendientes (${pendingTotal})` },
            { key: 'archived' as const, label: `Pausados / Finalizados (${archivedLinks.length})` },
          ].map((item) => (
            <button
              key={item.key}
              type="button"
              onClick={() => setTab(item.key)}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition cursor-pointer ${
                tab === item.key
                  ? 'bg-stone-900 text-white'
                  : 'text-stone-600 hover:text-stone-900'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>

        <input
          type="search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder={`Buscar ${personSingular} por nombre...`}
          className="w-full sm:w-64 rounded-xl border border-stone-300 bg-white px-3.5 py-2 text-sm outline-none focus:border-stone-900"
        />
      </div>

      {/* Contenido por pestaña */}
      {tab === 'active' && (
        <div className="rounded-2xl border-2 border-stone-900 bg-white overflow-hidden">
          {activeLinks.length === 0 ? (
            <div className="p-10 text-center">
              <Icon className="mx-auto h-12 w-12 text-stone-400" />
              <p className="mt-3 text-sm font-semibold text-stone-800">
                Aún no tienes {personSingular}s activos
              </p>
              <p className="mt-1 text-xs text-stone-500">
                Envía una invitación por correo para comenzar a trabajar sin costo.
              </p>
            </div>
          ) : (
            <div className="divide-y divide-stone-200">
              {activeLinks.map((link) => (
                <div
                  key={link.id}
                  className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div>
                    <Link
                      href={`/app/professional/client/${link.clientId}`}
                      className="font-semibold text-stone-900 hover:underline underline-offset-4"
                    >
                      {link.clientName}
                    </Link>
                    <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
                      <span className="text-[11px] text-stone-500">Permisos recibidos:</span>
                      {link.grantedScopes.length === 0 ? (
                        <span className="rounded-full bg-stone-100 px-2 py-0.5 text-[11px] text-stone-500">
                          Solo disciplina propia
                        </span>
                      ) : (
                        link.grantedScopes.map((scope) => (
                          <span
                            key={scope}
                            className="rounded-full border border-emerald-300 bg-emerald-50 px-2 py-0.5 text-[11px] font-medium text-emerald-800"
                          >
                            {SCOPE_LABELS[scope]}
                          </span>
                        ))
                      )}
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <Link
                      href={`/app/professional/client/${link.clientId}`}
                      className="rounded-lg border-2 border-stone-900 bg-amber-100 px-3 py-1.5 text-xs font-semibold text-stone-900 hover:bg-amber-200"
                    >
                      Ver ficha 360°
                    </Link>
                    <button
                      type="button"
                      disabled={isPendingTransition}
                      onClick={() =>
                        startTransition(() =>
                          updateLinkStatusAction(link.id, 'paused', revalidateTarget)
                        )
                      }
                      className="rounded-lg border border-stone-300 px-3 py-1.5 text-xs font-medium text-stone-700 hover:border-stone-900 cursor-pointer"
                    >
                      Pausar
                    </button>
                    <button
                      type="button"
                      disabled={isPendingTransition}
                      onClick={() =>
                        startTransition(() =>
                          updateLinkStatusAction(link.id, 'ended', revalidateTarget)
                        )
                      }
                      className="rounded-lg border border-red-200 px-3 py-1.5 text-xs font-medium text-red-700 hover:bg-red-50 cursor-pointer"
                    >
                      Finalizar
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {tab === 'pending' && (
        <div className="rounded-2xl border-2 border-stone-900 bg-white overflow-hidden">
          {pendingTotal === 0 ? (
            <div className="p-10 text-center">
              <SketchNotebook className="mx-auto h-12 w-12 text-stone-400" />
              <p className="mt-3 text-sm font-semibold text-stone-800">
                Sin invitaciones pendientes
              </p>
            </div>
          ) : (
            <div className="divide-y divide-stone-200">
              {pendingLinks.map((link) => (
                <div
                  key={link.id}
                  className="flex flex-col gap-2 p-4 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div>
                    <p className="font-semibold text-stone-900">{link.clientName}</p>
                    <p className="text-xs text-amber-700">
                      Esperando aceptación del {personSingular}
                    </p>
                  </div>
                  <button
                    type="button"
                    disabled={isPendingTransition}
                    onClick={() =>
                      startTransition(() =>
                        updateLinkStatusAction(link.id, 'ended', revalidateTarget)
                      )
                    }
                    className="self-start sm:self-auto rounded-lg border border-red-200 px-3 py-1.5 text-xs font-medium text-red-700 hover:bg-red-50 cursor-pointer"
                  >
                    Cancelar invitación
                  </button>
                </div>
              ))}

              {pendingEmails.map((inv) => (
                <div
                  key={inv.id}
                  className="flex flex-col gap-2 p-4 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div>
                    <p className="font-semibold text-stone-900">{inv.inviteeEmail}</p>
                    <p className="text-xs text-stone-500">
                      Invitación por correo • Vence el{' '}
                      {new Date(inv.expiresAt).toLocaleDateString('es-MX')}
                    </p>
                  </div>
                  <button
                    type="button"
                    disabled={isPendingTransition}
                    onClick={() =>
                      startTransition(() =>
                        cancelEmailInvitationAction(inv.id, revalidateTarget)
                      )
                    }
                    className="self-start sm:self-auto rounded-lg border border-red-200 px-3 py-1.5 text-xs font-medium text-red-700 hover:bg-red-50 cursor-pointer"
                  >
                    Cancelar invitación
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {tab === 'archived' && (
        <div className="rounded-2xl border-2 border-stone-900 bg-white overflow-hidden">
          {archivedLinks.length === 0 ? (
            <div className="p-10 text-center">
              <SketchNotebook className="mx-auto h-12 w-12 text-stone-400" />
              <p className="mt-3 text-sm font-semibold text-stone-800">
                Sin vínculos pausados o finalizados
              </p>
            </div>
          ) : (
            <div className="divide-y divide-stone-200">
              {archivedLinks.map((link) => (
                <div
                  key={link.id}
                  className="flex flex-col gap-2 p-4 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div>
                    <p className="font-semibold text-stone-900">{link.clientName}</p>
                    <span className="inline-block rounded-full bg-stone-100 px-2 py-0.5 text-[11px] font-medium text-stone-600">
                      {link.status === 'paused' ? 'Pausado' : 'Finalizado'}
                    </span>
                  </div>
                  {link.status === 'paused' && (
                    <button
                      type="button"
                      disabled={isPendingTransition}
                      onClick={() =>
                        startTransition(() =>
                          updateLinkStatusAction(link.id, 'active', revalidateTarget)
                        )
                      }
                      className="self-start sm:self-auto rounded-lg border border-stone-900 bg-stone-900 px-3 py-1.5 text-xs font-semibold text-white hover:bg-stone-800 cursor-pointer"
                    >
                      Reactivar
                    </button>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Modal de Invitación */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-stone-950/40 p-4">
          <div className="w-full max-w-md rounded-2xl border-2 border-stone-900 bg-white p-6 shadow-[4px_4px_0px_#1c1917]">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold text-stone-900">Invitar {personSingular}</h2>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="rounded-lg px-2 py-1 text-sm font-bold text-stone-500 hover:text-stone-900 cursor-pointer"
              >
                ✕
              </button>
            </div>
            <p className="mt-1 text-xs text-stone-600">
              Si ya tiene cuenta, recibirá la solicitud en su bandeja. Si no, le enviaremos un
              enlace de registro válido por 7 días.
            </p>

            <form action={inviteFormAction} className="mt-4 space-y-4">
              <div>
                <label className="block text-xs font-medium text-stone-700">
                  Correo electrónico del {personSingular}
                </label>
                <input
                  name="email"
                  type="email"
                  required
                  placeholder="correo@ejemplo.com"
                  className="mt-1.5 w-full rounded-xl border-2 border-stone-300 px-3.5 py-2 text-sm outline-none focus:border-stone-900"
                />
              </div>

              {inviteState.error && (
                <p className="rounded-xl border border-red-300 bg-red-50 px-3 py-2 text-xs text-red-700">
                  {inviteState.error}
                </p>
              )}

              {inviteState.message && (
                <p className="rounded-xl border border-emerald-300 bg-emerald-50 px-3 py-2 text-xs text-emerald-800">
                  {inviteState.message}
                </p>
              )}

              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="rounded-xl border border-stone-300 px-4 py-2 text-xs font-semibold text-stone-700 cursor-pointer"
                >
                  Cerrar
                </button>
                <button
                  type="submit"
                  disabled={isSendingInvite}
                  className="rounded-xl border-2 border-stone-900 bg-stone-900 px-4 py-2 text-xs font-semibold text-white hover:bg-stone-800 disabled:opacity-60 cursor-pointer"
                >
                  {isSendingInvite ? 'Enviando...' : 'Enviar invitación'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
