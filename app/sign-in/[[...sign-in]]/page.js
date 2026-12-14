import { SignIn } from '@clerk/nextjs';

export const metadata = {
  title: 'Sign in — BrightPath School',
  description: 'Sign in to the BrightPath parent, student and staff portals.',
};

export default function SignInPage() {
  return (
    <div className="auth-shell">
      <div className="auth-intro">
        <span className="eyebrow">BrightPath Portal</span>
        <h1>Welcome back</h1>
        <p>
          Sign in to see homework, attendance, results and fee updates for your child — or open
          your teaching workspace.
        </p>
        <ul className="auth-points">
          <li>One account for parents, students and staff</li>
          <li>Homework and notices stay in sync</li>
          <li>Secure sign-in with email or Google</li>
        </ul>
      </div>
      <div className="auth-panel">
        <SignIn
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
