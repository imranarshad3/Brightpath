import { redirect } from 'next/navigation';

export const metadata = {
  title: 'Sign in — BrightPath School & LMS',
  description: 'Sign in to the BrightPath parent, student and staff portals.',
};

export default function LoginPage() {
  redirect('/sign-in');
}
