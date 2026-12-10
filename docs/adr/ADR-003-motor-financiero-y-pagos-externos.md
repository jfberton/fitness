# ADR-003: Motor Financiero, Pagos Externos (0% Comisión) y Ledger

- **Estado:** Aceptado
- **Fecha:** 2026-12-09

## Contexto
Las **Reglas #3, #4, #5 y #9** establecen que los profesionales fijan precios libres, los pagos externos (efectivo o transferencia) generan **0% de comisión** y la pasarela integrada es opcional (Fase 2). Sin embargo, el historial financiero debe ser unificado, exacto, multimoneda y seguro contra duplicados desde el día uno.

## Decisión
1. Todos los pagos (`cash`, `bank_transfer`, `gateway`) se registran en `payment_records` utilizando enteros en unidades mínimas (`amount_minor_units`, `platform_fee_minor`, `net_amount_minor`) junto con `currency_code` ISO 4217.
2. Un `CHECK` constraint en base de datos garantiza que cuando `payment_method IN ('cash', 'bank_transfer')`, `platform_fee_minor = 0` obligatoriamente.
3. Todo `payment_record` exige una `idempotency_key` única para evitar registros o cobros duplicados por reintentos de red o webhooks.
4. Se crea desde Fase 1 la tabla `ledger_entries` (contabilidad simplificada de doble partida) para que en Fase 2 y 3 (pasarela, canales, marketplaces) las comisiones configurables, *revenue share* y reembolsos se integren sin migrar ni romper el historial de Fase 1.

## Consecuencias
- Cero errores de redondeo por punto flotante en operaciones multimoneda.
- Garantía estructural a nivel de esquema SQL de que ningún pago externo puede ser comisionado.
- Transición limpia hacia pasarela de pagos opcional y *revenue share* en Fase 2.
