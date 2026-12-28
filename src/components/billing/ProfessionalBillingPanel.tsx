'use client';

import { useActionState, useState, useTransition } from 'react';
import {
  SketchNotebook,
  SketchShieldConsent,
} from '@/components/sketch/SketchIllustrations';
import {
  createProfessionalServiceAction,
  deleteProfessionalServiceAction,
  recordExternalPaymentAsProfessionalAction,
  toggleServiceActiveAction,
  updateExternalPaymentStatusAction,
  type BillingActionState,
} from '@/modules/billing/actions';
import type {
  ActiveCounterpartyOption,
  BillingCycle,
  PaymentRecordItem,
  ProfessionalServiceItem,
} from '@/modules/billing/types';
import {
  BILLING_CYCLE_LABELS,
  formatMinorUnits,
  PAYMENT_METHOD_LABELS,
  PAYMENT_STATUS_LABELS,
  summarizeByCurrency,
  SUPPORTED_CURRENCIES,
} from '@/modules/billing/utils';

const initialState: BillingActionState = {};

interface ProfessionalBillingPanelProps {
  discipline: 'training' | 'nutrition';
  services: ProfessionalServiceItem[];
  payments: PaymentRecordItem[];
  activeClients: ActiveCounterpartyOption[];
  preferredCurrency: string;
}

