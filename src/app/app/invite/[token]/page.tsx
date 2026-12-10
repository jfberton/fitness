import { Suspense } from 'react';
import { AcceptInviteCard } from '@/components/identity/AcceptInviteCard';
import { getInvitationDetailsByToken } from '@/modules/identity';

async function InviteTokenInner({ tokenPromise }: { tokenPromise: Promise<{ token: string }> }) {
  const { token } = await tokenPromise;
  const invitation = await getInvitationDetailsByToken(token);
  return <AcceptInviteCard token={token} invitation={invitation} />;
}

export default function InviteTokenPage({
  params,
}: {
  params: Promise<{ token: string }>;
}) {
  return (
    <Suspense fallback={<div className="text-sm text-stone-500">Validando invitación...</div>}>
      <InviteTokenInner tokenPromise={params} />
    </Suspense>
  );
}
