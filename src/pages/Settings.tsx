import React, { useEffect, useState } from 'react';
import { RotateCcw, Save } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { isPositiveNumber } from '../utils/validation';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { ConfirmDialog } from '../components/ui/ConfirmDialog';

interface SettingsFormState {
  name: string;
  college: string;
  branch: string;
  graduationYear: string;
  targetRole: string;
  weeklyTargetHours: string;
}

export function Settings() {
  const { data, updateData, resetAllData, showToast } = useApp();

  const [form, setForm] = useState<SettingsFormState>({
    name: data.settings.name,
    college: data.settings.college,
    branch: data.settings.branch,
    graduationYear: String(data.settings.graduationYear),
    targetRole: data.settings.targetRole,
    weeklyTargetHours: String(data.settings.weeklyTargetHours),
  });

  const [errors, setErrors] = useState<Partial<Record<keyof SettingsFormState, string>>>({});
  const [resetConfirmOpen, setResetConfirmOpen] = useState(false);

  useEffect(() => {
    setForm({
      name: data.settings.name,
      college: data.settings.college,
      branch: data.settings.branch,
      graduationYear: String(data.settings.graduationYear),
      targetRole: data.settings.targetRole,
      weeklyTargetHours: String(data.settings.weeklyTargetHours),
    });
  }, [data.settings]);

  const validate = (): boolean => {
    const next: Partial<Record<keyof SettingsFormState, string>> = {};
    if (!form.name.trim()) next.name = 'Name is required';
    if (!form.college.trim()) next.college = 'College name is required';
    if (!form.branch.trim()) next.branch = 'Branch is required';
    const gradYear = Number(form.graduationYear);
    if (!Number.isInteger(gradYear) || gradYear < 2015 || gradYear > 2035) {
      next.graduationYear = 'Enter a valid graduation year (2015–2035)';
    }
    if (!form.targetRole.trim()) next.targetRole = 'Target role is required';
    if (!isPositiveNumber(form.weeklyTargetHours)) {
      next.weeklyTargetHours = 'Weekly target must be a positive number';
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

    updateData((prev) => ({
      ...prev,
      settings: {
        name: form.name.trim(),
        college: form.college.trim(),
        branch: form.branch.trim(),
        graduationYear: Number(form.graduationYear),
        targetRole: form.targetRole.trim(),
        weeklyTargetHours: Number(Number(form.weeklyTargetHours).toFixed(1)),
      },
    }));
    showToast('Profile settings saved');
  };

  const handleResetDemoData = () => {
    resetAllData();
    showToast('Demo data restored');
  };

  return (
    <div className="max-w-2xl space-y-6">
      <div>
        <h2 className="text-lg font-semibold text-slate-900">Student Profile & Preferences</h2>
        <p className="text-sm text-slate-500">
          Manage your academic details, target placement role, and weekly study goal
        </p>
      </div>

      <Card>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Full Name <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
              {errors.name && <p className="text-xs text-red-600 mt-1">{errors.name}</p>}
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Graduation Year <span className="text-red-500">*</span>
              </label>
              <input
                type="number"
                value={form.graduationYear}
                onChange={(e) => setForm({ ...form, graduationYear: e.target.value })}
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg tabular-nums focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
              {errors.graduationYear && (
                <p className="text-xs text-red-600 mt-1">{errors.graduationYear}</p>
              )}
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">
              College / University <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              value={form.college}
              onChange={(e) => setForm({ ...form, college: e.target.value })}
              className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
            {errors.college && <p className="text-xs text-red-600 mt-1">{errors.college}</p>}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Branch / Major <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                value={form.branch}
                onChange={(e) => setForm({ ...form, branch: e.target.value })}
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
              {errors.branch && <p className="text-xs text-red-600 mt-1">{errors.branch}</p>}
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Target Role <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                value={form.targetRole}
                onChange={(e) => setForm({ ...form, targetRole: e.target.value })}
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
              {errors.targetRole && (
                <p className="text-xs text-red-600 mt-1">{errors.targetRole}</p>
              )}
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">
              Weekly Study Target (Hours) <span className="text-red-500">*</span>
            </label>
            <input
              type="number"
              step="0.5"
              min="1"
              value={form.weeklyTargetHours}
              onChange={(e) => setForm({ ...form, weeklyTargetHours: e.target.value })}
              className="w-full sm:w-48 px-3 py-2 text-sm border border-slate-200 rounded-lg tabular-nums focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
            {errors.weeklyTargetHours && (
              <p className="text-xs text-red-600 mt-1">{errors.weeklyTargetHours}</p>
            )}
          </div>

          <div className="pt-2 flex justify-end">
            <Button type="submit">
              <Save className="w-4 h-4" />
              Save Settings
            </Button>
          </div>
        </form>
      </Card>

      {/* Demo Data Reset Section */}
      <Card>
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h3 className="text-sm font-semibold text-slate-900">Reset Demo Data</h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Restore the sample interviews, study sessions, quizzes, practice tasks, and resume
            </p>
          </div>
          <Button
            variant="danger"
            size="sm"
            onClick={() => setResetConfirmOpen(true)}
          >
            <RotateCcw className="w-4 h-4" />
            Reset Demo Data
          </Button>
        </div>
      </Card>

      <ConfirmDialog
        open={resetConfirmOpen}
        onClose={() => setResetConfirmOpen(false)}
        onConfirm={handleResetDemoData}
        title="Reset Demo Data"
        message="This will overwrite all your current interviews, study sessions, quizzes, practice tasks, resume, and settings with the default demo data. Continue?"
        confirmLabel="Reset Data"
      />
    </div>
  );
}
