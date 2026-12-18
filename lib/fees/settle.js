import 'server-only';
import { createNotification } from '@/lib/notifications';
import { logAudit } from '@/lib/audit';

/**
 * Settle a fee invoice once: mark it Paid, write one ledger transaction and
 * notify the student. Shared by manual desk collection and verified online
 * gateway callbacks so both paths produce identical, auditable records.
 */
export async function settleFeeInvoice({
  db,
  fee,
  profile = null,
  method = 'Online',
  reference = null,
  paidAt = new Date().toISOString(),
  gatewayMetadata = null,
  request = null,
  auditAction = 'fee.paid',
}) {
  if (!db || !fee?.id) throw new Error('fee_required');
  if (fee.status === 'Paid') return { alreadyPaid: true, fee };

  const { data: updatedFee, error: updateError } = await db
    .from('fees')
    .update({ status: 'Paid', paid_at: paidAt })
    .eq('id', fee.id)
    .select()
    .single();
  if (updateError) throw updateError;

  const { error: txError } = await db.from('fee_transactions').insert({
    fee_id: fee.id,
    student_id: fee.student_id,
    amount: Number(fee.amount),
    method,
    reference: reference || null,
    status: 'Completed',
    paid_at: paidAt,
  });
  if (txError) console.warn('fee_transactions insert warning:', txError.message);

  try {
    await createNotification({
      userId: fee.student_id,
      title: 'Fee Payment Received',
      titleUr: 'فیس ادائیگی موصول ہوئی',
      body: `Invoice ${fee.invoice_no || fee.id} has been marked as paid.`,
      bodyUr: `انوائس ${fee.invoice_no || fee.id} ادا شدہ نشان زد کر دی گئی ہے۔`,
      type: 'fee',
      relatedId: String(fee.id),
    });
  } catch (err) {
    console.warn('fee notification warning:', err?.message || err);
  }

  await logAudit({
    profile,
    action: auditAction,
    entityType: 'fee',
    entityId: fee.id,
    summary: `Settled invoice ${fee.invoice_no || fee.id} via ${method}`,
    metadata: {
      amount: Number(fee.amount),
      method,
      reference: reference || null,
      gateway: gatewayMetadata || null,
    },
    request,
  });

  return { alreadyPaid: false, fee: updatedFee };
}
