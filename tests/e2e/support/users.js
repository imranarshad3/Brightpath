/**
 * Static identity registry for the hermetic Playwright harness.
 * Shared by Edge middleware, server components, API routes and the client
 * Clerk shim. No secrets and no real user data.
 */

export const E2E_COOKIE = 'bp_e2e_user';

export const E2E_USERS = {
  admin: {
    key: 'admin',
    clerkId: 'e2e:admin',
    profileId: 'e2e-admin-1',
    role: 'admin',
    section: null,
    className: null,
    fullName: 'Ayesha Malik',
    firstName: 'Ayesha',
    lastName: 'Malik',
    email: 'admin@brightpath.test',
    phone: '+92 300 0000001',
  },
  principal: {
    key: 'principal',
    clerkId: 'e2e:principal',
    profileId: 'e2e-principal-1',
    role: 'principal',
    section: null,
    className: null,
    fullName: 'Tariq Mahmood',
    firstName: 'Tariq',
    lastName: 'Mahmood',
    email: 'principal@brightpath.test',
    phone: '+92 300 0000002',
  },
  accountant: {
    key: 'accountant',
    clerkId: 'e2e:accountant',
    profileId: 'e2e-accountant-1',
    role: 'accountant',
    section: null,
    className: null,
    fullName: 'Nadia Akram',
    firstName: 'Nadia',
    lastName: 'Akram',
    email: 'accountant@brightpath.test',
    phone: '+92 300 0000003',
  },
  teacher1: {
    key: 'teacher1',
    clerkId: 'e2e:teacher1',
    profileId: 'e2e-teacher-1',
    role: 'teacher',
    section: null,
    className: null,
    fullName: 'Hina Tariq',
    firstName: 'Hina',
    lastName: 'Tariq',
    email: 'hina.tariq@brightpath.test',
    phone: '+92 300 0000004',
  },
  teacher2: {
    key: 'teacher2',
    clerkId: 'e2e:teacher2',
    profileId: 'e2e-teacher-2',
    role: 'teacher',
    section: null,
    className: null,
    fullName: 'Bilal Mahmood',
    firstName: 'Bilal',
    lastName: 'Mahmood',
    email: 'bilal.mahmood@brightpath.test',
    phone: '+92 300 0000005',
  },
  teacher3: {
    key: 'teacher3',
    clerkId: 'e2e:teacher3',
    profileId: 'e2e-teacher-3',
    role: 'teacher',
    section: null,
    className: null,
    fullName: 'Farah Naz',
    firstName: 'Farah',
    lastName: 'Naz',
    email: 'farah.naz@brightpath.test',
    phone: '+92 300 0000006',
  },
  parent1: {
    key: 'parent1',
    clerkId: 'e2e:parent1',
    profileId: 'e2e-parent-1',
    role: 'parent',
    section: null,
    className: null,
    fullName: 'Rashid Raza',
    firstName: 'Rashid',
    lastName: 'Raza',
    email: 'rashid.raza@brightpath.test',
    phone: '+92 300 0000007',
  },
  parent2: {
    key: 'parent2',
    clerkId: 'e2e:parent2',
    profileId: 'e2e-parent-2',
    role: 'parent',
    section: null,
    className: null,
    fullName: 'Ayesha Khan',
    firstName: 'Ayesha',
    lastName: 'Khan',
    email: 'ayesha.khan@brightpath.test',
    phone: '+92 300 0000008',
  },
  student1: {
    key: 'student1',
    clerkId: 'e2e:student1',
    profileId: 'e2e-student-1',
    role: 'student',
    section: 'primary',
    className: 'Class 4-A',
    fullName: 'Ali Raza',
    firstName: 'Ali',
    lastName: 'Raza',
    email: 'ali.raza@brightpath.test',
    phone: '+92 300 0000009',
  },
  student2: {
    key: 'student2',
    clerkId: 'e2e:student2',
    profileId: 'e2e-student-2',
    role: 'student',
    section: 'middle',
    className: 'Class 7-A',
    fullName: 'Sara Khan',
    firstName: 'Sara',
    lastName: 'Khan',
    email: 'sara.khan@brightpath.test',
    phone: '+92 300 0000010',
  },
  student3: {
    key: 'student3',
    clerkId: 'e2e:student3',
    profileId: 'e2e-student-3',
    role: 'student',
    section: 'secondary',
    className: 'Class 10-A',
    fullName: 'Ahmed Raza',
    firstName: 'Ahmed',
    lastName: 'Raza',
    email: 'ahmed.raza@brightpath.test',
    phone: '+92 300 0000011',
  },
};

const BY_KEY = new Map(Object.values(E2E_USERS).map((user) => [user.key, user]));
const BY_CLERK_ID = new Map(Object.values(E2E_USERS).map((user) => [user.clerkId, user]));

export function getUserByKey(key) {
  if (!key) return null;
  return BY_KEY.get(String(key)) || BY_CLERK_ID.get(String(key)) || null;
}

/** Convert a registry user to the shape Clerk exposes to app code. */
export function toClerkUser(user) {
  if (!user) return null;
  return {
    id: user.clerkId,
    firstName: user.firstName,
    lastName: user.lastName,
    fullName: user.fullName,
    username: null,
    primaryEmailAddress: { emailAddress: user.email },
    emailAddresses: [{ emailAddress: user.email, id: `email_${user.key}` }],
    imageUrl: '',
    publicMetadata: {
      role: user.role,
      ...(user.section ? { section: user.section } : {}),
      ...(user.className ? { class_name: user.className } : {}),
    },
  };
}

/** Non-login fixture profiles that populate rosters and portals. */
export const EXTRA_PROFILES = [
  {
    id: 'e2e-student-4',
    clerk_user_id: 'fixture:student4',
    role: 'student',
    full_name: 'Hamza Ahmed',
    email: 'hamza.ahmed@brightpath.test',
    phone: '+92 300 0000012',
    section: 'primary',
    class_name: 'Class 4-A',
  },
  {
    id: 'e2e-student-5',
    clerk_user_id: 'fixture:student5',
    role: 'student',
    full_name: 'Bilal Hassan',
    email: 'bilal.hassan@brightpath.test',
    phone: '+92 300 0000013',
    section: 'middle',
    class_name: 'Class 7-A',
  },
  {
    id: 'e2e-student-6',
    clerk_user_id: 'fixture:student6',
    role: 'student',
    full_name: 'Maryam Nawaz',
    email: 'maryam.nawaz@brightpath.test',
    phone: '+92 300 0000014',
    section: 'secondary',
    class_name: 'Class 10-A',
  },
];
