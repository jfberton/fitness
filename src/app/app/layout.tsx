import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { Suspense, type ReactNode } from 'react';
import { AppShell } from '@/components/layout/AppShell';
import { getCurrentIdentity } from '@/modules/identity';
import type { ActiveContext } from '@/modules/identity/types';

async function AppLayoutInner({ children }: { children: ReactNode }) {
  const identity = await getCurrentIdentity();

  if (!identity) {
    redirect('/login');
  }

  if (!identity.profile?.onboarding_completed) {
    redirect('/onboarding');
  }

  const cookieStore = await cookies();
  const cookieCtx = cookieStore.get('active_context')?.value as ActiveContext | undefined;

  const activeContext: ActiveContext =
    cookieCtx && identity.availableContexts.includes(cookieCtx)
      ? cookieCtx
      : identity.availableContexts[0];

  return (
    <AppShell
      userName={identity.profile.full_name}
      activeContext={activeContext}
      availableContexts={identity.availableContexts}
    >
      {children}
    </AppShell>
  );
}

export default function AppLayout({ children }: { children: ReactNode }) {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#FAF9F6] flex items-center justify-center text-sm text-stone-500">
          Cargando espacio...
        </div>
      }
    >
      <AppLayoutInner>{children}</AppLayoutInner>
    </Suspense>
  );
}
