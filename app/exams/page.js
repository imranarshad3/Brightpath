import ExamsClient from './ExamsClient';
import { requirePortal } from '@/lib/portal';
import { canManageExams, canViewAuditLogs, canViewAnalytics } from '@/lib/permissions';
import { getExamSchedules } from '@/lib/exams';
import { getCampusAnalytics } from '@/lib/analytics';
import DashboardLayout from '@/components/DashboardLayout';

export const dynamic = 'force-dynamic';

export const metadata = {
  title: 'Examination Datesheet — BrightPath School & LMS',
  description: 'Published examination datesheet for students, parents, faculty, and school leadership.',
};

export default async function ExamsPage() {
  const profile = await requirePortal({
    roles: ['student', 'parent', 'teacher', 'admin', 'principal', 'accountant'],
  });
  const exams = await getExamSchedules({ profile });
  let analytics = null;
  if (canViewAnalytics(profile.role)) {
    analytics = await getCampusAnalytics(profile).catch(() => null);
  }

  return (
    <DashboardLayout profile={profile}>
      <ExamsClient
        initialExams={exams}
        canManage={canManageExams(profile.role)}
        upcomingExams={analytics?.upcomingExams || null}
      />
    </DashboardLayout>
  );
}
