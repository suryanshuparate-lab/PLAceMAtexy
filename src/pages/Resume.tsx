import React, { useEffect, useMemo, useState } from 'react';
import {
  CheckCircle2,
  Circle,
  ExternalLink,
  Plus,
  Printer,
  Save,
  Trash2,
  X,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { ResumeData } from '../types';
import { calculateResumeChecklist } from '../utils/calculations';
import { generateId, isValidEmail, isValidUrl } from '../utils/validation';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { ConfirmDialog } from '../components/ui/ConfirmDialog';
import { ProgressBar } from '../components/ui/ProgressBar';

export function Resume() {
  const { data, updateData, showToast } = useApp();
  const [draft, setDraft] = useState<ResumeData>(data.resume);
  const [skillInput, setSkillInput] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [deleteConfirm, setDeleteConfirm] = useState<{
    section: 'education' | 'projects' | 'certifications';
    id: string;
    label: string;
  } | null>(null);

  useEffect(() => {
    setDraft(data.resume);
  }, [data.resume]);

  const checklistStatus = useMemo(() => calculateResumeChecklist(draft), [draft]);

  const validateDraft = (candidate: ResumeData): Record<string, string> => {
    const next: Record<string, string> = {};
    if (!candidate.personal.fullName.trim()) {
      next.fullName = 'Full name is required';
    }
    if (!isValidEmail(candidate.personal.email)) {
      next.email = 'Valid email address is required';
    }
    if (!candidate.personal.phone.trim()) {
      next.phone = 'Phone number is required';
    }
    if (!isValidUrl(candidate.personal.linkedin)) {
      next.linkedin = 'Enter a valid http(s) URL';
    }
    if (!isValidUrl(candidate.personal.github)) {
      next.github = 'Enter a valid http(s) URL';
    }
    if (!isValidUrl(candidate.personal.portfolio)) {
      next.portfolio = 'Enter a valid http(s) URL';
    }
    candidate.projects.forEach((p, idx) => {
      if (!p.name.trim()) {
        next[`proj-name-${idx}`] = 'Project name is required';
      }
      if (!isValidUrl(p.link)) {
        next[`proj-link-${idx}`] = 'Enter a valid http(s) URL';
      }
    });
    candidate.education.forEach((edu, idx) => {
      if (!edu.institution.trim()) {
        next[`edu-inst-${idx}`] = 'Institution is required';
      }
      if (!edu.degree.trim()) {
        next[`edu-deg-${idx}`] = 'Degree is required';
      }
    });
    candidate.certifications.forEach((cert, idx) => {
      if (!cert.name.trim()) {
        next[`cert-name-${idx}`] = 'Certification name is required';
      }
    });
    return next;
  };

  const handleSave = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    const validationErrors = validateDraft(draft);
    setErrors(validationErrors);

    if (Object.keys(validationErrors).length > 0) {
      showToast('Please fix the highlighted resume fields', 'error');
      return;
    }

    updateData((prev) => ({
      ...prev,
      resume: draft,
    }));
    showToast('Resume saved');
  };

  const handleAddSkill = () => {
    const items = skillInput
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    if (items.length === 0) return;

    const merged = Array.from(new Set([...draft.skills, ...items]));
    const updated = { ...draft, skills: merged };
    setDraft(updated);
    setSkillInput('');
    updateData((prev) => ({ ...prev, resume: updated }));
  };

  const handleRemoveSkill = (skill: string) => {
    const updated = {
      ...draft,
      skills: draft.skills.filter((s) => s !== skill),
    };
    setDraft(updated);
    updateData((prev) => ({ ...prev, resume: updated }));
  };

  const toggleManualChecklist = (key: keyof ResumeData['checklist']) => {
    const updated: ResumeData = {
      ...draft,
      checklist: {
        ...draft.checklist,
        [key]: !draft.checklist[key],
      },
    };
    setDraft(updated);
    updateData((prev) => ({ ...prev, resume: updated }));
  };

  const addEducation = () => {
    setDraft((prev) => ({
      ...prev,
      education: [
        ...prev.education,
        { id: generateId('edu'), institution: '', degree: '', year: '', gpa: '' },
      ],
    }));
  };

  const addProject = () => {
    setDraft((prev) => ({
      ...prev,
      projects: [
        ...prev.projects,
        { id: generateId('proj'), name: '', techStack: '', link: '', description: '' },
      ],
    }));
  };

  const addCertification = () => {
    setDraft((prev) => ({
      ...prev,
      certifications: [
        ...prev.certifications,
        { id: generateId('cert'), name: '', issuer: '', year: '' },
      ],
    }));
  };

  const confirmRemoveItem = () => {
    if (!deleteConfirm) return;
    const { section, id } = deleteConfirm;
    const updated: ResumeData = {
      ...draft,
      [section]: draft[section].filter((item) => item.id !== id),
    };
    setDraft(updated);
    updateData((prev) => ({ ...prev, resume: updated }));
    showToast('Item removed');
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="space-y-6">
      {/* Header Toolbar */}
      <div className="no-print flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h2 className="text-lg font-semibold text-slate-900">Resume Builder & Preview</h2>
          <p className="text-sm text-slate-500">
            Update details, complete the readiness checklist, and export via Print / Save as PDF
          </p>
        </div>
        <div className="flex items-center gap-2.5">
          <Button variant="secondary" onClick={handlePrint}>
            <Printer className="w-4 h-4" />
            Print / Save as PDF
          </Button>
          <Button onClick={() => handleSave()}>
            <Save className="w-4 h-4" />
            Save Resume
          </Button>
        </div>
      </div>

      {/* Main Split: Form + Checklist (left) | Live Printable Preview (right) */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        {/* Left Editor Column */}
        <form onSubmit={handleSave} className="no-print xl:col-span-6 space-y-5">
          {/* Dynamic Checklist Card */}
          <Card>
            <div className="flex items-center justify-between gap-3 mb-3">
              <div>
                <h3 className="text-sm font-semibold text-slate-900">Resume Readiness Checklist</h3>
                <p className="text-xs text-slate-500 tabular-nums mt-0.5">
                  {checklistStatus.completedCount} of {checklistStatus.totalCount} items complete
                </p>
              </div>
              <span className="text-sm font-bold text-indigo-600 tabular-nums">
                {checklistStatus.completionPct}%
              </span>
            </div>
            <ProgressBar
              value={checklistStatus.completionPct}
              tone={
                checklistStatus.completionPct >= 90
                  ? 'green'
                  : checklistStatus.completionPct >= 60
                  ? 'indigo'
                  : 'orange'
              }
            />

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 mt-4">
              {checklistStatus.items.map((item) =>
                item.isManual && item.manualKey ? (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => toggleManualChecklist(item.manualKey!)}
                    className="flex items-start gap-2 text-left text-xs py-1 px-1.5 rounded hover:bg-slate-50 cursor-pointer"
                  >
                    {item.completed ? (
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                    ) : (
                      <Circle className="w-4 h-4 text-slate-300 shrink-0 mt-0.5" />
                    )}
                    <span className={item.completed ? 'text-slate-800 font-medium' : 'text-slate-600'}>
                      {item.label}
                    </span>
                  </button>
                ) : (
                  <div key={item.id} className="flex items-start gap-2 text-xs py-1 px-1.5">
                    {item.completed ? (
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                    ) : (
                      <Circle className="w-4 h-4 text-slate-300 shrink-0 mt-0.5" />
                    )}
                    <span className={item.completed ? 'text-slate-800' : 'text-slate-500'}>
                      {item.label}
                    </span>
                  </div>
                )
              )}
            </div>
          </Card>

          {/* Personal Info */}
          <Card>
            <h3 className="text-sm font-semibold text-slate-900 mb-4">Personal Information</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Full Name <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  value={draft.personal.fullName}
                  onChange={(e) =>
                    setDraft({
                      ...draft,
                      personal: { ...draft.personal, fullName: e.target.value },
                    })
                  }
                  className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
                {errors.fullName && <p className="text-xs text-red-600 mt-1">{errors.fullName}</p>}
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Email <span className="text-red-500">*</span>
                </label>
                <input
                  type="email"
                  value={draft.personal.email}
                  onChange={(e) =>
                    setDraft({
                      ...draft,
                      personal: { ...draft.personal, email: e.target.value },
                    })
                  }
                  className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
                {errors.email && <p className="text-xs text-red-600 mt-1">{errors.email}</p>}
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Phone <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  value={draft.personal.phone}
                  onChange={(e) =>
                    setDraft({
                      ...draft,
                      personal: { ...draft.personal, phone: e.target.value },
                    })
                  }
                  className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
                {errors.phone && <p className="text-xs text-red-600 mt-1">{errors.phone}</p>}
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Location</label>
                <input
                  type="text"
                  value={draft.personal.location}
                  onChange={(e) =>
                    setDraft({
                      ...draft,
                      personal: { ...draft.personal, location: e.target.value },
                    })
                  }
                  className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">LinkedIn URL</label>
                <input
                  type="url"
                  value={draft.personal.linkedin}
                  onChange={(e) =>
                    setDraft({
                      ...draft,
                      personal: { ...draft.personal, linkedin: e.target.value },
                    })
                  }
                  placeholder="https://linkedin.com/in/..."
                  className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
                {errors.linkedin && <p className="text-xs text-red-600 mt-1">{errors.linkedin}</p>}
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">GitHub URL</label>
                <input
                  type="url"
                  value={draft.personal.github}
                  onChange={(e) =>
                    setDraft({
                      ...draft,
                      personal: { ...draft.personal, github: e.target.value },
                    })
                  }
                  placeholder="https://github.com/..."
                  className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
                {errors.github && <p className="text-xs text-red-600 mt-1">{errors.github}</p>}
              </div>

              <div className="sm:col-span-2">
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Portfolio / Website URL
                </label>
                <input
                  type="url"
                  value={draft.personal.portfolio}
                  onChange={(e) =>
                    setDraft({
                      ...draft,
                      personal: { ...draft.personal, portfolio: e.target.value },
                    })
                  }
                  placeholder="https://..."
                  className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
                {errors.portfolio && (
                  <p className="text-xs text-red-600 mt-1">{errors.portfolio}</p>
                )}
              </div>

              <div className="sm:col-span-2">
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Professional Summary
                </label>
                <textarea
                  rows={3}
                  value={draft.personal.summary}
                  onChange={(e) =>
                    setDraft({
                      ...draft,
                      personal: { ...draft.personal, summary: e.target.value },
                    })
                  }
                  className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>
            </div>
          </Card>

          {/* Education */}
          <Card>
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-sm font-semibold text-slate-900">Education</h3>
              <Button variant="secondary" size="sm" onClick={addEducation}>
                <Plus className="w-3.5 h-3.5" />
                Add Education
              </Button>
            </div>

            <div className="divide-y divide-slate-100">
              {draft.education.map((edu, idx) => (
                <div key={edu.id} className="py-3 first:pt-0 last:pb-0 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-medium text-slate-500">
                      Entry #{idx + 1}
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        setDeleteConfirm({
                          section: 'education',
                          id: edu.id,
                          label: edu.institution || `Education #${idx + 1}`,
                        })
                      }
                      className="text-xs text-red-600 hover:text-red-700 inline-flex items-center gap-1 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      Remove
                    </button>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <input
                        type="text"
                        value={edu.institution}
                        onChange={(e) => {
                          const next = [...draft.education];
                          next[idx] = { ...edu, institution: e.target.value };
                          setDraft({ ...draft, education: next });
                        }}
                        placeholder="Institution Name *"
                        className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                      />
                      {errors[`edu-inst-${idx}`] && (
                        <p className="text-xs text-red-600 mt-1">{errors[`edu-inst-${idx}`]}</p>
                      )}
                    </div>
                    <div>
                      <input
                        type="text"
                        value={edu.degree}
                        onChange={(e) => {
                          const next = [...draft.education];
                          next[idx] = { ...edu, degree: e.target.value };
                          setDraft({ ...draft, education: next });
                        }}
                        placeholder="Degree / Branch *"
                        className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                      />
                      {errors[`edu-deg-${idx}`] && (
                        <p className="text-xs text-red-600 mt-1">{errors[`edu-deg-${idx}`]}</p>
                      )}
                    </div>
                    <input
                      type="text"
                      value={edu.year}
                      onChange={(e) => {
                        const next = [...draft.education];
                        next[idx] = { ...edu, year: e.target.value };
                        setDraft({ ...draft, education: next });
                      }}
                      placeholder="Years (e.g., 2023 – 2027)"
                      className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    />
                    <input
                      type="text"
                      value={edu.gpa}
                      onChange={(e) => {
                        const next = [...draft.education];
                        next[idx] = { ...edu, gpa: e.target.value };
                        setDraft({ ...draft, education: next });
                      }}
                      placeholder="CGPA / Percentage"
                      className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    />
                  </div>
                </div>
              ))}
              {draft.education.length === 0 && (
                <p className="text-xs text-slate-500 py-2">No education entries added yet.</p>
              )}
            </div>
          </Card>

          {/* Skills */}
          <Card>
            <h3 className="text-sm font-semibold text-slate-900 mb-3">Skills</h3>
            <div className="flex items-center gap-2">
              <input
                type="text"
                value={skillInput}
                onChange={(e) => setSkillInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    handleAddSkill();
                  }
                }}
                placeholder="Add skills (comma-separated, e.g., TypeScript, SQL)"
                className="flex-1 px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
              <Button variant="secondary" size="md" onClick={handleAddSkill}>
                Add
              </Button>
            </div>

            <div className="flex flex-wrap gap-2 mt-3">
              {draft.skills.map((skill) => (
                <span
                  key={skill}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-medium bg-slate-100 text-slate-800 border border-slate-200"
                >
                  {skill}
                  <button
                    type="button"
                    onClick={() => handleRemoveSkill(skill)}
                    aria-label={`Remove ${skill}`}
                    className="text-slate-400 hover:text-red-600 cursor-pointer"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </span>
              ))}
              {draft.skills.length === 0 && (
                <p className="text-xs text-slate-500">Add at least 5 relevant technical skills.</p>
              )}
            </div>
          </Card>

          {/* Projects */}
          <Card>
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-sm font-semibold text-slate-900">Projects</h3>
              <Button variant="secondary" size="sm" onClick={addProject}>
                <Plus className="w-3.5 h-3.5" />
                Add Project
              </Button>
            </div>

            <div className="divide-y divide-slate-100">
              {draft.projects.map((proj, idx) => (
                <div key={proj.id} className="py-3 first:pt-0 last:pb-0 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-medium text-slate-500">Project #{idx + 1}</span>
                    <button
                      type="button"
                      onClick={() =>
                        setDeleteConfirm({
                          section: 'projects',
                          id: proj.id,
                          label: proj.name || `Project #${idx + 1}`,
                        })
                      }
                      className="text-xs text-red-600 hover:text-red-700 inline-flex items-center gap-1 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      Remove
                    </button>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <input
                        type="text"
                        value={proj.name}
                        onChange={(e) => {
                          const next = [...draft.projects];
                          next[idx] = { ...proj, name: e.target.value };
                          setDraft({ ...draft, projects: next });
                        }}
                        placeholder="Project Name *"
                        className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                      />
                      {errors[`proj-name-${idx}`] && (
                        <p className="text-xs text-red-600 mt-1">{errors[`proj-name-${idx}`]}</p>
                      )}
                    </div>

                    <input
                      type="text"
                      value={proj.techStack}
                      onChange={(e) => {
                        const next = [...draft.projects];
                        next[idx] = { ...proj, techStack: e.target.value };
                        setDraft({ ...draft, projects: next });
                      }}
                      placeholder="Tech Stack (e.g., React, Node.js)"
                      className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    />
                  </div>

                  <div>
                    <input
                      type="url"
                      value={proj.link}
                      onChange={(e) => {
                        const next = [...draft.projects];
                        next[idx] = { ...proj, link: e.target.value };
                        setDraft({ ...draft, projects: next });
                      }}
                      placeholder="Repository or Demo URL (https://...)"
                      className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    />
                    {errors[`proj-link-${idx}`] && (
                      <p className="text-xs text-red-600 mt-1">{errors[`proj-link-${idx}`]}</p>
                    )}
                  </div>

                  <textarea
                    rows={2}
                    value={proj.description}
                    onChange={(e) => {
                      const next = [...draft.projects];
                      next[idx] = { ...proj, description: e.target.value };
                      setDraft({ ...draft, projects: next });
                    }}
                    placeholder="Key impact, architecture, and measurable results..."
                    className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>
              ))}
              {draft.projects.length === 0 && (
                <p className="text-xs text-slate-500 py-2">No projects added yet.</p>
              )}
            </div>
          </Card>

          {/* Certifications */}
          <Card>
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-sm font-semibold text-slate-900">Certifications</h3>
              <Button variant="secondary" size="sm" onClick={addCertification}>
                <Plus className="w-3.5 h-3.5" />
                Add Certification
              </Button>
            </div>

            <div className="divide-y divide-slate-100">
              {draft.certifications.map((cert, idx) => (
                <div key={cert.id} className="py-3 first:pt-0 last:pb-0 space-y-2.5">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-medium text-slate-500">
                      Certification #{idx + 1}
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        setDeleteConfirm({
                          section: 'certifications',
                          id: cert.id,
                          label: cert.name || `Certification #${idx + 1}`,
                        })
                      }
                      className="text-xs text-red-600 hover:text-red-700 inline-flex items-center gap-1 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      Remove
                    </button>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                    <div className="sm:col-span-2">
                      <input
                        type="text"
                        value={cert.name}
                        onChange={(e) => {
                          const next = [...draft.certifications];
                          next[idx] = { ...cert, name: e.target.value };
                          setDraft({ ...draft, certifications: next });
                        }}
                        placeholder="Certification Name *"
                        className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                      />
                      {errors[`cert-name-${idx}`] && (
                        <p className="text-xs text-red-600 mt-1">{errors[`cert-name-${idx}`]}</p>
                      )}
                    </div>
                    <input
                      type="text"
                      value={cert.year}
                      onChange={(e) => {
                        const next = [...draft.certifications];
                        next[idx] = { ...cert, year: e.target.value };
                        setDraft({ ...draft, certifications: next });
                      }}
                      placeholder="Year"
                      className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    />
                    <div className="sm:col-span-3">
                      <input
                        type="text"
                        value={cert.issuer}
                        onChange={(e) => {
                          const next = [...draft.certifications];
                          next[idx] = { ...cert, issuer: e.target.value };
                          setDraft({ ...draft, certifications: next });
                        }}
                        placeholder="Issuing Organization (e.g., AWS, Coursera)"
                        className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                      />
                    </div>
                  </div>
                </div>
              ))}
              {draft.certifications.length === 0 && (
                <p className="text-xs text-slate-500 py-2">No certifications added yet.</p>
              )}
            </div>
          </Card>
        </form>

        {/* Right Live Resume Preview (Printable Sheet) */}
        <div className="xl:col-span-6 xl:sticky xl:top-20">
          <div className="print-only-container bg-white rounded-xl border border-slate-200/90 shadow-sm p-6 sm:p-8 text-slate-900">
            {/* Resume Header */}
            <header className="border-b border-slate-200 pb-4">
              <h2 className="text-2xl font-bold tracking-tight text-slate-900">
                {draft.personal.fullName || 'Your Name'}
              </h2>
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-600 mt-1.5">
                {draft.personal.email && <span>{draft.personal.email}</span>}
                {draft.personal.phone && <span>· {draft.personal.phone}</span>}
                {draft.personal.location && <span>· {draft.personal.location}</span>}
              </div>
              {(draft.personal.linkedin || draft.personal.github || draft.personal.portfolio) && (
                <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-indigo-700 mt-1.5">
                  {draft.personal.linkedin && (
                    <a
                      href={draft.personal.linkedin}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 hover:underline"
                    >
                      LinkedIn <ExternalLink className="w-3 h-3 no-print" />
                    </a>
                  )}
                  {draft.personal.github && (
                    <a
                      href={draft.personal.github}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 hover:underline"
                    >
                      GitHub <ExternalLink className="w-3 h-3 no-print" />
                    </a>
                  )}
                  {draft.personal.portfolio && (
                    <a
                      href={draft.personal.portfolio}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 hover:underline"
                    >
                      Portfolio <ExternalLink className="w-3 h-3 no-print" />
                    </a>
                  )}
                </div>
              )}
            </header>

            {/* Summary */}
            {draft.personal.summary.trim() && (
              <section className="mt-4">
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">
                  Summary
                </h3>
                <p className="text-xs sm:text-[13px] text-slate-700 leading-relaxed">
                  {draft.personal.summary}
                </p>
              </section>
            )}

            {/* Education */}
            {draft.education.length > 0 && (
              <section className="mt-4">
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">
                  Education
                </h3>
                <div className="space-y-2">
                  {draft.education.map((edu) => (
                    <div key={edu.id} className="flex items-start justify-between gap-4">
                      <div>
                        <p className="text-sm font-semibold text-slate-900">
                          {edu.institution || 'Institution'}
                        </p>
                        <p className="text-xs text-slate-600">{edu.degree}</p>
                      </div>
                      <div className="text-right text-xs text-slate-600 tabular-nums shrink-0">
                        {edu.year && <p>{edu.year}</p>}
                        {edu.gpa && <p className="font-medium text-slate-800">{edu.gpa}</p>}
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            )}

            {/* Skills */}
            {draft.skills.length > 0 && (
              <section className="mt-4">
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">
                  Technical Skills
                </h3>
                <p className="text-xs sm:text-[13px] text-slate-700 leading-relaxed">
                  {draft.skills.join(' · ')}
                </p>
              </section>
            )}

            {/* Projects */}
            {draft.projects.length > 0 && (
              <section className="mt-4">
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">
                  Projects
                </h3>
                <div className="space-y-3">
                  {draft.projects.map((proj) => (
                    <div key={proj.id}>
                      <div className="flex items-baseline justify-between gap-2">
                        <p className="text-sm font-semibold text-slate-900">
                          {proj.name || 'Project Name'}
                        </p>
                        {proj.techStack && (
                          <span className="text-[11px] font-medium text-slate-500">
                            {proj.techStack}
                          </span>
                        )}
                      </div>
                      {proj.description && (
                        <p className="text-xs text-slate-700 leading-relaxed mt-1">
                          {proj.description}
                        </p>
                      )}
                      {proj.link && (
                        <p className="text-[11px] text-indigo-700 mt-0.5 break-all">{proj.link}</p>
                      )}
                    </div>
                  ))}
                </div>
              </section>
            )}

            {/* Certifications */}
            {draft.certifications.length > 0 && (
              <section className="mt-4">
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">
                  Certifications
                </h3>
                <ul className="space-y-1">
                  {draft.certifications.map((cert) => (
                    <li
                      key={cert.id}
                      className="flex items-center justify-between text-xs text-slate-700"
                    >
                      <span>
                        <strong className="font-medium text-slate-900">
                          {cert.name || 'Certification'}
                        </strong>
                        {cert.issuer ? ` — ${cert.issuer}` : ''}
                      </span>
                      {cert.year && (
                        <span className="text-slate-500 tabular-nums">{cert.year}</span>
                      )}
                    </li>
                  ))}
                </ul>
              </section>
            )}
          </div>
        </div>
      </div>

      <ConfirmDialog
        open={Boolean(deleteConfirm)}
        onClose={() => setDeleteConfirm(null)}
        onConfirm={confirmRemoveItem}
        title="Remove Resume Entry"
        message={`Remove "${deleteConfirm?.label ?? ''}" from your resume?`}
      />
    </div>
  );
}
