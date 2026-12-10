'use client';

import Link from 'next/link';
import { useActionState } from 'react';
import { SketchShieldConsent } from '@/components/sketch/SketchIllustrations';
import {
  acceptTokenInvitationAction,
  type LinkActionResult,
} from '@/modules/identity/links-actions';
import type { InvitationTokenDetails } from '@/modules/identity/links-queries';

const initialState: LinkActionResult = {};

export function AcceptInviteCard({
  token,
  invitation,
}: {
  token: string;
  invitation: InvitationTokenDetails | null;
}) {
  const boundAccept = acceptTokenInvitationAction.bind(null, token);
  const [state, formAction, isPending] = useActionState(boundAccept, initialState);

  if (!invitation) {
    return (
      <div className="rounded-2xl border-2 border-stone-900 bg-white p-6 text-center shadow-[4px_4px_0px_#1c1917]">
        <h1 className="text-lg font-bold text-stone-900">Invitación no encontrada</h1>
        <p className="mt-2 text-xs text-stone-600">
          El enlace de invitación es inválido o ya no está disponible.
        </p>
        <Link
          href="/app"
          className="mt-4 inline-block rounded-xl border border-stone-900 px-4 py-2 text-xs font-semibold"
        >
          Ir a mi espacio
        </Link>
      </div>
    );
  }

  const isExpired = new Date(invitation.expires_at).getTime() < Date.now();
  const isPendingStatus = invitation.status === 'pending' && !isExpired;
  const disciplineLabel =
    invitation.discipline === 'training' ? 'Entrenamiento' : 'Nutrición';

  return (
    <div className="mx-auto max-w-md rounded-2xl border-2 border-stone-900 bg-white p-6 shadow-[4px_4px_0px_#1c1917]">
      <SketchShieldConsent className="h-10 w-10 text-emerald-700" />
      <h1 className="mt-3 text-xl font-bold text-stone-900">Invitación profesional</h1>
      <p className="mt-1.5 text-sm text-stone-600">
        <strong>{invitation.professional_name}</strong> te invitó a vincularse en el área de{' '}
        <strong>{disciplineLabel}</strong>.
      </p>

      {!isPendingStatus ? (
        <div className="mt-4 rounded-xl border border-amber-300 bg-amber-50 p-3 text-xs text-amber-900">
          Esta invitación ya fue {invitation.status === 'accepted' ? 'aceptada' : 'cerrada o expiró'}.
        </div>
      ) : (
        <form action={formAction} className="mt-5 space-y-3">
          {state.error && (
            <p className="rounded-xl border border-red-300 bg-red-50 px-3 py-2 text-xs text-red-700">
              {state.error}
            </p>
          )}
          <button
            type="submit"
            disabled={isPending}
            className="w-full rounded-xl border-2 border-stone-900 bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-emerald-700 disabled:opacity-60 cursor-pointer"
          >
            {isPending ? 'Vinculando...' : 'Aceptar invitación'}
          </button>
        </form>
      )}
    </div>
  );
}
