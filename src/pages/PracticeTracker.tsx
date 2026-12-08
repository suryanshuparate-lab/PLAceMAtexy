import React, { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  CheckCircle2,
  Circle,
  ListChecks,
  Pencil,
  Plus,
  Search,
  Trash2,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { PracticeCategory, PracticeTask, TaskDifficulty } from '../types';
import {
  calculateDaysRemaining,
  calculatePracticeStats,
  formatDaysRemainingLabel,
  PRACTICE_CATEGORIES,
} from '../utils/calculations';
import { formatDisplayDate, toLocalDateString } from '../utils/date';
import { generateId, isPositiveNumber, isValidDateString } from '../utils/validation';
import { Badge, BadgeTone } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { ConfirmDialog } from '../components/ui/ConfirmDialog';
import { EmptyState } from '../components/ui/EmptyState';
import { Modal } from '../components/ui/Modal';
import { ProgressBar } from '../components/ui/ProgressBar';

const DIFFICULTIES: TaskDifficulty[] = ['Easy', 'Medium', 'Hard'];

function getDifficultyTone(diff: TaskDifficulty): BadgeTone {
  if (diff === 'Hard') return 'red';
  if (diff === 'Medium') return 'orange';
  return 'green';
}

interface PracticeFormState {
  title: string;
  category: PracticeCategory;
  difficulty: TaskDifficulty;
  deadline: string;
  hours: string;
  completed: boolean;
}

const emptyPracticeForm = (): PracticeFormState => ({
  title: '',
  category: 'DSA',
  difficulty: 'Medium',
  deadline: toLocalDateString(),
  hours: '2',
  completed: false,
});

export function PracticeTracker() {
  const { data, updateData, showToast } = useApp();
  const [searchParams, setSearchParams] = useSearchParams();
  const todayStr = toLocalDateString();

  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<'All' | PracticeCategory>('All');
  const [statusFilter, setStatusFilter] = useState<'All' | 'Pending' | 'Completed' | 'Overdue'>(
    'All'
  );

  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<PracticeFormState>(emptyPracticeForm);
  const [errors, setErrors] = useState<Partial<Record<keyof PracticeFormState, string>>>({});
  const [deleteTarget, setDeleteTarget] = useState<PracticeTask | null>(null);

  useEffect(() => {
    if (searchParams.get('add') === '1') {
      setEditingId(null);
      setForm(emptyPracticeForm());
      setErrors({});
      setModalOpen(true);
      setSearchParams({}, { replace: true });
    }
  }, [searchParams, setSearchParams]);

  const stats = useMemo(
    () => calculatePracticeStats(data.practiceTasks),
    [data.practiceTasks]
  );

  const filteredTasks = useMemo(() => {
    const q = search.trim().toLowerCase();
    return data.practiceTasks
      .filter((task) => {
        if (categoryFilter !== 'All' && task.category !== categoryFilter) return false;
        const isOverdue = !task.completed && task.deadline < todayStr;
        if (statusFilter === 'Pending' && task.completed) return false;
        if (statusFilter === 'Completed' && !task.completed) return false;
        if (statusFilter === 'Overdue' && !isOverdue) return false;
        if (q && !task.title.toLowerCase().includes(q) && !task.category.toLowerCase().includes(q)) {
          return false;
        }
        return true;
      })
      .sort(
        (a, b) =>
          Number(a.completed) - Number(b.completed) || a.deadline.localeCompare(b.deadline)
      );
  }, [data.practiceTasks, search, categoryFilter, statusFilter, todayStr]);

  const openAddModal = () => {
    setEditingId(null);
    setForm(emptyPracticeForm());
    setErrors({});
    setModalOpen(true);
  };

  const openEditModal = (task: PracticeTask) => {
    setEditingId(task.id);
    setForm({
      title: task.title,
      category: task.category,
      difficulty: task.difficulty,
      deadline: task.deadline,
      hours: String(task.hours),
      completed: task.completed,
    });
    setErrors({});
    setModalOpen(true);
  };

  const validate = (): boolean => {
    const next: Partial<Record<keyof PracticeFormState, string>> = {};
    if (!form.title.trim()) next.title = 'Task title is required';
    if (!isValidDateString(form.deadline)) next.deadline = 'Valid deadline date is required';
    if (!isPositiveNumber(form.hours)) next.hours = 'Estimated hours must be greater than 0';
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) {
      showToast('Please fix validation errors', 'error');
      return;
    }

    const hours = Number(Number(form.hours).toFixed(1));

    if (editingId) {
      updateData((prev) => ({
        ...prev,
        practiceTasks: prev.practiceTasks.map((t) =>
          t.id === editingId
            ? {
                ...t,
                title: form.title.trim(),
                category: form.category,
                difficulty: form.difficulty,
                deadline: form.deadline,
                hours,
                completed: form.completed,
              }
            : t
        ),
      }));
      showToast('Practice task updated');
    } else {
      const created: PracticeTask = {
        id: generateId('prac'),
        title: form.title.trim(),
        category: form.category,
        difficulty: form.difficulty,
        deadline: form.deadline,
        hours,
        completed: form.completed,
      };
      updateData((prev) => ({
        ...prev,
        practiceTasks: [created, ...prev.practiceTasks],
      }));
      showToast('Practice task added');
    }

    setModalOpen(false);
  };

  const toggleCompleted = (task: PracticeTask) => {
    updateData((prev) => ({
      ...prev,
      practiceTasks: prev.practiceTasks.map((t) =>
        t.id === task.id ? { ...t, completed: !t.completed } : t
      ),
    }));
    showToast(task.completed ? 'Task reopened' : 'Task completed');
  };

  const handleDelete = (task: PracticeTask) => {
    updateData((prev) => ({
      ...prev,
      practiceTasks: prev.practiceTasks.filter((t) => t.id !== task.id),
    }));
    showToast('Practice task deleted');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h2 className="text-lg font-semibold text-slate-900">Practice Tracker</h2>
          <p className="text-sm text-slate-500">
            Organize prep across DSA, core CS, aptitude, HR, and mock interviews
          </p>
        </div>
        <Button onClick={openAddModal}>
          <Plus className="w-4 h-4" />
          Add Practice Task
        </Button>
      </div>

      {/* Summary Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <p className="text-xs font-medium text-slate-500">Pending</p>
          <p className="text-2xl font-bold text-slate-900 mt-1 tabular-nums">{stats.pending}</p>
        </Card>
        <Card>
          <p className="text-xs font-medium text-slate-500">Completed</p>
          <p className="text-2xl font-bold text-emerald-700 mt-1 tabular-nums">
            {stats.completed}
          </p>
        </Card>
        <Card>
          <p className="text-xs font-medium text-slate-500">Overdue</p>
          <p
            className={`text-2xl font-bold mt-1 tabular-nums ${
              stats.overdue > 0 ? 'text-red-600' : 'text-slate-900'
            }`}
          >
            {stats.overdue}
          </p>
        </Card>
        <Card>
          <p className="text-xs font-medium text-slate-500">Completion Rate</p>
          <p className="text-2xl font-bold text-indigo-600 mt-1 tabular-nums">
            {stats.completionPct}%
          </p>
          <div className="mt-2">
            <ProgressBar
              value={stats.completionPct}
              tone={stats.completionPct >= 75 ? 'green' : 'indigo'}
              size="sm"
            />
          </div>
        </Card>
      </div>

      {/* Filter Bar */}
      <Card padding="sm">
        <div className="flex flex-col lg:flex-row lg:items-center gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search practice tasks..."
              className="w-full pl-9 pr-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:bg-white"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value as 'All' | PracticeCategory)}
              aria-label="Filter by category"
              className="px-3 py-2 text-sm bg-white border border-slate-200 rounded-lg text-slate-700 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            >
              <option value="All">All Categories</option>
              {PRACTICE_CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>

            <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg">
              {(['All', 'Pending', 'Completed', 'Overdue'] as const).map((status) => (
                <button
                  key={status}
                  type="button"
                  onClick={() => setStatusFilter(status)}
                  className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors cursor-pointer ${
                    statusFilter === status
                      ? 'bg-white text-slate-900 shadow-2xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {status}
                </button>
              ))}
            </div>
          </div>
        </div>
      </Card>

      {/* Tasks List */}
      <Card>
        {filteredTasks.length === 0 ? (
          <EmptyState
            icon={<ListChecks className="w-5 h-5" />}
            title={
              data.practiceTasks.length === 0
                ? 'No practice tasks yet'
                : 'No tasks match your filters'
            }
            description={
              data.practiceTasks.length === 0
                ? 'Add targeted practice tasks across DSA, core subjects, or mock interviews.'
                : 'Clear search or switch category/status filters to view tasks.'
            }
            actionLabel={data.practiceTasks.length === 0 ? 'Add First Task' : 'Reset Filters'}
            onAction={() => {
              if (data.practiceTasks.length === 0) {
                openAddModal();
              } else {
                setSearch('');
                setCategoryFilter('All');
                setStatusFilter('All');
              }
            }}
          />
        ) : (
          <div className="divide-y divide-slate-100">
            {filteredTasks.map((task) => {
              const days = calculateDaysRemaining(task.deadline);
              const isOverdue = !task.completed && days < 0;

              return (
                <div
                  key={task.id}
                  className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div className="flex items-start gap-3 min-w-0 flex-1">
                    <button
                      type="button"
                      onClick={() => toggleCompleted(task)}
                      aria-label={`Toggle ${task.title}`}
                      className="mt-0.5 cursor-pointer shrink-0"
                    >
                      {task.completed ? (
                        <CheckCircle2 className="w-5 h-5 text-emerald-600" />
                      ) : (
                        <Circle className="w-5 h-5 text-slate-300 hover:text-indigo-500" />
                      )}
                    </button>

                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <p
                          className={`text-sm font-medium ${
                            task.completed ? 'line-through text-slate-400' : 'text-slate-900'
                          }`}
                        >
                          {task.title}
                        </p>
                        <Badge tone={getDifficultyTone(task.difficulty)}>
                          {task.difficulty}
                        </Badge>
                        {isOverdue && <Badge tone="red">Overdue</Badge>}
                      </div>
                      <p className="text-xs text-slate-500 mt-1 tabular-nums">
                        {task.category} · {task.hours}h · Due {formatDisplayDate(task.deadline)} (
                        {formatDaysRemainingLabel(days)})
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0 pl-8 sm:pl-0">
                    <Button variant="secondary" size="sm" onClick={() => openEditModal(task)}>
                      <Pencil className="w-3.5 h-3.5" />
                      Edit
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => setDeleteTarget(task)}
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
        title={editingId ? 'Edit Practice Task' : 'Add Practice Task'}
        subtitle="Set category, difficulty, deadline, and estimated duration"
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">
              Task Title <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              placeholder="e.g., Solve 10 Sliding Window Problems"
              className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
            {errors.title && <p className="text-xs text-red-600 mt-1">{errors.title}</p>}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Category</label>
              <select
                value={form.category}
                onChange={(e) =>
                  setForm({ ...form, category: e.target.value as PracticeCategory })
                }
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
              >
                {PRACTICE_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Difficulty</label>
              <select
                value={form.difficulty}
                onChange={(e) =>
                  setForm({ ...form, difficulty: e.target.value as TaskDifficulty })
                }
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
              >
                {DIFFICULTIES.map((diff) => (
                  <option key={diff} value={diff}>
                    {diff}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Deadline <span className="text-red-500">*</span>
              </label>
              <input
                type="date"
                value={form.deadline}
                onChange={(e) => setForm({ ...form, deadline: e.target.value })}
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
              {errors.deadline && <p className="text-xs text-red-600 mt-1">{errors.deadline}</p>}
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Hours <span className="text-red-500">*</span>
              </label>
              <input
                type="number"
                step="0.5"
                min="0.5"
                value={form.hours}
                onChange={(e) => setForm({ ...form, hours: e.target.value })}
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg tabular-nums focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
              {errors.hours && <p className="text-xs text-red-600 mt-1">{errors.hours}</p>}
            </div>
          </div>

          <label className="flex items-center gap-2.5 text-sm text-slate-700 cursor-pointer">
            <input
              type="checkbox"
              checked={form.completed}
              onChange={(e) => setForm({ ...form, completed: e.target.checked })}
              className="w-4 h-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
            />
            Mark task as completed
          </label>

          <div className="flex items-center justify-end gap-2.5 pt-2">
            <Button variant="secondary" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit">{editingId ? 'Save Changes' : 'Add Task'}</Button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={() => {
          if (deleteTarget) handleDelete(deleteTarget);
        }}
        title="Delete Practice Task"
        message={`Remove "${deleteTarget?.title ?? ''}" from your practice list?`}
      />
    </div>
  );
}
