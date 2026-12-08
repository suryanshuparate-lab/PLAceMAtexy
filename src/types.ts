export type InterviewStatus =
  | 'Applied'
  | 'Shortlisted'
  | 'Assessment'
  | 'Technical'
  | 'HR'
  | 'Selected'
  | 'Rejected';

export interface Interview {
  id: string;
  company: string;
  role: string;
  date: string; // YYYY-MM-DD
  time: string; // HH:mm
  round: string;
  status: InterviewStatus;
  notes: string;
}

export interface StudySession {
  id: string;
  topic: string;
  date: string; // YYYY-MM-DD
  startTime: string; // HH:mm
  plannedHours: number;
  actualHours: number;
  completed: boolean;
}

export interface Quiz {
  id: string;
  name: string;
  subject: string;
  date: string; // YYYY-MM-DD
  totalMarks: number;
  obtainedMarks: number;
  completed: boolean;
}

export type PracticeCategory =
  | 'DSA'
  | 'Programming'
  | 'Aptitude'
  | 'Reasoning'
  | 'Technical'
  | 'HR'
  | 'Communication'
  | 'Mock Interview';

export type TaskDifficulty = 'Easy' | 'Medium' | 'Hard';

export interface PracticeTask {
  id: string;
  title: string;
  category: PracticeCategory;
  difficulty: TaskDifficulty;
  deadline: string; // YYYY-MM-DD
  hours: number;
  completed: boolean;
}

export interface ResumePersonal {
  fullName: string;
  email: string;
  phone: string;
  location: string;
  linkedin: string;
  github: string;
  portfolio: string;
  summary: string;
}

export interface ResumeEducation {
  id: string;
  institution: string;
  degree: string;
  year: string;
  gpa: string;
}

export interface ResumeProject {
  id: string;
  name: string;
  techStack: string;
  link: string;
  description: string;
}

export interface ResumeCertification {
  id: string;
  name: string;
  issuer: string;
  year: string;
}

export interface ResumeChecklist {
  quantifiedImpact: boolean;
  tailoredKeywords: boolean;
  proofread: boolean;
}

export interface ResumeData {
  personal: ResumePersonal;
  education: ResumeEducation[];
  skills: string[];
  projects: ResumeProject[];
  certifications: ResumeCertification[];
  checklist: ResumeChecklist;
}

export interface UserSettings {
  name: string;
  college: string;
  branch: string;
  graduationYear: number;
  targetRole: string;
  weeklyTargetHours: number;
}

export interface AppData {
  interviews: Interview[];
  studySessions: StudySession[];
  quizzes: Quiz[];
  practiceTasks: PracticeTask[];
  resume: ResumeData;
  settings: UserSettings;
  readNotificationIds: string[];
}

export interface AppNotification {
  id: string;
  type: 'interview' | 'quiz' | 'practice' | 'resume' | 'study';
  severity: 'urgent' | 'warning' | 'info';
  title: string;
  message: string;
  link: string;
  read: boolean;
}
