'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { getEmailService } from '@/lib/email';
import { createClient } from '@/lib/supabase/server';
import type { ConsentScope, Discipline, LinkStatus } from './types';

export interface LinkActionResult {
  error?: string;
  message?: string;
}

export async function sendInvitationAction(
  discipline: Discipline,
  _prevState: LinkActionResult,
  formData: FormData
): Promise<LinkActionResult> {
  const email = String(formData.get('email') ?? '').trim().toLowerCase();
  if (!email || !email.includes('@')) {
    return { error: 'Ingresa un correo electrónico válido.' };
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect('/login');
  }

  const token = crypto.randomUUID().replace(/-/g, '') + crypto.randomUUID().slice(0, 8);
  const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString();

  const { data, error } = await supabase.rpc('create_client_invitation', {
    p_invitee_email: email,
    p_discipline: discipline,
    p_token: token,
    p_expires_at: expiresAt,
  });

  if (error) {
    return { error: error.message };
  }

  const result = data as { mode?: string } | null;
  const origin = process.env.NEXT_PUBLIC_SITE_URL ?? 'http://localhost:3000';
  const inviteUrl =
    result?.mode === 'direct_link'
      ? `${origin}/app/client/privacy`
      : `${origin}/app/invite/${token}`;

  const disciplineLabel = discipline === 'training' ? 'Entrenamiento' : 'Nutrición';

  try {
    const emailService = getEmailService();
    await emailService.send({
      to: email,
      subject: `Invitación a ${disciplineLabel} en Kinesis & Vida`,
      html: `<p>Has recibido una invitación de ${disciplineLabel}.</p><p><a href="${inviteUrl}">Aceptar invitación</a></p>`,
      text: `Has recibido una invitación de ${disciplineLabel}. Ingresa a: ${inviteUrl}`,
    });
  } catch {
    // No bloquear el registro en BD si el proveedor de correo falla en local
  }

  const path =
    discipline === 'training' ? '/app/trainer/clients' : '/app/nutritionist/patients';
  revalidatePath(path);

  return {
    message:
      result?.mode === 'direct_link'
        ? 'Solicitud enviada al usuario registrado. Aparecerá en su bandeja de privacidad.'
        : 'Invitación enviada por correo electrónico (vigencia de 7 días).',
  };
}

export async function cancelEmailInvitationAction(
  invitationId: string,
  revalidateTarget: string
): Promise<void> {
  const supabase = await createClient();
  await supabase
    .from('professional_invitations')
    .update({ status: 'cancelled' })
    .eq('id', invitationId);

  revalidatePath(revalidateTarget);
}

export async function updateLinkStatusAction(
  linkId: string,
  nextStatus: LinkStatus,
  revalidateTarget: string
): Promise<void> {
  const supabase = await createClient();
  const payload: {
    status: LinkStatus;
    started_at?: string;
    ended_at?: string | null;
  } = {
    status: nextStatus,
  };

  if (nextStatus === 'active') {
    payload.started_at = new Date().toISOString();
    payload.ended_at = null;
  } else if (nextStatus === 'ended') {
    payload.ended_at = new Date().toISOString();
  }

  await supabase.from('client_professional_links').update(payload).eq('id', linkId);
  revalidatePath(revalidateTarget);
}

export async function acceptTokenInvitationAction(
  token: string,
  _prevState: LinkActionResult
): Promise<LinkActionResult> {
  const supabase = await createClient();
  const { error } = await supabase.rpc('accept_invitation_by_token', {
    p_token: token,
  });

  if (error) {
    return { error: error.message };
  }

  revalidatePath('/app/client/privacy');
  redirect('/app/client/privacy');
}

export async function toggleDataSharingConsentAction(
  granteeProfessionalId: string,
  scope: ConsentScope,
  grant: boolean
): Promise<void> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect('/login');
  }

  const now = new Date().toISOString();

  await supabase.from('data_sharing_consents').upsert(
    {
      client_id: user.id,
      grantee_professional_id: granteeProfessionalId,
      scope,
      is_granted: grant,
      granted_at: grant ? now : undefined,
      revoked_at: grant ? null : now,
    },
    { onConflict: 'client_id,grantee_professional_id,scope' }
  );

  revalidatePath('/app/client/privacy');
  revalidatePath('/app/trainer/clients');
  revalidatePath('/app/nutritionist/patients');
}
