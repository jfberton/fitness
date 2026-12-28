import { redirect } from 'next/navigation';
import { Suspense } from 'react';
import { ProfileSettingsPanel } from '@/components/identity/ProfileSettingsPanel';
import { getCurrentIdentity } from '@/modules/identity';

async function ProfileContent() {
  const identity = await getCurrentIdentity();
  if (!identity || !identity.profile) {
    redirect('/login');
  }

  return (
    <ProfileSettingsPanel
      userId={identity.userId}
      email={identity.email}
      profile={identity.profile}
      roles={identity.roles}
      professionalProfiles={identity.professionalProfiles}
    />
  );
}

export default function ProfilePage() {
  return (
    <Suspense fallback={<div className="text-sm text-stone-500">Cargando perfil...</div>}>
      <ProfileContent />
    </Suspense>
  );
}
