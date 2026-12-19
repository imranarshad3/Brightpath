import FeesClient from './FeesClient';
import { requirePortal } from '@/lib/portal';
import { getScopedFees } from '@/lib/queries/staff';
import { FINANCE_ROLES } from '@/lib/permissions';
import DashboardLayout from '@/components/DashboardLayout';

export const dynamic = 'force-dynamic';

export const metadata = {
  title: 'Fees & Challans — BrightPath School & LMS',
  description: 'View monthly fee challans, record payments in the school ledger, and download payment summaries.',
};

export default async function FeesPage() {
  const profile = await requirePortal({
    roles: ['student', 'parent', 'teacher', 'admin', 'principal', 'accountant'],
  });
  const data = await getScopedFees(profile);
  return (
    <DashboardLayout profile={profile}>
      <FeesClient
        initialFees={data.fees}
        canRecordPayments={FINANCE_ROLES.has(profile.role)}
      />
    </DashboardLayout>
  );
}
