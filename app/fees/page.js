import FeesClient from './FeesClient';
import { requirePortal } from '@/lib/portal';
import { getScopedFees } from '@/lib/queries/staff';

export const dynamic = 'force-dynamic';

export const metadata = {
  title: 'Fees & Challans — BrightPath School & LMS',
  description: 'View monthly fee vouchers, complete digital payments, and download official school receipts.',
};

export default async function FeesPage() {
  const profile = await requirePortal({
    roles: ['student', 'parent', 'teacher', 'admin', 'principal', 'accountant'],
  });
  const data = await getScopedFees(profile);
  return <FeesClient initialFees={data.fees} />;
}
