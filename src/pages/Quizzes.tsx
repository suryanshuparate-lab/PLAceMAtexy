import React, { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  Award,
  CheckCircle2,
  ClipboardCheck,
  Pencil,
  Plus,
  Trash2,
  TrendingUp,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { Quiz } from '../types';
import { calculateQuizStats } from '../utils/calculations';
import { formatDisplayDate, formatShortDate, toLocalDateString } from '../utils/date';
import {
  generateId,
  isNonNegativeNumber,
  isPositiveNumber,
  isValidDateString,
} from '../utils/validation';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { ConfirmDialog } from '../components/ui/ConfirmDialog';
import { EmptyState } from '../components/ui/EmptyState';
import { Modal } from '../components/ui/Modal';

interface QuizFormState {
  name: string;
  subject: string;
  date: string;
  totalMarks: string;
  obtainedMarks: string;
  completed: boolean;
}

const emptyQuizForm = (): QuizFormState => ({
  name: '',
  subject: '',
  date: toLocalDateString(),
  totalMarks: '50',
  obtainedMarks: '0',
  completed: false,
});

export function Quizzes() {
  const { data, updateData, showToast } = useApp();
  const [searchParams, setSearchParams] = useSearchParams();

  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<QuizFormState>(emptyQuizForm);
  const [errors, setErrors] = useState<Partial<Record<keyof QuizFormState, string>>>({});
  const [deleteTarget, setDeleteTarget] = useState<Quiz | null>(null);

  useEffect(() => {
    if (searchParams.get('add') === '1') {
      setEditingId(null);
      setForm(emptyQuizForm());
      setErrors({});
      setModalOpen(true);
      setSearchParams({}, { replace: true });
    }
  }, [searchParams, setSearchParams]);

  const stats = useMemo(() => calculateQuizStats(data.quizzes), [data.quizzes]);
  const sortedQuizzes = useMemo(
    () => [...data.quizzes].sort((a, b) => b.date.localeCompare(a.date)),
    [data.quizzes]
  );

  const openAddModal = () => {
    setEditingId(null);
    setForm(emptyQuizForm());
    setErrors({});
    setModalOpen(true);
  };

  const openEditModal = (quiz: Quiz) => {
    setEditingId(quiz.id);
    setForm({
      name: quiz.name,
      subject: quiz.subject,
      date: quiz.date,
      totalMarks: String(quiz.totalMarks),
      obtainedMarks: String(quiz.obtainedMarks),
      completed: quiz.completed,
    });
    setErrors({});
    setModalOpen(true);
  };

  const validate = (): boolean => {
    const next: Partial<Record<keyof QuizFormState, string>> = {};
    if (!form.name.trim()) next.name = 'Quiz name is required';
    if (!form.subject.trim()) next.subject = 'Subject is required';
    if (!isValidDateString(form.date)) next.date = 'Valid date is required';
    if (!isPositiveNumber(form.totalMarks)) {
      next.totalMarks = 'Total marks must be greater than 0';
    }
    if (!isNonNegativeNumber(form.obtainedMarks)) {
      next.obtainedMarks = 'Obtained marks cannot be negative';
    } else if (
      isPositiveNumber(form.totalMarks) &&
      Number(form.obtainedMarks) > Number(form.totalMarks)
    ) {
      next.obtainedMarks = 'Obtained marks cannot exceed total marks';
    }

    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) {
      showToast('Please fix validation errors', 'error');
      return;
    }

    const totalMarks = Number(form.totalMarks);
    const obtainedMarks = form.completed ? Number(form.obtainedMarks) : 0;

    if (editingId) {
      updateData((prev) => ({
        ...prev,
        quizzes: prev.quizzes.map((q) =>
          q.id === editingId
            ? {
                ...q,
                name: form.name.trim(),
                subject: form.subject.trim(),
                date: form.date,
                totalMarks,
                obtainedMarks,
                completed: form.completed,
              }
            : q
        ),
      }));
      showToast('Quiz updated');
    } else {
      const created: Quiz = {
        id: generateId('quiz'),
        name: form.name.trim(),
        subject: form.subject.trim(),
        date: form.date,
        totalMarks,
        obtainedMarks,
        completed: form.completed,
      };
      updateData((prev) => ({
        ...prev,
        quizzes: [created, ...prev.quizzes],
      }));
      showToast('Quiz added');
    }

    setModalOpen(false);
  };

  const handleDelete = (quiz: Quiz) => {
    updateData((prev) => ({
      ...prev,
      quizzes: prev.quizzes.filter((q) => q.id !== quiz.id),
    }));
    showToast('Quiz deleted');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h2 className="text-lg font-semibold text-slate-900">Mock Quizzes & Tests</h2>
          <p className="text-sm text-slate-500">
            Track scheduled assessments, record marks, and monitor score trends
          </p>
        </div>
        <Button onClick={openAddModal}>
          <Plus className="w-4 h-4" />
          Add Quiz
        </Button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Card>
          <div className="flex items-start justify-between">
            <div>
              <p className="text-xs font-medium text-slate-500">Average Score</p>
              <p className="text-2xl font-bold text-slate-900 mt-1 tabular-nums">
                {stats.averagePct}%
              </p>
            </div>
            <div className="p-2 rounded-lg bg-indigo-50 text-indigo-600">
              <TrendingUp className="w-4 h-4" />
            </div>
          </div>
          <p className="text-xs text-slate-500 mt-2 tabular-nums">
            Across {stats.completedCount} completed quiz{stats.completedCount === 1 ? '' : 'zes'}
          </p>
        </Card>

        <Card>
          <div className="flex items-start justify-between">
            <div>
              <p className="text-xs font-medium text-slate-500">Highest Score</p>
              <p className="text-2xl font-bold text-slate-900 mt-1 tabular-nums">
                {stats.highestPct}%
              </p>
            </div>
            <div className="p-2 rounded-lg bg-emerald-50 text-emerald-600">
              <Award className="w-4 h-4" />
            </div>
          </div>
          <p className="text-xs text-slate-500 mt-2">Personal best percentage</p>
        </Card>

        <Card>
          <div className="flex items-start justify-between">
            <div>
              <p className="text-xs font-medium text-slate-500">Pending Quizzes</p>
              <p className="text-2xl font-bold text-slate-900 mt-1 tabular-nums">
                {stats.pendingCount}
              </p>
            </div>
            <div className="p-2 rounded-lg bg-amber-50 text-amber-600">
              <ClipboardCheck className="w-4 h-4" />
            </div>
          </div>
          <p className="text-xs text-slate-500 mt-2">Scheduled & awaiting score</p>
        </Card>
      </div>

      {/* Score History Chart */}
      <Card>
        <div className="mb-4">
          <h3 className="text-sm font-semibold text-slate-900">Score History</h3>
          <p className="text-xs text-slate-500 mt-0.5">
            Percentage scores across completed mock tests
          </p>
        </div>

        {stats.history.length === 0 ? (
          <EmptyState
            icon={<TrendingUp className="w-5 h-5" />}
            title="No completed quiz scores yet"
            description="Complete a quiz and record your marks to see your score progression chart."
          />
        ) : (
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart
                data={stats.history.map((h) => ({
                  ...h,
                  shortDate: formatShortDate(h.date),
                }))}
                margin={{ top: 8, right: 16, left: -16, bottom: 0 }}
              >
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" />
                <XAxis
                  dataKey="shortDate"
                  tick={{ fill: '#64748B', fontSize: 12 }}
                  axisLine={{ stroke: '#E2E8F0' }}
                  tickLine={false}
                />
                <YAxis
                  domain={[0, 100]}
                  unit="%"
                  tick={{ fill: '#64748B', fontSize: 12 }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip
                  contentStyle={{
                    borderRadius: '10px',
                    border: '1px solid #E2E8F0',
                    fontSize: '12px',
                  }}
                  formatter={(value: unknown, _name: unknown, props: { payload?: { obtained?: number; total?: number; name?: string } }) => [
                    `${value}% (${props?.payload?.obtained ?? 0}/${props?.payload?.total ?? 0})`,
                    props?.payload?.name ?? 'Score',
                  ]}
                />
                <Line
                  type="monotone"
                  dataKey="scorePct"
                  stroke="#4F46E5"
                  strokeWidth={2.5}
                  dot={{ r: 4, fill: '#4F46E5', strokeWidth: 2, stroke: '#FFFFFF' }}
                  activeDot={{ r: 6 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        )}
      </Card>

      {/* Quiz List */}
      <Card>
        <h3 className="text-sm font-semibold text-slate-900 mb-3">All Quizzes</h3>
        {sortedQuizzes.length === 0 ? (
          <EmptyState
            icon={<ClipboardCheck className="w-5 h-5" />}
            title="No quizzes added"
            description="Add upcoming mock tests or record past quiz scores."
            actionLabel="Add First Quiz"
            onAction={openAddModal}
          />
        ) : (
          <div className="divide-y divide-slate-100">
            {sortedQuizzes.map((quiz) => {
              const pct =
                quiz.completed && quiz.totalMarks > 0
                  ? Math.round((quiz.obtainedMarks / quiz.totalMarks) * 100)
                  : null;
              return (
                <div
                  key={quiz.id}
                  className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div className="space-y-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="text-sm font-semibold text-slate-900">{quiz.name}</p>
                      <Badge
                        tone={
                          !quiz.completed
                            ? 'orange'
                            : (pct ?? 0) >= 75
                            ? 'green'
                            : (pct ?? 0) >= 50
                            ? 'indigo'
                            : 'red'
                        }
                      >
                        {quiz.completed ? `${pct}% Score` : 'Pending'}
                      </Badge>
                    </div>
                    <p className="text-xs text-slate-500 tabular-nums">
                      {quiz.subject} · {formatDisplayDate(quiz.date)} ·{' '}
                      {quiz.completed
                        ? `${quiz.obtainedMarks} / ${quiz.totalMarks} marks`
                        : `Total ${quiz.totalMarks} marks`}
                    </p>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    {!quiz.completed && (
                      <Button
                        variant="secondary"
                        size="sm"
                        onClick={() => openEditModal({ ...quiz, completed: true })}
                      >
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                        Log Score
                      </Button>
                    )}
                    <Button variant="secondary" size="sm" onClick={() => openEditModal(quiz)}>
                      <Pencil className="w-3.5 h-3.5" />
                      Edit
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => setDeleteTarget(quiz)}
                      className="text-red-600 hover:text-red-700 hover:bg-red-50"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      Delete
                    </Button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </Card>

      {/* Add/Edit Modal */}
      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingId ? 'Edit Quiz' : 'Add Quiz'}
        subtitle="Enter quiz details and obtained marks (must not exceed total marks)"
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">
              Quiz Name <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              placeholder="e.g., DSA Mock Test #4"
              className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
            {errors.name && <p className="text-xs text-red-600 mt-1">{errors.name}</p>}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Subject <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                value={form.subject}
                onChange={(e) => setForm({ ...form, subject: e.target.value })}
                placeholder="e.g., DSA / OS / Aptitude"
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
              {errors.subject && <p className="text-xs text-red-600 mt-1">{errors.subject}</p>}
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Date <span className="text-red-500">*</span>
              </label>
              <input
                type="date"
                value={form.date}
                onChange={(e) => setForm({ ...form, date: e.target.value })}
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
              {errors.date && <p className="text-xs text-red-600 mt-1">{errors.date}</p>}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Total Marks <span className="text-red-500">*</span>
              </label>
              <input
                type="number"
                min="1"
                value={form.totalMarks}
                onChange={(e) => setForm({ ...form, totalMarks: e.target.value })}
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg tabular-nums focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
              {errors.totalMarks && (
                <p className="text-xs text-red-600 mt-1">{errors.totalMarks}</p>
              )}
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Obtained Marks
              </label>
              <input
                type="number"
                min="0"
                value={form.obtainedMarks}
                disabled={!form.completed}
                onChange={(e) => setForm({ ...form, obtainedMarks: e.target.value })}
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg tabular-nums disabled:bg-slate-100 disabled:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
              {errors.obtainedMarks && (
                <p className="text-xs text-red-600 mt-1">{errors.obtainedMarks}</p>
              )}
            </div>
          </div>

          <label className="flex items-center gap-2.5 text-sm text-slate-700 cursor-pointer">
            <input
              type="checkbox"
              checked={form.completed}
              onChange={(e) => setForm({ ...form, completed: e.target.checked })}
              className="w-4 h-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
            />
            Quiz completed (enter obtained marks)
          </label>

          <div className="flex items-center justify-end gap-2.5 pt-2">
            <Button variant="secondary" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit">{editingId ? 'Save Changes' : 'Add Quiz'}</Button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={() => {
          if (deleteTarget) handleDelete(deleteTarget);
        }}
        title="Delete Quiz"
        message={`Remove "${deleteTarget?.name ?? ''}" from your quiz history?`}
      />
    </div>
  );
}
