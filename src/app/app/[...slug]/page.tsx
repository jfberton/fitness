import Link from 'next/link';
import { SketchNotebook } from '@/components/sketch/SketchIllustrations';

export default async function AppNotFoundFallbackPage() {
  return (
    <div className="rounded-2xl border-2 border-stone-900 bg-white p-10 text-center shadow-[3px_3px_0px_#1c1917]">
      <SketchNotebook className="mx-auto h-12 w-12 text-stone-500" />
      <p className="mt-3 text-xs font-bold uppercase tracking-wider text-stone-500">404</p>
      <h1 className="mt-1 text-xl font-bold text-stone-900">Página no encontrada</h1>
      <p className="mx-auto mt-2 max-w-md text-xs text-stone-600">
        La ruta que intentaste abrir no existe o fue movida.
      </p>
      <Link
        href="/app"
        className="mt-5 inline-flex items-center rounded-xl border-2 border-stone-900 bg-amber-300 px-4 py-2 text-xs font-bold text-stone-900 shadow-[2px_2px_0px_#1c1917] hover:bg-amber-200"
      >
        Volver al inicio
      </Link>
    </div>
  );
}
