import { redirect } from 'next/navigation';
import { Suspense } from 'react';
import { ProfessionalPortfolioPanel } from '@/components/identity/ProfessionalPortfolioPanel';
import { getCurrentIdentity, getProfessionalPortfolio } from '@/modules/identity';

async function TrainerClientsInner() {
  const identity = await getCurrentIdentity();
  if (!identity) redirect('/login');
  if (!identity.roles.includes('trainer')) redirect('/app');

  const { links, emailInvitations } = await getProfessionalPortfolio('training');

  return (
    <ProfessionalPortfolioPanel
      discipline="training"
      links={links}
      emailInvitations={emailInvitations}
    />
  );
}

export default function TrainerClientsPage() {
  return (
    <Suspense fallback={<div className="text-sm text-stone-500">Cargando clientes...</div>}>
      <TrainerClientsInner />
    </Suspense>
  );
}
