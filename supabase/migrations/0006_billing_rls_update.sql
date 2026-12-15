-- ============================================================================
-- 0006_billing_rls_update.sql
-- Sprint 1.5: Políticas UPDATE en payment_records para pagos externos (Regla #4)
-- ============================================================================

-- Solo el profesional receptor puede confirmar ('completed') o rechazar ('failed')
-- un pago externo reportado como 'pending' por el cliente, manteniendo fee = 0.
CREATE POLICY "payment_records_update_confirm_pending" ON public.payment_records
  FOR UPDATE
  USING (
    auth.uid() = professional_id
    AND payment_method IN ('cash', 'bank_transfer')
    AND status = 'pending'
  )
  WITH CHECK (
    auth.uid() = professional_id
    AND payment_method IN ('cash', 'bank_transfer')
    AND status IN ('completed', 'failed')
    AND platform_fee_minor = 0
    AND net_amount_minor = amount_minor_units
  );

-- Solo el profesional puede marcar como reembolsado ('refunded') un pago externo
-- previamente registrado ('recorded') o confirmado ('completed'), manteniendo fee = 0.
CREATE POLICY "payment_records_update_refund_recorded" ON public.payment_records
  FOR UPDATE
  USING (
    auth.uid() = professional_id
    AND payment_method IN ('cash', 'bank_transfer')
    AND status IN ('recorded', 'completed')
  )
  WITH CHECK (
    auth.uid() = professional_id
    AND payment_method IN ('cash', 'bank_transfer')
    AND status = 'refunded'
    AND platform_fee_minor = 0
    AND net_amount_minor = amount_minor_units
  );
