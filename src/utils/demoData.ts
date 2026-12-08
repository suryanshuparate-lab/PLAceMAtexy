import { AppData } from '../types';
import { addDays, getCurrentWeekDays, toLocalDateString } from './date';

export function createDemoData(): AppData {
  const today = toLocalDateString();
  const weekDays = getCurrentWeekDays();
  const mondayDate = weekDays[0]?.date ?? today;
  const wednesdayDate = weekDays[2]?.date ?? today;
  const fridayDate = weekDays[4]?.date ?? today;

  return {
    settings: {
      name: 'Aarav Sharma',
      college: 'National Institute of Technology',
      branch: 'Computer Science & Engineering',
      graduationYear: 2027,
      targetRole: 'Software Development Engineer',
      weeklyTargetHours: 20,
    },
    interviews: [
      {
        id: 'int-1',
        company: 'Razorpay',
        role: 'Software Engineer I',
        date: addDays(today, 2),
        time: '11:00',
        round: 'Technical Round 1 (DSA & System Design)',
        status: 'Technical',
        notes: 'Revise LRU Cache, rate limiter design, and project architecture.',
      },
      {
        id: 'int-2',
        company: 'Atlassian',
        role: 'SDE Intern',
        date: addDays(today, 5),
        time: '15:30',
        round: 'Online Coding Assessment',
        status: 'Assessment',
        notes: '90-minute HackerRank test: focus on graphs, greedy, and clean code.',
      },
      {
        id: 'int-3',
        company: 'Flipkart',
        role: 'Software Development Engineer',
        date: addDays(today, 11),
        time: '10:00',
        round: 'Hiring Manager & HR Discussion',
        status: 'Shortlisted',
        notes: 'Prepare STAR examples for ownership, debugging, and team conflict.',
      },
    ],
    studySessions: [
      {
        id: 'stu-1',
        topic: 'Dynamic Programming — Knapsack & LIS Patterns',
        date: mondayDate,
        startTime: '18:00',
        plannedHours: 3,
        actualHours: 3.5,
        completed: true,
      },
      {
        id: 'stu-2',
        topic: 'DBMS Normalization, Indexing & Transactions',
        date: wednesdayDate,
        startTime: '19:30',
        plannedHours: 2.5,
        actualHours: 2.5,
        completed: true,
      },
      {
        id: 'stu-3',
        topic: 'Operating Systems: Deadlocks & Virtual Memory',
        date: today,
        startTime: '17:00',
        plannedHours: 2,
        actualHours: 2,
        completed: true,
      },
      {
        id: 'stu-4',
        topic: 'System Design: URL Shortener & Caching',
        date: fridayDate === today ? addDays(today, 1) : fridayDate,
        startTime: '20:00',
        plannedHours: 2.5,
        actualHours: 0,
        completed: false,
      },
    ],
    quizzes: [
      {
        id: 'quiz-1',
        name: 'DSA Trees & Graphs Mock #1',
        subject: 'DSA',
        date: addDays(today, -6),
        totalMarks: 50,
        obtainedMarks: 38,
        completed: true,
      },
      {
        id: 'quiz-2',
        name: 'Core CS: OS, DBMS & CN Sprint',
        subject: 'Technical',
        date: addDays(today, -2),
        totalMarks: 40,
        obtainedMarks: 34,
        completed: true,
      },
      {
        id: 'quiz-3',
        name: 'Full Campus Placement Mock #3',
        subject: 'Aptitude & Coding',
        date: addDays(today, 2),
        totalMarks: 60,
        obtainedMarks: 0,
        completed: false,
      },
    ],
    practiceTasks: [
      {
        id: 'prac-1',
        title: 'Solve 12 Graph Traversal & Shortest Path Problems',
        category: 'DSA',
        difficulty: 'Hard',
        deadline: today,
        hours: 4,
        completed: false,
      },
      {
        id: 'prac-2',
        title: 'Review SQL Window Functions & Query Tuning',
        category: 'Technical',
        difficulty: 'Medium',
        deadline: addDays(today, -1),
        hours: 2,
        completed: false,
      },
      {
        id: 'prac-3',
        title: 'Quantitative Aptitude: Probability & Permutations',
        category: 'Aptitude',
        difficulty: 'Easy',
        deadline: addDays(today, -3),
        hours: 1.5,
        completed: true,
      },
      {
        id: 'prac-4',
        title: 'Draft 6 STAR Behavioral Stories for HR Round',
        category: 'HR',
        difficulty: 'Medium',
        deadline: addDays(today, 3),
        hours: 1.5,
        completed: true,
      },
      {
        id: 'prac-5',
        title: '45-Minute Peer Mock Coding Interview',
        category: 'Mock Interview',
        difficulty: 'Hard',
        deadline: addDays(today, 4),
        hours: 2,
        completed: false,
      },
    ],
    resume: {
      personal: {
        fullName: 'Aarav Sharma',
        email: 'aarav.sharma@student.edu',
        phone: '+91 98765 43210',
        location: 'Bengaluru, India',
        linkedin: 'https://linkedin.com/in/aarav-sharma',
        github: 'https://github.com/aaravsharma',
        portfolio: 'https://aaravsharma.dev',
        summary:
          'Final-year Computer Science undergraduate with strong foundations in data structures, backend APIs, and React web applications. Solved 400+ algorithmic problems and built full-stack projects focused on reliability and clean architecture.',
      },
      education: [
        {
          id: 'edu-1',
          institution: 'National Institute of Technology',
          degree: 'B.Tech in Computer Science & Engineering',
          year: '2023 – 2027',
          gpa: '8.92 / 10.0',
        },
      ],
      skills: [
        'C++',
        'TypeScript',
        'React',
        'Node.js',
        'SQL',
        'Data Structures & Algorithms',
        'Git',
        'Docker',
      ],
      projects: [
        {
          id: 'proj-1',
          name: 'CodePulse — Real-Time Contest Tracker',
          techStack: 'React, Node.js, PostgreSQL, Redis',
          link: 'https://github.com/aaravsharma/codepulse',
          description:
            'Built a coding contest aggregator serving 1,200+ students with automated reminder scheduling and sub-100ms leaderboard caching using Redis.',
        },
        {
          id: 'proj-2',
          name: 'CampusBus Live Telemetry',
          techStack: 'TypeScript, Express, WebSockets',
          link: 'https://github.com/aaravsharma/campusbus',
          description:
            'Designed a real-time shuttle tracking dashboard with ETA estimation and low-bandwidth mobile support for campus commuters.',
        },
      ],
      certifications: [
        {
          id: 'cert-1',
          name: 'AWS Certified Cloud Practitioner',
          issuer: 'Amazon Web Services',
          year: '2026',
        },
      ],
      checklist: {
        quantifiedImpact: true,
        tailoredKeywords: true,
        proofread: false,
      },
    },
    readNotificationIds: [],
  };
}
