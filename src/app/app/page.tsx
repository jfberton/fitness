import { cookies } from 'next/headers';
import { Suspense } from 'react';
import {
  SketchApple,
  SketchDumbbell,
  SketchNotebook,
  SketchShieldConsent,
} from '@/components/sketch/SketchIllustrations';
import { es } from '@/lib/i18n/es';
import { getCurrentIdentity } from '@/modules/identity';
import type { ActiveContext } from '@/modules/identity/types';

async function AppHomeInner() {
  const identity = await getCurrentIdentity();
  if (!identity) return null;

  const cookieStore = await cookies();
  const cookieCtx = cookieStore.get('active_context')?.value as ActiveContext | undefined;
  const activeContext: ActiveContext =
    cookieCtx && identity.availableContexts.includes(cookieCtx)
      ? cookieCtx
      : identity.availableContexts[0];

  const welcomeCopy =
    activeContext === 'trainer'
      ? {
          title: es.app.welcome.trainerTitle,
          desc: es.app.welcome.trainerDesc,
          Icon: SketchDumbbell,
          badgeBg: 'bg-amber-100/80 text-amber-900',
        }
      : activeContext === 'nutritionist'
        ? {
            title: es.app.welcome.nutritionistTitle,
            desc: es.app.welcome.nutritionistDesc,
            Icon: SketchApple,
            badgeBg: 'bg-emerald-100/80 text-emerald-900',
          }
        : {
            title: es.app.welcome.clientTitle,
            desc: es.app.welcome.clientDesc,
            Icon: SketchShieldConsent,
            badgeBg: 'bg-sky-100/80 text-sky-900',
          };

  const { Icon } = welcomeCopy;

  return (
    <div className="space-y-6">
      <section className="rounded-2xl border-2 border-stone-900 bg-white p-6 shadow-[4px_4px_0px_#1c1917]">
        <div className="flex items-start justify-between gap-4">
          <div>
            <span
              className={`inline-block rounded-full px-3 py-1 text-xs font-semibold ${welcomeCopy.badgeBg}`}
            >
              {es.app.contexts[activeContext]}
            </span>
            <h1 className="mt-3 text-2xl font-bold tracking-tight text-stone-900">
              Hola, {identity.profile?.full_name ?? 'Usuario'}
            </h1>
            <p className="mt-1.5 max-w-xl text-sm text-stone-600">{welcomeCopy.desc}</p>
          </div>
          <Icon className="h-14 w-14 shrink-0 text-stone-800" />
        </div>
      </section>

      <section className="grid gap-4 sm:grid-cols-2">
        <div className="rounded-2xl border border-stone-300 bg-white p-5">
          <div className="flex items-center justify-between">
            <h2 className="font-semibold text-stone-900">{welcomeCopy.title}</h2>
            <SketchNotebook className="h-7 w-7 text-stone-600" />
          </div>
          <p className="mt-2 text-xs leading-relaxed text-stone-600">
            {es.brand.freeBadge}
          </p>
        </div>

        <div className="rounded-2xl border border-stone-300 bg-white p-5">
          <div className="flex items-center justify-between">
            <h2 className="font-semibold text-stone-900">Privacidad y Consentimientos</h2>
            <SketchShieldConsent className="h-7 w-7 text-emerald-700" />
          </div>
          <p className="mt-2 text-xs leading-relaxed text-stone-600">
            {es.app.multidisciplinaryNote}
          </p>
        </div>
      </section>
    </div>
  );
}

export default function AppHomePage() {
  return (
    <Suspense fallback={<div className="text-sm text-stone-500">Cargando...</div>}>
      <AppHomeInner />
    </Suspense>
  );
}
