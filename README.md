# BrightPath School & LMS — Next.js + React

A complete school website + LMS built with **Next.js 14 (App Router) + React 18**, plain CSS (no Tailwind, no heavy dependencies), in the bright modern pastel-purple / white style of the BrightPath mockups.

> **Note on Vite:** Next.js does **not** use Vite — it uses its own bundler (Turbopack in dev, Webpack in production builds). So this project is Next.js + React, which is what gives you real separate routes/pages, server components, and `npm run build`. Do not try to force Vite into Next.js.

## Run it

```bash
npm install
npm run dev
```

Then open **http://localhost:3000**

Production:

```bash
npm run build
npm start
```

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
| `/student/primary` | Student Dashboard — Primary, Ali (Class 1–5) |
| `/student/middle` | Student Dashboard — Middle, Sara (Class 6–8) |
| `/student/secondary` | Student Dashboard — Secondary, Ahmed (Class 9–10) |
| `/teacher/attendance` | Teacher — Mark Attendance (interactive) |
| `/parent` | Parent Portal |
| `/courses` | Our Courses (Primary / Middle / Secondary filter) |
| `/courses/[subject]` | Single course page, e.g. `/courses/mathematics` |
| `/quiz` | Mathematics Quiz (interactive, timer + score) |
| `/rewards` | My Rewards & Badges |
| `/profile` | My Profile + Settings |

## Interactive pages (`'use client'`)

- **Quiz** — 5 questions, selectable answers, live 15:00 timer, score at the end.
- **Teacher Attendance** — P / A / L buttons per student, live Present / Absent / Late counts, Save Attendance toast.
- **Courses** — filter by Primary / Middle / Secondary.

All other pages are React Server Components.

## Structure

```
app/
  layout.js          Root layout + Poppins font + Header/Footer
  globals.css        Full design system (pastel purple)
  page.js            Homepage
  about/  academics/  admissions/  classes/  lms/
  gallery/  notices/  results/  fees/  contact/
  login/  register/  admin/  parent/
  student/primary|middle|secondary/
  teacher/attendance/  courses/  courses/[subject]/
  quiz/  rewards/  profile/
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

- Phone: +92 300 1234567
- Email: info@brightpath.edu.pk
- Address: 123 Education Road, Lahore, Pakistan
# Brightpath
