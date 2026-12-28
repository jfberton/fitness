import { redirect } from 'next/navigation';
import { Suspense } from 'react';
import { ProfileSettingsPanel } from '@/components/identity/ProfileSettingsPanel';
import { createPrivateSignedUrl, isPrivateStorageConfigured } from '@/lib/storage';
import { getCurrentIdentity } from '@/modules/identity';

async function ProfileContent() {
  const identity = await getCurrentIdentity();
  if (!identity || !identity.profile) {
    redirect('/login');
  }

  let initialAvatarUrl: string | null = null;
  if (identity.profile.avatar_r2_key && isPrivateStorageConfigured()) {
    try {
      initialAvatarUrl = await createPrivateSignedUrl({
        key: identity.profile.avatar_r2_key,
        method: 'GET',
        expiresInSeconds: 900,
      });
    } catch {
      initialAvatarUrl = null;
    }
  }

  return (
    <ProfileSettingsPanel
      userId={identity.userId}
      email={identity.email}
      profile={identity.profile}
      roles={identity.roles}
      professionalProfiles={identity.professionalProfiles}
      initialAvatarUrl={initialAvatarUrl}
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
