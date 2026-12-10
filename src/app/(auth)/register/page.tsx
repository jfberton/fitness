'use client';

import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { Suspense, useActionState } from 'react';
import { AuthFormShell } from '@/components/auth/AuthFormShell';
import { es } from '@/lib/i18n/es';
import { signUpAction, type AuthActionState } from '@/modules/identity/actions';

const initialState: AuthActionState = {};

function RegisterForm() {
  const searchParams = useSearchParams();
  const invite = searchParams.get('invite') ?? '';
  const [state, formAction, isPending] = useActionState(signUpAction, initialState);

  return (
    <AuthFormShell
      title={es.auth.registerTitle}
      subtitle={es.auth.registerSubtitle}
      footer={
        <span>
          {es.auth.hasAccount}{' '}
          <Link
            href={invite ? `/login?invite=${encodeURIComponent(invite)}` : '/login'}
            className="font-semibold text-stone-900 underline underline-offset-4"
          >
            {es.auth.loginButton}
          </Link>
        </span>
      }
    >
      <form action={formAction} className="space-y-4">
        {invite ? <input type="hidden" name="invite" value={invite} /> : null}
        <div>
          <label htmlFor="fullName" className="block text-sm font-medium text-stone-800">
            {es.auth.fullNameLabel}
          </label>
          <input
            id="fullName"
            name="fullName"
            type="text"
            required
            autoComplete="name"
            placeholder={es.auth.fullNamePlaceholder}
            className="mt-1.5 w-full rounded-xl border-2 border-stone-300 bg-white px-3.5 py-2.5 text-sm outline-none transition focus:border-stone-900"
          />
        </div>

        <div>
          <label htmlFor="email" className="block text-sm font-medium text-stone-800">
            {es.auth.emailLabel}
          </label>
          <input
            id="email"
            name="email"
            type="email"
            required
            autoComplete="email"
            placeholder={es.auth.emailPlaceholder}
            className="mt-1.5 w-full rounded-xl border-2 border-stone-300 bg-white px-3.5 py-2.5 text-sm outline-none transition focus:border-stone-900"
          />
        </div>

        <div>
          <label htmlFor="password" className="block text-sm font-medium text-stone-800">
            {es.auth.passwordLabel}
          </label>
          <input
            id="password"
            name="password"
            type="password"
            required
            minLength={6}
            autoComplete="new-password"
            placeholder={es.auth.passwordPlaceholder}
            className="mt-1.5 w-full rounded-xl border-2 border-stone-300 bg-white px-3.5 py-2.5 text-sm outline-none transition focus:border-stone-900"
          />
        </div>

        {state.error ? (
          <p className="rounded-xl border border-red-300 bg-red-50 px-3 py-2 text-xs text-red-700">
            {state.error}
          </p>
        ) : null}

        {state.message ? (
          <p className="rounded-xl border border-emerald-300 bg-emerald-50 px-3 py-2 text-xs text-emerald-800">
            {state.message}
          </p>
        ) : null}

        <button
          type="submit"
          disabled={isPending}
          className="w-full rounded-xl border-2 border-stone-900 bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-emerald-700 disabled:opacity-60 cursor-pointer"
        >
          {isPending ? 'Creando cuenta...' : es.auth.registerButton}
        </button>
      </form>
    </AuthFormShell>
  );
}

export default function RegisterPage() {
  return (
    <Suspense fallback={null}>
      <RegisterForm />
    </Suspense>
  );
}
