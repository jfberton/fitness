import { redirect } from 'next/navigation';
import { Suspense } from 'react';
import { ProfessionalPortfolioPanel } from '@/components/identity/ProfessionalPortfolioPanel';
import { getCurrentIdentity, getProfessionalPortfolio } from '@/modules/identity';

async function NutritionistPatientsInner() {
  const identity = await getCurrentIdentity();
  if (!identity) redirect('/login');
  if (!identity.roles.includes('nutritionist')) redirect('/app');

  const { links, emailInvitations } = await getProfessionalPortfolio('nutrition');

  return (
    <ProfessionalPortfolioPanel
      discipline="nutrition"
      links={links}
      emailInvitations={emailInvitations}
    />
  );
}

export default function NutritionistPatientsPage() {
  return (
    <Suspense fallback={<div className="text-sm text-stone-500">Cargando pacientes...</div>}>
      <NutritionistPatientsInner />
    </Suspense>
  );
}
