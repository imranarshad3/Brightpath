import { redirect } from 'next/navigation';

export const metadata = {
  title: 'Create account — BrightPath School & LMS',
  description: 'Create your BrightPath portal account.',
};

export default function RegisterPage() {
  redirect('/sign-up');
}
