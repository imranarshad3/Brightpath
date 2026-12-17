/**
 * Public school contact details.
 *
 * Configure real values through NEXT_PUBLIC_SCHOOL_* environment variables.
 * Nothing is invented at build time: any field left unset is simply not shown.
 */
export const SCHOOL_CONTACT = {
  email: (process.env.NEXT_PUBLIC_SCHOOL_EMAIL || '').trim(),
  phone: (process.env.NEXT_PUBLIC_SCHOOL_PHONE || '').trim(),
  address: (process.env.NEXT_PUBLIC_SCHOOL_ADDRESS || '').trim(),
  addressUr: (process.env.NEXT_PUBLIC_SCHOOL_ADDRESS_UR || '').trim(),
  hours: (process.env.NEXT_PUBLIC_SCHOOL_HOURS || '').trim(),
  hoursUr: (process.env.NEXT_PUBLIC_SCHOOL_HOURS_UR || '').trim(),
};

export function hasSchoolContact() {
  return Boolean(SCHOOL_CONTACT.email || SCHOOL_CONTACT.phone || SCHOOL_CONTACT.address);
}

/**
 * Academic session label derived from the current date (April–March cycle).
 */
export function currentAcademicYear(date = new Date()) {
  const year = date.getFullYear();
  const start = date.getMonth() >= 3 ? year : year - 1;
  return `${start}–${start + 1}`;
}
