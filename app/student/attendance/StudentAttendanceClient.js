'use client';
import { useApp } from '../../../components/AppProvider';
import StatCard from '../../../components/StatCard';
import DashboardLayout from '../../../components/DashboardLayout';
import { Badge, Card, ProgressRing, Table } from '../../../components/ui';
import { formatDate, formatWeekday, statusLabel } from '@/lib/format';

export default function StudentAttendanceClient({ initialProfile, data }) {
  const { lang } = useApp();
  const profile = initialProfile;
  const log = data?.log || [];
  const percentage = typeof data?.percentage === 'number' ? data.percentage : null;
  const hasPercentage = percentage != null;

  return (
    <DashboardLayout profile={profile} who={profile?.full_name || 'Student'}>
          <div className="dash-header">
            <div>
              <h1>{lang === 'ur' ? 'میری حاضری ریکارڈ' : 'My Attendance Record'}</h1>
              <p>
                {lang === 'ur'
                  ? 'ماہانہ حاضری کی شرح، غیر حاضری اور کلاس ٹیچر کے ریمارکس دیکھیں۔'
                  : 'Read-only student attendance log updated daily by your class teacher.'}
              </p>
            </div>
            <Badge tone={!hasPercentage ? 'purple' : percentage >= 90 ? 'green' : percentage >= 75 ? 'amber' : 'red'}>
              {hasPercentage
                ? (lang === 'ur' ? `مجموعی حاضری ${percentage}%` : `Present: ${percentage}%`)
                : (lang === 'ur' ? 'حاضری کا ریکارڈ نہیں' : 'No attendance records')}
            </Badge>
          </div>

          <div className="stat-row">
            <StatCard
              label={lang === 'ur' ? 'مجموعی حاضری' : 'Monthly Rate'}
              value={hasPercentage ? `${percentage}%` : '—'}
              delta={hasPercentage ? (lang === 'ur' ? 'درج شدہ حاضری' : 'Recorded attendance') : (lang === 'ur' ? 'ابھی کوئی ریکارڈ نہیں' : 'No records yet')}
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
                    { key: 'date', label: lang === 'ur' ? 'تاریخ' : 'Date', render: (r) => formatDate(r.dateIso || r.date, lang) },
                    { key: 'day', label: lang === 'ur' ? 'دن' : 'Day', render: (r) => formatWeekday(r.dateIso || r.date, lang, 'long') },
                    {
                      key: 'status',
                      label: lang === 'ur' ? 'اسٹیٹس' : 'Status',
                      render: (r) => (
                        <Badge tone={r.status === 'Present' ? 'green' : r.status === 'Late' ? 'amber' : 'red'}>
                          {statusLabel(r.status, lang)}
                        </Badge>
                      ),
                    },
                    {
                      key: 'remarks',
                      label: lang === 'ur' ? 'ریمارکس' : 'Remarks',
                      render: (r) => {
                        if (lang !== 'ur') return r.remarks;
                        const map = {
                          Present: 'پورا دن حاضر',
                          Late: 'صبح کی اسمبلی کے بعد آئے',
                          Leave: 'منظور شدہ رخصت',
                          Absent: 'کلاس ٹیچر نے غیر حاضر درج کیا',
                        };
                        return map[r.status] || r.remarks;
                      },
                    },
                  ]}
                  rows={log}
                />
              )}
            </Card>

            <Card style={{ textAlign: 'center' }}>
              <h3 style={{ marginBottom: 16 }}>
                {lang === 'ur' ? 'مجموعی حاضری تناسب' : 'Attendance Consistency'}
              </h3>
              {hasPercentage ? (
                <ProgressRing value={percentage} size={136} label={lang === 'ur' ? 'طالب علم کی حاضری' : 'Student Attendance'} />
              ) : (
                <p style={{ color: 'var(--muted)', margin: '28px 0' }}>
                  {lang === 'ur'
                    ? 'حاضری کا فیصد دکھانے کے لیے ابھی کوئی ریکارڈ موجود نہیں۔'
                    : 'There are not enough attendance records to calculate a percentage yet.'}
                </p>
              )}
              <p style={{ marginTop: 14 }}>
                {lang === 'ur'
                  ? 'حاضری میں کسی تصحیح کے لیے براہ کرم کلاس ٹیچر یا ایڈمن آفس سے رابطہ کریں۔'
                  : 'Attendance logs are maintained by faculty. Contact your class teacher for leave adjustments.'}
              </p>
            </Card>
          </div>
    </DashboardLayout>
  );
}
