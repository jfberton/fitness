import { redirect } from 'next/navigation';
import { Suspense } from 'react';
import { MultidisciplinaryClientPanel } from '@/components/identity/MultidisciplinaryClientPanel';
import {
  getCurrentIdentity,
  getMultidisciplinaryClientView,
} from '@/modules/identity';

async function MultidisciplinaryClientInner({
  paramsPromise,
}: {
  paramsPromise: Promise<{ clientId: string }>;
}) {
  const identity = await getCurrentIdentity();
  if (!identity) redirect('/login');

  const { clientId } = await paramsPromise;
  const data = await getMultidisciplinaryClientView(clientId);

  if (!data) {
    return (
      <div className="rounded-2xl border-2 border-stone-900 bg-white p-8 text-center">
        <h1 className="text-lg font-bold text-stone-900">Acceso no disponible</h1>
        <p className="mt-1 text-xs text-stone-600">
          No tienes un vínculo activo con este cliente o paciente.
        </p>
      </div>
    );
  }

  return <MultidisciplinaryClientPanel data={data} />;
}

export default function MultidisciplinaryClientPage({
  params,
}: {
  params: Promise<{ clientId: string }>;
}) {
  return (
    <Suspense fallback={<div className="text-sm text-stone-500">Cargando ficha 360°...</div>}>
      <MultidisciplinaryClientInner paramsPromise={params} />
    </Suspense>
  );
}
