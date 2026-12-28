'use client';

import { useActionState, useState, useTransition } from 'react';
import { SketchNotebook } from '@/components/sketch/SketchIllustrations';
import { compressImageForUpload } from '@/lib/storage/image-compress';
import {
  createPhysicalAssessmentAction,
  deletePhysicalAssessmentAction,
  updatePhysicalAssessmentAction,
  type CoachingActionState,
} from '@/modules/coaching/actions';
import type {
  ActiveClientOption,
  PhysicalAssessmentItem,
} from '@/modules/coaching/types';

const initialState: CoachingActionState = {};

interface AssessmentsPanelProps {
  activeClients: ActiveClientOption[];
  assessments: PhysicalAssessmentItem[];
  currentUserId: string;
}

export function AssessmentsPanel({
  activeClients,
  assessments,
  currentUserId,
}: AssessmentsPanelProps) {
  const [selectedClientId, setSelectedClientId] = useState(
    activeClients[0]?.clientId ?? ''
  );
  const [photoKey, setPhotoKey] = useState('');
  const [uploadStatus, setUploadStatus] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [isMutating, startTransition] = useTransition();
  const [state, formAction, isPending] = useActionState(
    createPhysicalAssessmentAction,
    initialState
  );
  const [editState, editAction, isUpdating] = useActionState(
    updatePhysicalAssessmentAction,
    initialState
  );

  async function handlePhotoUpload(file: File | undefined) {
    if (!file || !selectedClientId) return;
    setUploadStatus('Optimizando imagen a WebP...');

    try {
      const compressed = await compressImageForUpload(file, {
        maxDimension: 1280,
        quality: 0.82,
      });
      const sizeKb = Math.max(1, Math.round(compressed.blob.size / 1024));
      const targetKey = `progress/${selectedClientId}/${Date.now()}.${compressed.extension}`;

      setUploadStatus(`Solicitando URL firmada (${sizeKb} KB)...`);
      const res = await fetch('/api/storage/presign', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ key: targetKey, method: 'PUT' }),
      });

      const data = (await res.json()) as { url?: string; error?: string };
      if (!res.ok || !data.url) {
        setUploadStatus(data.error ?? 'No se pudo obtener URL firmada.');
        return;
      }

      const uploadRes = await fetch(data.url, {
        method: 'PUT',
        body: compressed.blob,
        headers: { 'Content-Type': compressed.contentType },
      });

      if (!uploadRes.ok) {
        setUploadStatus('Error al subir la foto al almacenamiento privado.');
        return;
      }

      setPhotoKey(targetKey);
      setUploadStatus(
        `Foto optimizada (${sizeKb} KB, ${compressed.extension.toUpperCase()}) y lista para guardar.`
      );
    } catch {
      setUploadStatus('No se pudo procesar o subir la imagen.');
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-stone-900">
          Evaluaciones Físicas y Progreso
        </h1>
        <p className="text-xs text-stone-500">
          Las fotos de progreso se almacenan en un bucket privado y se sirven con URLs
          firmadas de corta duración (Regla #12).
        </p>
      </div>

      <form
        action={formAction}
        className="space-y-4 rounded-2xl border-2 border-stone-900 bg-white p-5"
      >
        <h2 className="text-sm font-bold text-stone-900">Registrar nueva evaluación</h2>

        <input type="hidden" name="photoR2Key" value={photoKey} />

        <div className="grid gap-3 sm:grid-cols-3">
          <div>
            <label className="block text-xs font-medium text-stone-700">Cliente</label>
            <select
              name="clientId"
              value={selectedClientId}
              onChange={(e) => setSelectedClientId(e.target.value)}
              required
              className="mt-1 w-full rounded-xl border border-stone-300 bg-white px-3 py-2 text-sm"
            >
              {activeClients.length === 0 ? (
                <option value={currentUserId}>Sin clientes activos (mi registro)</option>
              ) : (
                activeClients.map((c) => (
                  <option key={c.clientId} value={c.clientId}>
                    {c.clientName}
                  </option>
                ))
              )}
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-stone-700">Fecha</label>
            <input
              name="assessedAt"
              type="date"
              defaultValue={new Date().toISOString().slice(0, 10)}
              className="mt-1 w-full rounded-xl border border-stone-300 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-stone-700">Peso (kg)</label>
            <input
              name="weightKg"
              type="number"
              step="0.1"
              placeholder="72.5"
              className="mt-1 w-full rounded-xl border border-stone-300 px-3 py-2 text-sm"
            />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
          <div>
            <label className="block text-xs font-medium text-stone-700">% Grasa</label>
            <input
              name="bodyFatPct"
              type="number"
              step="0.1"
              placeholder="16.5"
              className="mt-1 w-full rounded-xl border border-stone-300 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-stone-700">Cintura (cm)</label>
            <input
              name="waistCm"
              type="number"
              step="0.5"
              className="mt-1 w-full rounded-xl border border-stone-300 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-stone-700">Cadera (cm)</label>
            <input
              name="hipCm"
              type="number"
              step="0.5"
              className="mt-1 w-full rounded-xl border border-stone-300 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-stone-700">Pecho (cm)</label>
            <input
              name="chestCm"
              type="number"
              step="0.5"
              className="mt-1 w-full rounded-xl border border-stone-300 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-stone-700">Brazo (cm)</label>
            <input
              name="armCm"
              type="number"
              step="0.5"
              className="mt-1 w-full rounded-xl border border-stone-300 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-stone-700">Muslo (cm)</label>
            <input
              name="thighCm"
              type="number"
              step="0.5"
              className="mt-1 w-full rounded-xl border border-stone-300 px-3 py-2 text-sm"
            />
          </div>
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          <div>
            <label className="block text-xs font-medium text-stone-700">
              Foto de progreso privada (opcional)
            </label>
            <input
              type="file"
              accept="image/*"
              onChange={(e) => handlePhotoUpload(e.target.files?.[0])}
              className="mt-1 block w-full text-xs text-stone-600 file:mr-3 file:rounded-lg file:border file:border-stone-300 file:bg-stone-100 file:px-3 file:py-1.5 file:text-xs file:font-semibold"
            />
            {uploadStatus && <p className="mt-1 text-[11px] text-stone-500">{uploadStatus}</p>}
          </div>
          <div>
            <label className="block text-xs font-medium text-stone-700">Notas</label>
            <input
              name="notes"
              placeholder="Observaciones de postura, pliegues o evolución..."
              className="mt-1 w-full rounded-xl border border-stone-300 px-3 py-2 text-sm"
            />
          </div>
        </div>

        {state.error && (
          <p className="rounded-xl border border-red-300 bg-red-50 px-3 py-2 text-xs text-red-700">
            {state.error}
          </p>
        )}
        {state.message && (
          <p className="rounded-xl border border-emerald-300 bg-emerald-50 px-3 py-2 text-xs text-emerald-800">
            {state.message}
          </p>
        )}

        <button
          type="submit"
          disabled={isPending}
          className="rounded-xl border-2 border-stone-900 bg-stone-900 px-4 py-2 text-xs font-semibold text-white cursor-pointer"
        >
          {isPending ? 'Guardando...' : 'Guardar evaluación'}
        </button>
      </form>

      {/* Historial */}
      <div className="rounded-2xl border-2 border-stone-900 bg-white overflow-hidden">
        {assessments.length === 0 ? (
          <div className="p-8 text-center">
            <SketchNotebook className="mx-auto h-10 w-10 text-stone-400" />
            <p className="mt-2 text-xs text-stone-500">
              Aún no hay evaluaciones físicas registradas para tus clientes.
            </p>
          </div>
        ) : (
          <div className="divide-y divide-stone-200">
            {assessments.map((a) => {
              const isEditing = editingId === a.id;
              const canManage = a.assessedBy === currentUserId;
              return (
                <div key={a.id} className="p-4 space-y-2">
                  {isEditing ? (
                    <form
                      action={async (fd) => {
                        await editAction(fd);
                        setEditingId(null);
                      }}
                      className="space-y-3 rounded-xl border border-stone-300 bg-stone-50/70 p-3"
                    >
                      <input type="hidden" name="assessmentId" value={a.id} />
                      <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                        <div>
                          <label className="block text-[10px] font-semibold text-stone-600">
                            Fecha
                          </label>
                          <input
                            name="assessedAt"
                            type="date"
                            defaultValue={a.assessedAt}
                            className="mt-0.5 w-full rounded-lg border border-stone-300 bg-white px-2 py-1 text-xs"
                          />
                        </div>
                        <div>
                          <label className="block text-[10px] font-semibold text-stone-600">
                            Peso (kg)
                          </label>
                          <input
                            name="weightKg"
                            type="number"
                            step="0.1"
                            defaultValue={a.weightKg ?? ''}
                            className="mt-0.5 w-full rounded-lg border border-stone-300 bg-white px-2 py-1 text-xs"
                          />
                        </div>
                        <div>
                          <label className="block text-[10px] font-semibold text-stone-600">
                            % Grasa
                          </label>
                          <input
                            name="bodyFatPct"
                            type="number"
                            step="0.1"
                            defaultValue={a.bodyFatPct ?? ''}
                            className="mt-0.5 w-full rounded-lg border border-stone-300 bg-white px-2 py-1 text-xs"
                          />
                        </div>
                        <div>
                          <label className="block text-[10px] font-semibold text-stone-600">
                            Cintura (cm)
                          </label>
                          <input
                            name="waistCm"
                            type="number"
                            step="0.5"
                            defaultValue={a.measurements.waistCm ?? ''}
                            className="mt-0.5 w-full rounded-lg border border-stone-300 bg-white px-2 py-1 text-xs"
                          />
                        </div>
                        <div>
                          <label className="block text-[10px] font-semibold text-stone-600">
                            Pecho (cm)
                          </label>
                          <input
                            name="chestCm"
                            type="number"
                            step="0.5"
                            defaultValue={a.measurements.chestCm ?? ''}
                            className="mt-0.5 w-full rounded-lg border border-stone-300 bg-white px-2 py-1 text-xs"
                          />
                        </div>
                        <div>
                          <label className="block text-[10px] font-semibold text-stone-600">
                            Brazo (cm)
                          </label>
                          <input
                            name="armCm"
                            type="number"
                            step="0.5"
                            defaultValue={a.measurements.armCm ?? ''}
                            className="mt-0.5 w-full rounded-lg border border-stone-300 bg-white px-2 py-1 text-xs"
                          />
                        </div>
                        <div>
                          <label className="block text-[10px] font-semibold text-stone-600">
                            Muslo (cm)
                          </label>
                          <input
                            name="thighCm"
                            type="number"
                            step="0.5"
                            defaultValue={a.measurements.thighCm ?? ''}
                            className="mt-0.5 w-full rounded-lg border border-stone-300 bg-white px-2 py-1 text-xs"
                          />
                        </div>
                        <div>
                          <label className="block text-[10px] font-semibold text-stone-600">
                            Cadera (cm)
                          </label>
                          <input
                            name="hipCm"
                            type="number"
                            step="0.5"
                            defaultValue={a.measurements.hipCm ?? ''}
                            className="mt-0.5 w-full rounded-lg border border-stone-300 bg-white px-2 py-1 text-xs"
                          />
                        </div>
                      </div>
                      <div>
                        <label className="block text-[10px] font-semibold text-stone-600">
                          Notas
                        </label>
                        <input
                          name="notes"
                          defaultValue={a.notes ?? ''}
                          className="mt-0.5 w-full rounded-lg border border-stone-300 bg-white px-2.5 py-1.5 text-xs"
                        />
                      </div>
                      <div className="flex gap-2">
                        <button
                          type="submit"
                          disabled={isUpdating}
                          className="rounded-lg border border-stone-900 bg-stone-900 px-3 py-1 text-xs font-semibold text-white cursor-pointer"
                        >
                          {isUpdating ? 'Guardando...' : 'Guardar cambios'}
                        </button>
                        <button
                          type="button"
                          onClick={() => setEditingId(null)}
                          className="rounded-lg border border-stone-300 bg-white px-3 py-1 text-xs font-medium text-stone-700 cursor-pointer"
                        >
                          Cancelar
                        </button>
                      </div>
                    </form>
                  ) : (
                    <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                      <div>
                        <p className="font-semibold text-sm text-stone-900">
                          {a.clientName ?? 'Cliente'} • {a.assessedAt}
                        </p>
                        <p className="text-xs text-stone-600">
                          {[
                            a.weightKg !== null ? `Peso: ${a.weightKg} kg` : null,
                            a.bodyFatPct !== null ? `Grasa: ${a.bodyFatPct}%` : null,
                            a.measurements.waistCm ? `Cintura: ${a.measurements.waistCm} cm` : null,
                            a.measurements.hipCm ? `Cadera: ${a.measurements.hipCm} cm` : null,
                            a.measurements.chestCm ? `Pecho: ${a.measurements.chestCm} cm` : null,
                            a.measurements.armCm ? `Brazo: ${a.measurements.armCm} cm` : null,
                            a.measurements.thighCm ? `Muslo: ${a.measurements.thighCm} cm` : null,
                          ]
                            .filter(Boolean)
                            .join(' • ')}
                        </p>
                        {a.notes && <p className="mt-0.5 text-xs text-stone-500">{a.notes}</p>}
                      </div>

                      <div className="flex flex-wrap items-center gap-2">
                        {a.signedPhotoUrls.map((url, idx) => (
                          <a
                            key={idx}
                            href={url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="rounded-lg border border-stone-300 px-2.5 py-1 text-xs font-medium text-stone-700 hover:border-stone-900"
                          >
                            Ver foto {idx + 1}
                          </a>
                        ))}
                        {canManage && (
                          <>
                            <button
                              type="button"
                              onClick={() => setEditingId(a.id)}
                              className="rounded-lg border border-stone-300 bg-white px-2.5 py-1 text-xs font-medium text-stone-700 hover:border-stone-900 cursor-pointer"
                            >
                              Editar
                            </button>
                            <button
                              type="button"
                              disabled={isMutating}
                              onClick={() =>
                                startTransition(() => deletePhysicalAssessmentAction(a.id))
                              }
                              className="rounded-lg border border-red-200 bg-white px-2.5 py-1 text-xs font-medium text-red-700 hover:bg-red-50 cursor-pointer"
                            >
                              Eliminar
                            </button>
                          </>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
            {editState.error && (
              <p className="p-3 text-xs text-red-600">{editState.error}</p>
            )}
            {editState.message && (
              <p className="p-3 text-xs text-emerald-700 font-semibold">{editState.message}</p>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
