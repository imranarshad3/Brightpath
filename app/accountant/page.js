import AccountantClient from './AccountantClient';

export const metadata = {
  title: 'Accountant Portal — BrightPath School & LMS',
  description: 'Manage fee collection, pending challans, financial summary, and receipt ledger.',
};

export default function AccountantPage() {
  return <AccountantClient />;
}
