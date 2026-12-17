import TimetableClient from './TimetableClient';
import { requirePortal } from '@/lib/portal';
import { getTimetableData } from '@/lib/queries/timetable';
import DashboardLayout from '@/components/DashboardLayout';

export const dynamic = 'force-dynamic';

export const metadata = {
  title: 'Timetable — BrightPath School & LMS',
  description: 'Weekly class timetable for students and teachers.',
};

export default async function TimetablePage() {
  const profile = await requirePortal({
    roles: ['student', 'parent', 'teacher', 'admin', 'principal', 'accountant'],
  });
  const data = await getTimetableData(profile);
  return (
    <DashboardLayout profile={profile}>
      <TimetableClient data={data} />
    </DashboardLayout>
  );
}
