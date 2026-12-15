'use client';

import { useActionState, useState } from 'react';
import {
  SketchNotebook,
  SketchShieldConsent,
} from '@/components/sketch/SketchIllustrations';
import {
  reportExternalPaymentAsClientAction,
  type BillingActionState,
} from '@/modules/billing/actions';
import type {
  ActiveCounterpartyOption,
  PaymentRecordItem,
} from '@/modules/billing/types';
import {
  formatMinorUnits,
  PAYMENT_METHOD_LABELS,
  PAYMENT_STATUS_LABELS,
  SUPPORTED_CURRENCIES,
} from '@/modules/billing/utils';

const initialState: BillingActionState = {};

interface ClientPaymentsPanelProps {
  payments: PaymentRecordItem[];
  activeProfessionals: ActiveCounterpartyOption[];
  preferredCurrency: string;
}

export function ClientPaymentsPanel({
  payments,
  activeProfessionals,
  preferredCurrency,
}: ClientPaymentsPanelProps) {
  const [formOpen, setFormOpen] = useState(false);
  const [state, formAction, isPending] = useActionState(
    reportExternalPaymentAsClientAction,
    initialState
  );

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold tracking-tight text-stone-900">Mis Pagos</h1>
          <p className="text-xs text-stone-500">
            Historial de pagos directos a tus profesionales (0% comisión de plataforma).
          </p>
        </div>

        <button
          type="button"
          onClick={() => setFormOpen((v) => !v)}
          className="shrink-0 rounded-xl border-2 border-stone-900 bg-amber-300 px-3.5 py-2 text-xs font-bold text-stone-900 shadow-[2px_2px_0px_#1c1917] cursor-pointer"
        >
          {formOpen ? 'Cerrar' : '+ Reportar pago'}
        </button>
      </div>

      <div className="flex items-start gap-2.5 rounded-2xl border border-emerald-300 bg-emerald-50/80 p-3.5 text-xs text-emerald-950">
        <SketchShieldConsent className="h-5 w-5 shrink-0 text-emerald-700" />
        <p>
          Pagas directamente a tu entrenador o nutriólogo (efectivo o transferencia) con{' '}
          <strong>$0 comisión</strong>. La pasarela integrada será opcional en Fase 2.
        </p>
      </div>

      {formOpen && (
        <form
          action={formAction}
          className="rounded-2xl border-2 border-stone-900 bg-white p-4 space-y-3"
        >
          <h2 className="text-sm font-bold text-stone-900">Reportar pago realizado</h2>

          {activeProfessionals.length === 0 ? (
            <p className="text-xs text-amber-900 bg-amber-50 rounded-xl p-3 border border-amber-200">
              Aún no tienes profesionales activos vinculados para reportar un pago.
            </p>
          ) : (
            <>
              <div className="grid gap-2.5 sm:grid-cols-2">
                <div>
                  <label className="block text-[11px] font-medium text-stone-700">
                    Profesional
                  </label>
                  <select
                    name="professionalId"
                    required
                    className="mt-1 w-full rounded-xl border border-stone-300 bg-white px-3 py-2 text-sm"
                  >
                    {activeProfessionals.map((prof) => (
                      <option key={prof.id} value={prof.id}>
                        {prof.name} (
                        {prof.discipline === 'training' ? 'Entrenador' : 'Nutriólogo'})
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] font-medium text-stone-700">
                    Método de pago
                  </label>
                  <select
                    name="paymentMethod"
                    defaultValue="bank_transfer"
                    className="mt-1 w-full rounded-xl border border-stone-300 bg-white px-3 py-2 text-sm"
                  >
                    <option value="bank_transfer">Transferencia bancaria</option>
                    <option value="cash">Efectivo</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label className="block text-[11px] font-medium text-stone-700">
                    Monto pagado
                  </label>
                  <input
                    name="amountMajor"
                    required
                    placeholder="850.00"
                    className="mt-1 w-full rounded-xl border border-stone-300 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-medium text-stone-700">
                    Moneda
                  </label>
                  <select
                    name="currencyCode"
                    defaultValue={preferredCurrency || 'USD'}
                    className="mt-1 w-full rounded-xl border border-stone-300 bg-white px-3 py-2 text-sm"
                  >
                    {SUPPORTED_CURRENCIES.map((c) => (
                      <option key={c.code} value={c.code}>
                        {c.code}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <input
                name="externalReference"
                placeholder="Referencia / folio de transferencia (opcional)"
                className="w-full rounded-xl border border-stone-300 px-3 py-2 text-xs"
              />
              <input
                name="notes"
                placeholder="Concepto o comentario (ej. Mensualidad marzo)"
                className="w-full rounded-xl border border-stone-300 px-3 py-2 text-xs"
              />

              {state.error && <p className="text-xs text-red-600">{state.error}</p>}
              {state.message && (
                <p className="text-xs font-semibold text-emerald-700">{state.message}</p>
              )}

              <button
                type="submit"
                disabled={isPending}
                className="w-full rounded-xl border-2 border-stone-900 bg-stone-900 py-2.5 text-xs font-bold text-white cursor-pointer"
              >
                {isPending ? 'Enviando...' : 'Enviar reporte de pago'}
              </button>
            </>
          )}
        </form>
      )}

      {/* Historial */}
      <div className="rounded-2xl border-2 border-stone-900 bg-white overflow-hidden">
        {payments.length === 0 ? (
          <div className="p-8 text-center">
            <SketchNotebook className="mx-auto h-10 w-10 text-stone-400" />
            <p className="mt-2 text-xs text-stone-500">
              No tienes pagos registrados todavía.
            </p>
          </div>
        ) : (
          <div className="divide-y divide-stone-100">
            {payments.map((p) => (
              <div key={p.id} className="p-4 flex items-start justify-between gap-3">
                <div className="text-xs space-y-0.5">
                  <p className="font-bold text-sm text-stone-900">
                    {p.professionalName ?? 'Profesional'}
                  </p>
                  <p className="text-stone-600">
                    {PAYMENT_METHOD_LABELS[p.paymentMethod]} •{' '}
                    {new Date(p.paidAt).toLocaleDateString('es-MX')}
                  </p>
                  {p.externalReference && (
                    <p className="text-stone-500">Ref: {p.externalReference}</p>
                  )}
                  <span
                    className={`inline-block mt-1 rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                      p.status === 'completed' || p.status === 'recorded'
                        ? 'bg-emerald-100 text-emerald-900'
                        : p.status === 'pending'
                          ? 'bg-amber-100 text-amber-900'
                          : 'bg-stone-100 text-stone-600'
                    }`}
                  >
                    {PAYMENT_STATUS_LABELS[p.status]}
                  </span>
                </div>

                <div className="text-right">
                  <p className="font-bold text-sm text-stone-900">
                    {formatMinorUnits(p.amountMinorUnits, p.currencyCode)}
                  </p>
                  <p className="text-[10px] text-emerald-700">
                    Comisión: {formatMinorUnits(p.platformFeeMinor, p.currencyCode)}
                  </p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
