import Link from 'next/link';
import type { ReactNode } from 'react';
import { SketchDumbbell, SketchApple } from '@/components/sketch/SketchIllustrations';
import { es } from '@/lib/i18n/es';

interface AuthFormShellProps {
  title: string;
  subtitle: string;
  children: ReactNode;
  footer: ReactNode;
}

export function AuthFormShell({ title, subtitle, children, footer }: AuthFormShellProps) {
  return (
    <div className="min-h-screen bg-[#FAF9F6] text-stone-900 flex flex-col justify-center px-4 py-10">
      <div className="mx-auto w-full max-w-md">
        <div className="mb-6 flex items-center justify-between">
          <Link href="/" className="inline-flex items-center gap-2 font-semibold tracking-tight">
            <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl border-2 border-stone-900 bg-amber-200/80 shadow-[2px_2px_0px_#1c1917]">
              <SketchDumbbell className="h-5 w-5 text-stone-900" />
            </span>
            <span className="text-lg">{es.brand.name}</span>
          </Link>
          <span className="rounded-full border border-stone-300 bg-white px-3 py-1 text-xs font-medium text-stone-600">
            100% Gratuito
          </span>
        </div>

        <div className="rounded-2xl border-2 border-stone-900 bg-white p-6 sm:p-8 shadow-[4px_4px_0px_#1c1917]">
          <div className="mb-6 flex items-start justify-between gap-3">
            <div>
              <h1 className="text-2xl font-bold tracking-tight text-stone-900">{title}</h1>
              <p className="mt-1.5 text-sm text-stone-600">{subtitle}</p>
            </div>
            <SketchApple className="h-9 w-9 shrink-0 text-emerald-700/80" />
          </div>

          {children}

          <div className="mt-6 border-t border-stone-200 pt-4 text-center text-sm text-stone-600">
            {footer}
          </div>
        </div>

        <p className="mt-5 text-center text-xs text-stone-500">{es.brand.freeBadge}</p>
      </div>
    </div>
  );
}
