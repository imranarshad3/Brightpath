import AdminClient from './AdminClient';

export const metadata = {
  title: 'Admin Portal — BrightPath School & LMS',
  description: 'Full campus management dashboard for Admin / Owner across students, faculty, fees, attendance, and permissions.',
};

export default function AdminPage() {
  return <AdminClient />;
}
