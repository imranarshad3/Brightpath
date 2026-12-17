import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { AppProvider } from '@/components/AppProvider';
import DashboardLayout from '@/components/DashboardLayout';

describe('DashboardLayout shared shell', () => {
  it('derives role navigation and identity for shared pages from the profile', () => {
    const profile = {
      role: 'student',
      section: 'middle',
      class_name: 'Class 7-A',
      full_name: 'Ayesha Khan',
    };
    render(
      <AppProvider>
        <DashboardLayout profile={profile}>
          <p>Page content</p>
        </DashboardLayout>
      </AppProvider>
    );

    expect(screen.getByRole('navigation', { name: 'Dashboard navigation' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /My Dashboard/i })).toHaveAttribute('href', '/student/middle');
    expect(screen.getByRole('link', { name: /Fees & Challans/i })).toHaveAttribute('href', '/fees');
    expect(screen.getByText('Class 7-A')).toBeInTheDocument();
    expect(screen.getByText('Page content')).toBeInTheDocument();
  });

  it('supports tab navigation with active state and identity overrides', () => {
    const onSelect = vi.fn();
    render(
      <AppProvider>
        <DashboardLayout
          items={[
            { key: 'overview', icon: 'home', label: 'Overview' },
            { key: 'settings', icon: 'settings', href: '/profile', label: 'Settings' },
          ]}
          activeKey="overview"
          onSelect={onSelect}
          who="Ms. Hina"
          roleLabel="Faculty"
        >
          <p>Tab content</p>
        </DashboardLayout>
      </AppProvider>
    );

    const overview = screen.getByRole('button', { name: /Overview/i });
    expect(overview).toHaveAttribute('aria-current', 'page');
    fireEvent.click(overview);
    expect(onSelect).toHaveBeenCalledWith('overview');
    expect(screen.getByRole('link', { name: /Settings/i })).toHaveAttribute('href', '/profile');
    expect(screen.getByText('Ms. Hina')).toBeInTheDocument();
    expect(screen.getByText('Faculty')).toBeInTheDocument();
  });
});
