import { getCurrentProfile } from '../../../lib/auth';
import { supabaseAdmin } from '../../../lib/supabase/admin';

export async function getServerProps() {
  const profile = await getCurrentProfile();
  let events = [];
  if (profile) {
    const db = supabaseAdmin();
    const { data } = await db
      .from('academic_events')
      .select('*')
      .order('event_date', { ascending: true });
    events = data || [];
  }
  return { props: { profile, events } };
}

export default function CalendarPage({ profile, events }) {
  return (
    <div className="container page">
      <h1>Academic Calendar</h1>
      <p>View and manage school events, exams, holidays, and important dates.</p>
    </div>
  );
}
