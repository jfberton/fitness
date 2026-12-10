import { redirect } from 'next/navigation';
import { Suspense } from 'react';
import { ClientPrivacyPanel } from '@/components/identity/ClientPrivacyPanel';
import { getClientPrivacyData, getCurrentIdentity } from '@/modules/identity';

async function ClientPrivacyInner() {
  const identity = await getCurrentIdentity();
  if (!identity) redirect('/login');

  const { links, consents } = await getClientPrivacyData();
  return <ClientPrivacyPanel links={links} consents={consents} />;
}

export default function ClientPrivacyPage() {
  return (
    <Suspense fallback={<div className="text-sm text-stone-500">Cargando privacidad...</div>}>
      <ClientPrivacyInner />
    </Suspense>
  );
}
