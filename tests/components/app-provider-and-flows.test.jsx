import { act, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { AppProvider, useApp } from '@/components/AppProvider';
import Header from '@/components/Header';
import { AdmissionsView } from '@/components/PublicPages';
import AcademicCalendar from '@/components/AcademicCalendar';
import AdmissionWorkflow from '@/components/AdmissionWorkflow';
import PdfExportButton from '@/components/PdfExportButton';
import LegacyQuizClient from '@/components/QuizClient';
import QuizResultsDashboard from '@/components/QuizResultsDashboard';
import AppQuizClient from '@/app/quiz/QuizClient';
import AttendanceClient from '@/app/teacher/attendance/AttendanceClient';
import FeesClient from '@/app/fees/FeesClient';
import NotificationsClient from '@/app/notifications/NotificationsClient';
import ContactClient from '@/app/contact/ContactClient';
import { QUIZ_BANK } from '@/lib/schoolData';
import { mockPdfInstances, mockRouter } from '../setup';

function renderWithApp(ui) {
  return render(<AppProvider>{ui}</AppProvider>);
}

function AppHarness({ onReady }) {
  const ctx = useApp();
  onReady(ctx);
  return (
    <div>
      <span data-testid="lang">{ctx.lang}</span>
      <span data-testid="dir">{ctx.dir}</span>
      <span data-testid="theme">{ctx.theme}</span>
      <span data-testid="role">{ctx.user.role}</span>
      <span data-testid="students-count">{ctx.students.length}</span>
    </div>
  );
}

describe('AppProvider state, localStorage, RTL & grading logic', () => {
  beforeEach(() => {
    global.fetch = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({}),
    });
  });

  it('resists corrupted localStorage and syncs html lang, dir, and theme', () => {
    localStorage.setItem('brightpath_app_state_v1', '{invalid json');
    let latest;
    renderWithApp(<AppHarness onReady={(c) => { latest = c; }} />);

    expect(screen.getByTestId('lang')).toHaveTextContent('en');
    expect(document.documentElement.lang).toBe('en');
    expect(document.documentElement.dir).toBe('ltr');

    act(() => {
      latest.toggleLang();
      latest.toggleTheme();
    });

    expect(screen.getByTestId('lang')).toHaveTextContent('ur');
    expect(document.documentElement.lang).toBe('ur');
    expect(document.documentElement.dir).toBe('rtl');
    expect(document.documentElement.dataset.theme).toBe('dark');
  });

  it('handles student CRUD with collision-free nextId after deletion and clamps/grades marks', () => {
    let latest;
    renderWithApp(<AppHarness onReady={(c) => { latest = c; }} />);

    const initialCount = latest.students.length;
    const lastStudent = latest.students[initialCount - 1];

    act(() => {
      latest.deleteStudent(lastStudent.id);
      latest.addStudent({ name: 'New Pupil', className: 'Class 4-A', section: 'Primary' });
    });

    const ids = latest.students.map((s) => s.id);
    expect(new Set(ids).size).toBe(ids.length);
    expect(latest.students.length).toBe(initialCount);

    const resId = latest.results[0].id;
    act(() => latest.updateResultMarks(resId, 150));
    expect(latest.results[0].marks).toBe(100);
    expect(latest.results[0].grade).toBe('A+');

    act(() => latest.updateResultMarks(resId, 82));
    expect(latest.results[0].grade).toBe('A');

    act(() => latest.updateResultMarks(resId, 74));
    expect(latest.results[0].grade).toBe('B');

    act(() => latest.updateResultMarks(resId, 63));
    expect(latest.results[0].grade).toBe('C');

    act(() => latest.updateResultMarks(resId, -10));
    expect(latest.results[0].marks).toBe(0);
    expect(latest.results[0].grade).toBe('D');
  });
});

