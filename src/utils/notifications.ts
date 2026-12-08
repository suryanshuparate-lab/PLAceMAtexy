import { AppData, AppNotification } from '../types';
import {
  calculateDaysRemaining,
  calculatePracticeStats,
  calculateResumeChecklist,
  calculateWeeklyStudyHours,
} from './calculations';
import { getCurrentWeekDays } from './date';

export function generateNotifications(
  data: AppData,
  referenceDate: Date = new Date()
): AppNotification[] {
  const readSet = new Set(data.readNotificationIds);
  const notifications: AppNotification[] = [];

  // 1. Interviews within 3 days
  for (const interview of data.interviews) {
    if (interview.status === 'Rejected' || interview.status === 'Selected') continue;
    const days = calculateDaysRemaining(interview.date, referenceDate);
    if (days >= 0 && days <= 3) {
      const id = `notif-interview-${interview.id}-${interview.date}`;
      notifications.push({
        id,
        type: 'interview',
        severity: days <= 1 ? 'urgent' : 'warning',
        title: `${interview.company} interview ${days === 0 ? 'today' : days === 1 ? 'tomorrow' : `in ${days} days`}`,
        message: `${interview.round} · ${interview.role}`,
        link: '/interviews',
        read: readSet.has(id),
      });
    }
  }

  // 2. Quizzes coming up within 3 days
  for (const quiz of data.quizzes) {
    if (quiz.completed) continue;
    const days = calculateDaysRemaining(quiz.date, referenceDate);
    if (days >= 0 && days <= 3) {
      const id = `notif-quiz-${quiz.id}-${quiz.date}`;
      notifications.push({
        id,
        type: 'quiz',
        severity: days === 0 ? 'urgent' : 'warning',
        title: `Upcoming quiz: ${quiz.name}`,
        message: `${quiz.subject} · ${days === 0 ? 'Scheduled today' : `In ${days} day${days > 1 ? 's' : ''}`}`,
        link: '/quizzes',
        read: readSet.has(id),
      });
    }
  }

  // 3. Overdue practice tasks
  const practiceStats = calculatePracticeStats(data.practiceTasks, referenceDate);
  if (practiceStats.overdue > 0) {
    const id = `notif-practice-overdue-${practiceStats.overdue}`;
    notifications.push({
      id,
      type: 'practice',
      severity: 'urgent',
      title: `${practiceStats.overdue} overdue practice task${practiceStats.overdue > 1 ? 's' : ''}`,
      message: 'Review pending deadlines in Practice Tracker',
      link: '/practice',
      read: readSet.has(id),
    });
  }

  // 4. Incomplete resume
  const resumeStatus = calculateResumeChecklist(data.resume);
  if (resumeStatus.completionPct < 100) {
    const id = `notif-resume-incomplete-${resumeStatus.completionPct}`;
    notifications.push({
      id,
      type: 'resume',
      severity: 'info',
      title: `Resume is ${resumeStatus.completionPct}% complete`,
      message: `${resumeStatus.totalCount - resumeStatus.completedCount} checklist item${
        resumeStatus.totalCount - resumeStatus.completedCount > 1 ? 's' : ''
      } remaining before export`,
      link: '/resume',
      read: readSet.has(id),
    });
  }

  // 5. Weekly study target behind
  const weekDays = getCurrentWeekDays(referenceDate);
  const weekStart = weekDays[0]?.date ?? '';
  const todayIndex = weekDays.findIndex((d) => d.isToday); // 0 = Mon .. 6 = Sun
  const elapsedFraction = todayIndex >= 0 ? (todayIndex + 1) / 7 : 1;
  const weeklyTarget = data.settings.weeklyTargetHours || 0;
  const { completedHours } = calculateWeeklyStudyHours(data.studySessions, referenceDate);

  if (weeklyTarget > 0 && completedHours < weeklyTarget * elapsedFraction * 0.85) {
    const remaining = Math.max(0, Number((weeklyTarget - completedHours).toFixed(1)));
    const id = `notif-study-behind-${weekStart}`;
    notifications.push({
      id,
      type: 'study',
      severity: 'warning',
      title: 'Weekly study target behind pace',
      message: `${completedHours}h logged of ${weeklyTarget}h goal · ${remaining}h remaining`,
      link: '/study',
      read: readSet.has(id),
    });
  }

  return notifications;
}
