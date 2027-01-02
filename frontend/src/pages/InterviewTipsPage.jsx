import React, { useState, useEffect, useCallback, useRef } from 'react';
import {
  Lightbulb,
  Target,
  AlertTriangle,
  Sparkles,
  Copy,
  Check,
  Mail,
  Send,
  Layers,
  ShieldCheck,
  HelpCircle,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';
import { interviewApi } from '../api/client.js';
import { RECOVERY_PLAYBOOK } from '../data/interviewChallenges/commonAndTips.js';
import { Card, Button, Badge, Alert, LoadingSpinner } from '../components/UI.jsx';

export const InterviewTipsPage = () => {
  const { candidate, email } = useAuth();

  const [tips, setTips] = useState(null);
  const [selectedDomain, setSelectedDomain] = useState('');
  const [loadingTips, setLoadingTips] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');

  // Outreach Generator State
  const [targetRole, setTargetRole] = useState(candidate?.targetRole || '');
  const [company, setCompany] = useState('');
  const [recruiterName, setRecruiterName] = useState('');
  const [jobDescription, setJobDescription] = useState('');
  const [tone, setTone] = useState('concise');
  const [consentToAi, setConsentToAi] = useState(false);
  const [generating, setGenerating] = useState(false);
  const [outreach, setOutreach] = useState(null);
  const [copiedKey, setCopiedKey] = useState('');

  const candidateTargetRole = candidate?.targetRole || '';
  const hasSeededRoleRef = useRef(false);

  // Seed Target Role from profile ONLY once so clearing the field stays empty.
  useEffect(() => {
    if (candidateTargetRole && !hasSeededRoleRef.current) {
      hasSeededRoleRef.current = true;
      setTargetRole((prev) => prev || candidateTargetRole);
    }
  }, [candidateTargetRole]);

  const loadTips = useCallback(
    async (domainOverride = '') => {
      if (!email) return;
      setLoadingTips(true);
      setErrorMsg('');
      try {
        const res = await interviewApi.getTips(email, {
          role: candidateTargetRole || undefined,
          domain: domainOverride || undefined,
        });
        if (res?.data) {
          setTips(res.data);
          if (!domainOverride) {
            setSelectedDomain(res.data.domain);
          }
        }
      } catch (err) {
        setErrorMsg(err.message || 'Failed to load interview tips.');
      } finally {
        setLoadingTips(false);
      }
    },
    [email, candidateTargetRole]
  );

  useEffect(() => {
    loadTips('');
  }, [loadTips]);

  const handleDomainChange = (domain) => {
    setSelectedDomain(domain);
    loadTips(domain);
  };

  const handleGenerateOutreach = async (e) => {
    e.preventDefault();
    setGenerating(true);
    setErrorMsg('');
    try {
      const res = await interviewApi.generateOutreach(email, {
        targetRole: targetRole.trim(),
        company: company.trim(),
        recruiterName: recruiterName.trim(),
        jobDescription: jobDescription.trim(),
        tone,
        consentToAiProcessing: consentToAi,
      });
      if (res?.data) {
        setOutreach(res.data);
      }
    } catch (err) {
      setErrorMsg(err.message || 'Failed to generate outreach drafts.');
    } finally {
      setGenerating(false);
    }
  };

  const copyText = async (key, text) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedKey(key);
      setTimeout(() => setCopiedKey(''), 1800);
    } catch {
      setErrorMsg('Could not copy to clipboard — please select and copy manually.');
    }
  };

  return (
    <div className="max-w-6xl mx-auto py-6 space-y-8 animate-fade-in-up">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-900/8 dark:border-white/[0.1]">
        <div>
          <h1 className="text-2xl font-bold text-[#080808] dark:text-white tracking-tight flex items-center gap-2">
            <Lightbulb className="w-6 h-6 text-[#269BFF] dark:text-[#00E5E5]" />
            <span className="liquid-gradient-text">Field-Specific Tips</span> &amp; Recruiter Outreach
          </h1>
          <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">
            Learn what interviewers evaluate for your target role and draft honest, JD-tailored outreach.
          </p>
        </div>

        {tips?.availableDomains && (
          <select
            value={selectedDomain}
            onChange={(e) => handleDomainChange(e.target.value)}
            className="bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-800 text-xs text-slate-800 dark:text-slate-200 rounded-lg px-3 py-2 focus:outline-none focus:border-indigo-500"
          >
            {tips.availableDomains.map((d) => (
              <option key={d.domain} value={d.domain}>
                {d.title}
              </option>
            ))}
          </select>
        )}
      </div>

      {errorMsg && <Alert type="danger" message={errorMsg} />}

      {/* Field-Specific Tips Section */}
      {loadingTips ? (
        <LoadingSpinner label="Loading field-specific interview tips..." size="md" />
      ) : tips ? (
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Card className="border-emerald-500/30">
              <h3 className="text-sm font-bold text-emerald-700 dark:text-emerald-300 mb-3 flex items-center gap-2">
                <Target className="w-4 h-4" /> What Interviewers Look For ({tips.title})
              </h3>
              <ul className="space-y-2 text-xs text-slate-700 dark:text-slate-300">
                {tips.whatInterviewersLookFor.map((item, idx) => (
                  <li key={idx} className="flex items-start gap-2">
                    <span className="text-emerald-600 dark:text-emerald-400 font-bold">•</span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </Card>

            <Card className="border-rose-500/30">
              <h3 className="text-sm font-bold text-rose-700 dark:text-rose-300 mb-3 flex items-center gap-2">
                <AlertTriangle className="w-4 h-4" /> Common Traps & Instant Rejections
              </h3>
              <ul className="space-y-2 text-xs text-slate-700 dark:text-slate-300">
                {tips.commonTraps.map((trap, idx) => (
                  <li key={idx} className="flex items-start gap-2">
                    <span className="text-rose-600 dark:text-rose-400 font-bold">×</span>
                    <span>{trap}</span>
                  </li>
                ))}
              </ul>
            </Card>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Card>
              <h3 className="text-sm font-bold text-indigo-700 dark:text-indigo-300 mb-3 flex items-center gap-2">
                <Sparkles className="w-4 h-4" /> How to Frame Past Projects
              </h3>
              <ul className="space-y-2 text-xs text-slate-700 dark:text-slate-300">
                {tips.howToFrameProjects.map((tip, idx) => (
                  <li key={idx} className="flex items-start gap-2 bg-slate-50 dark:bg-slate-950/70 p-2.5 rounded-lg border border-slate-200 dark:border-slate-800">
                    <span className="text-indigo-600 dark:text-indigo-400 font-bold">{idx + 1}.</span>
                    <span>{tip}</span>
                  </li>
                ))}
              </ul>
            </Card>

            <Card>
              <h3 className="text-sm font-bold text-purple-700 dark:text-purple-300 mb-3 flex items-center gap-2">
                <Layers className="w-4 h-4" /> Typical Interview Loop Breakdown
              </h3>
              <div className="space-y-2">
                {tips.roundBreakdown.map((r, idx) => (
                  <div key={idx} className="p-2.5 rounded-lg bg-slate-50 dark:bg-slate-950/70 border border-slate-200 dark:border-slate-800 text-xs">
                    <div className="font-semibold text-slate-900 dark:text-white">{r.round}</div>
                    <div className="text-[11px] text-slate-600 dark:text-slate-400 mt-0.5">{r.focus}</div>
                  </div>
                ))}
              </div>
            </Card>
          </div>
        </div>
      ) : null}

      {/* Universal Recovery Playbook: When You Don't Know the Answer */}
      <Card className="border-amber-300 dark:border-amber-500/40 bg-gradient-to-br from-amber-50/60 to-white dark:from-slate-900 dark:to-amber-950/15 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-amber-200 dark:border-slate-800">
          <div>
            <h2 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <ShieldCheck className="w-5 h-5 text-amber-600 dark:text-amber-400" />
              When You Don&apos;t Know the Answer — Live Recovery Playbook
            </h2>
            <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">
              Honest, calm, word-for-word scripts that keep interviewers confident in you even when a question catches you off guard.
            </p>
          </div>
          <Badge variant="warning">Never Bluff</Badge>
        </div>

        {/* 90-Second Intro Formula */}
        <div>
          <h3 className="text-xs font-bold uppercase tracking-wider text-indigo-700 dark:text-indigo-300 mb-2.5">
            90-Second Self-Introduction Formula
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
            {RECOVERY_PLAYBOOK.introFormula.map((item) => (
              <div
                key={item.step}
                className="p-3 rounded-xl bg-white dark:bg-slate-950/70 border border-slate-200 dark:border-slate-800 text-xs"
              >
                <div className="font-bold text-slate-900 dark:text-white mb-1">{item.step}</div>
                <p className="text-[11px] text-slate-600 dark:text-slate-400 leading-relaxed">{item.detail}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Word-for-Word Recovery Scripts */}
        <div className="space-y-2.5">
          <h3 className="text-xs font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-300">
            5 Word-for-Word Scripts When You Get Stuck
          </h3>
          {RECOVERY_PLAYBOOK.whenYouDontKnowScripts.map((item, idx) => (
            <div
              key={idx}
              className="p-3.5 rounded-xl bg-white dark:bg-slate-950/70 border border-slate-200 dark:border-slate-800 space-y-1.5 text-xs"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-bold text-slate-900 dark:text-white">{item.situation}</span>
                <Button
                  size="sm"
                  variant="outline"
                  icon={copiedKey === `script_${idx}` ? Check : Copy}
                  onClick={() => copyText(`script_${idx}`, item.script.replace(/^"|"$/g, ''))}
                >
                  {copiedKey === `script_${idx}` ? 'Copied' : 'Copy'}
                </Button>
              </div>
              <p className="text-indigo-900 dark:text-indigo-200 italic leading-relaxed">{item.script}</p>
              <p className="text-[11px] text-emerald-700 dark:text-emerald-400">
                <strong>Why it works:</strong> {item.whyItWorks}
              </p>
            </div>
          ))}
        </div>

        {/* Phrases to Avoid + Smart Questions to Ask */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-2">
            <h3 className="text-xs font-bold uppercase tracking-wider text-rose-700 dark:text-rose-300">
              Phrases to Avoid -&gt; Say Instead
            </h3>
            <div className="space-y-2">
              {RECOVERY_PLAYBOOK.phrasesToAvoid.map((pair, idx) => (
                <div
                  key={idx}
                  className="p-2.5 rounded-lg bg-white dark:bg-slate-950/70 border border-slate-200 dark:border-slate-800 text-[11px] space-y-1"
                >
                  <div className="text-rose-700 dark:text-rose-300">
                    <strong>Avoid:</strong> {pair.bad}
                  </div>
                  <div className="text-emerald-700 dark:text-emerald-300">
                    <strong>Say:</strong> {pair.better}
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <h3 className="text-xs font-bold uppercase tracking-wider text-purple-700 dark:text-purple-300 flex items-center gap-1.5">
              <HelpCircle className="w-3.5 h-3.5" /> Smart Questions to Ask Your Interviewer
            </h3>
            <ul className="space-y-2">
              {RECOVERY_PLAYBOOK.smartQuestionsToAsk.map((q, idx) => (
                <li
                  key={idx}
                  className="p-2.5 rounded-lg bg-white dark:bg-slate-950/70 border border-slate-200 dark:border-slate-800 text-xs text-slate-700 dark:text-slate-300 flex items-start gap-2"
                >
                  <span className="text-purple-600 dark:text-purple-400 font-bold">{idx + 1}.</span>
                  <span>{q}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </Card>

      {/* Cover Letter & Recruiter Outreach Generator */}
      <Card className="border-indigo-500/30">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-4 mb-4 border-b border-slate-200 dark:border-slate-800">
          <div>
            <h2 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <Mail className="w-5 h-5 text-indigo-600 dark:text-indigo-400" /> Cover Letter & Recruiter Outreach Generator
            </h2>
            <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">
              Grounded strictly in your verified resume skills. Missing numbers use honest <code className="text-indigo-600 dark:text-indigo-300">[X%]</code> placeholders.
            </p>
          </div>
          <Badge variant="purple">Zero Fabrication</Badge>
        </div>

        <form onSubmit={handleGenerateOutreach} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
            <input
              type="text"
              required
              placeholder="Target Role *"
              value={targetRole}
              onChange={(e) => setTargetRole(e.target.value)}
              className="bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-800 rounded-lg px-3 py-2 text-xs text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none focus:border-indigo-500"
            />
            <input
              type="text"
              placeholder="Company Name"
              value={company}
              onChange={(e) => setCompany(e.target.value)}
              className="bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-800 rounded-lg px-3 py-2 text-xs text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none focus:border-indigo-500"
            />
            <input
              type="text"
              placeholder="Recruiter Name (optional)"
              value={recruiterName}
              onChange={(e) => setRecruiterName(e.target.value)}
              className="bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-800 rounded-lg px-3 py-2 text-xs text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none focus:border-indigo-500"
            />
            <select
              value={tone}
              onChange={(e) => setTone(e.target.value)}
              className="bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-800 rounded-lg px-3 py-2 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-indigo-500"
            >
              <option value="concise">Tone: Concise</option>
              <option value="warm">Tone: Warm</option>
              <option value="direct">Tone: Direct</option>
            </select>
          </div>

          <textarea
            rows={5}
            required
            placeholder="Paste the target job description here (min 20 chars)..."
            value={jobDescription}
            onChange={(e) => setJobDescription(e.target.value)}
            className="w-full bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-800 rounded-xl p-3 text-xs text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none focus:border-indigo-500"
          />

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <label className="flex items-center gap-2 text-xs text-slate-600 dark:text-slate-400 cursor-pointer">
              <input
                type="checkbox"
                checked={consentToAi}
                onChange={(e) => setConsentToAi(e.target.checked)}
                className="rounded border-slate-300 dark:border-slate-700 accent-indigo-500"
              />
              Consent to send anonymized resume text to configured AI provider for custom polish
            </label>
            <Button type="submit" size="md" isLoading={generating} icon={Send}>
              Generate Outreach Drafts
            </Button>
          </div>
        </form>

        {outreach && (
          <div className="mt-6 pt-6 border-t border-slate-200 dark:border-slate-800 space-y-5">
            {outreach.groundingNotes?.length > 0 && (
              <div className="bg-slate-50 dark:bg-slate-950/70 p-3 rounded-xl border border-slate-200 dark:border-slate-800 text-[11px] text-slate-600 dark:text-slate-400 space-y-1">
                <div className="font-semibold text-emerald-700 dark:text-emerald-400">Grounding Check ({outreach.metadata?.engine})</div>
                {outreach.groundingNotes.map((n, idx) => (
                  <div key={idx}>• {n}</div>
                ))}
              </div>
            )}

            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <h4 className="text-xs font-bold text-slate-900 dark:text-white uppercase tracking-wider">LinkedIn DM (&lt; 300 chars)</h4>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => copyText('linkedin', outreach.linkedInMessage)}
                  icon={copiedKey === 'linkedin' ? Check : Copy}
                >
                  {copiedKey === 'linkedin' ? 'Copied' : 'Copy'}
                </Button>
              </div>
              <pre className="bg-slate-50 dark:bg-slate-950 p-3 rounded-xl border border-slate-200 dark:border-slate-800 text-xs text-slate-800 dark:text-slate-200 whitespace-pre-wrap font-sans">
                {outreach.linkedInMessage}
              </pre>
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <h4 className="text-xs font-bold text-slate-900 dark:text-white uppercase tracking-wider">Cold Email</h4>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => copyText('email', `Subject: ${outreach.coldEmailSubject}\n\n${outreach.coldEmailBody}`)}
                  icon={copiedKey === 'email' ? Check : Copy}
                >
                  {copiedKey === 'email' ? 'Copied' : 'Copy'}
                </Button>
              </div>
              <div className="bg-slate-50 dark:bg-slate-950 p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 space-y-2 text-xs">
                <div className="text-indigo-700 dark:text-indigo-300 font-semibold">Subject: {outreach.coldEmailSubject}</div>
                <pre className="text-slate-800 dark:text-slate-200 whitespace-pre-wrap font-sans leading-relaxed">
                  {outreach.coldEmailBody}
                </pre>
              </div>
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <h4 className="text-xs font-bold text-slate-900 dark:text-white uppercase tracking-wider">Tailored Cover Letter</h4>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => copyText('cover', outreach.coverLetter)}
                  icon={copiedKey === 'cover' ? Check : Copy}
                >
                  {copiedKey === 'cover' ? 'Copied' : 'Copy'}
                </Button>
              </div>
              <pre className="bg-slate-50 dark:bg-slate-950 p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 text-xs text-slate-800 dark:text-slate-200 whitespace-pre-wrap font-sans leading-relaxed">
                {outreach.coverLetter}
              </pre>
            </div>
          </div>
        )}
      </Card>
    </div>
  );
};