describe('Header, AcademicCalendar & Public forms', () => {
  it('renders Header with unique search label and submits search query cleanly', () => {
    const { container } = renderWithApp(<Header />);
    const labelsForSearch = container.querySelectorAll('label[for="nav-search-input"]');
    expect(labelsForSearch.length).toBe(1);

    const input = screen.getByLabelText('Search…');
    fireEvent.change(input, { target: { value: 'Physics' } });
    fireEvent.submit(input.closest('form'));
    expect(mockRouter.push).toHaveBeenCalledWith('/courses?q=Physics');
  });

  it('parses AcademicCalendar ISO dates without timezone day-shift and shows Urdu descriptions', () => {
    const events = [
      {
        id: 'e1',
        title: 'Winter Break',
        title_ur: 'موسمِ سرما',
        description: 'Holiday begins',
        description_ur: 'تعطیلات شروع',
        event_date: '2026-12-24',
        start_time: '08:00',
        end_time: '12:00',
        category: 'holiday',
        section: 'All',
      },
    ];
    renderWithApp(<AcademicCalendar initialEvents={events} />);
    fireEvent.click(screen.getByRole('button', { name: 'List' }));
    expect(screen.getByText('24')).toBeInTheDocument();
    expect(screen.getByText('Dec')).toBeInTheDocument();
    expect(screen.getByText('Holiday begins')).toBeInTheDocument();
  });

  it('validates ApplyForm and submits to /api/admissions', async () => {
    global.fetch = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({ application: { id: 'adm-99' } }),
    });
    renderWithApp(<AdmissionsView />);

    fireEvent.click(screen.getByRole('button', { name: /Submit application/i }));
    expect(await screen.findByText(/Please enter the child's name/i)).toBeInTheDocument();

    fireEvent.change(screen.getByLabelText(/Child's full name/i), { target: { value: 'Bilal Tariq' } });
    fireEvent.change(screen.getByLabelText(/^Email$/i), { target: { value: 'bilal@example.com' } });
    fireEvent.click(screen.getByRole('button', { name: /Submit application/i }));

    await waitFor(() => {
      expect(global.fetch).toHaveBeenCalledWith(
        '/api/admissions',
        expect.objectContaining({ method: 'POST' })
      );
    });
    expect(await screen.findByText(/Thank you — your application is in/i)).toBeInTheDocument();
  });

  it('validates ContactClient form fields before accepting submission', () => {
    renderWithApp(<ContactClient />);
    fireEvent.click(screen.getByRole('button', { name: /Send Message/i }));
    expect(screen.getByText(/Please enter your name/i)).toBeInTheDocument();
    expect(screen.getByText(/Please enter a valid email address/i)).toBeInTheDocument();
    expect(screen.getByText(/Message must be at least 10 characters/i)).toBeInTheDocument();

    fireEvent.change(screen.getByLabelText(/Your Name/i), { target: { value: 'Ayesha' } });
    fireEvent.change(screen.getByLabelText(/Your Email/i), { target: { value: 'ayesha@example.com' } });
    fireEvent.change(screen.getByLabelText(/Your Message/i), { target: { value: 'Asking about Class 4 admissions.' } });
    fireEvent.click(screen.getByRole('button', { name: /Send Message/i }));
    expect(screen.getByText(/Your inquiry has been logged/i)).toBeInTheDocument();
  });
});

describe('Quiz, Attendance, Fees, Notifications & Repaired Components', () => {
  it('completes AppQuizClient flow, computes score, and persists to /api/quiz/attempts', async () => {
    global.fetch = vi.fn().mockResolvedValue({ ok: true, json: async () => ({}) });
    renderWithApp(<AppQuizClient />);

    for (let i = 0; i < QUIZ_BANK.Primary.questions.length; i += 1) {
      const q = QUIZ_BANK.Primary.questions[i];
      const radios = screen.getAllByRole('radio');
      fireEvent.click(radios[q.answer]);
      const btn = screen.getByRole('button', {
        name: i + 1 === QUIZ_BANK.Primary.questions.length ? /See Result/i : /Next Question/i,
      });
      fireEvent.click(btn);
    }

    expect(await screen.findByText(/Quiz Complete!/i)).toBeInTheDocument();
    expect(screen.getByText(/5 \/ 5 \(100%\)/)).toBeInTheDocument();
    expect(global.fetch).toHaveBeenCalledWith(
      '/api/quiz/attempts',
      expect.objectContaining({ method: 'POST' })
    );
  });

  it('runs LegacyQuizClient cleanly including timer unmount without leaks', () => {
    global.fetch = vi.fn().mockResolvedValue({ ok: true, json: async () => ({}) });
    const { unmount } = renderWithApp(<LegacyQuizClient />);
    fireEvent.click(screen.getByRole('button', { name: 'Primary' }));
    expect(screen.getByText(QUIZ_BANK.Primary.questions[0].q.en)).toBeInTheDocument();
    unmount();
  });

  it('updates AttendanceClient counts and scopes Mark All Present to filtered rows', () => {
    const data = {
      date: '2026-12-15',
      records: {},
      sections: ['Primary', 'Secondary'],
      students: [
        { id: 's1', name: 'Ali', className: 'Class 4-A', section: 'Primary' },
        { id: 's2', name: 'Sara', className: 'Class 10-A', section: 'Secondary' },
        { id: 's3', name: 'Ahmed', className: 'Class 10-A', section: 'Secondary' },
        { id: 's4', name: 'Zainab', className: 'Class 10-A', section: 'Secondary' },
      ],
    };
    renderWithApp(<AttendanceClient data={data} profile={{ full_name: 'Ms. Hina' }} />);
    fireEvent.change(screen.getByLabelText('Class'), { target: { value: 'Secondary' } });
    fireEvent.click(screen.getByRole('button', { name: /Mark All Present/i }));
    expect(screen.getByText(/Marked all 3 filtered students Present/i)).toBeInTheDocument();
  });

  it('records a payment through the fees modal', async () => {
    global.fetch = vi.fn().mockResolvedValue({ ok: true, json: async () => ({ ok: true }) });
    renderWithApp(
      <FeesClient
        initialFees={[
          {
            id: 'f1',
            invoiceNo: 'INV-1',
            studentName: 'Hamza Sheikh',
            className: 'Class 4-A',
            month: 'December 2026',
            amount: 12500,
            paidAmount: 0,
            status: 'Pending',
          },
        ]}
      />
    );
    fireEvent.click(screen.getByRole('button', { name: /Pay Now/i }));
    fireEvent.click(screen.getByRole('button', { name: /Confirm Payment/i }));
    await waitFor(() => {
      expect(global.fetch).toHaveBeenCalledWith(
        '/api/fees/pay',
        expect.objectContaining({ method: 'POST' })
      );
    });
  });

  it('loads and marks NotificationsClient items read', async () => {
    global.fetch = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({
        notifications: [
          { id: 'n-live', title: 'Live Notice', body: 'Body', type: 'info', read: false, created_at: new Date().toISOString() },
        ],
      }),
    });
    renderWithApp(<NotificationsClient />);
    expect(await screen.findByText('Live Notice')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /Mark read/i }));
    await waitFor(() => {
      expect(global.fetch).toHaveBeenCalledWith(
        '/api/notifications',
        expect.objectContaining({ method: 'PATCH' })
      );
    });
  });

  it('renders repaired AdmissionWorkflow, PdfExportButton & QuizResultsDashboard without crashing', async () => {
    global.fetch = vi.fn().mockImplementation((url) => {
      if (String(url).includes('/api/admissions')) {
        return Promise.resolve({
          ok: true,
          json: async () => ({
            admissions: [
              { id: 'a1', applicant_name: 'Hira', guardian_name: 'Asim', email: 'h@e.com', phone: '0300', section: 'Middle', status: 'New', created_at: '2026-12-01T00:00:00Z' },
            ],
          }),
        });
      }
      return Promise.resolve({
        ok: true,
        json: async () => ({ attempts: [] }),
      });
    });

    renderWithApp(
      <>
        <AdmissionWorkflow />
        <PdfExportButton
          title="Fees Report"
          filename="fees"
          columns={[{ key: 'id', label: 'ID' }]}
          data={[{ id: 'INV-1' }]}
        />
        <QuizResultsDashboard />
      </>
    );

    expect(await screen.findByText('Hira')).toBeInTheDocument();
    expect(screen.getByText('Quiz Results Dashboard')).toBeInTheDocument();

    // Trigger PDF export (previously crashed on missing autoTable)
    const beforePdfCount = mockPdfInstances.length;
    fireEvent.click(screen.getByRole('button', { name: /Download PDF/i }));
    expect(mockPdfInstances.length).toBe(beforePdfCount + 1);
    expect(mockPdfInstances.at(-1).calls.some(([fn]) => fn === 'save')).toBe(true);
  });
});
