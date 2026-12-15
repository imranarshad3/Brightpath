import PrincipalClient from './PrincipalClient';
import { requirePortal } from '@/lib/portal';
import { getPrincipalPortal } from '@/lib/queries/staff';

export const dynamic = 'force-dynamic';

export const metadata = {
  title: 'Principal Portal — BrightPath School & LMS',
  description: 'Monitor campus attendance, academic benchmarks, faculty, and publish official notices.',
};

export default async function PrincipalPage() {
  const profile = await requirePortal({ roles: ['principal', 'admin'] });
  const data = await getPrincipalPortal();
  return <PrincipalClient initialProfile={profile} data={data} />;
}
