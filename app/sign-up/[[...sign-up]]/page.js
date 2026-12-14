import { SignUp } from '@clerk/nextjs';

export const metadata = {
  title: 'Create account — BrightPath School',
  description: 'Create your BrightPath portal account.',
};

export default function SignUpPage() {
  return (
    <div className="auth-shell">
      <div className="auth-intro">
        <span className="eyebrow">Join BrightPath</span>
        <h1>Create your account</h1>
        <p>
          One account connects you to the parent portal, student dashboard and staff workspace.
          Start with email or Google.
        </p>
        <ul className="auth-points">
          <li>Play Group to Class 10, all in one place</li>
          <li>Daily homework, attendance and results</li>
          <li>Fee challans and school notices</li>
        </ul>
      </div>
      <div className="auth-panel">
        <SignUp
          appearance={{
            elements: {
              rootBox: 'auth-clerk-root',
              card: 'auth-clerk-card',
              headerTitle: 'auth-clerk-title',
              headerSubtitle: 'auth-clerk-subtitle',
              footer: 'auth-clerk-footer',
            },
          }}
        />
      </div>
    </div>
  );
}
