import { AppData } from '../types';
import { createDemoData } from './demoData';

const STORAGE_KEY = 'placemate_tracker_data_v1';

export function getData(): AppData {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      const initial = createDemoData();
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(initial));
      return initial;
    }
    const parsed = JSON.parse(raw) as Partial<AppData>;
    const fallback = createDemoData();

    return {
      interviews: Array.isArray(parsed.interviews) ? parsed.interviews : fallback.interviews,
      studySessions: Array.isArray(parsed.studySessions)
        ? parsed.studySessions
        : fallback.studySessions,
      quizzes: Array.isArray(parsed.quizzes) ? parsed.quizzes : fallback.quizzes,
      practiceTasks: Array.isArray(parsed.practiceTasks)
        ? parsed.practiceTasks
        : fallback.practiceTasks,
      resume: parsed.resume
        ? {
            ...fallback.resume,
            ...parsed.resume,
            personal: { ...fallback.resume.personal, ...(parsed.resume.personal || {}) },
            education: Array.isArray(parsed.resume.education)
              ? parsed.resume.education
              : fallback.resume.education,
            skills: Array.isArray(parsed.resume.skills)
              ? parsed.resume.skills
              : fallback.resume.skills,
            projects: Array.isArray(parsed.resume.projects)
              ? parsed.resume.projects
              : fallback.resume.projects,
            certifications: Array.isArray(parsed.resume.certifications)
              ? parsed.resume.certifications
              : fallback.resume.certifications,
            checklist: { ...fallback.resume.checklist, ...(parsed.resume.checklist || {}) },
          }
        : fallback.resume,
      settings: parsed.settings ? { ...fallback.settings, ...parsed.settings } : fallback.settings,
      readNotificationIds: Array.isArray(parsed.readNotificationIds)
        ? parsed.readNotificationIds
        : [],
    };
  } catch {
    const fresh = createDemoData();
    saveData(fresh);
    return fresh;
  }
}

export function saveData(data: AppData): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch {
    // Ignore storage quota errors gracefully
  }
}

export function resetData(): AppData {
  const demo = createDemoData();
  saveData(demo);
  return demo;
}

export { STORAGE_KEY };
