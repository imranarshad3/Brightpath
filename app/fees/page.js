import FeesClient from './FeesClient';

export const metadata = {
  title: 'Fee Status — BrightPath School & LMS',
  description: 'Check student fee challans, pay dues, and download receipts.',
};

export default function FeesPage() {
  return <FeesClient />;
}
