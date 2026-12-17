import ResultsClient from './ResultsClient';
import { requirePortal } from '@/lib/portal';
import { getScopedResults } from '@/lib/queries/staff';
import DashboardLayout from '@/components/DashboardLayout';

export const dynamic = 'force-dynamic';

export const metadata = {
  title: 'Results — BrightPath School & LMS',
  description: 'View term grades, marks breakdowns, and downloadable report cards.',
};

export default async function ResultsPage() {
  const profile = await requirePortal({
    roles: ['student', 'parent', 'teacher', 'admin', 'principal', 'accountant'],
  });
  const data = await getScopedResults(profile);
  return (
    <DashboardLayout profile={profile}>
      <ResultsClient initialResults={data.rows} canFilter={data.canFilter} />
    </DashboardLayout>
  );
}
