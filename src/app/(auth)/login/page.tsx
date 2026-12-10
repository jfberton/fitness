'use client';

import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { Suspense, useActionState } from 'react';
import { AuthFormShell } from '@/components/auth/AuthFormShell';
import { es } from '@/lib/i18n/es';
import { signInAction, type AuthActionState } from '@/modules/identity/actions';

const initialState: AuthActionState = {};

function LoginForm() {
  const searchParams = useSearchParams();
  const invite = searchParams.get('invite') ?? '';
  const [state, formAction, isPending] = useActionState(signInAction, initialState);

  return (
    <AuthFormShell
      title={es.auth.loginTitle}
      subtitle={es.auth.loginSubtitle}
      footer={
        <span>
          {es.auth.noAccount}{' '}
          <Link
            href={invite ? `/register?invite=${encodeURIComponent(invite)}` : '/register'}
            className="font-semibold text-stone-900 underline underline-offset-4"
          >
            {es.auth.registerButton}
          </Link>
        </span>
      }
    >
      <form action={formAction} className="space-y-4">
        {invite ? <input type="hidden" name="invite" value={invite} /> : null}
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
          <div className="flex items-center justify-between">
            <label htmlFor="password" className="block text-sm font-medium text-stone-800">
              {es.auth.passwordLabel}
            </label>
            <Link
              href="/forgot-password"
              className="text-xs font-medium text-stone-600 hover:text-stone-900 underline underline-offset-2"
            >
              {es.auth.forgotLink}
            </Link>
          </div>
          <input
            id="password"
            name="password"
            type="password"
            required
            autoComplete="current-password"
            placeholder={es.auth.passwordPlaceholder}
            className="mt-1.5 w-full rounded-xl border-2 border-stone-300 bg-white px-3.5 py-2.5 text-sm outline-none transition focus:border-stone-900"
          />
        </div>

        {state.error ? (
          <p className="rounded-xl border border-red-300 bg-red-50 px-3 py-2 text-xs text-red-700">
            {state.error}
          </p>
        ) : null}

        <button
          type="submit"
          disabled={isPending}
          className="w-full rounded-xl border-2 border-stone-900 bg-stone-900 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-stone-800 disabled:opacity-60 cursor-pointer"
        >
          {isPending ? 'Ingresando...' : es.auth.loginButton}
        </button>
      </form>
    </AuthFormShell>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={null}>
      <LoginForm />
    </Suspense>
  );
}
