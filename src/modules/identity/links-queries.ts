import { createClient } from '@/lib/supabase/server';
import type {
  ClientLinkItem,
  ConsentRecord,
  ConsentScope,
  Discipline,
  PendingEmailInvitation,
  PortfolioLinkItem,
} from './types';

export async function getProfessionalPortfolio(discipline: Discipline): Promise<{
  links: PortfolioLinkItem[];
  emailInvitations: PendingEmailInvitation[];
}> {
  if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY) {
    return { links: [], emailInvitations: [] };
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { links: [], emailInvitations: [] };
  }

  const [{ data: rawLinks }, { data: rawConsents }, { data: rawInvitations }] =
    await Promise.all([
      supabase
        .from('client_professional_links')
        .select('id, client_id, discipline, status, invited_by, started_at, created_at')
        .eq('professional_id', user.id)
        .eq('discipline', discipline)
        .order('created_at', { ascending: false }),
      supabase
        .from('data_sharing_consents')
        .select('client_id, scope, is_granted, revoked_at')
        .eq('grantee_professional_id', user.id)
        .eq('is_granted', true)
        .is('revoked_at', null),
      supabase
        .from('professional_invitations')
        .select('id, invitee_email, discipline, status, expires_at, created_at')
        .eq('professional_id', user.id)
        .eq('discipline', discipline)
        .eq('status', 'pending')
        .order('created_at', { ascending: false }),
    ]);

  const clientIds = Array.from(new Set((rawLinks ?? []).map((l) => l.client_id)));
  const profileMap = new Map<string, string>();

  if (clientIds.length > 0) {
    const { data: profiles } = await supabase
      .from('profiles')
      .select('id, full_name')
      .in('id', clientIds);

    for (const p of profiles ?? []) {
      profileMap.set(p.id, p.full_name);
    }
  }

  const scopesByClient = new Map<string, ConsentScope[]>();
  for (const c of rawConsents ?? []) {
    const list = scopesByClient.get(c.client_id) ?? [];
    list.push(c.scope as ConsentScope);
    scopesByClient.set(c.client_id, list);
  }

  const links: PortfolioLinkItem[] = (rawLinks ?? []).map((l) => ({
    id: l.id,
    clientId: l.client_id,
    clientName: profileMap.get(l.client_id) ?? 'Usuario',
    discipline: l.discipline as Discipline,
    status: l.status as PortfolioLinkItem['status'],
    invitedBy: l.invited_by,
    startedAt: l.started_at,
    createdAt: l.created_at,
    grantedScopes: scopesByClient.get(l.client_id) ?? [],
  }));

  const emailInvitations: PendingEmailInvitation[] = (rawInvitations ?? []).map((inv) => ({
    id: inv.id,
    inviteeEmail: inv.invitee_email,
    discipline: inv.discipline as Discipline,
    status: inv.status as PendingEmailInvitation['status'],
    expiresAt: inv.expires_at,
    createdAt: inv.created_at,
  }));

  return { links, emailInvitations };
}

export async function getClientPrivacyData(): Promise<{
  links: ClientLinkItem[];
  consents: ConsentRecord[];
}> {
  if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY) {
    return { links: [], consents: [] };
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { links: [], consents: [] };
  }

  const [{ data: rawLinks }, { data: rawConsents }] = await Promise.all([
    supabase
      .from('client_professional_links')
      .select('id, professional_id, discipline, status, invited_by, started_at, created_at')
      .eq('client_id', user.id)
      .order('created_at', { ascending: false }),
    supabase
      .from('data_sharing_consents')
      .select(
        'id, client_id, grantee_professional_id, scope, is_granted, granted_at, revoked_at, updated_at'
      )
      .eq('client_id', user.id),
  ]);

  const profIds = Array.from(new Set((rawLinks ?? []).map((l) => l.professional_id)));
  const profNameMap = new Map<string, string>();
  const profHeadlineMap = new Map<string, string | null>();

  if (profIds.length > 0) {
    const [{ data: profiles }, { data: profProfiles }] = await Promise.all([
      supabase.from('profiles').select('id, full_name').in('id', profIds),
      supabase
        .from('professional_profiles')
        .select('user_id, discipline, headline')
        .in('user_id', profIds),
    ]);

    for (const p of profiles ?? []) {
      profNameMap.set(p.id, p.full_name);
    }
    for (const pp of profProfiles ?? []) {
      const disc = pp.discipline === 'trainer' ? 'training' : 'nutrition';
      profHeadlineMap.set(`${pp.user_id}:${disc}`, pp.headline);
    }
  }

  const links: ClientLinkItem[] = (rawLinks ?? []).map((l) => ({
    id: l.id,
    professionalId: l.professional_id,
    professionalName: profNameMap.get(l.professional_id) ?? 'Profesional',
    professionalHeadline:
      profHeadlineMap.get(`${l.professional_id}:${l.discipline}`) ?? null,
    discipline: l.discipline as Discipline,
    status: l.status as ClientLinkItem['status'],
    invitedBy: l.invited_by,
    startedAt: l.started_at,
    createdAt: l.created_at,
  }));

  const consents: ConsentRecord[] = (rawConsents ?? []).map((c) => ({
    id: c.id,
    clientId: c.client_id,
    granteeProfessionalId: c.grantee_professional_id,
    scope: c.scope as ConsentScope,
    isGranted: c.is_granted,
    grantedAt: c.granted_at,
    revokedAt: c.revoked_at,
    updatedAt: c.updated_at,
  }));

  return { links, consents };
}

export interface InvitationTokenDetails {
  id: string;
  professional_id: string;
  professional_name: string;
  discipline: Discipline;
  invitee_email: string;
  status: string;
  expires_at: string;
}

export async function getInvitationDetailsByToken(
  token: string
): Promise<InvitationTokenDetails | null> {
  if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY) {
    return null;
  }

  const supabase = await createClient();
  const { data, error } = await supabase.rpc('get_invitation_by_token', {
    p_token: token,
  });

  if (error || !data || !Array.isArray(data) || data.length === 0) {
    return null;
  }

  return data[0] as InvitationTokenDetails;
}
