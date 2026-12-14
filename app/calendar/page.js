import { supabaseAdmin } from '@/lib/supabase/admin';
import AcademicCalendar from '@/components/AcademicCalendar';

export const dynamic = 'force-dynamic';

export const metadata = {
  title: 'Academic Calendar — BrightPath School & LMS',
  description: 'Term dates, examinations, holidays and school events for the 2026 session.',
};

export default async function CalendarPage() {
  let events = [];

  try {
    const db = supabaseAdmin();
    const { data } = await db
      .from('academic_events')
      .select('*')
      .order('event_date', { ascending: true });
    events = data || [];
  } catch (err) {
    // The demo calendar still renders if Supabase is unreachable.
    console.error('GET /calendar', err);
  }

  return (
    <div className="container page">
      <AcademicCalendar initialEvents={events} />
    </div>
  );
}
