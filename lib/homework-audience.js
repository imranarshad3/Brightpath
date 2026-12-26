import { sectionLabel } from './auth';

export function matchesHomeworkAudience(homework, profile) {
  return Boolean(
    homework &&
    (homework.section === 'All' || homework.section === sectionLabel(profile.section)) &&
    (!homework.class_name || homework.class_name === profile.class_name)
  );
}
