import {
  Interview,
  PracticeCategory,
  PracticeTask,
  Quiz,
  ResumeData,
  StudySession,
} from '../types';
import { getCurrentWeekDays, parseLocalDate, toLocalDateString } from './date';

export const PRACTICE_CATEGORIES: PracticeCategory[] = [
  'DSA',
  'Programming',
  'Aptitude',
  'Reasoning',
  'Technical',
  'HR',
  'Communication',
  'Mock Interview',
];

export function calculateDaysRemaining(targetDateStr: string, referenceDate: Date = new Date()): number {
  const target = parseLocalDate(targetDateStr);
  if (Number.isNaN(target.getTime())) return 0;
  const today = new Date(
    referenceDate.getFullYear(),
    referenceDate.getMonth(),
    referenceDate.getDate()
  );
  const diffMs = target.getTime() - today.getTime();
  return Math.round(diffMs / (1000 * 60 * 60 * 24));
}

export function formatDaysRemainingLabel(days: number): string {
  if (days === 0) return 'Today';
  if (days === 1) return 'Tomorrow';
  if (days > 1) return `In ${days} days`;
  if (days === -1) return '1 day ago';
  return `${Math.abs(days)} days ago`;
}

export function calculateWeeklyStudyHours(
  sessions: StudySession[],
  referenceDate: Date = new Date()
): {
  completedHours: number;
  plannedHours: number;
  dailyBreakdown: Array<{ day: string; date: string; hours: number; planned: number; isToday: boolean }>;
} {
  const weekDays = getCurrentWeekDays(referenceDate);
  const weekDateSet = new Set(weekDays.map((d) => d.date));

  let completedHours = 0;
  let plannedHours = 0;

  const dailyBreakdown = weekDays.map((dayObj) => {
    const daySessions = sessions.filter((s) => s.date === dayObj.date);
    const dayCompleted = daySessions.reduce(
      (sum, s) => sum + (s.completed ? Number(s.actualHours) || 0 : 0),
      0
    );
    const dayPlanned = daySessions.reduce((sum, s) => sum + (Number(s.plannedHours) || 0), 0);

    return {
      day: dayObj.dayShort,
      date: dayObj.date,
      hours: Number(dayCompleted.toFixed(1)),
      planned: Number(dayPlanned.toFixed(1)),
      isToday: dayObj.isToday,
    };
  });

  for (const s of sessions) {
    if (weekDateSet.has(s.date)) {
      plannedHours += Number(s.plannedHours) || 0;
      if (s.completed) {
        completedHours += Number(s.actualHours) || 0;
      }
    }
  }

  return {
    completedHours: Number(completedHours.toFixed(1)),
    plannedHours: Number(plannedHours.toFixed(1)),
    dailyBreakdown,
  };
}

export function calculateCompletionPercent(completed: number, total: number): number {
  if (total <= 0) return 0;
  return Math.min(100, Math.round((completed / total) * 100));
}

export function calculateQuizStats(quizzes: Quiz[]): {
  completedCount: number;
  pendingCount: number;
  averagePct: number;
  highestPct: number;
  history: Array<{ name: string; date: string; scorePct: number; obtained: number; total: number }>;
} {
  const completedQuizzes = quizzes
    .filter((q) => q.completed && q.totalMarks > 0)
    .sort((a, b) => a.date.localeCompare(b.date));

  const pendingCount = quizzes.filter((q) => !q.completed).length;

  if (completedQuizzes.length === 0) {
    return {
      completedCount: 0,
      pendingCount,
      averagePct: 0,
      highestPct: 0,
      history: [],
    };
  }

  const scores = completedQuizzes.map((q) => ({
    name: q.name,
    date: q.date,
    scorePct: Math.round((q.obtainedMarks / q.totalMarks) * 100),
    obtained: q.obtainedMarks,
    total: q.totalMarks,
  }));

  const sumPct = scores.reduce((acc, s) => acc + s.scorePct, 0);
  const highestPct = Math.max(...scores.map((s) => s.scorePct));

  return {
    completedCount: completedQuizzes.length,
    pendingCount,
    averagePct: Math.round(sumPct / scores.length),
    highestPct,
    history: scores,
  };
}

