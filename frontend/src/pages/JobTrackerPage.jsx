import React, { useState, useEffect, useCallback } from 'react';
import {
  Briefcase,
  Plus,
  Trash2,
  ExternalLink,
  FileCheck,
  Save,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';
import { trackerApi, atsApi } from '../api/client.js';
import { enqueueMutation } from '../offline/syncQueue.js';
import { Card, Button, Badge, Alert, LoadingSpinner } from '../components/UI.jsx';

const STAGES = [
  { id: 'saved', label: 'Saved', variant: 'neutral' },
  { id: 'applied', label: 'Applied', variant: 'primary' },
  { id: 'interview', label: 'Interview', variant: 'warning' },
  { id: 'offer', label: 'Offer', variant: 'success' },
  { id: 'rejected', label: 'Rejected', variant: 'danger' },
];

export const JobTrackerPage = () => {
  const { email } = useAuth();
  const [applications, setApplications] = useState([]);
  const [tailoredResumes, setTailoredResumes] = useState([]);
  const [activeStage, setActiveStage] = useState('all');
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  // New application form
  const [company, setCompany] = useState('');
  const [role, setRole] = useState('');
  const [stage, setStage] = useState('saved');
  const [jobUrl, setJobUrl] = useState('');
  const [location, setLocation] = useState('');
  const [tailoredResumeId, setTailoredResumeId] = useState('');
  const [notes, setNotes] = useState('');

  const loadData = useCallback(async () => {
    if (!email) return;
    setLoading(true);
    try {
      const [appsRes, atsRes] = await Promise.all([
        trackerApi.listApplications(email),
        atsApi.listTailored(email).catch(() => ({ data: [] })),
      ]);
      setApplications(appsRes?.data || []);
      setTailoredResumes(atsRes?.data || []);
    } catch (err) {
      setErrorMsg(err.message || 'Could not load applications.');
    } finally {
      setLoading(false);
    }
  }, [email]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleAdd = async (e) => {
    e.preventDefault();
    setCreating(true);
    setErrorMsg('');
    try {
      const res = await trackerApi.createApplication(email, {
        company: company.trim(),
        role: role.trim(),
        stage,
        jobUrl: jobUrl.trim(),
        location: location.trim(),
        tailoredResumeId: tailoredResumeId || null,
        notes: notes.trim(),
      });
      if (res?.data) {
        await loadData();
        setCompany('');
        setRole('');
        setJobUrl('');
        setLocation('');
        setNotes('');
        setTailoredResumeId('');
      }
    } catch (err) {
      setErrorMsg(err.message || 'Failed to save application.');
    } finally {
      setCreating(false);
    }
  };

  const handleStageChange = async (app, nextStage) => {
    setApplications((prev) =>
      prev.map((a) => (a._id === app._id ? { ...a, stage: nextStage } : a))
    );
    try {
      await trackerApi.updateApplication(email, app._id, { stage: nextStage });
    } catch {
      await enqueueMutation({
        type: 'tracker_update',
        email,
        payload: { id: app._id, data: { stage: nextStage } },
      });
    }
  };

  const handleDelete = async (app) => {
    if (!window.confirm(`Delete application for ${app.role} at ${app.company}?`)) return;
    try {
      await trackerApi.deleteApplication(email, app._id);
      setApplications((prev) => prev.filter((a) => a._id !== app._id));
    } catch (err) {
      setErrorMsg(err.message || 'Failed to delete application.');
    }
  };

  if (loading) {
    return <LoadingSpinner label="Loading Job Application Tracker..." size="lg" />;
  }

  const stageCounts = STAGES.reduce((acc, s) => {
    acc[s.id] = applications.filter((a) => a.stage === s.id).length;
    return acc;
  }, {});

  const visible =
    activeStage === 'all'
      ? applications
      : applications.filter((a) => a.stage === activeStage);

  return (
    <div className="max-w-6xl mx-auto py-6 space-y-6 animate-fade-in-up">
      <div className="pb-4 border-b border-slate-200/75 dark:border-white/[0.08]">
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white tracking-tight flex items-center gap-2">
          <Briefcase className="w-6 h-6 text-indigo-600 dark:text-indigo-400" />
          <span className="liquid-gradient-text">Job Application</span> Tracker
        </h1>
        <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">
          Track every opportunity from Saved → Applied → Interview → Offer, linked directly to its tailored ATS resume.
        </p>
      </div>

      {errorMsg && <Alert type="danger" message={errorMsg} />}

      {/* Stage Filter Pills */}
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => setActiveStage('all')}
          className={`px-3 py-1.5 rounded-full text-xs font-semibold transition-all cursor-pointer ${
            activeStage === 'all'
              ? 'liquid-gradient-btn text-white shadow-sm'
              : 'liquid-surface text-slate-700 hover:border-indigo-400 dark:text-slate-300'
          }`}
        >
          All ({applications.length})
        </button>
        {STAGES.map((s) => (
          <button
            key={s.id}
            type="button"
            onClick={() => setActiveStage(s.id)}
            className={`px-3 py-1.5 rounded-full text-xs font-semibold cursor-pointer ${
              activeStage === s.id
                ? 'bg-indigo-600 text-white'
                : 'bg-white border border-slate-300 text-slate-700 hover:border-indigo-500 dark:bg-slate-900 dark:border-slate-800 dark:text-slate-300'
            }`}
          >
            {s.label} ({stageCounts[s.id] || 0})
          </button>
        ))}
      </div>

      {/* Add Application Form */}
      <Card>
        <h3 className="text-sm font-semibold text-slate-900 dark:text-white mb-3 flex items-center gap-2">
          <Plus className="w-4 h-4 text-indigo-600 dark:text-indigo-400" /> Add Opportunity
        </h3>
        <form onSubmit={handleAdd} className="space-y-3">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <input
              type="text"
              required
              placeholder="Company *"
              value={company}
              onChange={(e) => setCompany(e.target.value)}
              className="bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-800 rounded-lg px-3 py-2 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-indigo-500"
            />
            <input
              type="text"
              required
              placeholder="Role Title *"
              value={role}
              onChange={(e) => setRole(e.target.value)}
              className="bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-800 rounded-lg px-3 py-2 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-indigo-500"
            />
            <select
              value={stage}
              onChange={(e) => setStage(e.target.value)}
              className="bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-800 rounded-lg px-3 py-2 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-indigo-500"
            >
              {STAGES.map((s) => (
                <option key={s.id} value={s.id}>{s.label}</option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <input
              type="url"
              placeholder="Job Posting URL (https://...)"
              value={jobUrl}
              onChange={(e) => setJobUrl(e.target.value)}
              className="bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-800 rounded-lg px-3 py-2 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-indigo-500"
            />
            <input
              type="text"
              placeholder="Location / Remote"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              className="bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-800 rounded-lg px-3 py-2 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-indigo-500"
            />
            <select
              value={tailoredResumeId}
              onChange={(e) => setTailoredResumeId(e.target.value)}
              className="bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-800 rounded-lg px-3 py-2 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-indigo-500"
            >
              <option value="">Link Tailored ATS Resume (optional)</option>
              {tailoredResumes.map((r) => (
                <option key={r._id} value={r._id}>
                  {r.targetRole} ({r.tailoredScore?.overallScore ?? '?'}/100)
                </option>
              ))}
            </select>
          </div>

          <div className="flex flex-col sm:flex-row gap-3">
            <input
              type="text"
              placeholder="Notes (referral contact, interview date, next step...)"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="flex-1 bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-800 rounded-lg px-3 py-2 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-indigo-500"
            />
            <Button type="submit" size="sm" isLoading={creating} icon={Save}>
              Save Application
            </Button>
          </div>
        </form>
      </Card>

      {/* Application List */}
      <div className="space-y-3">
        {visible.length === 0 ? (
          <Card>
            <p className="text-xs text-slate-600 dark:text-slate-400 text-center py-6">
              No tracked applications in this view yet. Add your first target role above!
            </p>
          </Card>
        ) : (
          visible.map((app) => {
            const meta = STAGES.find((s) => s.id === app.stage) || STAGES[0];
            const linked = app.tailoredResumeId;

            return (
              <Card key={app._id} hover className="border-slate-200 dark:border-slate-800">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="space-y-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="text-sm font-bold text-slate-900 dark:text-white">{app.role}</h3>
                      <Badge variant={meta.variant}>{meta.label}</Badge>
                      {linked && typeof linked === 'object' && (
                        <Badge variant="purple">
                          <FileCheck className="w-3 h-3 inline mr-1" />
                          ATS {linked.tailoredScore?.overallScore ?? '?'}
                        </Badge>
                      )}
                    </div>
                    <div className="text-xs text-slate-600 dark:text-slate-400 flex flex-wrap items-center gap-3">
                      <span className="font-semibold text-slate-800 dark:text-slate-300">{app.company}</span>
                      {app.location && <span>• {app.location}</span>}
                      {app.jobUrl && (
                        <a
                          href={app.jobUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-indigo-600 dark:text-indigo-400 hover:underline inline-flex items-center gap-1"
                        >
                          Listing <ExternalLink className="w-3 h-3" />
                        </a>
                      )}
                    </div>
                    {app.notes && (
                      <p className="text-[11px] text-slate-600 dark:text-slate-400 pt-1 break-words">{app.notes}</p>
                    )}
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <select
                      value={app.stage}
                      onChange={(e) => handleStageChange(app, e.target.value)}
                      className="bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-lg px-2.5 py-1.5 text-xs text-slate-900 dark:text-slate-200 focus:outline-none focus:border-indigo-500"
                    >
                      {STAGES.map((s) => (
                        <option key={s.id} value={s.id}>{s.label}</option>
                      ))}
                    </select>
                    <Button
                      size="sm"
                      variant="outline"
                      icon={Trash2}
                      onClick={() => handleDelete(app)}
                      title="Delete application"
                    />
                  </div>
                </div>
              </Card>
            );
          })
        )}
      </div>
    </div>
  );
};
