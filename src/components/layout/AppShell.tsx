'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useState, type ReactNode } from 'react';
import {
  SketchApple,
  SketchDumbbell,
  SketchShieldConsent,
} from '@/components/sketch/SketchIllustrations';
import { es } from '@/lib/i18n/es';
import { signOutAction, switchContextAction } from '@/modules/identity/actions';
import type { ActiveContext } from '@/modules/identity/types';

interface AppShellProps {
  userName: string;
  activeContext: ActiveContext;
  availableContexts: ActiveContext[];
  children: ReactNode;
}

export function AppShell({
  userName,
  activeContext,
  availableContexts,
  children,
}: AppShellProps) {
  const pathname = usePathname();
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);

  const isClientView = activeContext === 'client';
  const navItems = es.app.nav[activeContext];

  return (
    <div className="min-h-screen bg-[#FAF9F6] text-stone-900 flex flex-col">
      {/* Barra superior común */}
      <header className="sticky top-0 z-30 border-b-2 border-stone-900 bg-white/95 backdrop-blur px-4 py-2.5">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            {!isClientView && (
              <button
                type="button"
                onClick={() => setSidebarCollapsed((prev) => !prev)}
                className="hidden md:inline-flex h-8 w-8 items-center justify-center rounded-lg border border-stone-300 text-xs font-bold hover:border-stone-900 cursor-pointer"
                title={sidebarCollapsed ? 'Expandir menú' : 'Colapsar menú'}
              >
                {sidebarCollapsed ? '→' : '←'}
              </button>
            )}
            <Link href="/app" className="inline-flex items-center gap-2 font-bold tracking-tight">
              <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg border-2 border-stone-900 bg-amber-200/80">
                {activeContext === 'nutritionist' ? (
                  <SketchApple className="h-5 w-5" />
                ) : activeContext === 'client' ? (
                  <SketchShieldConsent className="h-5 w-5" />
                ) : (
                  <SketchDumbbell className="h-5 w-5" />
                )}
              </span>
              <span className="text-sm sm:text-base">{es.brand.name}</span>
            </Link>
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            {/* Selector de Contexto Activo (solo si tiene múltiples roles) */}
            {availableContexts.length > 1 && (
              <div className="flex items-center gap-1 rounded-xl border border-stone-300 bg-stone-100 p-1">
                {availableContexts.map((ctx) => {
                  const selected = ctx === activeContext;
                  return (
                    <button
                      key={ctx}
                      type="button"
                      onClick={() => switchContextAction(ctx)}
                      className={`rounded-lg px-2.5 py-1 text-xs font-semibold transition cursor-pointer ${
                        selected
                          ? 'bg-stone-900 text-white shadow-xs'
                          : 'text-stone-600 hover:text-stone-900'
                      }`}
                    >
                      {es.app.contexts[ctx]}
                    </button>
                  );
                })}
              </div>
            )}

            <Link
              href="/app/profile"
              className="rounded-lg border border-transparent px-2 py-1 text-xs font-medium text-stone-700 hover:border-stone-300 hover:bg-stone-50 hover:text-stone-900"
              title="Mi perfil"
            >
              <span className="hidden sm:inline">{userName}</span>
              <span className="sm:hidden">Perfil</span>
            </Link>

            <form action={signOutAction}>
              <button
                type="submit"
                className="rounded-lg border border-stone-300 bg-white px-2.5 py-1.5 text-xs font-medium text-stone-700 hover:border-stone-900 hover:text-stone-900 cursor-pointer"
              >
                {es.app.logout}
              </button>
            </form>
          </div>
        </div>
      </header>

      {/* Layout Dual */}
      {isClientView ? (
        /* Vista Alumno/Paciente: Mobile-First con navegación inferior fija */
        <div className="flex-1 pb-20">
          <main className="mx-auto max-w-2xl px-4 py-6">{children}</main>

          <nav
            aria-label="Navegación principal alumno"
            className="fixed bottom-0 inset-x-0 z-30 border-t-2 border-stone-900 bg-white"
          >
            <ul className="mx-auto grid max-w-2xl grid-cols-5">
              {navItems.map((item) => {
                const active = pathname === item.href;
                return (
                  <li key={item.key}>
                    <Link
                      href={item.href}
                      className={`flex flex-col items-center justify-center py-2.5 text-[11px] font-semibold transition ${
                        active
                          ? 'bg-amber-100/70 text-stone-900'
                          : 'text-stone-500 hover:text-stone-900'
                      }`}
                    >
                      <span className="truncate max-w-full px-1">{item.label}</span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </nav>
        </div>
      ) : (
        /* Vista Profesional: Desktop/Tablet Dense-UI con Sidebar colapsable */
        <div className="mx-auto flex w-full max-w-7xl flex-1">
          <aside
            className={`hidden md:flex flex-col border-r border-stone-200 bg-white transition-all ${
              sidebarCollapsed ? 'w-16' : 'w-60'
            }`}
          >
            <div className="p-3">
              {!sidebarCollapsed && (
                <p className="mb-2 px-2 text-[11px] font-semibold uppercase tracking-wider text-stone-400">
                  {es.app.contexts[activeContext]}
                </p>
              )}
              <nav className="space-y-1">
                {navItems.map((item) => {
                  const active = pathname === item.href;
                  return (
                    <Link
                      key={item.key}
                      href={item.href}
                      title={item.label}
                      className={`flex items-center gap-2 rounded-xl px-3 py-2 text-sm font-medium transition ${
                        active
                          ? 'border border-stone-900 bg-amber-100/80 text-stone-900 font-semibold'
                          : 'text-stone-600 hover:bg-stone-100 hover:text-stone-900'
                      }`}
                    >
                      <span className="h-2 w-2 shrink-0 rounded-full bg-current" />
                      {!sidebarCollapsed && <span className="truncate">{item.label}</span>}
                    </Link>
                  );
                })}
              </nav>
            </div>
          </aside>

          <div className="flex-1 flex flex-col">
            {/* Navegación horizontal en móvil para profesionales */}
            <nav className="flex md:hidden overflow-x-auto border-b border-stone-200 bg-white px-3 py-2 gap-2">
              {navItems.map((item) => {
                const active = pathname === item.href;
                return (
                  <Link
                    key={item.key}
                    href={item.href}
                    className={`shrink-0 rounded-lg px-3 py-1.5 text-xs font-semibold ${
                      active ? 'bg-stone-900 text-white' : 'bg-stone-100 text-stone-700'
                    }`}
                  >
                    {item.label}
                  </Link>
                );
              })}
            </nav>

            <main className="flex-1 p-4 sm:p-6">{children}</main>
          </div>
        </div>
      )}
    </div>
  );
}
