# BrightPath School & LMS — Next.js + React

A complete school website + LMS built with **Next.js 15 (App Router) + React 18**, plain CSS (no Tailwind, no heavy dependencies), in the bright modern pastel-purple / white style of the BrightPath mockups.

> **Note on Vite:** Next.js does **not** use Vite — it uses its own bundler (Turbopack in dev, Webpack in production builds). So this project is Next.js + React, which is what gives you real separate routes/pages, server components, and `npm run build`. Do not try to force Vite into Next.js.

## Run it

```bash
npm install
npm run dev
```

Create `.env.local` from `.env.example` (Supabase + Clerk keys), then open **http://localhost:3000**

Production:

```bash
npm run build
npm start
```

## Database

Apply `supabase/schema.sql`, then the migrations in `supabase/migrations/`, in the Supabase SQL editor (the project has no direct Postgres credentials).

Seed a full demo campus (idempotent — safe to re-run):

```bash
npm run seed
```

## Tests

```bash
npm test        # vitest: 51 unit + component tests
npx next lint   # eslint
```

## Portals

Public marketing pages are open. Dashboards require Clerk sign-in and are role-gated server-side (`lib/portal.js` + `lib/permissions.js`):

| Role | Home |
| --- | --- |
| Admin | `/admin` |
| Principal | `/principal` |
| Accountant | `/accountant` |
| Teacher | `/teacher` |
| Student | `/student/primary`, `/student/middle`, `/student/secondary` |
| Parent | `/parent` |

## Routes (one real page per route)

| Route | Page |
|---|---|
| `/` | Homepage — Bright Future Starts Here! |
| `/about` | About BrightPath School |
| `/academics` | Our Academics |
| `/admissions` | Admissions |
| `/classes` | Our Classes (Play Group – Class 10) |
| `/lms` | Our Learning Management System |
| `/gallery` | Our Gallery |
| `/notices` | Notice Board |
| `/results` | Results |
| `/fees` | Fees Management |
| `/contact` | Contact Us |
| `/login` | Login |
| `/register` | Register / Create Account |
| `/admin` | Admin Dashboard |
| `/principal` | Principal Dashboard |
| `/accountant` | Accountant Dashboard (fees & challans) |
| `/teacher` | Teacher Dashboard |
| `/teacher/attendance` | Teacher — Mark Attendance (interactive) |
| `/timetable` | Class Timetable |
| `/parent` | Parent Portal |
| `/student/primary` | Student Dashboard — Primary, Ali (Class 1–5) |
| `/student/middle` | Student Dashboard — Middle, Sara (Class 6–8) |
| `/student/secondary` | Student Dashboard — Secondary, Ahmed (Class 9–10) |
| `/student/attendance` | Student — My Attendance |
| `/courses` | Our Courses (Primary / Middle / Secondary filter) |
| `/courses/[subject]` | Single course page, e.g. `/courses/mathematics` |
| `/quiz` | Mathematics Quiz (interactive, timer + score) |
| `/rewards` | My Rewards & Badges |
| `/profile` | My Profile + Settings |

## Interactive pages (`'use client'`)

- **Quiz** — per-section question banks, selectable answers, live 15:00 timer that auto-finishes, score at the end.
- **Teacher Attendance** — P / A / L buttons per student, live Present / Absent / Late counts, Save Attendance toast.
- **Courses** — filter by Primary / Middle / Secondary, and honours the header search (`/courses?q=…`).
- **Role portals** — admin, principal, accountant, teacher, parent and student dashboards all read/write the shared app state.

All other pages are React Server Components.

## Demo data & state

There is no backend: authentication is a client-side role switcher and every mutation
(students, fees, notices, homework, lectures) is persisted in `localStorage` under
`brightpath_app_state_v1`. Clearing site data resets the demo to its seeded values.

## Lint

```bash
npm run lint
```

ESLint runs with `eslint-config-next` (`next/core-web-vitals`).

## Structure

```
app/
  layout.js          Root layout + Poppins font + Header/Footer
  globals.css        Full design system (pastel purple)
  page.js            Homepage
  about/  academics/  admissions/  classes/  lms/
  gallery/  notices/  results/  fees/  contact/
  login/  register/  profile/  admin/  principal/  accountant/
  teacher/  teacher/attendance/  parent/  timetable/
  student/primary|middle|secondary/  student/attendance/
  courses/  courses/[subject]/  quiz/  rewards/
  error.js  not-found.js  robots.js  sitemap.js
components/
  Header.js  Footer.js  Sidebar.js  StudentSidebar.js
  SectionCards.js  CourseCard.js  StatCard.js
```

## Design

- Purple: `#7C5CFF` / `#8B5CF6` / `#A78BFA`
- Lavender backgrounds: `#F3F0FF` / `#EDE9FE`
- Headings: navy `#1E1B4B`
- Cards: white, 20px radius, soft shadow
- Font: Poppins (Google Fonts, system fallback)

## Contact (from the mockups)

- Public contact details are configured with `NEXT_PUBLIC_SCHOOL_EMAIL`, `NEXT_PUBLIC_SCHOOL_PHONE`, `NEXT_PUBLIC_SCHOOL_ADDRESS`, `NEXT_PUBLIC_SCHOOL_ADDRESS_UR`, `NEXT_PUBLIC_SCHOOL_HOURS`, and `NEXT_PUBLIC_SCHOOL_HOURS_UR` (see `.env.example`). Unset fields are not shown.
