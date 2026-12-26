begin;

create function public.settle_fee_invoice(
  p_fee_id uuid,
  p_student_id uuid,
  p_amount numeric,
  p_method text,
  p_reference text,
  p_paid_at timestamptz,
  p_session_id text default null,
  p_provider_payment_id text default null
) returns jsonb
language plpgsql
set search_path = ''
as $$
declare
  invoice public.fees%rowtype;
  payment public.fee_payments%rowtype;
  ledger_entry public.fee_transactions%rowtype;
begin
  select * into strict invoice from public.fees where id = p_fee_id for update;

  if p_session_id is not null then
    select * into strict payment from public.fee_payments
      where provider_session_id = p_session_id and provider = 'stripe' for update;
    if payment.fee_id is distinct from p_fee_id
      or payment.student_id is distinct from p_student_id
      or payment.amount is distinct from p_amount then
      raise exception 'payment_invoice_mismatch';
    end if;
    if payment.status = 'Completed' then
      return jsonb_build_object('alreadyPaid', true, 'fee', to_jsonb(invoice), 'payment', to_jsonb(payment));
    end if;
  end if;

  if invoice.student_id is distinct from p_student_id or invoice.amount is distinct from p_amount
    or p_amount is null or p_amount <= 0 then
    raise exception 'invoice_changed';
  end if;

  if invoice.status = 'Paid' then
    return jsonb_build_object('alreadyPaid', true, 'fee', to_jsonb(invoice));
  end if;

  insert into public.fee_transactions (fee_id, student_id, amount, method, reference, status, paid_at)
    values (invoice.id, invoice.student_id, invoice.amount, p_method, p_reference, 'Completed', p_paid_at)
    returning * into ledger_entry;

  update public.fees set status = 'Paid', paid_at = p_paid_at
    where id = invoice.id returning * into invoice;

  if p_session_id is not null then
    update public.fee_payments
      set status = 'Completed', provider_payment_id = p_provider_payment_id, paid_at = p_paid_at
      where id = payment.id returning * into payment;
  end if;

  return jsonb_build_object('alreadyPaid', false, 'fee', to_jsonb(invoice),
    'transaction', to_jsonb(ledger_entry), 'payment', to_jsonb(payment));
end;
$$;

revoke all on function public.settle_fee_invoice(uuid, uuid, numeric, text, text, timestamptz, text, text)
  from public, anon, authenticated;
grant execute on function public.settle_fee_invoice(uuid, uuid, numeric, text, text, timestamptz, text, text)
  to service_role;

commit;
