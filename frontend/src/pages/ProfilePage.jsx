import React, { useState, useEffect } from 'react';
import { User, Save, FileText, ArrowRight, Plus, Trash2, Target } from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';
import { candidateApi } from '../api/client.js';
import { Card, Button, Alert, Badge } from '../components/UI.jsx';
import { Link } from 'react-router-dom';

export const ProfilePage = () => {
  const { candidate, email, refreshProfile } = useAuth();

  const [fullName, setFullName] = useState('');
  const [currentTitle, setCurrentTitle] = useState('');
  const [currentIndustry, setCurrentIndustry] = useState('');
  const [targetRole, setTargetRole] = useState('');
  const [targetIndustry, setTargetIndustry] = useState('');
  const [yearsOfExperience, setYearsOfExperience] = useState(0);
  const [skillsText, setSkillsText] = useState('');
  const [linkedin, setLinkedin] = useState('');
  const [github, setGithub] = useState('');
  const [portfolio, setPortfolio] = useState('');

  const [saving, setSaving] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [pivotTargets, setPivotTargets] = useState([]);
  const [activeTargetId, setActiveTargetId] = useState(null);
  const [newTargetLabel, setNewTargetLabel] = useState('');
  const [newTargetRole, setNewTargetRole] = useState('');

  useEffect(() => {
    if (candidate) {
      setFullName(candidate.fullName || '');
      setCurrentTitle(candidate.currentTitle || '');
      setCurrentIndustry(candidate.currentIndustry || '');
      setTargetRole(candidate.targetRole || '');
      setTargetIndustry(candidate.targetIndustry || '');
      setYearsOfExperience(candidate.yearsOfExperience || 0);
      setSkillsText((candidate.skills || []).join(', '));
      setLinkedin(candidate.socialLinks?.linkedin || '');
      setGithub(candidate.socialLinks?.github || '');
      setPortfolio(candidate.socialLinks?.portfolio || '');
      setPivotTargets(Array.isArray(candidate.pivotTargets) ? candidate.pivotTargets : []);
      setActiveTargetId(candidate.activeTargetId || null);
    }
  }, [candidate]);

  const handleAddTarget = async () => {
    const label = newTargetLabel.trim();
    const role = newTargetRole.trim();
    if (!label || !role) return;
    setSaving(true);
    setErrorMsg('');
    try {
      const updatedTargets = [
        ...pivotTargets.map((t) => ({
          label: t.label,
          targetRole: t.targetRole,
          targetIndustry: t.targetIndustry || '',
          hoursPerWeek: t.hoursPerWeek || 8,
          targetWeeks: t.targetWeeks || 8,
        })),
        { label, targetRole: role, targetIndustry: targetIndustry.trim(), hoursPerWeek: 8, targetWeeks: 8 },
      ];
      await candidateApi.updateProfile(email, { pivotTargets: updatedTargets, targetRole: role });
      setNewTargetLabel('');
      setNewTargetRole('');
      await refreshProfile();
      setSuccessMsg(`Added pivot target "${label}".`);
    } catch (err) {
      setErrorMsg(err.message || 'Failed to add pivot target.');
    } finally {
      setSaving(false);
    }
  };

  const handleSwitchTarget = async (target) => {
    setSaving(true);
    setErrorMsg('');
    try {
      await candidateApi.updateProfile(email, {
        activeTargetId: target._id || null,
        targetRole: target.targetRole,
        targetIndustry: target.targetIndustry || targetIndustry,
      });
      await refreshProfile();
      setSuccessMsg(`Switched active pivot target to "${target.label}".`);
    } catch (err) {
      setErrorMsg(err.message || 'Failed to switch pivot target.');
    } finally {
      setSaving(false);
    }
  };

  const handleRemoveTarget = async (targetId) => {
    setSaving(true);
    setErrorMsg('');
    try {
      const updatedTargets = pivotTargets
        .filter((t) => t._id !== targetId)
        .map((t) => ({
          label: t.label,
          targetRole: t.targetRole,
          targetIndustry: t.targetIndustry || '',
          hoursPerWeek: t.hoursPerWeek || 8,
          targetWeeks: t.targetWeeks || 8,
        }));
      await candidateApi.updateProfile(email, {
        pivotTargets: updatedTargets,
        ...(activeTargetId === targetId ? { activeTargetId: null } : {}),
      });
      await refreshProfile();
    } catch (err) {
      setErrorMsg(err.message || 'Failed to remove pivot target.');
    } finally {
      setSaving(false);
    }
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    setSuccessMsg('');
    setErrorMsg('');

    try {
      const skillsArray = skillsText
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean);

      await candidateApi.updateProfile(email, {
        fullName: fullName.trim(),
        currentTitle: currentTitle.trim(),
        currentIndustry: currentIndustry.trim(),
        targetRole: targetRole.trim(),
        targetIndustry: targetIndustry.trim(),
        yearsOfExperience: Number(yearsOfExperience) || 0,
        skills: skillsArray,
        socialLinks: {
          linkedin: linkedin.trim(),
          github: github.trim(),
          portfolio: portfolio.trim(),
        },
      });

      await refreshProfile();
      setSuccessMsg('Profile updated successfully.');
    } catch (err) {
      setErrorMsg(err.message || 'Failed to update profile.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto py-6 space-y-6 animate-fade-in-up">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-200/75 dark:border-white/[0.08]">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-[#080808] dark:text-white tracking-tight flex items-center gap-2">
            <User className="w-6 h-6 text-[#269BFF] dark:text-[#00E5E5]" />
            <span className="liquid-gradient-text">Candidate Profile</span>
          </h1>
          <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">
            Manage your personal background, declared competencies, and pivot target specifications.
          </p>
        </div>
        <div className="self-start sm:self-auto max-w-full">
          <Badge variant="purple" className="truncate max-w-[280px] sm:max-w-none">
            {email}
          </Badge>
        </div>
      </div>

      {successMsg && <Alert type="success" message={successMsg} />}
      {errorMsg && <Alert type="danger" message={errorMsg} />}

      <form onSubmit={handleSave} className="space-y-6">
        <Card>
          <h3 className="text-sm font-semibold text-slate-900 dark:text-white mb-4">Core Identity</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                Full Name <span className="text-rose-600 dark:text-rose-400">*</span>
              </label>
              <input
                type="text"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg px-3.5 py-2 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-indigo-500"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">Email Address</label>
              <input
                type="email"
                disabled
                value={email}
                className="w-full bg-slate-50 dark:bg-slate-950/50 border border-slate-200 dark:border-slate-800 rounded-lg px-3.5 py-2 text-sm text-slate-600 dark:text-slate-400 cursor-not-allowed"
              />
            </div>
          </div>
        </Card>

        <Card>
          <h3 className="text-sm font-semibold text-slate-900 dark:text-white mb-4">Current Experience & Target Pivot</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">Current Title</label>
              <input
                type="text"
                value={currentTitle}
                onChange={(e) => setCurrentTitle(e.target.value)}
                placeholder="e.g. Senior Software Engineer"
                className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg px-3.5 py-2 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-indigo-500"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">Current Industry</label>
              <input
                type="text"
                value={currentIndustry}
                onChange={(e) => setCurrentIndustry(e.target.value)}
                placeholder="e.g. Fintech / SaaS"
                className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg px-3.5 py-2 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-indigo-500"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-4">
            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                Target Role (Pivot Objective)
              </label>
              <input
                type="text"
                value={targetRole}
                onChange={(e) => setTargetRole(e.target.value)}
                placeholder="e.g. Principal Cloud Platform Architect"
                className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg px-3.5 py-2 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-indigo-500"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">Years of Experience</label>
              <input
                type="number"
                min="0"
                max="60"
                value={yearsOfExperience}
                onChange={(e) => setYearsOfExperience(e.target.value)}
                className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg px-3.5 py-2 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-indigo-500"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
              Declared Skills <span className="text-slate-500 font-normal">(comma-separated)</span>
            </label>
            <textarea
              rows={2}
              value={skillsText}
              onChange={(e) => setSkillsText(e.target.value)}
              placeholder="e.g. Node.js, Express, React, MongoDB, Docker, AWS"
              className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg px-3.5 py-2 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-indigo-500"
            />
            <span className="text-[11px] text-slate-500 mt-1 block">
              Skills listed here without direct project context in your resume will be flagged as Partial evidence in gap analysis.
            </span>
          </div>
        </Card>

        <Card>
          <h3 className="text-sm font-semibold text-slate-900 dark:text-white mb-4">Social & Portfolio Links</h3>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">LinkedIn URL</label>
              <input
                type="url"
                value={linkedin}
                onChange={(e) => setLinkedin(e.target.value)}
                placeholder="https://linkedin.com/in/username"
                className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg px-3.5 py-2 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-indigo-500"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">GitHub URL</label>
              <input
                type="url"
                value={github}
                onChange={(e) => setGithub(e.target.value)}
                placeholder="https://github.com/username"
                className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg px-3.5 py-2 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-indigo-500"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">Portfolio / Website</label>
              <input
                type="url"
                value={portfolio}
                onChange={(e) => setPortfolio(e.target.value)}
                placeholder="https://yourportfolio.dev"
                className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg px-3.5 py-2 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-indigo-500"
              />
            </div>
          </div>
        </Card>

        {/* Multi-Target Pivot Switcher */}
        <Card>
          <div className="flex items-center justify-between gap-2 mb-3">
            <div>
              <h3 className="text-sm font-semibold text-slate-900 dark:text-white flex items-center gap-2">
                <Target className="w-4 h-4 text-indigo-600 dark:text-indigo-400" /> Multi-Target Pivot Switcher
              </h3>
              <p className="text-[11px] text-slate-600 dark:text-slate-400 mt-0.5">
                Track multiple career pivot goals (e.g., AI Agent Engineer vs. QA Automation / SDET) without overwriting past analyses.
              </p>
            </div>
          </div>

          {pivotTargets.length > 0 && (
            <div className="space-y-2 mb-4">
              {pivotTargets.map((t) => {
                const isActive = activeTargetId === t._id || (!activeTargetId && targetRole === t.targetRole);
                return (
                  <div
                    key={t._id || t.label}
                    className={`flex flex-wrap items-center justify-between gap-2 p-2.5 rounded-lg border text-xs ${
                      isActive
                        ? 'bg-indigo-500/10 border-indigo-500/40'
                        : 'bg-slate-50 dark:bg-slate-950 border-slate-200 dark:border-slate-800'
                    }`}
                  >
                    <div>
                      <div className="font-semibold text-slate-900 dark:text-white flex items-center gap-2">
                        {t.label}
                        {isActive && <Badge variant="primary">Active</Badge>}
                      </div>
                      <div className="text-[11px] text-slate-600 dark:text-slate-400">{t.targetRole}</div>
                    </div>
                    <div className="flex items-center gap-2">
                      {!isActive && (
                        <Button
                          type="button"
                          size="sm"
                          variant="outline"
                          onClick={() => handleSwitchTarget(t)}
                        >
                          Switch
                        </Button>
                      )}
                      {t._id && (
                        <Button
                          type="button"
                          size="sm"
                          variant="outline"
                          onClick={() => handleRemoveTarget(t._id)}
                          icon={Trash2}
                          title="Remove target"
                        />
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
            <input
              type="text"
              placeholder="Label (e.g. Pivot A)"
              value={newTargetLabel}
              onChange={(e) => setNewTargetLabel(e.target.value)}
              className="bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg px-3 py-1.5 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-indigo-500"
            />
            <input
              type="text"
              placeholder="Target Role (e.g. QA Automation / SDET)"
              value={newTargetRole}
              onChange={(e) => setNewTargetRole(e.target.value)}
              className="bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg px-3 py-1.5 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-indigo-500"
            />
            <Button
              type="button"
              size="sm"
              variant="secondary"
              onClick={handleAddTarget}
              disabled={!newTargetLabel.trim() || !newTargetRole.trim() || saving}
              icon={Plus}
            >
              Add Pivot Target
            </Button>
          </div>
        </Card>

        {/* Resume summary link */}
        <Card>
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <FileText className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
              <div>
                <h4 className="text-sm font-semibold text-slate-900 dark:text-white">Active Resume Document</h4>
                <p className="text-xs text-slate-600 dark:text-slate-400">
                  {candidate?.resume?.originalName
                    ? `Currently uploaded: ${candidate.resume.originalName} (${candidate.resume.parsedMeta?.wordCount || 0} words)`
                    : 'No resume uploaded yet.'}
                </p>
              </div>
            </div>
            <Link to="/resume" className="w-full sm:w-auto">
              <Button variant="secondary" size="sm" icon={ArrowRight} className="w-full sm:w-auto">
                {candidate?.resume?.originalName ? 'Replace / View Resume' : 'Upload Resume'}
              </Button>
            </Link>
          </div>
        </Card>

        <div className="flex justify-end pt-2">
          <Button type="submit" size="md" isLoading={saving} icon={Save} className="w-full sm:w-auto">
            Save Profile Changes
          </Button>
        </div>
      </form>
    </div>
  );
};

