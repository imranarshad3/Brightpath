import { SignUp } from '@clerk/nextjs';

import AuthArtwork, { authAppearance } from "@/components/AuthArtwork";

export const metadata = {
  title: 'Create account — BrightPath School',
  description: 'Create your BrightPath portal account.',
};

export default function SignUpPage() {
  return (
    <div className="auth-shell">
      <div className="auth-story">
        <div className="auth-intro">
          <p className="auth-story-title">Join BrightPath</p>
          <p>Create a school account to access your assigned learning or staff portal.</p>
        </div>
        <AuthArtwork src="/images/school-classroom.webp" />
      </div>
      <div className="auth-panel">
        <SignUp appearance={authAppearance} />
      </div>
    </div>
  );
}
