import Link from 'next/link';
import {
  SketchApple,
  SketchDumbbell,
  SketchShieldConsent,
} from '@/components/sketch/SketchIllustrations';
import { es } from '@/lib/i18n/es';

export default function Home() {
  return (
    <div className="min-h-screen bg-[#FAF9F6] text-stone-900 flex flex-col">
      <header className="border-b-2 border-stone-900 bg-white px-4 py-3">
        <div className="mx-auto flex max-w-5xl items-center justify-between">
          <div className="flex items-center gap-2 font-bold">
            <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg border-2 border-stone-900 bg-amber-200/80">
              <SketchDumbbell className="h-5 w-5" />
            </span>
            <span>{es.brand.name}</span>
          </div>
          <div className="flex items-center gap-2">
            <Link
              href="/login"
              className="rounded-xl border border-stone-300 bg-white px-3.5 py-1.5 text-sm font-medium hover:border-stone-900"
            >
              {es.auth.loginButton}
            </Link>
            <Link
              href="/register"
              className="rounded-xl border-2 border-stone-900 bg-stone-900 px-3.5 py-1.5 text-sm font-semibold text-white hover:bg-stone-800"
            >
              {es.auth.registerButton}
            </Link>
          </div>
        </div>
      </header>

      <main className="mx-auto flex w-full max-w-5xl flex-1 flex-col justify-center px-4 py-12">
        <div className="max-w-2xl">
          <span className="inline-block rounded-full border border-emerald-400 bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-900">
            {es.brand.freeBadge}
          </span>
          <h1 className="mt-4 text-4xl font-extrabold tracking-tight sm:text-5xl">
            Entrenamiento y nutrición coordinados, gratis en su núcleo.
          </h1>
          <p className="mt-4 text-base text-stone-600 sm:text-lg">{es.brand.tagline}</p>

          <div className="mt-7 flex flex-wrap gap-3">
            <Link
              href="/register"
              className="rounded-xl border-2 border-stone-900 bg-amber-300 px-5 py-3 text-sm font-bold text-stone-900 shadow-[3px_3px_0px_#1c1917] transition hover:bg-amber-200"
            >
              Comenzar gratis ahora
            </Link>
            <Link
              href="/login"
              className="rounded-xl border-2 border-stone-900 bg-white px-5 py-3 text-sm font-semibold text-stone-900 hover:bg-stone-100"
            >
              Ya tengo cuenta
            </Link>
          </div>
        </div>

        <div className="mt-12 grid gap-4 sm:grid-cols-3">
          <div className="rounded-2xl border-2 border-stone-900 bg-white p-5 shadow-[3px_3px_0px_#1c1917]">
            <SketchDumbbell className="h-9 w-9 text-amber-700" />
            <h2 className="mt-3 font-bold">Entrenadores</h2>
            <p className="mt-1 text-xs text-stone-600">
              Clientes, rutinas, biblioteca de ejercicios y pagos externos sin comisiones.
            </p>
          </div>
          <div className="rounded-2xl border-2 border-stone-900 bg-white p-5 shadow-[3px_3px_0px_#1c1917]">
            <SketchApple className="h-9 w-9 text-emerald-700" />
            <h2 className="mt-3 font-bold">Nutriólogos</h2>
            <p className="mt-1 text-xs text-stone-600">
              Pacientes, planes nutricionales, recetas y lista de súper automática.
            </p>
          </div>
          <div className="rounded-2xl border-2 border-stone-900 bg-white p-5 shadow-[3px_3px_0px_#1c1917]">
            <SketchShieldConsent className="h-9 w-9 text-sky-700" />
            <h2 className="mt-3 font-bold">Privacidad bajo tu control</h2>
            <p className="mt-1 text-xs text-stone-600">
              Atención multidisciplinaria solo con tu consentimiento explícito y revocable.
            </p>
          </div>
        </div>
      </main>
    </div>
  );
}
