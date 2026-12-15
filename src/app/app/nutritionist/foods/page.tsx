import { redirect } from 'next/navigation';
import { Suspense } from 'react';
import { FoodLibraryPanel } from '@/components/nutrition/FoodLibraryPanel';
import { getCurrentIdentity } from '@/modules/identity';
import { getFoodAndRecipeLibrary } from '@/modules/nutrition';

async function NutritionistFoodsInner() {
  const identity = await getCurrentIdentity();
  if (!identity) redirect('/login');
  if (!identity.roles.includes('nutritionist')) redirect('/app');

  const { foods, recipes } = await getFoodAndRecipeLibrary();

  return (
    <FoodLibraryPanel
      foods={foods}
      recipes={recipes}
      currentUserId={identity.userId}
    />
  );
}

export default function NutritionistFoodsPage() {
  return (
    <Suspense fallback={<div className="text-sm text-stone-500">Cargando alimentos...</div>}>
      <NutritionistFoodsInner />
    </Suspense>
  );
}