export function ProfessionalBillingPanel({
  discipline,
  services,
  payments,
  activeClients,
  preferredCurrency,
}: ProfessionalBillingPanelProps) {
  const [tab, setTab] = useState<'payments' | 'services'>('payments');
  const [statusFilter, setStatusFilter] = useState('');
  const [methodFilter, setMethodFilter] = useState('');
  const [recordOpen, setRecordOpen] = useState(false);
  const [selectedServiceId, setSelectedServiceId] = useState('');
  const [amountMajor, setAmountMajor] = useState('');
  const [currencyCode, setCurrencyCode] = useState(preferredCurrency || 'USD');
  const [isPending, startTransition] = useTransition();

  const revalidateTarget =
    discipline === 'training' ? '/app/trainer/payments' : '/app/nutritionist/payments';
  const personLabel = discipline === 'training' ? 'cliente' : 'paciente';

  const boundCreateService = createProfessionalServiceAction.bind(null, discipline);
  const [serviceState, serviceAction, isSavingService] = useActionState(
    boundCreateService,
    initialState
  );

  const boundRecordPayment = recordExternalPaymentAsProfessionalAction.bind(null, discipline);
  const [paymentState, paymentAction, isRecordingPayment] = useActionState(
    boundRecordPayment,
    initialState
  );

  const summaries = summarizeByCurrency(payments);
  const pendingFromClients = payments.filter((p) => p.status === 'pending');

  const filteredPayments = payments.filter((p) => {
    const matchStatus = !statusFilter || p.status === statusFilter;
    const matchMethod = !methodFilter || p.paymentMethod === methodFilter;
    return matchStatus && matchMethod;
  });

  const handleSelectServiceInModal = (srvId: string) => {
    setSelectedServiceId(srvId);
    const found = services.find((s) => s.id === srvId);
    if (found) {
      setAmountMajor((found.priceMinorUnits / 100).toFixed(2));
      setCurrencyCode(found.currencyCode);
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-stone-900">
            Servicios y Pagos Externos
          </h1>
          <p className="text-xs text-stone-500">
            Define tus tarifas libremente y registra pagos en efectivo o transferencia con 0%
            de comisión.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setRecordOpen(true)}
          className="inline-flex items-center justify-center rounded-xl border-2 border-stone-900 bg-amber-300 px-4 py-2 text-sm font-bold text-stone-900 shadow-[2px_2px_0px_#1c1917] hover:bg-amber-200 cursor-pointer"
        >
          + Registrar pago externo
        </button>
      </div>

      {/* Banner Reglas #4 y #5 */}
      <div className="flex items-start gap-3 rounded-2xl border border-emerald-300 bg-emerald-50/80 p-4 text-xs text-emerald-950">
        <SketchShieldConsent className="h-6 w-6 shrink-0 text-emerald-700" />
        <div>
          <p className="font-bold">
            0% de comisión en pagos externos • Pasarela integrada opcional (Fase 2)
          </p>
          <p className="mt-0.5 text-emerald-900">
            Todo pago en efectivo o transferencia bancaria directa genera{' '}
            <strong>$0 comisión de plataforma</strong> (Regla #4). No usar pasarela integrada
            nunca limita tus herramientas de gestión (Regla #5).
          </p>
        </div>
      </div>

      {/* Pestañas */}
      <div className="inline-flex rounded-xl border-2 border-stone-900 bg-white p-1">
        <button
          type="button"
          onClick={() => setTab('payments')}
          className={`rounded-lg px-4 py-1.5 text-xs font-semibold cursor-pointer ${
            tab === 'payments' ? 'bg-stone-900 text-white' : 'text-stone-600'
          }`}
        >
          Historial y Registro de Pagos ({payments.length})
        </button>
        <button
          type="button"
          onClick={() => setTab('services')}
          className={`rounded-lg px-4 py-1.5 text-xs font-semibold cursor-pointer ${
            tab === 'services' ? 'bg-stone-900 text-white' : 'text-stone-600'
          }`}
        >
          Mis Servicios y Tarifas ({services.length})
        </button>
      </div>

      {/* TAB PAGOS */}
      {tab === 'payments' && (
        <div className="space-y-5">
          {/* Totales por moneda */}
          {summaries.length > 0 && (
            <div className="grid gap-3 sm:grid-cols-3">
              {summaries.map((sum) => (
                <div
                  key={sum.currencyCode}
                  className="rounded-2xl border-2 border-stone-900 bg-white p-4"
                >
                  <p className="text-[11px] font-semibold uppercase tracking-wide text-stone-500">
                    Cobrado en {sum.currencyCode} ({sum.count}{' '}
                    {sum.count === 1 ? 'pago' : 'pagos'})
                  </p>
                  <p className="mt-1 text-xl font-extrabold text-stone-900">
                    {formatMinorUnits(sum.totalNetMinor, sum.currencyCode)}
                  </p>
                  <p className="mt-1 text-[11px] font-medium text-emerald-700">
                    {formatMinorUnits(sum.totalPlatformFeeMinor, sum.currencyCode)} comisión de
                    plataforma
                  </p>
                </div>
              ))}
            </div>
          )}

          {/* Bandeja de pagos reportados como pendientes por clientes */}
          {pendingFromClients.length > 0 && (
            <div className="rounded-2xl border-2 border-amber-400 bg-amber-50/50 p-4 space-y-3">
              <h2 className="text-sm font-bold text-stone-900">
                Pagos pendientes por confirmar ({pendingFromClients.length})
              </h2>
              <div className="divide-y divide-amber-200">
                {pendingFromClients.map((p) => (
                  <div
                    key={p.id}
                    className="py-2.5 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div className="text-xs">
                      <p className="font-bold text-stone-900">
                        {p.clientName} — {formatMinorUnits(p.amountMinorUnits, p.currencyCode)}
                      </p>
                      <p className="text-stone-600">
                        {PAYMENT_METHOD_LABELS[p.paymentMethod]}
                        {p.externalReference ? ` • Ref: ${p.externalReference}` : ''}
                        {p.notes ? ` • ${p.notes}` : ''}
                      </p>
                    </div>

                    <div className="flex gap-2">
                      <button
                        type="button"
                        disabled={isPending}
                        onClick={() =>
                          startTransition(() =>
                            updateExternalPaymentStatusAction(
                              p.id,
                              'completed',
                              revalidateTarget
                            )
                          )
                        }
                        className="rounded-lg border-2 border-stone-900 bg-emerald-600 px-3 py-1 text-xs font-semibold text-white hover:bg-emerald-700 cursor-pointer"
                      >
                        Confirmar recibido
                      </button>
                      <button
                        type="button"
                        disabled={isPending}
                        onClick={() =>
                          startTransition(() =>
                            updateExternalPaymentStatusAction(p.id, 'failed', revalidateTarget)
                          )
                        }
                        className="rounded-lg border border-red-300 bg-white px-3 py-1 text-xs font-semibold text-red-700 hover:bg-red-50 cursor-pointer"
                      >
                        Rechazar
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Filtros + tabla */}
          <div className="rounded-2xl border-2 border-stone-900 bg-white overflow-hidden">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-stone-200 bg-stone-50 px-4 py-3">
              <span className="text-xs font-bold text-stone-700">
                Transacciones ({filteredPayments.length})
              </span>
              <div className="flex gap-2">
                <select
                  value={methodFilter}
                  onChange={(e) => setMethodFilter(e.target.value)}
                  className="rounded-lg border border-stone-300 bg-white px-2.5 py-1 text-xs"
                >
                  <option value="">Todos los métodos</option>
                  <option value="cash">Efectivo</option>
                  <option value="bank_transfer">Transferencia</option>
                </select>
                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  className="rounded-lg border border-stone-300 bg-white px-2.5 py-1 text-xs"
                >
                  <option value="">Todos los estados</option>
                  <option value="pending">Pendiente</option>
                  <option value="recorded">Registrado</option>
                  <option value="completed">Completado</option>
                  <option value="failed">Rechazado</option>
                  <option value="refunded">Reembolsado</option>
                </select>
              </div>
            </div>

            {filteredPayments.length === 0 ? (
              <div className="p-10 text-center">
                <SketchNotebook className="mx-auto h-10 w-10 text-stone-400" />
                <p className="mt-2 text-xs text-stone-500">
                  No hay pagos registrados con esos filtros.
                </p>
              </div>
            ) : (
              <div className="divide-y divide-stone-100">
                {filteredPayments.map((p) => (
                  <div
                    key={p.id}
                    className="flex flex-col gap-2 p-4 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div className="text-xs space-y-0.5">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-bold text-sm text-stone-900">
                          {p.clientName}
                        </span>
                        <span className="rounded-full bg-stone-100 px-2 py-0.5 text-[10px] font-semibold text-stone-700">
                          {PAYMENT_METHOD_LABELS[p.paymentMethod]}
                        </span>
                        <span
                          className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${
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
                      <p className="text-stone-500">
                        {new Date(p.paidAt).toLocaleDateString('es-MX')}
                        {p.serviceTitle ? ` • ${p.serviceTitle}` : ''}
                        {p.externalReference ? ` • Ref: ${p.externalReference}` : ''}
                      </p>
                    </div>

                    <div className="flex items-center gap-3">
                      <div className="text-right">
                        <p className="text-sm font-bold text-stone-900">
                          {formatMinorUnits(p.amountMinorUnits, p.currencyCode)}
                        </p>
                        <p className="text-[10px] text-emerald-700">
                          Comisión: {formatMinorUnits(p.platformFeeMinor, p.currencyCode)}
                        </p>
                      </div>
                      {(p.status === 'recorded' || p.status === 'completed') && (
                        <button
                          type="button"
                          disabled={isPending}
                          onClick={() =>
                            startTransition(() =>
                              updateExternalPaymentStatusAction(
                                p.id,
                                'refunded',
                                revalidateTarget
                              )
                            )
                          }
                          className="rounded-lg border border-stone-300 px-2.5 py-1 text-[11px] font-medium text-stone-600 hover:border-stone-900 cursor-pointer"
                        >
                          Reembolsar
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB SERVICIOS Y TARIFAS LIBRES */}
      {tab === 'services' && (
        <div className="space-y-4">
          <form
            action={serviceAction}
            className="space-y-3 rounded-2xl border-2 border-stone-900 bg-white p-5"
          >
            <h2 className="text-sm font-bold text-stone-900">
              Agregar servicio con tarifa libre (Regla #3)
            </h2>
            <div className="grid gap-3 sm:grid-cols-2">
              <input
                name="title"
                required
                placeholder="Ej. Asesoría mensual 1 a 1"
                className="rounded-xl border border-stone-300 px-3 py-2 text-sm"
              />
              <input
                name="description"
                placeholder="Qué incluye este servicio (opcional)"
                className="rounded-xl border border-stone-300 px-3 py-2 text-sm"
              />
            </div>

            <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
              <input
                name="priceMajor"
                required
                placeholder="Precio (ej. 1200.00)"
                className="rounded-xl border border-stone-300 px-3 py-2 text-sm"
              />
              <select
                name="currencyCode"
                defaultValue={preferredCurrency || 'USD'}
                className="rounded-xl border border-stone-300 bg-white px-3 py-2 text-sm"
              >
                {SUPPORTED_CURRENCIES.map((c) => (
                  <option key={c.code} value={c.code}>
                    {c.label}
                  </option>
                ))}
              </select>
              <select
                name="billingCycle"
                defaultValue="monthly"
                className="rounded-xl border border-stone-300 bg-white px-3 py-2 text-sm"
              >
                {(Object.keys(BILLING_CYCLE_LABELS) as BillingCycle[]).map((cycle) => (
                  <option key={cycle} value={cycle}>
                    {BILLING_CYCLE_LABELS[cycle]}
                  </option>
                ))}
              </select>
              <button
                type="submit"
                disabled={isSavingService}
                className="rounded-xl border-2 border-stone-900 bg-stone-900 px-4 py-2 text-xs font-semibold text-white cursor-pointer"
              >
                {isSavingService ? 'Guardando...' : '+ Crear servicio'}
              </button>
            </div>
            {serviceState.error && <p className="text-xs text-red-600">{serviceState.error}</p>}
            {serviceState.message && (
              <p className="text-xs text-emerald-700 font-semibold">{serviceState.message}</p>
            )}
          </form>

          <div className="grid gap-3 sm:grid-cols-2">
            {services.length === 0 ? (
              <div className="sm:col-span-2 rounded-2xl border border-stone-200 bg-white p-8 text-center text-xs text-stone-500">
                Aún no defines servicios propios. Puedes fijar tus tarifas libremente arriba.
              </div>
            ) : (
              services.map((srv) => (
                <div
                  key={srv.id}
                  className="rounded-2xl border-2 border-stone-900 bg-white p-4 flex flex-col justify-between gap-3"
                >
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="font-bold text-stone-900">{srv.title}</h3>
                      <span
                        className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                          srv.isActive
                            ? 'bg-emerald-100 text-emerald-900'
                            : 'bg-stone-100 text-stone-500'
                        }`}
                      >
                        {srv.isActive ? 'Activo' : 'Pausado'}
                      </span>
                    </div>
                    <p className="mt-1 text-lg font-extrabold text-stone-900">
                      {formatMinorUnits(srv.priceMinorUnits, srv.currencyCode)}{' '}
                      <span className="text-xs font-normal text-stone-500">
                        / {BILLING_CYCLE_LABELS[srv.billingCycle]}
                      </span>
                    </p>
                    {srv.description && (
                      <p className="mt-1 text-xs text-stone-600">{srv.description}</p>
                    )}
                  </div>

                  <div className="flex justify-end gap-2 border-t border-stone-100 pt-2">
                    <button
                      type="button"
                      disabled={isPending}
                      onClick={() =>
                        startTransition(() =>
                          toggleServiceActiveAction(srv.id, !srv.isActive, revalidateTarget)
                        )
                      }
                      className="rounded-lg border border-stone-300 px-2.5 py-1 text-xs font-medium text-stone-700 cursor-pointer"
                    >
                      {srv.isActive ? 'Pausar' : 'Activar'}
                    </button>
                    <button
                      type="button"
                      disabled={isPending}
                      onClick={() =>
                        startTransition(() =>
                          deleteProfessionalServiceAction(srv.id, revalidateTarget)
                        )
                      }
                      className="rounded-lg border border-red-200 px-2.5 py-1 text-xs font-medium text-red-700 cursor-pointer"
                    >
                      Eliminar
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* MODAL REGISTRAR PAGO EXTERNO */}
      {recordOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-stone-950/50 p-4">
          <div className="w-full max-w-md rounded-2xl border-2 border-stone-900 bg-white p-6 shadow-[4px_4px_0px_#1c1917]">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold text-stone-900">Registrar pago externo</h2>
              <button
                type="button"
                onClick={() => setRecordOpen(false)}
                className="text-sm font-bold text-stone-500 hover:text-stone-900 cursor-pointer"
              >
                ✕
              </button>
            </div>
            <p className="mt-1 text-xs text-emerald-800 font-medium">
              Efectivo o transferencia directa = 0% comisión de plataforma.
            </p>

            {activeClients.length === 0 ? (
              <p className="mt-4 rounded-xl border border-amber-300 bg-amber-50 p-3 text-xs text-amber-900">
                Necesitas al menos un {personLabel} activo para registrar un pago.
              </p>
            ) : (
              <form action={paymentAction} className="mt-4 space-y-3">
                <div>
                  <label className="block text-xs font-medium text-stone-700">
                    {discipline === 'training' ? 'Cliente' : 'Paciente'} *
                  </label>
                  <select
                    name="clientId"
                    required
                    className="mt-1 w-full rounded-xl border border-stone-300 bg-white px-3 py-2 text-sm"
                  >
                    {activeClients.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>

                {services.length > 0 && (
                  <div>
                    <label className="block text-xs font-medium text-stone-700">
                      Servicio (opcional)
                    </label>
                    <select
                      name="serviceId"
                      value={selectedServiceId}
                      onChange={(e) => handleSelectServiceInModal(e.target.value)}
                      className="mt-1 w-full rounded-xl border border-stone-300 bg-white px-3 py-2 text-sm"
                    >
                      <option value="">Concepto libre</option>
                      {services.map((s) => (
                        <option key={s.id} value={s.id}>
                          {s.title} ({formatMinorUnits(s.priceMinorUnits, s.currencyCode)})
                        </option>
                      ))}
                    </select>
                  </div>
                )}

                <div className="grid grid-cols-3 gap-2">
                  <div>
                    <label className="block text-xs font-medium text-stone-700">Método</label>
                    <select
                      name="paymentMethod"
                      className="mt-1 w-full rounded-xl border border-stone-300 bg-white px-2.5 py-2 text-sm"
                    >
                      <option value="cash">Efectivo</option>
                      <option value="bank_transfer">Transferencia</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-stone-700">Monto *</label>
                    <input
                      name="amountMajor"
                      required
                      value={amountMajor}
                      onChange={(e) => setAmountMajor(e.target.value)}
                      placeholder="1000.00"
                      className="mt-1 w-full rounded-xl border border-stone-300 px-2.5 py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-stone-700">Moneda</label>
                    <select
                      name="currencyCode"
                      value={currencyCode}
                      onChange={(e) => setCurrencyCode(e.target.value)}
                      className="mt-1 w-full rounded-xl border border-stone-300 bg-white px-2 py-2 text-sm"
                    >
                      {SUPPORTED_CURRENCIES.map((c) => (
                        <option key={c.code} value={c.code}>
                          {c.code}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-medium text-stone-700">
                    Referencia / Folio (opcional)
                  </label>
                  <input
                    name="externalReference"
                    placeholder="Ej. SPEI-849201 o Recibo #12"
                    className="mt-1 w-full rounded-xl border border-stone-300 px-3 py-2 text-sm"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-stone-700">Notas</label>
                  <input
                    name="notes"
                    placeholder="Mensualidad enero, ajuste, etc."
                    className="mt-1 w-full rounded-xl border border-stone-300 px-3 py-2 text-sm"
                  />
                </div>

                {paymentState.error && (
                  <p className="text-xs text-red-600">{paymentState.error}</p>
                )}
                {paymentState.message && (
                  <p className="text-xs text-emerald-700 font-semibold">
                    {paymentState.message}
                  </p>
                )}

                <div className="flex justify-end gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setRecordOpen(false)}
                    className="rounded-xl border border-stone-300 px-4 py-2 text-xs font-semibold cursor-pointer"
                  >
                    Cerrar
                  </button>
                  <button
                    type="submit"
                    disabled={isRecordingPayment}
                    className="rounded-xl border-2 border-stone-900 bg-stone-900 px-4 py-2 text-xs font-semibold text-white cursor-pointer"
                  >
                    {isRecordingPayment ? 'Registrando...' : 'Guardar pago ($0 fee)'}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
