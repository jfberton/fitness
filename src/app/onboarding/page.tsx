import { redirect } from 'next/navigation';
import { Suspense } from 'react';
import { OnboardingForm } from '@/components/onboarding/OnboardingForm';
import { SketchNotebook } from '@/components/sketch/SketchIllustrations';
import { es } from '@/lib/i18n/es';
import { getCurrentIdentity } from '@/modules/identity';

async function OnboardingContent() {
  const identity = await getCurrentIdentity();

  if (!identity) {
    redirect('/login');
  }

  if (identity.profile?.onboarding_completed) {
    redirect('/app');
  }

  return (
    <div className="min-h-screen bg-[#FAF9F6] px-4 py-10 text-stone-900">
      <div className="mx-auto max-w-3xl">
        <div className="mb-6 flex items-center justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-stone-500">
              {es.brand.name}
            </p>
            <h1 className="mt-1 text-2xl font-bold tracking-tight sm:text-3xl">
              {es.onboarding.title}
            </h1>
            <p className="mt-1.5 text-sm text-stone-600">{es.onboarding.subtitle}</p>
          </div>
          <SketchNotebook className="hidden h-14 w-14 shrink-0 text-stone-800 sm:block" />
        </div>

        <OnboardingForm userName={identity.profile?.full_name ?? 'Profesional'} />
      </div>
    </div>
  );
}

export default function OnboardingPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#FAF9F6] flex items-center justify-center text-sm text-stone-500">
          Cargando configuración inicial...
        </div>
      }
    >
      <OnboardingContent />
    </Suspense>
  );
}
