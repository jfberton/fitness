'use client';

import { useActionState, useState } from 'react';
import {
  SketchApple,
  SketchDumbbell,
  SketchShieldConsent,
} from '@/components/sketch/SketchIllustrations';
import { es } from '@/lib/i18n/es';
import { completeOnboardingAction, type AuthActionState } from '@/modules/identity/actions';
import type { ActiveContext } from '@/modules/identity/types';

const initialState: AuthActionState = {};

export function OnboardingForm({ userName }: { userName: string }) {
  const [selected, setSelected] = useState<ActiveContext[]>(['client']);
  const [state, formAction, isPending] = useActionState(
    completeOnboardingAction,
    initialState
  );

  const toggleRole = (role: ActiveContext) => {
    setSelected((prev) =>
      prev.includes(role) ? prev.filter((item) => item !== role) : [...prev, role]
    );
  };

  const hasTrainer = selected.includes('trainer');
  const hasNutritionist = selected.includes('nutritionist');

  return (
    <form action={formAction} className="space-y-6">
      <div className="rounded-xl border border-emerald-300 bg-emerald-50/70 px-4 py-3 text-xs font-medium text-emerald-900">
        {es.onboarding.noCardNotice}
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        {(
          [
            {
              key: 'client' as const,
              icon: SketchShieldConsent,
              accent: 'bg-sky-100/80 text-sky-900',
            },
            {
              key: 'trainer' as const,
              icon: SketchDumbbell,
              accent: 'bg-amber-100/80 text-amber-900',
            },
            {
              key: 'nutritionist' as const,
              icon: SketchApple,
              accent: 'bg-emerald-100/80 text-emerald-900',
            },
          ] as const
        ).map(({ key, icon: Icon, accent }) => {
          const active = selected.includes(key);
          const roleCopy = es.onboarding.roles[key];

          return (
            <label
              key={key}
              className={`cursor-pointer rounded-2xl border-2 p-4 transition ${
                active
                  ? 'border-stone-900 bg-white shadow-[3px_3px_0px_#1c1917]'
                  : 'border-stone-200 bg-stone-50/60 hover:border-stone-400'
              }`}
            >
              <input
                type="checkbox"
                name="roles"
                value={key}
                checked={active}
                onChange={() => toggleRole(key)}
                className="sr-only"
              />
              <div className="flex items-center justify-between">
                <span className={`inline-flex rounded-xl p-2 ${accent}`}>
                  <Icon className="h-7 w-7" />
                </span>
                <span
                  className={`h-5 w-5 rounded-full border-2 flex items-center justify-center text-[11px] font-bold ${
                    active
                      ? 'border-stone-900 bg-stone-900 text-white'
                      : 'border-stone-300 bg-white'
                  }`}
                >
                  {active ? '✓' : ''}
                </span>
              </div>
              <h2 className="mt-3 font-semibold text-stone-900">{roleCopy.title}</h2>
              <p className="mt-1 text-xs leading-relaxed text-stone-600">
                {roleCopy.description}
              </p>
            </label>
          );
        })}
      </div>

      {(hasTrainer || hasNutritionist) && (
        <div className="space-y-5 rounded-2xl border-2 border-stone-900 bg-white p-5">
          <div>
            <h3 className="text-base font-semibold text-stone-900">
              {es.onboarding.profDetailsTitle} ({userName})
            </h3>
            <p className="text-xs text-stone-500">
              Información visible para tus futuros clientes o pacientes.
            </p>
          </div>

          {hasTrainer && (
            <div className="space-y-3 rounded-xl border border-stone-200 bg-amber-50/40 p-4">
              <p className="text-xs font-semibold uppercase tracking-wide text-amber-900">
                Perfil de Entrenador
              </p>
              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-medium text-stone-700">
                    {es.onboarding.headlineLabel}
                  </label>
                  <input
                    name="trainerHeadline"
                    type="text"
                    placeholder={es.onboarding.headlinePlaceholderTrainer}
                    className="mt-1 w-full rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm outline-none focus:border-stone-900"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-stone-700">
                    {es.onboarding.licenseLabel}
                  </label>
                  <input
                    name="trainerLicense"
                    type="text"
                    placeholder={es.onboarding.licensePlaceholder}
                    className="mt-1 w-full rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm outline-none focus:border-stone-900"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-medium text-stone-700">
                  {es.onboarding.bioLabel}
                </label>
                <textarea
                  name="trainerBio"
                  rows={2}
                  placeholder={es.onboarding.bioPlaceholder}
                  className="mt-1 w-full rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm outline-none focus:border-stone-900"
                />
              </div>
            </div>
          )}

          {hasNutritionist && (
            <div className="space-y-3 rounded-xl border border-stone-200 bg-emerald-50/40 p-4">
              <p className="text-xs font-semibold uppercase tracking-wide text-emerald-900">
                Perfil de Nutriólogo
              </p>
              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-medium text-stone-700">
                    {es.onboarding.headlineLabel}
                  </label>
                  <input
                    name="nutritionistHeadline"
                    type="text"
                    placeholder={es.onboarding.headlinePlaceholderNutritionist}
                    className="mt-1 w-full rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm outline-none focus:border-stone-900"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-stone-700">
                    {es.onboarding.licenseLabel}
                  </label>
                  <input
                    name="nutritionistLicense"
                    type="text"
                    placeholder={es.onboarding.licensePlaceholder}
                    className="mt-1 w-full rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm outline-none focus:border-stone-900"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-medium text-stone-700">
                  {es.onboarding.bioLabel}
                </label>
                <textarea
                  name="nutritionistBio"
                  rows={2}
                  placeholder={es.onboarding.bioPlaceholder}
                  className="mt-1 w-full rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm outline-none focus:border-stone-900"
                />
              </div>
            </div>
          )}
        </div>
      )}

      {state.error ? (
        <p className="rounded-xl border border-red-300 bg-red-50 px-3 py-2 text-xs text-red-700">
          {state.error}
        </p>
      ) : null}

      <button
        type="submit"
        disabled={isPending}
        className="w-full rounded-xl border-2 border-stone-900 bg-stone-900 px-5 py-3 text-sm font-semibold text-white shadow-[3px_3px_0px_#d6d3d1] transition hover:bg-stone-800 disabled:opacity-60 cursor-pointer"
      >
        {isPending ? 'Guardando perfil...' : es.onboarding.submitButton}
      </button>
    </form>
  );
}
