import { createClient } from '@/lib/supabase/server';
import type {
  ActiveContext,
  IdentitySnapshot,
  ProfessionalProfile,
  Profile,
  SystemRole,
  UserRoleRecord,
} from './types';

const CONTEXT_PRIORITY: ActiveContext[] = ['trainer', 'nutritionist', 'client'];

export async function getCurrentIdentity(): Promise<IdentitySnapshot | null> {
  if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY) {
    return null;
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return null;
  }

  const [
    { data: profile, error: profileError },
    { data: roleRows, error: rolesError },
    { data: profProfiles },
  ] = await Promise.all([
    supabase.from('profiles').select('*').eq('id', user.id).maybeSingle(),
    supabase
      .from('user_roles')
      .select('id, user_id, role, verification_status')
      .eq('user_id', user.id),
    supabase.from('professional_profiles').select('*').eq('user_id', user.id),
  ]);

  if (profileError) {
    console.error('[identity] Failed to load profile:', profileError.message);
    throw new Error(`No se pudo cargar el perfil de usuario: ${profileError.message}`);
  }

  if (rolesError) {
    console.error('[identity] Failed to load user roles:', rolesError.message);
  }

  const roles: SystemRole[] = (roleRows as UserRoleRecord[] | null)?.map((r) => r.role) ?? [
    'client',
  ];

  const availableContexts = CONTEXT_PRIORITY.filter((ctx) => roles.includes(ctx));
  if (availableContexts.length === 0) {
    availableContexts.push('client');
  }

  return {
    userId: user.id,
    email: user.email ?? null,
    profile: (profile as Profile | null) ?? null,
    roles,
    availableContexts,
    professionalProfiles: (profProfiles as ProfessionalProfile[] | null) ?? [],
  };
}
