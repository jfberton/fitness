'use server';

import { revalidatePath } from 'next/cache';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import type { ActiveContext } from './types';

export interface AuthActionState {
  error?: string;
  message?: string;
}

export async function signInAction(
  _prevState: AuthActionState,
  formData: FormData
): Promise<AuthActionState> {
  const email = String(formData.get('email') ?? '').trim();
  const password = String(formData.get('password') ?? '');
  const inviteToken = String(formData.get('invite') ?? '').trim();

  if (!email || !password) {
    return { error: 'Ingresa tu correo y contraseña.' };
  }

  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword({ email, password });

  if (error) {
    return { error: 'Credenciales inválidas o correo no verificado.' };
  }

  redirect(inviteToken ? `/app/invite/${inviteToken}` : '/app');
}

export async function signUpAction(
  _prevState: AuthActionState,
  formData: FormData
): Promise<AuthActionState> {
  const fullName = String(formData.get('fullName') ?? '').trim();
  const email = String(formData.get('email') ?? '').trim();
  const password = String(formData.get('password') ?? '');
  const inviteToken = String(formData.get('invite') ?? '').trim();

  if (!fullName || !email || password.length < 6) {
    return {
      error: 'Completa tu nombre, correo válido y una contraseña de al menos 6 caracteres.',
    };
  }

  const supabase = await createClient();
  const origin = process.env.NEXT_PUBLIC_SITE_URL ?? 'http://localhost:3000';
  const nextQuery = inviteToken ? `?next=/app/invite/${inviteToken}` : '';

  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      data: { full_name: fullName },
      emailRedirectTo: `${origin}/auth/callback${nextQuery}`,
    },
  });

  if (error) {
    return { error: error.message };
  }

  if (data.session) {
    redirect(inviteToken ? `/app/invite/${inviteToken}` : '/onboarding');
  }

  return {
    message:
      '¡Cuenta creada! Revisa tu correo para confirmar tu cuenta o inicia sesión si ya está activa.',
  };
}

export async function resetPasswordAction(
  _prevState: AuthActionState,
  formData: FormData
): Promise<AuthActionState> {
  const email = String(formData.get('email') ?? '').trim();
  if (!email) {
    return { error: 'Ingresa tu correo electrónico.' };
  }

  const supabase = await createClient();
  const origin = process.env.NEXT_PUBLIC_SITE_URL ?? 'http://localhost:3000';

  const { error } = await supabase.auth.resetPasswordForEmail(email, {
    redirectTo: `${origin}/auth/callback?next=/app`,
  });

  if (error) {
    return { error: error.message };
  }

  return {
    message:
      'Si el correo existe en nuestra plataforma, recibirás un enlace para restablecer tu contraseña.',
  };
}

export async function signOutAction(): Promise<void> {
  const supabase = await createClient();
  await supabase.auth.signOut();
  const cookieStore = await cookies();
  cookieStore.delete('active_context');
  redirect('/login');
}

export async function completeOnboardingAction(
  _prevState: AuthActionState,
  formData: FormData
): Promise<AuthActionState> {
  const selectedRoles = formData
    .getAll('roles')
    .map((r) => String(r))
    .filter((r): r is ActiveContext =>
      r === 'client' || r === 'trainer' || r === 'nutritionist'
    );

  if (selectedRoles.length === 0) {
    return { error: 'Selecciona al menos un rol para continuar.' };
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect('/login');
  }

  // Insertar roles elegidos (RLS permite auto-asignación de roles no-admin)
  const roleRows = selectedRoles.map((role) => ({
    user_id: user.id,
    role,
  }));

  const { error: rolesError } = await supabase
    .from('user_roles')
    .upsert(roleRows, { onConflict: 'user_id,role' });

  if (rolesError) {
    return { error: `No se pudieron guardar los roles: ${rolesError.message}` };
  }

  // Guardar perfiles profesionales si seleccionó trainer y/o nutritionist
  const profRecords: Array<{
    user_id: string;
    discipline: 'trainer' | 'nutritionist';
    headline: string | null;
    license_number: string | null;
    bio: string | null;
  }> = [];

  if (selectedRoles.includes('trainer')) {
    profRecords.push({
      user_id: user.id,
      discipline: 'trainer',
      headline: String(formData.get('trainerHeadline') ?? '').trim() || null,
      license_number: String(formData.get('trainerLicense') ?? '').trim() || null,
      bio: String(formData.get('trainerBio') ?? '').trim() || null,
    });
  }

  if (selectedRoles.includes('nutritionist')) {
    profRecords.push({
      user_id: user.id,
      discipline: 'nutritionist',
      headline: String(formData.get('nutritionistHeadline') ?? '').trim() || null,
      license_number: String(formData.get('nutritionistLicense') ?? '').trim() || null,
      bio: String(formData.get('nutritionistBio') ?? '').trim() || null,
    });
  }

  if (profRecords.length > 0) {
    const { error: profError } = await supabase
      .from('professional_profiles')
      .upsert(profRecords, { onConflict: 'user_id,discipline' });

    if (profError) {
      return { error: `No se pudo guardar el perfil profesional: ${profError.message}` };
    }
  }

  const { error: profileError } = await supabase
    .from('profiles')
    .update({ onboarding_completed: true })
    .eq('id', user.id);

  if (profileError) {
    return { error: `No se pudo finalizar el onboarding: ${profileError.message}` };
  }

  const defaultContext: ActiveContext = selectedRoles.includes('trainer')
    ? 'trainer'
    : selectedRoles.includes('nutritionist')
      ? 'nutritionist'
      : 'client';

  const cookieStore = await cookies();
  cookieStore.set('active_context', defaultContext, {
    path: '/',
    httpOnly: true,
    sameSite: 'lax',
  });

  revalidatePath('/app');
  redirect('/app');
}

export async function switchContextAction(context: ActiveContext): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.set('active_context', context, {
    path: '/',
    httpOnly: true,
    sameSite: 'lax',
  });
  revalidatePath('/app');
  redirect('/app');
}
