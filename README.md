# PlaceMate – Placement Preparation Tracker

PlaceMate is a client-side campus placement preparation tracker built with React, Vite, Tailwind CSS, and Recharts. All data is persisted locally in the browser via `localStorage` with zero external database dependencies.

## Features

- **Dashboard**: Real-time preparation overview calculated from stored data—weekly study hours vs. target, upcoming interview countdown, pending quizzes, practice completion %, weekly study bar chart, practice category pie chart, today's action items, and quick-add shortcuts.
- **Interviews**: Track placement drives and rounds (`Applied`, `Shortlisted`, `Assessment`, `Technical`, `HR`, `Selected`, `Rejected`) with search, status filtering, date sorting, days-remaining countdowns, and urgent highlights for interviews within 3 days.
- **Study Planner**: Configure a weekly study hour target, track completed vs. remaining hours, log sessions across a Monday–Sunday calendar view with today highlighted, and toggle completion status.
- **Quizzes**: Record mock test and quiz scores (`obtained <= total` validation), view average and highest scores, and inspect score progression via a line chart.
- **Practice Tracker**: Manage tasks across 8 placement categories (`DSA`, `Programming`, `Aptitude`, `Reasoning`, `Technical`, `HR`, `Communication`, `Mock Interview`) with difficulty levels, deadlines, overdue tracking, and filtering.
- **Resume Builder & Print Export**: Structured editor for personal info, education, skills, projects, and certifications paired with a dynamic 10-point readiness checklist, live preview, and print-ready `@media print` layout for **Save as PDF**.
- **Notifications**: Auto-generated reminders for interviews within 3 days, upcoming quizzes, overdue practice tasks, incomplete resumes, and behind-pace weekly study goals, with read/unread state and **Mark all read**.
- **Settings**: Edit student profile and weekly study target, or restore the initial relative demo dataset via **Reset Demo Data**.

## Tech Stack

- **Framework**: React 19 + Vite + TypeScript
- **Routing**: React Router (`HashRouter`)
- **Styling**: Tailwind CSS v4 (`@tailwindcss/vite`)
- **Charts**: Recharts
- **Icons**: Lucide React
- **Persistence**: Browser `localStorage` (`src/utils/storage.ts`, `src/hooks/useLocalStorage.ts`)

## Project Structure

```text
src/
├── components/
│   ├── ui/               # Reusable Card, Button, Modal, ConfirmDialog, Badge, ProgressBar, EmptyState, Toast
│   ├── ErrorBoundary.tsx # Runtime error fallback
│   └── Layout.tsx        # Collapsible sidebar, mobile drawer, top bar, notifications dropdown
├── context/
│   └── AppContext.tsx    # App state, notifications, and toast provider
├── hooks/
│   └── useLocalStorage.ts
├── pages/
│   ├── Dashboard.tsx
│   ├── Interviews.tsx
│   ├── StudyPlanner.tsx
│   ├── Quizzes.tsx
│   ├── PracticeTracker.tsx
│   ├── Resume.tsx
│   └── Settings.tsx
├── utils/
│   ├── calculations.ts   # Pure functions for countdowns, weekly hours, and completion %
│   ├── date.ts           # Timezone-safe local date & Mon–Sun week helpers
│   ├── demoData.ts       # First-launch relative demo dataset
│   ├── notifications.ts  # Auto-generated reminders from stored data
│   ├── storage.ts        # getData, saveData, resetData
│   └── validation.ts     # Date, URL, email, and numeric validators
├── App.tsx
├── index.css
├── main.tsx
└── types.ts
```

## Getting Started

```bash
# Install dependencies
npm install

# Start development server (port 3000)
npm run dev

# Type-check
npm run lint

# Build for production
npm run build
```

## Data Persistence

On first launch, PlaceMate seeds sample interviews, study sessions, quizzes, practice tasks, and a sample resume relative to the current local date under the `localStorage` key `placemate_tracker_data_v1`. You can reset back to the sample data anytime from **Settings → Reset Demo Data**.
