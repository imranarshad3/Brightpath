import { SignIn } from '@clerk/nextjs';
import SignInPortalPicker from '@/components/SignInPortalPicker';
import { authAppearance } from '@/components/authAppearance';
import './sign-in.css';

export const metadata = {
  title: 'Sign in — BrightPath School',
  description: 'Sign in to the BrightPath parent, student and staff portals.',
};

export default function SignInPage() {
  return (
    <SignInPortalPicker>
      <SignIn appearance={authAppearance} />
    </SignInPortalPicker>
  );
}