export function calculatePracticeStats(
  tasks: PracticeTask[],
  referenceDate: Date = new Date()
): {
  total: number;
  completed: number;
  pending: number;
  overdue: number;
  completionPct: number;
  totalHours: number;
  categoryBreakdown: Array<{ name: string; value: number; completed: number }>;
} {
  const todayStr = toLocalDateString(referenceDate);
  const total = tasks.length;
  const completed = tasks.filter((t) => t.completed).length;
  const pending = tasks.filter((t) => !t.completed).length;
  const overdue = tasks.filter((t) => !t.completed && t.deadline < todayStr).length;
  const totalHours = Number(
    tasks.reduce((sum, t) => sum + (Number(t.hours) || 0), 0).toFixed(1)
  );

  const categoryMap = new Map<PracticeCategory, { value: number; completed: number }>();
  for (const cat of PRACTICE_CATEGORIES) {
    categoryMap.set(cat, { value: 0, completed: 0 });
  }
  for (const task of tasks) {
    const prev = categoryMap.get(task.category) ?? { value: 0, completed: 0 };
    categoryMap.set(task.category, {
      value: prev.value + 1,
      completed: prev.completed + (task.completed ? 1 : 0),
    });
  }

  const categoryBreakdown = Array.from(categoryMap.entries())
    .filter(([, counts]) => counts.value > 0)
    .map(([name, counts]) => ({
      name,
      value: counts.value,
      completed: counts.completed,
    }));

  return {
    total,
    completed,
    pending,
    overdue,
    completionPct: calculateCompletionPercent(completed, total),
    totalHours,
    categoryBreakdown,
  };
}

export interface ResumeChecklistStatus {
  id: string;
  label: string;
  completed: boolean;
  isManual: boolean;
  manualKey?: keyof ResumeData['checklist'];
}

export function calculateResumeChecklist(resume: ResumeData): {
  items: ResumeChecklistStatus[];
  completedCount: number;
  totalCount: number;
  completionPct: number;
} {
  const hasBasicPersonal =
    Boolean(resume.personal.fullName.trim()) &&
    Boolean(resume.personal.email.trim()) &&
    Boolean(resume.personal.phone.trim());
  const hasLinks =
    Boolean(resume.personal.linkedin.trim()) || Boolean(resume.personal.github.trim());
  const hasSummary = resume.personal.summary.trim().length >= 30;
  const hasEducation =
    resume.education.length > 0 &&
    resume.education.some((e) => e.institution.trim() && e.degree.trim());
  const hasSkills = resume.skills.length >= 5;
  const hasProjects =
    resume.projects.length > 0 &&
    resume.projects.some((p) => p.name.trim() && p.description.trim());
  const hasCertifications =
    resume.certifications.length > 0 &&
    resume.certifications.some((c) => c.name.trim());

  const items: ResumeChecklistStatus[] = [
    {
      id: 'personal-contact',
      label: 'Full name, email & phone added',
      completed: hasBasicPersonal,
      isManual: false,
    },
    {
      id: 'profile-links',
      label: 'LinkedIn or GitHub profile linked',
      completed: hasLinks,
      isManual: false,
    },
    {
      id: 'summary',
      label: 'Target role summary written (30+ chars)',
      completed: hasSummary,
      isManual: false,
    },
    {
      id: 'education',
      label: 'Education degree & institution listed',
      completed: hasEducation,
      isManual: false,
    },
    {
      id: 'skills',
      label: 'At least 5 core technical skills added',
      completed: hasSkills,
      isManual: false,
    },
    {
      id: 'projects',
      label: 'At least 1 project with description',
      completed: hasProjects,
      isManual: false,
    },
    {
      id: 'certifications',
      label: 'Certifications or achievements included',
      completed: hasCertifications,
      isManual: false,
    },
    {
      id: 'quantifiedImpact',
      label: 'Project bullet points include metrics/impact',
      completed: Boolean(resume.checklist.quantifiedImpact),
      isManual: true,
      manualKey: 'quantifiedImpact',
    },
    {
      id: 'tailoredKeywords',
      label: 'Tailored keywords for target role',
      completed: Boolean(resume.checklist.tailoredKeywords),
      isManual: true,
      manualKey: 'tailoredKeywords',
    },
    {
      id: 'proofread',
      label: 'Proofread formatting & spelling before export',
      completed: Boolean(resume.checklist.proofread),
      isManual: true,
      manualKey: 'proofread',
    },
  ];

  const completedCount = items.filter((i) => i.completed).length;
  const totalCount = items.length;

  return {
    items,
    completedCount,
    totalCount,
    completionPct: calculateCompletionPercent(completedCount, totalCount),
  };
}

export function getUpcomingInterviews(
  interviews: Interview[],
  referenceDate: Date = new Date()
): Interview[] {
  const todayStr = toLocalDateString(referenceDate);
  return interviews
    .filter(
      (i) =>
        i.date >= todayStr &&
        i.status !== 'Rejected' &&
        i.status !== 'Selected'
    )
    .sort((a, b) => {
      const dateCmp = a.date.localeCompare(b.date);
      if (dateCmp !== 0) return dateCmp;
      return a.time.localeCompare(b.time);
    });
}
