'use client';
import { useApp } from '../../../components/AppProvider';
import StatCard from '../../../components/StatCard';
import StudentSidebar from '../../../components/StudentSidebar';
import { Badge, Card, ProgressRing, Table } from '../../../components/ui';

export default function StudentAttendanceClient({ initialProfile, data }) {
  const { lang } = useApp();
  const profile = initialProfile;
  const log = data?.log || [];
  const percentage = data?.percentage ?? 100;
  const dashHref = `/student/${profile?.section || 'primary'}`;

  return (
    <div className="container page">
      <div className="dash">
        <StudentSidebar
          name={profile?.full_name || 'Student'}
          cls={profile?.class_name || 'BrightPath'}
          dashboardHref={dashHref}
        />

        <div className="dash-main">
          <div className="dash-header">
            <div>
              <h1>{lang === 'ur' ? 'میری حاضری ریکارڈ' : 'My Attendance Record'}</h1>
              <p>
                {lang === 'ur'
                  ? 'ماہانہ حاضری کی شرح، غیر حاضری اور کلاس ٹیچر کے ریمارکس دیکھیں۔'
                  : 'Read-only student attendance log updated daily by your class teacher.'}
              </p>
            </div>
            <Badge tone={percentage >= 90 ? 'green' : percentage >= 75 ? 'amber' : 'red'}>
              {lang === 'ur' ? `مجموعی حاضری ${percentage}%` : `Standing: ${percentage}% Present`}
            </Badge>
          </div>

          <div className="stat-row">
            <StatCard
              label={lang === 'ur' ? 'مجموعی حاضری' : 'Monthly Rate'}
              value={`${percentage}%`}
              delta="Target 90%+"
              icon="checkCircle"
              tile="tile-green"
            />
            <StatCard
              label={lang === 'ur' ? 'حاضر ایام' : 'Days Present'}
              value={data?.present ?? 0}
              delta={lang === 'ur' ? `${data?.total ?? 0} درج شدہ ایام` : `Out of ${data?.total ?? 0} recorded days`}
              icon="calendar"
              tile="tile-purple"
            />
            <StatCard
              label={lang === 'ur' ? 'منظور شدہ رخصت' : 'Approved Leaves'}
              value={data?.leave ?? 0}
              delta={lang === 'ur' ? `${data?.absent ?? 0} غیر حاضری` : `${data?.absent ?? 0} absent days`}
              deltaType={(data?.absent ?? 0) > 0 ? 'down' : 'up'}
              icon="fileText"
              tile="tile-amber"
            />
            <StatCard
              label={lang === 'ur' ? 'تاخیر' : 'Late Arrivals'}
              value={data?.late ?? 0}
              delta={lang === 'ur' ? 'صبح کی اسمبلی کے بعد' : 'After morning assembly'}
              icon="clock"
              tile="tile-blue"
            />
          </div>

          <div className="split-2">
            <Card>
              <h3 style={{ marginBottom: 14 }}>
                {lang === 'ur' ? 'حالیہ روزانہ حاضری لاگ' : 'Daily Attendance Log'}
              </h3>
              {log.length === 0 ? (
                <p style={{ color: 'var(--muted)' }}>
                  {lang === 'ur' ? 'ابھی کوئی حاضری درج نہیں ہوئی۔' : 'No attendance has been recorded yet.'}
                </p>
              ) : (
                <Table
                  columns={[
                    { key: 'date', label: lang === 'ur' ? 'تاریخ' : 'Date' },
                    { key: 'day', label: lang === 'ur' ? 'دن' : 'Day' },
                    {
                      key: 'status',
                      label: lang === 'ur' ? 'اسٹیٹس' : 'Status',
                      render: (r) => (
                        <Badge tone={r.status === 'Present' ? 'green' : r.status === 'Late' ? 'amber' : 'red'}>
                          {r.status}
                        </Badge>
                      ),
                    },
                    { key: 'remarks', label: lang === 'ur' ? 'ریمارکس' : 'Remarks' },
                  ]}
                  rows={log}
                />
              )}
            </Card>

            <Card style={{ textAlign: 'center' }}>
              <h3 style={{ marginBottom: 16 }}>
                {lang === 'ur' ? 'مجموعی حاضری تناسب' : 'Attendance Consistency'}
              </h3>
              <ProgressRing value={percentage} size={136} label="Student Attendance" />
              <p style={{ marginTop: 14 }}>
                {lang === 'ur'
                  ? 'حاضری میں کسی تصحیح کے لیے براہ کرم کلاس ٹیچر یا ایڈمن آفس سے رابطہ کریں۔'
                  : 'Attendance logs are maintained by faculty. Contact your class teacher for leave adjustments.'}
              </p>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
