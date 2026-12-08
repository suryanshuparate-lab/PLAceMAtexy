import { useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  ArrowRight,
  BookOpen,
  Briefcase,
  CalendarClock,
  CheckCircle2,
  Circle,
  ClipboardCheck,
  FileText,
  ListChecks,
  Plus,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import {
  calculateCompletionPercent,
  calculateDaysRemaining,
  calculatePracticeStats,
  calculateQuizStats,
  calculateResumeChecklist,
  calculateWeeklyStudyHours,
  formatDaysRemainingLabel,
  getUpcomingInterviews,
} from '../utils/calculations';
import { formatDisplayDate, formatTime12h, toLocalDateString } from '../utils/date';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { EmptyState } from '../components/ui/EmptyState';
import { ProgressBar } from '../components/ui/ProgressBar';

const PIE_COLORS = [
  '#4F46E5', // Indigo 600
  '#0EA5E9', // Sky 500
  '#10B981', // Emerald 500
  '#F59E0B', // Amber 500
  '#8B5CF6', // Violet 500
  '#EC4899', // Pink 500
  '#14B8A6', // Teal 500
  '#64748B', // Slate 500
];

export function Dashboard() {
  const { data, updateData, showToast } = useApp();
  const navigate = useNavigate();
  const todayStr = toLocalDateString();

  const weeklyStudy = useMemo(
    () => calculateWeeklyStudyHours(data.studySessions),
    [data.studySessions]
  );
  const weeklyTarget = data.settings.weeklyTargetHours || 0;
  const studyPct = calculateCompletionPercent(weeklyStudy.completedHours, weeklyTarget);

  const upcomingInterviews = useMemo(
    () => getUpcomingInterviews(data.interviews),
    [data.interviews]
  );
  const nextInterview = upcomingInterviews[0] ?? null;
  const nextInterviewDays = nextInterview ? calculateDaysRemaining(nextInterview.date) : null;

  const quizStats = useMemo(() => calculateQuizStats(data.quizzes), [data.quizzes]);
  const practiceStats = useMemo(
    () => calculatePracticeStats(data.practiceTasks),
    [data.practiceTasks]
  );
  const resumeChecklist = useMemo(
    () => calculateResumeChecklist(data.resume),
    [data.resume]
  );

  const todaysStudySessions = useMemo(
    () => data.studySessions.filter((s) => s.date === todayStr),
    [data.studySessions, todayStr]
  );

  const todaysAndOverdueTasks = useMemo(
    () =>
      data.practiceTasks
        .filter((t) => t.deadline <= todayStr)
        .sort((a, b) => Number(a.completed) - Number(b.completed) || a.deadline.localeCompare(b.deadline)),
    [data.practiceTasks, todayStr]
  );

  const toggleStudySession = (id: string) => {
    updateData((prev) => ({
      ...prev,
      studySessions: prev.studySessions.map((s) => {
        if (s.id !== id) return s;
        const nextCompleted = !s.completed;
        return {
          ...s,
          completed: nextCompleted,
          actualHours: nextCompleted && s.actualHours === 0 ? s.plannedHours : s.actualHours,
        };
      }),
    }));
    showToast('Study session updated');
  };

  const togglePracticeTask = (id: string) => {
    updateData((prev) => ({
      ...prev,
      practiceTasks: prev.practiceTasks.map((t) =>
        t.id === id ? { ...t, completed: !t.completed } : t
      ),
    }));
    showToast('Practice task updated');
  };

  return (
    <div className="space-y-6">
      {/* Greeting & Quick Actions */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h2 className="text-xl font-semibold text-slate-900">
            Welcome back, {data.settings.name || 'Student'}
          </h2>
          <p className="text-sm text-slate-500 mt-0.5">
            {data.settings.targetRole} · {data.settings.college} · Class of{' '}
            <span className="tabular-nums">{data.settings.graduationYear}</span>
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button size="sm" onClick={() => navigate('/interviews?add=1')}>
            <Plus className="w-3.5 h-3.5" />
            Interview
          </Button>
          <Button variant="secondary" size="sm" onClick={() => navigate('/study?add=1')}>
            <Plus className="w-3.5 h-3.5" />
            Study Session
          </Button>
          <Button variant="secondary" size="sm" onClick={() => navigate('/quizzes?add=1')}>
            <Plus className="w-3.5 h-3.5" />
            Quiz
          </Button>
          <Button variant="secondary" size="sm" onClick={() => navigate('/practice?add=1')}>
            <Plus className="w-3.5 h-3.5" />
            Practice Task
          </Button>
        </div>
      </div>

      {/* Top 4 KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <Card>
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-xs font-medium text-slate-500">Study Hours This Week</p>
              <p className="text-2xl font-bold text-slate-900 mt-1 tabular-nums">
                {weeklyStudy.completedHours}h{' '}
                <span className="text-sm font-medium text-slate-400">/ {weeklyTarget}h</span>
              </p>
            </div>
            <div className="p-2 rounded-lg bg-indigo-50 text-indigo-600">
              <BookOpen className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3">
            <ProgressBar
              value={studyPct}
              tone={studyPct >= 80 ? 'green' : studyPct >= 40 ? 'indigo' : 'orange'}
              size="sm"
              showLabel
            />
          </div>
        </Card>

        <Card>
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-xs font-medium text-slate-500">Upcoming Interviews</p>
              <p className="text-2xl font-bold text-slate-900 mt-1 tabular-nums">
                {upcomingInterviews.length}
              </p>
            </div>
            <div className="p-2 rounded-lg bg-amber-50 text-amber-600">
              <Briefcase className="w-4 h-4" />
            </div>
          </div>
          <p className="text-xs text-slate-500 mt-3 truncate">
            {nextInterview
              ? `Next: ${nextInterview.company} (${formatDaysRemainingLabel(nextInterviewDays ?? 0)})`
              : 'No active upcoming interviews'}
          </p>
        </Card>

        <Card>
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-xs font-medium text-slate-500">Pending Quizzes</p>
              <p className="text-2xl font-bold text-slate-900 mt-1 tabular-nums">
                {quizStats.pendingCount}
              </p>
            </div>
            <div className="p-2 rounded-lg bg-emerald-50 text-emerald-600">
              <ClipboardCheck className="w-4 h-4" />
            </div>
          </div>
          <p className="text-xs text-slate-500 mt-3 tabular-nums">
            {quizStats.completedCount > 0
              ? `Avg score: ${quizStats.averagePct}% across ${quizStats.completedCount} quiz${
                  quizStats.completedCount > 1 ? 'zes' : ''
                }`
              : 'No completed quizzes yet'}
          </p>
        </Card>

        <Card>
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-xs font-medium text-slate-500">Practice & Resume</p>
              <p className="text-2xl font-bold text-slate-900 mt-1 tabular-nums">
                {practiceStats.completionPct}%{' '}
                <span className="text-sm font-medium text-slate-400">
                  · {resumeChecklist.completionPct}% CV
                </span>
              </p>
            </div>
            <div className="p-2 rounded-lg bg-slate-100 text-slate-700">
              <ListChecks className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3 flex items-center justify-between text-xs text-slate-500 tabular-nums">
            <span>
              {practiceStats.completed}/{practiceStats.total} tasks done
            </span>
            {practiceStats.overdue > 0 ? (
              <span className="text-red-600 font-medium">{practiceStats.overdue} overdue</span>
            ) : (
              <span className="text-emerald-600 font-medium">On track</span>
            )}
          </div>
        </Card>
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <Card className="lg:col-span-2">
          <div className="flex items-center justify-between gap-3 mb-4">
            <div>
              <h3 className="text-sm font-semibold text-slate-900">Weekly Study Hours</h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Completed hours logged Monday through Sunday
              </p>
            </div>
            <Button variant="ghost" size="sm" onClick={() => navigate('/study')}>
              Open Planner
              <ArrowRight className="w-3.5 h-3.5" />
            </Button>
          </div>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={weeklyStudy.dailyBreakdown}
                margin={{ top: 8, right: 8, left: -16, bottom: 0 }}
              >
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" />
                <XAxis
                  dataKey="day"
                  tick={{ fill: '#64748B', fontSize: 12 }}
                  axisLine={{ stroke: '#E2E8F0' }}
                  tickLine={false}
                />
                <YAxis
                  tick={{ fill: '#64748B', fontSize: 12 }}
                  axisLine={false}
                  tickLine={false}
                  unit="h"
                />
                <Tooltip
                  cursor={{ fill: '#F1F5F9' }}
                  contentStyle={{
                    borderRadius: '10px',
                    border: '1px solid #E2E8F0',
                    fontSize: '12px',
                  }}
                  formatter={(value: unknown, name: unknown) => [
                    `${value} hrs`,
                    name === 'hours' ? 'Completed' : 'Planned',
                  ]}
                />
                <Bar dataKey="planned" name="planned" fill="#E2E8F0" radius={[6, 6, 0, 0]} />
                <Bar dataKey="hours" name="hours" fill="#4F46E5" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card>
          <div className="flex items-center justify-between gap-3 mb-4">
            <div>
              <h3 className="text-sm font-semibold text-slate-900">Practice Categories</h3>
              <p className="text-xs text-slate-500 mt-0.5">Distribution across topics</p>
            </div>
            <Button variant="ghost" size="sm" onClick={() => navigate('/practice')}>
              View All
              <ArrowRight className="w-3.5 h-3.5" />
            </Button>
          </div>

          {practiceStats.categoryBreakdown.length === 0 ? (
            <EmptyState
              icon={<ListChecks className="w-5 h-5" />}
              title="No practice tasks"
              description="Add tasks to visualize category distribution."
              actionLabel="Add Task"
              onAction={() => navigate('/practice?add=1')}
            />
          ) : (
            <div className="flex flex-col">
              <div className="h-48 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={practiceStats.categoryBreakdown}
                      dataKey="value"
                      nameKey="name"
                      cx="50%"
                      cy="50%"
                      innerRadius={44}
                      outerRadius={72}
                      paddingAngle={2}
                    >
                      {practiceStats.categoryBreakdown.map((entry, idx) => (
                        <Cell
                          key={entry.name}
                          fill={PIE_COLORS[idx % PIE_COLORS.length]}
                        />
                      ))}
                    </Pie>
                    <Tooltip
                      contentStyle={{
                        borderRadius: '10px',
                        border: '1px solid #E2E8F0',
                        fontSize: '12px',
                      }}
                      formatter={(value: unknown) => [`${value} task(s)`, 'Count']}
                    />
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <div className="grid grid-cols-2 gap-x-3 gap-y-1.5 mt-2">
                {practiceStats.categoryBreakdown.map((item, idx) => (
                  <div
                    key={item.name}
                    className="flex items-center justify-between text-xs text-slate-600"
                  >
                    <span className="flex items-center gap-1.5 truncate">
                      <span
                        className="w-2.5 h-2.5 rounded-xs shrink-0"
                        style={{ backgroundColor: PIE_COLORS[idx % PIE_COLORS.length] }}
                      />
                      <span className="truncate">{item.name}</span>
                    </span>
                    <span className="font-medium text-slate-900 tabular-nums ml-1">
                      {item.value}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </Card>
      </div>

      {/* Bottom Row: Next Interview Countdown & Today's Tasks */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <Card>
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-semibold text-slate-900">Next Interview Countdown</h3>
            <Button variant="ghost" size="sm" onClick={() => navigate('/interviews')}>
              All Interviews
            </Button>
          </div>

          {nextInterview ? (
            <div className="space-y-4">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-lg font-bold text-slate-900 truncate">
                    {nextInterview.company}
                  </p>
                  <p className="text-sm text-slate-600 truncate">{nextInterview.role}</p>
                </div>
                <Badge
                  tone={
                    (nextInterviewDays ?? 99) <= 3
                      ? 'red'
                      : 'indigo'
                  }
                >
                  {formatDaysRemainingLabel(nextInterviewDays ?? 0)}
                </Badge>
              </div>

              <div className="pt-3 border-t border-slate-100 space-y-2 text-xs text-slate-600">
                <div className="flex items-center justify-between">
                  <span className="text-slate-500">Round</span>
                  <span className="font-medium text-slate-900 text-right truncate max-w-[60%]">
                    {nextInterview.round}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-slate-500">Schedule</span>
                  <span className="font-medium text-slate-900 tabular-nums">
                    {formatDisplayDate(nextInterview.date)} · {formatTime12h(nextInterview.time)}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-slate-500">Status</span>
                  <span className="font-medium text-slate-900">{nextInterview.status}</span>
                </div>
              </div>

              {nextInterview.notes && (
                <p className="text-xs text-slate-500 bg-slate-50 rounded-lg p-3 leading-relaxed">
                  {nextInterview.notes}
                </p>
              )}

              <div className="pt-1 flex items-center justify-between text-xs text-slate-500">
                <span className="flex items-center gap-1.5">
                  <FileText className="w-3.5 h-3.5 text-slate-400" />
                  Resume readiness: <strong className="text-slate-900 tabular-nums">{resumeChecklist.completionPct}%</strong>
                </span>
                <button
                  type="button"
                  onClick={() => navigate('/resume')}
                  className="text-indigo-600 hover:text-indigo-700 font-medium cursor-pointer"
                >
                  Review CV
                </button>
              </div>
            </div>
          ) : (
            <EmptyState
              icon={<CalendarClock className="w-5 h-5" />}
              title="No upcoming interviews"
              description="Add your upcoming drives or interviews to track countdowns."
              actionLabel="Add Interview"
              onAction={() => navigate('/interviews?add=1')}
            />
          )}
        </Card>

        <Card className="lg:col-span-2">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-sm font-semibold text-slate-900">Today&apos;s Action Items</h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Study sessions for today and due or overdue practice tasks
              </p>
            </div>
            <span className="text-xs font-medium text-slate-500 tabular-nums">
              {todaysStudySessions.length + todaysAndOverdueTasks.length} item(s)
            </span>
          </div>

          {todaysStudySessions.length === 0 && todaysAndOverdueTasks.length === 0 ? (
            <EmptyState
              icon={<CheckCircle2 className="w-5 h-5" />}
              title="Nothing scheduled for today"
              description="Plan a study session or add a practice task to keep momentum."
              actionLabel="Add Study Session"
              onAction={() => navigate('/study?add=1')}
            />
          ) : (
            <div className="divide-y divide-slate-100">
              {todaysStudySessions.map((session) => (
                <div
                  key={session.id}
                  className="py-3 flex items-center justify-between gap-3"
                >
                  <button
                    type="button"
                    onClick={() => toggleStudySession(session.id)}
                    className="flex items-start gap-3 text-left min-w-0 flex-1 cursor-pointer group"
                  >
                    {session.completed ? (
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 mt-0.5 shrink-0" />
                    ) : (
                      <Circle className="w-4 h-4 text-slate-300 group-hover:text-indigo-500 mt-0.5 shrink-0" />
                    )}
                    <div className="min-w-0">
                      <p
                        className={`text-sm font-medium truncate ${
                          session.completed ? 'line-through text-slate-400' : 'text-slate-900'
                        }`}
                      >
                        {session.topic}
                      </p>
                      <p className="text-xs text-slate-500 mt-0.5 tabular-nums">
                        Study Session · {formatTime12h(session.startTime)} · {session.plannedHours}h planned
                      </p>
                    </div>
                  </button>
                  <Badge tone={session.completed ? 'green' : 'indigo'}>
                    {session.completed ? 'Done' : 'Today'}
                  </Badge>
                </div>
              ))}

              {todaysAndOverdueTasks.map((task) => {
                const isOverdue = !task.completed && task.deadline < todayStr;
                return (
                  <div
                    key={task.id}
                    className="py-3 flex items-center justify-between gap-3"
                  >
                    <button
                      type="button"
                      onClick={() => togglePracticeTask(task.id)}
                      className="flex items-start gap-3 text-left min-w-0 flex-1 cursor-pointer group"
                    >
                      {task.completed ? (
                        <CheckCircle2 className="w-4 h-4 text-emerald-600 mt-0.5 shrink-0" />
                      ) : (
                        <Circle className="w-4 h-4 text-slate-300 group-hover:text-indigo-500 mt-0.5 shrink-0" />
                      )}
                      <div className="min-w-0">
                        <p
                          className={`text-sm font-medium truncate ${
                            task.completed ? 'line-through text-slate-400' : 'text-slate-900'
                          }`}
                        >
                          {task.title}
                        </p>
                        <p className="text-xs text-slate-500 mt-0.5 tabular-nums">
                          {task.category} · {task.difficulty} · {task.hours}h · Due{' '}
                          {formatDisplayDate(task.deadline)}
                        </p>
                      </div>
                    </button>
                    <Badge
                      tone={
                        task.completed ? 'green' : isOverdue ? 'red' : 'orange'
                      }
                    >
                      {task.completed ? 'Completed' : isOverdue ? 'Overdue' : 'Due Today'}
                    </Badge>
                  </div>
                );
              })}
            </div>
          )}
        </Card>
      </div>
    </div>
  );
}
