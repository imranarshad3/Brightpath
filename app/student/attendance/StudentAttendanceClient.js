'use client';
import { useApp } from '../../../components/AppProvider';
import StatCard from '../../../components/StatCard';
import StudentSidebar from '../../../components/StudentSidebar';
import { Badge, Card, ProgressRing, Table } from '../../../components/ui';

const MY_ATTENDANCE_LOG = [
  { id: 'ATT-1', date: '04 Dec 2026', day: 'Friday', status: 'Present', remarks: 'On time — Morning Assembly' },
  { id: 'ATT-2', date: '03 Dec 2026', day: 'Thursday', status: 'Present', remarks: 'Full day attended' },
  { id: 'ATT-3', date: '02 Dec 2026', day: 'Wednesday', status: 'Present', remarks: 'Full day attended' },
  { id: 'ATT-4', date: '01 Dec 2026', day: 'Tuesday', status: 'Late', remarks: 'Arrived 08:25 AM (Traffic delay)' },
  { id: 'ATT-5', date: '30 Nov 2026', day: 'Monday', status: 'Present', remarks: 'Full day attended' },
  { id: 'ATT-6', date: '27 Nov 2026', day: 'Friday', status: 'Absent', remarks: 'Medical leave approved' },
];

export default function StudentAttendanceClient() {
  const { lang, user } = useApp();
  const isMiddle = user?.role === 'student-middle';
  const isSecondary = user?.role === 'student-secondary';
  const displayName = isMiddle ? 'Sara Khan' : isSecondary ? 'Ahmed Raza' : 'Ali Raza';
  const displayCls = isMiddle ? 'Class 7-A' : isSecondary ? 'Class 10-A' : 'Class 4-A';
  const dashHref = isMiddle ? '/student/middle' : isSecondary ? '/student/secondary' : '/student/primary';

  return (
    <div className="container page">
      <div className="dash">
        <StudentSidebar name={displayName} cls={displayCls} dashboardHref={dashHref} />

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
            <Badge tone="green">Standing: 94% Present</Badge>
          </div>

          <div className="stat-row">
            <StatCard label={lang === 'ur' ? 'مجموعی حاضری' : 'Monthly Rate'} value="94%" delta="Target 90%+" icon="checkCircle" tile="tile-green" />
            <StatCard label={lang === 'ur' ? 'حاضر ایام' : 'Days Present'} value="17" delta="Out of 18 school days" icon="calendar" tile="tile-purple" />
            <StatCard label={lang === 'ur' ? 'غیر حاضری' : 'Approved Leaves'} value="1" delta="Nov 27 Medical" deltaType="down" icon="fileText" tile="tile-amber" />
            <StatCard label={lang === 'ur' ? 'تاخیر' : 'Late Arrivals'} value="1" delta="Dec 1 (+15 mins)" icon="clock" tile="tile-blue" />
          </div>

          <div className="split-2">
            <Card>
              <h3 style={{ marginBottom: 14 }}>
                {lang === 'ur' ? 'حالیہ روزانہ حاضری لاگ' : 'Daily Attendance Log'}
              </h3>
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
                rows={MY_ATTENDANCE_LOG}
              />
            </Card>

            <Card style={{ textAlign: 'center' }}>
              <h3 style={{ marginBottom: 16 }}>
                {lang === 'ur' ? 'مجموعی حاضری تناسب' : 'Attendance Consistency'}
              </h3>
              <ProgressRing value={94} size={136} label="Student Monthly Attendance" />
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
