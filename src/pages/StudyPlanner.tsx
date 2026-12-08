import React, { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  BookOpen,
  CheckCircle2,
  Circle,
  Pencil,
  Plus,
  Target,
  Trash2,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { StudySession } from '../types';
import {
  calculateCompletionPercent,
  calculateWeeklyStudyHours,
} from '../utils/calculations';
import {
  formatDisplayDate,
  formatTime12h,
  getCurrentWeekDays,
  toLocalDateString,
} from '../utils/date';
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
import { ProgressBar } from '../components/ui/ProgressBar';

interface StudyFormState {
  topic: string;
  date: string;
  startTime: string;
  plannedHours: string;
  actualHours: string;
  completed: boolean;
}

const emptyStudyForm = (defaultDate = toLocalDateString()): StudyFormState => ({
  topic: '',
  date: defaultDate,
  startTime: '18:00',
  plannedHours: '2',
  actualHours: '0',
  completed: false,
});

export function StudyPlanner() {
  const { data, updateData, showToast } = useApp();
  const [searchParams, setSearchParams] = useSearchParams();

  const [targetInput, setTargetInput] = useState(String(data.settings.weeklyTargetHours));
  const [editingTarget, setEditingTarget] = useState(false);

  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<StudyFormState>(() => emptyStudyForm());
  const [errors, setErrors] = useState<Partial<Record<keyof StudyFormState, string>>>({});
  const [deleteTarget, setDeleteTarget] = useState<StudySession | null>(null);

  useEffect(() => {
    setTargetInput(String(data.settings.weeklyTargetHours));
  }, [data.settings.weeklyTargetHours]);

  useEffect(() => {
    if (searchParams.get('add') === '1') {
      setEditingId(null);
      setForm(emptyStudyForm());
      setErrors({});
      setModalOpen(true);
      setSearchParams({}, { replace: true });
    }
  }, [searchParams, setSearchParams]);

  const weekDays = useMemo(() => getCurrentWeekDays(), []);
  const weeklySummary = useMemo(
    () => calculateWeeklyStudyHours(data.studySessions),
    [data.studySessions]
  );

  const weeklyTarget = data.settings.weeklyTargetHours || 0;
  const remainingHours = Math.max(
    0,
    Number((weeklyTarget - weeklySummary.completedHours).toFixed(1))
  );
  const progressPct = calculateCompletionPercent(weeklySummary.completedHours, weeklyTarget);

  const sortedSessions = useMemo(
    () =>
      [...data.studySessions].sort(
        (a, b) => b.date.localeCompare(a.date) || a.startTime.localeCompare(b.startTime)
      ),
    [data.studySessions]
  );

  const saveWeeklyTarget = (e: React.FormEvent) => {
    e.preventDefault();
    if (!isPositiveNumber(targetInput)) {
      showToast('Weekly target must be a positive number of hours', 'error');
      return;
    }
    const hrs = Number(Number(targetInput).toFixed(1));
    updateData((prev) => ({
      ...prev,
      settings: { ...prev.settings, weeklyTargetHours: hrs },
    }));
    setEditingTarget(false);
    showToast(`Weekly target set to ${hrs}h`);
  };

  const openAddModal = (date = toLocalDateString()) => {
    setEditingId(null);
    setForm(emptyStudyForm(date));
    setErrors({});
    setModalOpen(true);
  };

  const openEditModal = (session: StudySession) => {
    setEditingId(session.id);
    setForm({
      topic: session.topic,
      date: session.date,
      startTime: session.startTime,
      plannedHours: String(session.plannedHours),
      actualHours: String(session.actualHours),
      completed: session.completed,
    });
    setErrors({});
    setModalOpen(true);
  };

  const validate = (): boolean => {
    const next: Partial<Record<keyof StudyFormState, string>> = {};
    if (!form.topic.trim()) next.topic = 'Topic is required';
    if (!isValidDateString(form.date)) next.date = 'Valid date is required';
    if (!form.startTime.trim()) next.startTime = 'Start time is required';
    if (!isPositiveNumber(form.plannedHours)) {
      next.plannedHours = 'Planned hours must be greater than 0';
    }
    if (!isNonNegativeNumber(form.actualHours)) {
      next.actualHours = 'Actual hours cannot be negative';
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) {
      showToast('Please fix the highlighted fields', 'error');
      return;
    }

    const planned = Number(Number(form.plannedHours).toFixed(1));
    const actualRaw = Number(Number(form.actualHours).toFixed(1));
    const actual = form.completed && actualRaw === 0 ? planned : actualRaw;

    if (editingId) {
      updateData((prev) => ({
        ...prev,
        studySessions: prev.studySessions.map((s) =>
          s.id === editingId
            ? {
                ...s,
                topic: form.topic.trim(),
                date: form.date,
                startTime: form.startTime,
                plannedHours: planned,
                actualHours: actual,
                completed: form.completed,
              }
            : s
        ),
      }));
      showToast('Study session updated');
    } else {
      const created: StudySession = {
        id: generateId('stu'),
        topic: form.topic.trim(),
        date: form.date,
        startTime: form.startTime,
        plannedHours: planned,
        actualHours: actual,
        completed: form.completed,
      };
      updateData((prev) => ({
        ...prev,
        studySessions: [created, ...prev.studySessions],
      }));
      showToast('Study session added');
    }

    setModalOpen(false);
  };

  const toggleCompleted = (session: StudySession) => {
    updateData((prev) => ({
      ...prev,
      studySessions: prev.studySessions.map((s) => {
        if (s.id !== session.id) return s;
        const nextDone = !s.completed;
        return {
          ...s,
          completed: nextDone,
          actualHours: nextDone && s.actualHours === 0 ? s.plannedHours : s.actualHours,
        };
      }),
    }));
    showToast(session.completed ? 'Marked as incomplete' : 'Study session completed');
  };

  const handleDelete = (session: StudySession) => {
    updateData((prev) => ({
      ...prev,
      studySessions: prev.studySessions.filter((s) => s.id !== session.id),
    }));
    showToast('Study session deleted');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h2 className="text-lg font-semibold text-slate-900">Study Planner</h2>
          <p className="text-sm text-slate-500">
            Plan weekly study blocks and track actual hours toward your goal
          </p>
        </div>
        <Button onClick={() => openAddModal()}>
          <Plus className="w-4 h-4" />
          Add Study Session
        </Button>
      </div>

      {/* Weekly Target Progress Card */}
      <Card>
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-lg bg-indigo-50 text-indigo-600">
              <Target className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-sm font-semibold text-slate-900">Weekly Study Goal</h3>
              <p className="text-xs text-slate-500 tabular-nums mt-0.5">
                Target: {weeklyTarget}h · Completed: {weeklySummary.completedHours}h · Remaining:{' '}
                {remainingHours}h
              </p>
            </div>
          </div>

          {editingTarget ? (
            <form onSubmit={saveWeeklyTarget} className="flex items-center gap-2">
              <input
                type="number"
                step="0.5"
                min="1"
                value={targetInput}
                onChange={(e) => setTargetInput(e.target.value)}
                aria-label="Weekly target hours"
                className="w-24 px-3 py-1.5 text-sm border border-slate-200 rounded-lg tabular-nums focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
              <Button type="submit" size="sm">
                Save
              </Button>
              <Button
                variant="secondary"
                size="sm"
                onClick={() => {
                  setEditingTarget(false);
                  setTargetInput(String(data.settings.weeklyTargetHours));
                }}
              >
                Cancel
              </Button>
            </form>
          ) : (
            <Button variant="secondary" size="sm" onClick={() => setEditingTarget(true)}>
              Edit Target ({weeklyTarget}h)
            </Button>
          )}
        </div>

        <div className="mt-4">
          <ProgressBar
            value={progressPct}
            tone={progressPct >= 100 ? 'green' : progressPct >= 50 ? 'indigo' : 'orange'}
            showLabel
          />
        </div>
      </Card>

      {/* Monday - Sunday Weekly Calendar */}
      <Card>
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-sm font-semibold text-slate-900">This Week (Mon – Sun)</h3>
          <span className="text-xs text-slate-500 tabular-nums">
            Planned: {weeklySummary.plannedHours}h · Logged: {weeklySummary.completedHours}h
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-7 gap-3">
          {weekDays.map((day) => {
            const daySessions = data.studySessions
              .filter((s) => s.date === day.date)
              .sort((a, b) => a.startTime.localeCompare(b.startTime));

            return (
              <div
                key={day.date}
                className={`rounded-lg border p-3 flex flex-col min-h-[150px] ${
                  day.isToday
                    ? 'border-indigo-400 bg-indigo-50/40'
                    : 'border-slate-200/80 bg-slate-50/50'
                }`}
              >
                <div className="flex items-center justify-between mb-2">
                  <div>
                    <span
                      className={`text-xs font-semibold ${
                        day.isToday ? 'text-indigo-700' : 'text-slate-700'
                      }`}
                    >
                      {day.dayShort}
                    </span>
                    <span
                      className={`ml-1.5 text-xs tabular-nums ${
                        day.isToday ? 'text-indigo-600 font-semibold' : 'text-slate-400'
                      }`}
                    >
                      {day.dayNumber}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => openAddModal(day.date)}
                    title={`Add session on ${day.dayShort}`}
                    aria-label={`Add session on ${day.dayShort}`}
                    className="p-1 rounded text-slate-400 hover:text-indigo-600 hover:bg-white cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                  </button>
                </div>

                <div className="space-y-1.5 flex-1">
                  {daySessions.length === 0 ? (
                    <p className="text-[11px] text-slate-400 pt-2">No sessions</p>
                  ) : (
                    daySessions.map((s) => (
                      <div
                        key={s.id}
                        className={`p-2 rounded-md border text-xs bg-white ${
                          s.completed ? 'border-emerald-200' : 'border-slate-200'
                        }`}
                      >
                        <button
                          type="button"
                          onClick={() => toggleCompleted(s)}
                          className="flex items-start gap-1.5 text-left w-full cursor-pointer"
                        >
                          {s.completed ? (
                            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-0.5" />
                          ) : (
                            <Circle className="w-3.5 h-3.5 text-slate-300 shrink-0 mt-0.5" />
                          )}
                          <span
                            className={`font-medium line-clamp-2 ${
                              s.completed ? 'line-through text-slate-400' : 'text-slate-800'
                            }`}
                          >
                            {s.topic}
                          </span>
                        </button>
                        <div className="flex items-center justify-between text-[11px] text-slate-500 mt-1 pl-5 tabular-nums">
                          <span>{formatTime12h(s.startTime)}</span>
                          <span>{s.completed ? `${s.actualHours}h` : `${s.plannedHours}h`}</span>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </Card>

      {/* All Sessions List */}
      <Card>
        <h3 className="text-sm font-semibold text-slate-900 mb-3">All Study Sessions</h3>
        {sortedSessions.length === 0 ? (
          <EmptyState
            icon={<BookOpen className="w-5 h-5" />}
            title="No study sessions logged"
            description="Create your first study block to start tracking weekly hours."
            actionLabel="Add Study Session"
            onAction={() => openAddModal()}
          />
        ) : (
          <div className="divide-y divide-slate-100">
            {sortedSessions.map((session) => (
              <div
                key={session.id}
                className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div className="flex items-start gap-3 min-w-0">
                  <button
                    type="button"
                    onClick={() => toggleCompleted(session)}
                    aria-label={`Toggle ${session.topic} completion`}
                    className="mt-0.5 cursor-pointer shrink-0"
                  >
                    {session.completed ? (
                      <CheckCircle2 className="w-5 h-5 text-emerald-600" />
                    ) : (
                      <Circle className="w-5 h-5 text-slate-300 hover:text-indigo-500" />
                    )}
                  </button>
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <p
                        className={`text-sm font-medium ${
                          session.completed ? 'line-through text-slate-400' : 'text-slate-900'
                        }`}
                      >
                        {session.topic}
                      </p>
                      <Badge tone={session.completed ? 'green' : 'neutral'}>
                        {session.completed ? 'Completed' : 'Planned'}
                      </Badge>
                    </div>
                    <p className="text-xs text-slate-500 mt-0.5 tabular-nums">
                      {formatDisplayDate(session.date)} · {formatTime12h(session.startTime)} ·
                      Planned {session.plannedHours}h · Actual {session.actualHours}h
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0 pl-8 sm:pl-0">
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => openEditModal(session)}
                  >
                    <Pencil className="w-3.5 h-3.5" />
                    Edit
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setDeleteTarget(session)}
                    className="text-red-600 hover:text-red-700 hover:bg-red-50"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    Delete
                  </Button>
                </div>
              </div>
            ))}
          </div>
        )}
      </Card>

      {/* Add/Edit Modal */}
      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingId ? 'Edit Study Session' : 'Add Study Session'}
        subtitle="Log planned and actual study hours"
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">
              Topic <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              value={form.topic}
              onChange={(e) => setForm({ ...form, topic: e.target.value })}
              placeholder="e.g., Dynamic Programming & Memoization"
              className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
            {errors.topic && <p className="text-xs text-red-600 mt-1">{errors.topic}</p>}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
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

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Start Time <span className="text-red-500">*</span>
              </label>
              <input
                type="time"
                value={form.startTime}
                onChange={(e) => setForm({ ...form, startTime: e.target.value })}
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
              {errors.startTime && <p className="text-xs text-red-600 mt-1">{errors.startTime}</p>}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Planned Hours <span className="text-red-500">*</span>
              </label>
              <input
                type="number"
                step="0.5"
                min="0.5"
                value={form.plannedHours}
                onChange={(e) => setForm({ ...form, plannedHours: e.target.value })}
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg tabular-nums focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
              {errors.plannedHours && (
                <p className="text-xs text-red-600 mt-1">{errors.plannedHours}</p>
              )}
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Actual Hours
              </label>
              <input
                type="number"
                step="0.5"
                min="0"
                value={form.actualHours}
                onChange={(e) => setForm({ ...form, actualHours: e.target.value })}
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg tabular-nums focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
              {errors.actualHours && (
                <p className="text-xs text-red-600 mt-1">{errors.actualHours}</p>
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
            Mark session as completed
          </label>

          <div className="flex items-center justify-end gap-2.5 pt-2">
            <Button variant="secondary" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit">{editingId ? 'Save Changes' : 'Add Session'}</Button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={() => {
          if (deleteTarget) handleDelete(deleteTarget);
        }}
        title="Delete Study Session"
        message={`Delete "${deleteTarget?.topic ?? ''}" from your study planner?`}
      />
    </div>
  );
}
