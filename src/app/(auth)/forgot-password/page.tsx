'use client';

import Link from 'next/link';
import { useActionState } from 'react';
import { AuthFormShell } from '@/components/auth/AuthFormShell';
import { es } from '@/lib/i18n/es';
import { resetPasswordAction, type AuthActionState } from '@/modules/identity/actions';

const initialState: AuthActionState = {};

export default function ForgotPasswordPage() {
  const [state, formAction, isPending] = useActionState(resetPasswordAction, initialState);

  return (
    <AuthFormShell
      title={es.auth.forgotTitle}
      subtitle={es.auth.forgotSubtitle}
      footer={
        <Link href="/login" className="font-semibold text-stone-900 underline underline-offset-4">
          {es.auth.backToLogin}
        </Link>
      }
    >
      <form action={formAction} className="space-y-4">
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
          className="w-full rounded-xl border-2 border-stone-900 bg-stone-900 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-stone-800 disabled:opacity-60 cursor-pointer"
        >
          {isPending ? 'Enviando...' : es.auth.forgotButton}
        </button>
      </form>
    </AuthFormShell>
  );
}
