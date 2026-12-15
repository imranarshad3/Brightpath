import '@testing-library/jest-dom/vitest';
import { cleanup } from '@testing-library/react';
import { afterEach, vi } from 'vitest';

afterEach(() => {
  cleanup();
  localStorage.clear();
  vi.clearAllMocks();
});

export const mockRouter = {
  push: vi.fn(),
  replace: vi.fn(),
  prefetch: vi.fn(),
  back: vi.fn(),
};

vi.mock('next/navigation', () => ({
  useRouter: () => mockRouter,
  usePathname: () => '/',
  useSearchParams: () => new URLSearchParams(),
  redirect: vi.fn((url) => {
    throw new Error(`NEXT_REDIRECT:${url}`);
  }),
  notFound: vi.fn(() => {
    throw new Error('NEXT_NOT_FOUND');
  }),
}));

vi.mock('next/link', () => ({
  default: ({ href, children, ...rest }) => (
    <a href={typeof href === 'string' ? href : href?.pathname || '#'} {...rest}>
      {children}
    </a>
  ),
}));

vi.mock('@clerk/nextjs', () => ({
  ClerkProvider: ({ children }) => <>{children}</>,
  useUser: () => ({ isLoaded: true, isSignedIn: false, user: null }),
  UserButton: () => <div data-testid="clerk-user-button" />,
  SignIn: () => <div data-testid="clerk-sign-in" />,
  SignUp: () => <div data-testid="clerk-sign-up" />,
}));

export const mockPdfInstances = [];

vi.mock('jspdf', () => {
  class MockJsPDF {
    constructor() {
      this.calls = [];
      this.internal = {
        pageSize: {
          getWidth: () => 210,
          getHeight: () => 297,
        },
      };
      mockPdfInstances.push(this);
    }
    setFillColor(...args) { this.calls.push(['setFillColor', args]); }
    rect(...args) { this.calls.push(['rect', args]); }
    setTextColor(...args) { this.calls.push(['setTextColor', args]); }
    setFontSize(...args) { this.calls.push(['setFontSize', args]); }
    text(...args) { this.calls.push(['text', args]); }
    addPage() { this.calls.push(['addPage', []]); }
    save(name) { this.calls.push(['save', [name]]); }
    output(type) {
      this.calls.push(['output', [type]]);
      return new Blob(['%PDF-mock'], { type: 'application/pdf' });
    }
  }
  return { jsPDF: MockJsPDF, default: MockJsPDF };
});

if (typeof window !== 'undefined') {
  if (!window.URL.createObjectURL) {
    window.URL.createObjectURL = vi.fn(() => 'blob:mock-url');
  }
  if (!window.URL.revokeObjectURL) {
    window.URL.revokeObjectURL = vi.fn();
  }
  if (!window.print) {
    window.print = vi.fn();
  }
}
