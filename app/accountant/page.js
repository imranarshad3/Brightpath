import AccountantClient from './AccountantClient';
import { requirePortal } from '@/lib/portal';
import { getAccountantPortal } from '@/lib/queries/staff';

export const dynamic = 'force-dynamic';

export const metadata = {
  title: 'Accountant Portal — BrightPath School & LMS',
  description: 'Manage fee collection, pending challans, financial summary, and the fee ledger.',
};

export default async function AccountantPage() {
  const profile = await requirePortal({ roles: ['accountant', 'admin'] });
  const data = await getAccountantPortal();
  return <AccountantClient initialProfile={profile} data={data} />;
}
