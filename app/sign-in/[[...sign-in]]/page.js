import { SignIn } from '@clerk/nextjs';
import SignInPortalPicker from '@/components/SignInPortalPicker';

import AuthArtwork, { authAppearance } from "@/components/AuthArtwork";

export const metadata = {
  title: 'Sign in — BrightPath School',
  description: 'Sign in to the BrightPath parent, student and staff portals.',
};

export default function SignInPage() {
  return (
    <div className="auth-shell">
      <div className="auth-story">
        <SignInPortalPicker />
        <AuthArtwork src="/images/brightpath-home-hero.webp" />
      </div>
      <div className="auth-panel">
        <SignIn appearance={authAppearance} />
      </div>
    </div>
  );
}
