import React, { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  AlertCircle,
  ArrowUpDown,
  Briefcase,
  Pencil,
  Plus,
  Search,
  Trash2,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { Interview, InterviewStatus } from '../types';
import {
  calculateDaysRemaining,
  formatDaysRemainingLabel,
} from '../utils/calculations';
import { formatDisplayDate, formatTime12h, toLocalDateString } from '../utils/date';
import { generateId, isValidDateString } from '../utils/validation';
import { Badge, BadgeTone } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { ConfirmDialog } from '../components/ui/ConfirmDialog';
import { EmptyState } from '../components/ui/EmptyState';
import { Modal } from '../components/ui/Modal';

const INTERVIEW_STATUSES: InterviewStatus[] = [
  'Applied',
  'Shortlisted',
  'Assessment',
  'Technical',
  'HR',
  'Selected',
  'Rejected',
];

function getStatusTone(status: InterviewStatus): BadgeTone {
  switch (status) {
    case 'Selected':
      return 'green';
    case 'Rejected':
      return 'red';
    case 'Technical':
    case 'HR':
    case 'Assessment':
      return 'orange';
    case 'Shortlisted':
      return 'indigo';
    default:
      return 'neutral';
  }
}

interface InterviewFormState {
  company: string;
  role: string;
  date: string;
  time: string;
  round: string;
  status: InterviewStatus;
  notes: string;
}

const emptyForm = (): InterviewFormState => ({
  company: '',
  role: '',
  date: toLocalDateString(),
  time: '10:00',
  round: '',
  status: 'Applied',
  notes: '',
});

export function Interviews() {
  const { data, updateData, showToast } = useApp();
  const [searchParams, setSearchParams] = useSearchParams();

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'All' | InterviewStatus>('All');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('asc');

  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<InterviewFormState>(emptyForm);
  const [errors, setErrors] = useState<Partial<Record<keyof InterviewFormState, string>>>({});
  const [deleteTarget, setDeleteTarget] = useState<Interview | null>(null);

  useEffect(() => {
    if (searchParams.get('add') === '1') {
      setEditingId(null);
      setForm(emptyForm());
      setErrors({});
      setModalOpen(true);
      setSearchParams({}, { replace: true });
    }
  }, [searchParams, setSearchParams]);

  const filteredInterviews = useMemo(() => {
    const q = search.trim().toLowerCase();
    return data.interviews
      .filter((item) => {
        if (statusFilter !== 'All' && item.status !== statusFilter) return false;
        if (!q) return true;
        return (
          item.company.toLowerCase().includes(q) ||
          item.role.toLowerCase().includes(q) ||
          item.round.toLowerCase().includes(q) ||
          item.notes.toLowerCase().includes(q)
        );
      })
      .sort((a, b) => {
        const cmp = a.date.localeCompare(b.date) || a.time.localeCompare(b.time);
        return sortOrder === 'asc' ? cmp : -cmp;
      });
  }, [data.interviews, search, statusFilter, sortOrder]);

  const openAddModal = () => {
    setEditingId(null);
    setForm(emptyForm());
    setErrors({});
    setModalOpen(true);
  };

  const openEditModal = (interview: Interview) => {
    setEditingId(interview.id);
    setForm({
      company: interview.company,
      role: interview.role,
      date: interview.date,
      time: interview.time,
      round: interview.round,
      status: interview.status,
      notes: interview.notes,
    });
    setErrors({});
    setModalOpen(true);
  };

  const validate = (): boolean => {
    const nextErrors: Partial<Record<keyof InterviewFormState, string>> = {};
    if (!form.company.trim()) nextErrors.company = 'Company name is required';
    if (!form.role.trim()) nextErrors.role = 'Role is required';
    if (!isValidDateString(form.date)) nextErrors.date = 'Valid date is required';
    if (!form.time.trim()) nextErrors.time = 'Time is required';
    if (!form.round.trim()) nextErrors.round = 'Round details are required';

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) {
      showToast('Please fix the highlighted fields', 'error');
      return;
    }

    if (editingId) {
      updateData((prev) => ({
        ...prev,
        interviews: prev.interviews.map((item) =>
          item.id === editingId
            ? {
                ...item,
                company: form.company.trim(),
                role: form.role.trim(),
                date: form.date,
                time: form.time,
                round: form.round.trim(),
                status: form.status,
                notes: form.notes.trim(),
              }
            : item
        ),
      }));
      showToast('Interview updated');
    } else {
      const created: Interview = {
        id: generateId('int'),
        company: form.company.trim(),
        role: form.role.trim(),
        date: form.date,
        time: form.time,
        round: form.round.trim(),
        status: form.status,
        notes: form.notes.trim(),
      };
      updateData((prev) => ({
        ...prev,
        interviews: [created, ...prev.interviews],
      }));
      showToast('Interview added');
    }

    setModalOpen(false);
  };

  const handleDelete = (interview: Interview) => {
    updateData((prev) => ({
      ...prev,
      interviews: prev.interviews.filter((item) => item.id !== interview.id),
    }));
    showToast(`Deleted ${interview.company} interview`);
  };

  return (
    <div className="space-y-5">
      {/* Toolbar */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h2 className="text-lg font-semibold text-slate-900">Placement Interviews</h2>
          <p className="text-sm text-slate-500">
            Track rounds, upcoming dates, and preparation notes
          </p>
        </div>
        <Button onClick={openAddModal}>
          <Plus className="w-4 h-4" />
          Add Interview
        </Button>
      </div>

      {/* Filters Card */}
      <Card padding="sm">
        <div className="flex flex-col md:flex-row md:items-center gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search company, role, round, or notes..."
              className="w-full pl-9 pr-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:bg-white"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as 'All' | InterviewStatus)}
              aria-label="Filter by status"
              className="px-3 py-2 text-sm bg-white border border-slate-200 rounded-lg text-slate-700 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            >
              <option value="All">All Statuses</option>
              {INTERVIEW_STATUSES.map((st) => (
                <option key={st} value={st}>
                  {st}
                </option>
              ))}
            </select>

            <Button
              variant="secondary"
              size="md"
              onClick={() => setSortOrder((prev) => (prev === 'asc' ? 'desc' : 'asc'))}
            >
              <ArrowUpDown className="w-4 h-4 text-slate-500" />
              Date: {sortOrder === 'asc' ? 'Earliest' : 'Latest'}
            </Button>
          </div>
        </div>
      </Card>

      {/* Interviews List */}
      {filteredInterviews.length === 0 ? (
        <Card>
          <EmptyState
            icon={<Briefcase className="w-5 h-5" />}
            title={data.interviews.length === 0 ? 'No interviews added yet' : 'No matching interviews'}
            description={
              data.interviews.length === 0
                ? 'Log your upcoming campus placement drives, assessments, and interview rounds.'
                : 'Try adjusting your search query or status filter.'
            }
            actionLabel={data.interviews.length === 0 ? 'Add First Interview' : 'Reset Filters'}
            onAction={() => {
              if (data.interviews.length === 0) {
                openAddModal();
              } else {
                setSearch('');
                setStatusFilter('All');
              }
            }}
          />
        </Card>
      ) : (
        <div className="grid grid-cols-1 gap-3">
          {filteredInterviews.map((interview) => {
            const days = calculateDaysRemaining(interview.date);
            const isUrgent =
              days >= 0 &&
              days <= 3 &&
              interview.status !== 'Selected' &&
              interview.status !== 'Rejected';

            return (
              <Card
                key={interview.id}
                className={
                  isUrgent
                    ? 'border-amber-300 bg-amber-50/25'
                    : ''
                }
              >
                <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
                  <div className="space-y-1.5 min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="text-base font-semibold text-slate-900">
                        {interview.company}
                      </h3>
                      <Badge tone={getStatusTone(interview.status)}>{interview.status}</Badge>
                      {isUrgent && (
                        <Badge tone="red">
                          <AlertCircle className="w-3 h-3" />
                          Urgent · {formatDaysRemainingLabel(days)}
                        </Badge>
                      )}
                    </div>

                    <p className="text-sm text-slate-700 font-medium">
                      {interview.role}{' '}
                      <span className="text-slate-400 font-normal">·</span>{' '}
                      <span className="text-slate-600 font-normal">{interview.round}</span>
                    </p>

                    <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 tabular-nums">
                      <span>{formatDisplayDate(interview.date)}</span>
                      <span aria-hidden="true">·</span>
                      <span>{formatTime12h(interview.time)}</span>
                      <span aria-hidden="true">·</span>
                      <span
                        className={
                          isUrgent
                            ? 'text-red-700 font-medium'
                            : days >= 0
                            ? 'text-indigo-600 font-medium'
                            : 'text-slate-400'
                        }
                      >
                        {formatDaysRemainingLabel(days)}
                      </span>
                    </div>

                    {interview.notes && (
                      <p className="text-xs text-slate-600 pt-1 leading-relaxed">
                        {interview.notes}
                      </p>
                    )}
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <Button
                      variant="secondary"
                      size="sm"
                      onClick={() => openEditModal(interview)}
                      aria-label={`Edit ${interview.company} interview`}
                    >
                      <Pencil className="w-3.5 h-3.5" />
                      Edit
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => setDeleteTarget(interview)}
                      aria-label={`Delete ${interview.company} interview`}
                      className="text-red-600 hover:text-red-700 hover:bg-red-50"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      Delete
                    </Button>
                  </div>
                </div>
              </Card>
            );
          })}
        </div>
      )}

      {/* Add/Edit Modal */}
      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingId ? 'Edit Interview' : 'Add Interview'}
        subtitle="Enter drive details, round, and interview schedule"
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Company <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                value={form.company}
                onChange={(e) => setForm({ ...form, company: e.target.value })}
                placeholder="e.g., Razorpay"
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
              {errors.company && <p className="text-xs text-red-600 mt-1">{errors.company}</p>}
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Role <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                value={form.role}
                onChange={(e) => setForm({ ...form, role: e.target.value })}
                placeholder="e.g., Software Engineer I"
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
              {errors.role && <p className="text-xs text-red-600 mt-1">{errors.role}</p>}
            </div>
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
                Time <span className="text-red-500">*</span>
              </label>
              <input
                type="time"
                value={form.time}
                onChange={(e) => setForm({ ...form, time: e.target.value })}
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
              {errors.time && <p className="text-xs text-red-600 mt-1">{errors.time}</p>}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Round <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                value={form.round}
                onChange={(e) => setForm({ ...form, round: e.target.value })}
                placeholder="e.g., Technical Round 1"
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
              {errors.round && <p className="text-xs text-red-600 mt-1">{errors.round}</p>}
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Status</label>
              <select
                value={form.status}
                onChange={(e) => setForm({ ...form, status: e.target.value as InterviewStatus })}
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
              >
                {INTERVIEW_STATUSES.map((st) => (
                  <option key={st} value={st}>
                    {st}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">Notes</label>
            <textarea
              rows={3}
              value={form.notes}
              onChange={(e) => setForm({ ...form, notes: e.target.value })}
              placeholder="Topics to revise, interviewer expectations, or meeting link..."
              className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>

          <div className="flex items-center justify-end gap-2.5 pt-2">
            <Button variant="secondary" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit">{editingId ? 'Save Changes' : 'Add Interview'}</Button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={() => {
          if (deleteTarget) handleDelete(deleteTarget);
        }}
        title="Delete Interview"
        message={`Are you sure you want to delete the ${deleteTarget?.company ?? ''} (${
          deleteTarget?.round ?? ''
        }) interview? This cannot be undone.`}
      />
    </div>
  );
}
