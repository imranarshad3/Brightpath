import 'server-only';
import { supabaseAdmin } from '@/lib/supabase/admin';

const DEFAULT_CLASS = {
  Primary: 'Class 4-A',
  Middle: 'Class 7-A',
  Secondary: 'Class 10-A',
};

const DAY_KEYS = [1, 2, 3, 4, 5];

function buildRows(slots) {
  const byTime = new Map();
  for (const slot of slots) {
    const time = String(slot.start_time).slice(0, 5);
    if (!byTime.has(time)) byTime.set(time, ['', '', '', '', '']);
    byTime.get(time)[slot.day - 1] = slot.subject;
  }
  return [...byTime.entries()]
    .sort((a, b) => a[0].localeCompare(b[0]))
    .map(([time, cells]) => ({ time, cells }));
}

export async function getTimetableData(profile) {
  const db = supabaseAdmin();

  const classFor = { ...DEFAULT_CLASS };
  if (profile.class_name && classFor[profile.section ? profile.section[0].toUpperCase() + profile.section.slice(1) : '']) {
    const key = profile.section[0].toUpperCase() + profile.section.slice(1);
    classFor[key] = profile.class_name;
  }

  const [classSlotsRes, teacherSlotsRes] = await Promise.all([
    db
      .from('timetable_slots')
      .select('class_name, day, start_time, subject')
      .in('class_name', Object.values(classFor))
      .in('day', DAY_KEYS),
    profile.role === 'teacher'
      ? db
          .from('timetable_slots')
          .select('class_name, day, start_time, subject')
          .eq('teacher_id', profile.id)
          .in('day', DAY_KEYS)
      : Promise.resolve({ data: [], error: null }),
  ]);

  if (classSlotsRes.error) throw classSlotsRes.error;
  if (teacherSlotsRes.error) throw teacherSlotsRes.error;

  const allClassSlots = classSlotsRes.data || [];
  const timetables = {};

  for (const [view, className] of Object.entries(classFor)) {
    timetables[view] = {
      label: `${view} (${className})`,
      className,
      rows: buildRows(allClassSlots.filter((s) => s.class_name === className)),
    };
  }

  timetables.Teacher = {
    label: profile.role === 'teacher' ? `${profile.full_name || 'Teacher'} — schedule` : 'Teacher (Mathematics)',
    className: null,
    rows: buildRows(teacherSlotsRes.data || []),
  };

  return {
    timetables,
    defaultView: profile.section
      ? profile.section[0].toUpperCase() + profile.section.slice(1)
      : 'Middle',
  };
}
