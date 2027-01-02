import React, { useState, useEffect, useCallback, useRef } from 'react';
import { Link } from 'react-router-dom';
import {
  MessageSquare,
  Sparkles,
  Play,
  Send,
  CheckCircle2,
  Award,
  AlertCircle,
  ChevronLeft,
  ChevronRight,
  SkipForward,
  Trash2,
  AlertTriangle,
  Lightbulb,
  Plus,
  X,
  Mic,
  MicOff,
  Volume2,
  VolumeX,
  Video,
  RotateCcw,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';
import { interviewApi } from '../api/client.js';
import { Card, Button, Badge, ProgressBar, Alert, LoadingSpinner } from '../components/UI.jsx';
import { SolutionCodeBlock } from '../components/questions/SolutionCodeBlock.jsx';
import { UnderTheHoodBadge } from '../components/system/UnderTheHoodBadge.jsx';
import { LiveInterviewRoom } from '../components/interviews/LiveInterviewRoom.jsx';
import HireReportSection from '../components/interviews/HireReportSection.jsx';
import { PlainEnglishAnswerBox } from '../components/interviews/PlainEnglishAnswerBox.jsx';

const PRIMARY_STACK_PRESETS = [
  { id: 'mern', label: 'MERN Full-Stack', role: 'MERN Stack Developer', stacks: ['MERN', 'React', 'Node.js', 'MongoDB'] },
  { id: 'react', label: 'React.js / Frontend (JS, HTML, CSS)', role: 'React Frontend Developer', stacks: ['React', 'JavaScript', 'HTML & CSS'] },
  { id: 'angular', label: 'Angular / Vue Frontend', role: 'Angular / Vue Frontend Developer', stacks: ['Angular'] },
  { id: 'node', label: 'Node.js / Express Backend', role: 'Node.js Backend Developer', stacks: ['Node.js', 'Express'] },
  { id: 'java', label: 'Java / Spring Boot', role: 'Java Backend Developer', stacks: ['Java'] },
  { id: 'python', label: 'Python / FastAPI / Django', role: 'Python Backend Developer', stacks: ['Python'] },
  { id: 'go', label: 'Go / Microservices', role: 'Go Backend Developer', stacks: ['Go'] },
  { id: 'sql', label: 'SQL / PostgreSQL / MongoDB', role: 'Database / SQL Engineer', stacks: ['SQL', 'PostgreSQL', 'MongoDB'] },
  { id: 'ai', label: 'AI / ML / GenAI / RAG', role: 'AI / GenAI Engineer', stacks: ['AI Agents / LLMs'] },
  { id: 'qa', label: 'QA / SDET / Playwright', role: 'QA Automation / SDET Engineer', stacks: ['Playwright / QA'] },
  { id: 'cloud', label: 'Cloud / AWS / Docker / K8s', role: 'Cloud / DevOps Engineer', stacks: ['AWS', 'Docker', 'Kubernetes'] },
  { id: 'sysdesign', label: 'System Design (HLD & LLD)', role: 'Senior Software Architect', stacks: ['System Design'] },
];

const QUESTION_COUNT_OPTIONS = [
  { value: 3, label: '3 Questions (Quick)' },
  { value: 5, label: '5 Questions (Short)' },
  { value: 10, label: '10 Questions (Standard)' },
  { value: 15, label: '15 Questions (Extended)' },
  { value: 20, label: '20 Questions (Deep)' },
  { value: 30, label: '30 Questions (Full Marathon)' },
];

const PRESET_TECH_STACKS = [
  'MERN',
  'React',
  'JavaScript',
  'HTML & CSS',
  'Next.js',
  'Angular',
  'TypeScript',
  'Node.js',
  'Express',
  'Python',
  'Java',
  'Go',
  'SQL',
  'MongoDB',
  'PostgreSQL',
  'Redis',
  'Kafka',
  'Docker',
  'Kubernetes',
  'AWS',
  'Playwright / QA',
  'AI Agents / LLMs',
  'System Design',
];

const SENIORITY_OPTIONS = [
  { value: 'junior', label: 'Fresher / Junior' },
  { value: 'mid', label: 'Mid-Level' },
  { value: 'senior', label: 'Senior' },
  { value: 'staff', label: 'Staff' },
];

export const InterviewPage = () => {
  const { candidate, email } = useAuth();

  const [sessions, setSessions] = useState([]);
  const [activeSession, setActiveSession] = useState(null);
  const [loading, setLoading] = useState(true);

  // New Session Configuration
  const [interviewType, setInterviewType] = useState('mixed');
  const [seniority, setSeniority] = useState('junior');
  const [questionCount, setQuestionCount] = useState(10);
  const [primaryStackId, setPrimaryStackId] = useState('');
  const [targetRole, setTargetRole] = useState(candidate?.targetRole || 'MERN Stack Developer');
  const [selectedStacks, setSelectedStacks] = useState([]);
  const [customStack, setCustomStack] = useState('');
  const [consentToAi, setConsentToAi] = useState(false);
  const [creating, setCreating] = useState(false);

  // Voice Input State
  const [isListening, setIsListening] = useState(false);
  const [voiceNote, setVoiceNote] = useState('');
  const recognitionRef = useRef(null);

  // Active Answering State
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [answerText, setAnswerText] = useState('');
  const [followUpAnswerText, setFollowUpAnswerText] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submittingFollowUp, setSubmittingFollowUp] = useState(false);
  const [finalizing, setFinalizing] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [liveMode, setLiveMode] = useState(false);
  const [codeText, setCodeText] = useState('');
  const [codeOutput, setCodeOutput] = useState('');
  const [timerMinutes, setTimerMinutes] = useState(30);
  const [requestingHint, setRequestingHint] = useState(false);
  const [rephrasing, setRephrasing] = useState(false);
  const [rephrasedText, setRephrasedText] = useState('');
  const [skippedIds, setSkippedIds] = useState({});

  // Sync default targetRole from profile ONLY once so clearing it stays empty.
  const hasSeededRoleRef = useRef(false);
  useEffect(() => {
    if (candidate?.targetRole && !hasSeededRoleRef.current) {
      hasSeededRoleRef.current = true;
      setTargetRole((prev) => prev || candidate.targetRole);
    }
  }, [candidate?.targetRole]);

  const loadSessions = useCallback(async (preferredSessionId = null) => {
    if (!email) return;
    setLoading(true);
    try {
      const res = await interviewApi.getSessions(email);
      if (res?.data?.length > 0) {
        setSessions(res.data);
        if (preferredSessionId) {
          const matched = res.data.find((s) => s._id === preferredSessionId);
          if (matched) {
            setActiveSession(matched);
            return;
          }
        }
        const inProgress = res.data.find((s) => s.status === 'in_progress');
        setActiveSession(inProgress || res.data[0]);
      } else {
        setSessions([]);
        setActiveSession(null);
      }
    } catch (err) {
      console.warn('Session load error:', err.message);
    } finally {
      setLoading(false);
    }
  }, [email]);

  useEffect(() => {
    loadSessions();
  }, [loadSessions]);

  const handlePrimaryStackChange = (stackId) => {
    setPrimaryStackId(stackId);
    const preset = PRIMARY_STACK_PRESETS.find((p) => p.id === stackId);
    if (preset) {
      setTargetRole(preset.role);
      setSelectedStacks(preset.stacks);
    }
  };

  useEffect(() => {
    return () => {
      if (recognitionRef.current) {
        try {
          recognitionRef.current.stop();
        } catch {
          // ignore
        }
      }
      if (typeof window !== 'undefined' && window.speechSynthesis) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  const toggleSpeakQuestion = useCallback(
    (text, forceSpeak = false) => {
      if (typeof window === 'undefined' || !window.speechSynthesis) {
        setVoiceNote('Text-to-Speech is not supported in this browser.');
        return;
      }
      if (isSpeaking && !forceSpeak) {
        window.speechSynthesis.cancel();
        setIsSpeaking(false);
        return;
      }
      const clean = String(text || '').trim();
      if (!clean) return;
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(clean);
      utterance.rate = 1.02;
      utterance.onend = () => setIsSpeaking(false);
      utterance.onerror = () => setIsSpeaking(false);
      setIsSpeaking(true);
      window.speechSynthesis.speak(utterance);
    },
    [isSpeaking]
  );

  const toggleVoiceAnswer = () => {
    if (isListening && recognitionRef.current) {
      recognitionRef.current.stop();
      setIsListening(false);
      return;
    }
    const SpeechRecognition =
      typeof window !== 'undefined' &&
      (window.SpeechRecognition || window.webkitSpeechRecognition);
    if (!SpeechRecognition) {
      setVoiceNote('Voice dictation is not supported in this browser (try Chrome or Edge).');
      return;
    }
    setVoiceNote('');
    const recognition = new SpeechRecognition();
    recognition.lang = 'en-US';
    recognition.continuous = true;
    recognition.interimResults = false;
    recognition.onresult = (event) => {
      let chunk = '';
      for (let i = event.resultIndex; i < event.results.length; i++) {
        if (event.results[i].isFinal) chunk += `${event.results[i][0].transcript} `;
      }
      if (chunk.trim()) {
        setAnswerText((prev) => `${prev ? `${prev.trim()} ` : ''}${chunk.trim()}`);
      }
    };
    recognition.onerror = () => setIsListening(false);
    recognition.onend = () => setIsListening(false);
    recognitionRef.current = recognition;
    try {
      recognition.start();
      setIsListening(true);
    } catch {
      setIsListening(false);
    }
  };

  const toggleStack = (stack) => {
    setSelectedStacks((prev) => {
      if (prev.includes(stack)) {
        return prev.filter((item) => item !== stack);
      }
      if (prev.length >= 12) return prev;
      return [...prev, stack];
    });
  };

  const handleAddCustomStack = () => {
    const trimmed = customStack.trim();
    if (!trimmed) return;
    if (selectedStacks.length >= 12) {
      setErrorMsg('You can select up to 12 tech stacks per interview session.');
      return;
    }
    const exists = selectedStacks.some((s) => s.toLowerCase() === trimmed.toLowerCase());
    if (!exists) {
      setSelectedStacks((prev) => [...prev, trimmed]);
    }
    setCustomStack('');
    setErrorMsg('');
  };

  const handleStartSession = async (e) => {
    e.preventDefault();
    setCreating(true);
    setErrorMsg('');

    try {
      const res = await interviewApi.createSession(email, {
        interviewType,
        seniority,
        techStacks: selectedStacks,
        questionCount: Number(questionCount),
        targetRole: targetRole.trim(),
        consentToAiProcessing: consentToAi,
      });

      if (res?.data) {
        setActiveSession(res.data);
        setCurrentQuestionIndex(0);
        setAnswerText('');
        setFollowUpAnswerText('');
        await loadSessions(res.data._id);
      }
    } catch (err) {
      setErrorMsg(err.message || 'Failed to start interview session.');
    } finally {
      setCreating(false);
    }
  };

  const handleRetryWeakTopics = async (weakSkillsList = []) => {
    const fallbackStacks = selectedStacks.length > 0 ? selectedStacks : ['MERN'];
    const targetStacks = Array.isArray(weakSkillsList) && weakSkillsList.length > 0
      ? weakSkillsList.slice(0, 6)
      : fallbackStacks;

    setCreating(true);
    setErrorMsg('');
    try {
      const res = await interviewApi.createSession(email, {
        interviewType: 'mixed',
        seniority: activeSession?.seniority || seniority,
        techStacks: targetStacks,
        questionCount: 5,
        targetRole: activeSession?.targetRole || targetRole.trim(),
        consentToAiProcessing: consentToAi,
      });

      if (res?.data) {
        setActiveSession(res.data);
        setCurrentQuestionIndex(0);
        setAnswerText('');
        setFollowUpAnswerText('');
        await loadSessions(res.data._id);
      }
    } catch (err) {
      setErrorMsg(err.message || 'Failed to launch targeted weak-topics session.');
    } finally {
      setCreating(false);
    }
  };

  const handleNewReshuffledRound = async () => {
    setCreating(true);
    setErrorMsg('');
    try {
      if (activeSession?.status === 'in_progress' && activeSession?._id) {
        try {
          await interviewApi.archiveSession(email, activeSession._id);
        } catch {
          // Non-blocking: proceed to create new round even if archive fails
        }
      }

      const res = await interviewApi.createSession(email, {
        interviewType: activeSession?.interviewType || interviewType,
        seniority: activeSession?.seniority || seniority,
        techStacks:
          activeSession?.techStacks?.length > 0
            ? activeSession.techStacks
            : selectedStacks,
        questionCount: Number(activeSession?.totalQuestions || questionCount),
        targetRole: (activeSession?.targetRole || targetRole).trim(),
        consentToAiProcessing: consentToAi,
      });

      if (res?.data) {
        setActiveSession(res.data);
        setCurrentQuestionIndex(0);
        setAnswerText('');
        setFollowUpAnswerText('');
        setCodeText('');
        setCodeOutput('');
        setRephrasedText('');
        setSkippedIds({});
        await loadSessions(res.data._id);
      }
    } catch (err) {
      setErrorMsg(err.message || 'Failed to start a reshuffled round.');
    } finally {
      setCreating(false);
    }
  };

  const currentQuestion = activeSession?.questions?.[currentQuestionIndex];

  const goToQuestion = (idx) => {
    const questions = activeSession?.questions || [];
    if (idx < 0 || idx >= questions.length) return;
    const targetQ = questions[idx];
    setCurrentQuestionIndex(idx);
    setAnswerText(targetQ?.userAnswer || '');
    setFollowUpAnswerText(targetQ?.followUp?.userAnswer || '');
    setCodeText('');
    setCodeOutput('');
    setRephrasedText('');
  };

  const handleSkipQuestion = () => {
    if (!currentQuestion) return;
    setSkippedIds((prev) => ({ ...prev, [currentQuestion._id]: true }));
    if (currentQuestionIndex < (activeSession?.questions?.length || 1) - 1) {
      goToQuestion(currentQuestionIndex + 1);
    }
  };

  const handleSubmitAnswer = async () => {
    const combinedParts = [];
    if (answerText.trim()) combinedParts.push(answerText.trim());
    if (codeText.trim()) combinedParts.push(`[Written Code]:\n${codeText.trim()}`);
    if (codeOutput.trim()) combinedParts.push(`[Code Execution Output]:\n${codeOutput.trim()}`);
    const payloadText = combinedParts.join('\n\n');
    if (!payloadText || !currentQuestion) return;

    setSubmitting(true);
    setErrorMsg('');

    try {
      const res = await interviewApi.submitAnswer(email, activeSession._id, {
        questionId: currentQuestion._id,
        answerText: payloadText,
      });

      if (res?.data) {
        const updated = await interviewApi.getSessionById(email, activeSession._id);
        if (updated?.data) {
          setActiveSession(updated.data);
          setSessions((prev) =>
            prev.map((s) => (s._id === updated.data._id ? updated.data : s))
          );
        }
      }
    } catch (err) {
      setErrorMsg(err.message || 'Failed to submit answer.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleSubmitFollowUp = async () => {
    if (!followUpAnswerText.trim() || !currentQuestion) return;
    setSubmittingFollowUp(true);
    setErrorMsg('');
    try {
      const res = await interviewApi.submitFollowUp(email, activeSession._id, {
        questionId: currentQuestion._id,
        answerText: followUpAnswerText.trim(),
      });
      if (res?.data) {
        if (!res.data.followUp?.userAnswer) {
          setFollowUpAnswerText('');
        }
        const updated = await interviewApi.getSessionById(email, activeSession._id);
        if (updated?.data) {
          setActiveSession(updated.data);
          setSessions((prev) =>
            prev.map((s) => (s._id === updated.data._id ? updated.data : s))
          );
        }
      }
    } catch (err) {
      setErrorMsg(err.message || 'Failed to submit follow-up answer.');
    } finally {
      setSubmittingFollowUp(false);
    }
  };

  const handleRequestHint = async () => {
    if (!activeSession?._id || !currentQuestion?._id) return;
    setRequestingHint(true);
    setErrorMsg('');
    try {
      const res = await interviewApi.requestHint(email, activeSession._id, currentQuestion._id);
      if (res?.data?.hintText) {
        const updated = await interviewApi.getSessionById(email, activeSession._id);
        if (updated?.data) setActiveSession(updated.data);
      }
    } catch (err) {
      setErrorMsg(err.message || 'Could not fetch hint.');
    } finally {
      setRequestingHint(false);
    }
  };

  const handleRephraseQuestion = async () => {
    if (!activeSession?._id || !currentQuestion?._id) return;
    setRephrasing(true);
    setErrorMsg('');
    try {
      const res = await interviewApi.rephraseQuestion(email, activeSession._id, currentQuestion._id);
      if (res?.data?.rephrasedText) {
        setRephrasedText(res.data.rephrasedText);
        toggleSpeakQuestion(res.data.rephrasedText, true);
      }
    } catch (err) {
      setErrorMsg(err.message || 'Could not rephrase question.');
    } finally {
      setRephrasing(false);
    }
  };

  const handleDeleteSession = async () => {
    if (!activeSession) return;
    if (!window.confirm(`Delete interview session for "${activeSession.targetRole}"?`)) return;
    setErrorMsg('');
    try {
      await interviewApi.deleteSession(email, activeSession._id);
      const remaining = sessions.filter((s) => s._id !== activeSession._id);
      setSessions(remaining);
      setActiveSession(remaining[0] || null);
      setCurrentQuestionIndex(0);
      setAnswerText('');
      setFollowUpAnswerText('');
    } catch (err) {
      setErrorMsg(err.message || 'Failed to delete session.');
    }
  };

  const handleFinalizeSession = async () => {
    if (!activeSession) return;
    setFinalizing(true);
    setErrorMsg('');

    try {
      const res = await interviewApi.finalizeSession(email, activeSession._id);
      if (res?.data) {
        setActiveSession(res.data);
        await loadSessions(res.data._id);
      }
    } catch (err) {
      setErrorMsg(err.message || 'Failed to finalize session. Please answer at least one question.');
    } finally {
      setFinalizing(false);
    }
  };

  const wordCount = answerText.trim().split(/\s+/).filter(Boolean).length;
  const customSelected = selectedStacks.filter((s) => !PRESET_TECH_STACKS.includes(s));

  if (loading) {
    return <LoadingSpinner label="Loading mock interview command studio..." size="lg" />;
  }

  return (
    <div className="max-w-6xl mx-auto py-6 space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-200 dark:border-slate-800">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white tracking-tight flex items-center gap-2">
            <MessageSquare className="w-6 h-6 text-indigo-600 dark:text-indigo-400" /> Mock Interview Studio & Rubric Evaluator
          </h1>
          <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">
            Choose any tech stack mix and seniority level — questions never repeat across recent sessions.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Link to="/tips">
            <Button size="sm" variant="outline" icon={Lightbulb}>
              Tips & Outreach
            </Button>
          </Link>
          {sessions.length > 0 && (
            <>
              <select
                value={activeSession?._id || ''}
                onChange={(e) => {
                  const found = sessions.find((s) => s._id === e.target.value);
                  if (found) {
                    setActiveSession(found);
                    setCurrentQuestionIndex(0);
                    setAnswerText('');
                    setFollowUpAnswerText('');
                  }
                }}
                className="bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-800 text-xs text-slate-800 dark:text-slate-300 rounded-lg px-3 py-1.5 focus:outline-none focus:border-indigo-500"
              >
                {sessions.map((s, idx) => (
                  <option key={s._id} value={s._id}>
                    Session #{sessions.length - idx}: {s.targetRole} ({s.status})
                  </option>
                ))}
              </select>
              {activeSession && (
                <Button
                  size="sm"
                  variant="outline"
                  onClick={handleDeleteSession}
                  icon={Trash2}
                  title="Delete selected session"
                >
                  Delete
                </Button>
              )}
            </>
          )}
        </div>
      </div>

      {errorMsg && <Alert type="danger" message={errorMsg} />}

      {/* Session Launcher */}
      <Card className="liquid-border">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-[#477CFF] dark:text-[#00E5E5]" />
            <h3 className="text-sm font-semibold text-[#080808] dark:text-white">
              Configure Multi-Stack Mock Interview
            </h3>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <UnderTheHoodBadge
              title="Mock Interview AI Pipeline"
              steps={[
                'Queries recent MongoDB sessions to exclude repeated questions (`avoidQuestionTexts`).',
                'Selects stack + seniority questions across theory, bug-hunt, output, and system design.',
                'Grades answers with Semantic LLM + Deterministic Anti-Buzzword Guard (caps wrong claims <= 40).',
                'Generates 1 targeted adaptive follow-up probing your specific gap.',
              ]}
            />
            <Badge variant="purple">Non-Repeating Sessions</Badge>
          </div>
        </div>

        <form onSubmit={handleStartSession} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-4 items-end">
            <div className="lg:col-span-2">
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                1. Choose Primary Tech Stack
              </label>
              <select
                value={primaryStackId}
                onChange={(e) => handlePrimaryStackChange(e.target.value)}
                className="w-full bg-white dark:bg-slate-950 border border-indigo-400 dark:border-indigo-500/70 rounded-lg px-3 py-2 text-xs font-semibold text-slate-900 dark:text-white focus:outline-none focus:border-indigo-500"
              >
                <option value="">-- Pick Tech Stack (e.g., React, MERN, Java, Python) --</option>
                {PRIMARY_STACK_PRESETS.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="lg:col-span-2">
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                Target Role Title
              </label>
              <input
                type="text"
                required
                value={targetRole}
                onChange={(e) => setTargetRole(e.target.value)}
                placeholder="e.g. React Frontend Developer, MERN Stack Developer"
                className="w-full bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-800 rounded-lg px-3.5 py-2 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-indigo-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                Level
              </label>
              <select
                value={seniority}
                onChange={(e) => setSeniority(e.target.value)}
                className="w-full bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-800 rounded-lg px-3 py-2 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-indigo-500"
              >
                {SENIORITY_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                Questions
              </label>
              <select
                value={questionCount}
                onChange={(e) => setQuestionCount(Number(e.target.value))}
                className="w-full bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-800 rounded-lg px-3 py-2 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-indigo-500"
              >
                {QUESTION_COUNT_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 items-end">
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                Interview Format
              </label>
              <select
                value={interviewType}
                onChange={(e) => setInterviewType(e.target.value)}
                className="w-full bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-800 rounded-lg px-3 py-2 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-indigo-500"
              >
                <option value="mixed">Real-Life Full Loop (HR Intro + Top Stack Tech + Coding)</option>
                <option value="technical">Tech Stack Deep-Dive (Top 350 Stack Qs)</option>
                <option value="debugging">Debugging &amp; Fix Code Round</option>
                <option value="system_design">System Design &amp; Scenarios</option>
                <option value="qa_strategy">QA / Test Strategy</option>
                <option value="behavioral">HR &amp; Behavioral Only</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                Live Call Timer
              </label>
              <select
                value={timerMinutes}
                onChange={(e) => setTimerMinutes(Number(e.target.value))}
                className="w-full bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-800 rounded-lg px-3 py-2 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-indigo-500"
              >
                <option value={0}>No Timer (Untimed)</option>
                <option value={30}>30 Min Interview</option>
                <option value={45}>45 Min Full Loop</option>
              </select>
            </div>

            <div className="flex justify-end">
              <Button type="submit" size="md" isLoading={creating} className="w-full sm:w-auto" icon={Play}>
                Start Fresh Non-Repeating Session ({questionCount} Qs)
              </Button>
            </div>
          </div>

          {/* Multi-Select Tech Stack Chips */}
          <div className="pt-3 border-t border-slate-200 dark:border-slate-800 space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                Focus Tech Stacks{' '}
                <span className="text-slate-500 dark:text-slate-400 font-normal">
                  (Optional · {selectedStacks.length}/12 selected)
                </span>
              </span>
              {selectedStacks.length > 0 && (
                <button
                  type="button"
                  onClick={() => setSelectedStacks([])}
                  className="text-[11px] font-medium text-indigo-600 dark:text-indigo-400 hover:underline cursor-pointer"
                >
                  Clear stacks
                </button>
              )}
            </div>

            <div className="flex flex-wrap gap-1.5">
              {PRESET_TECH_STACKS.map((stack) => {
                const active = selectedStacks.includes(stack);
                return (
                  <button
                    key={stack}
                    type="button"
                    onClick={() => toggleStack(stack)}
                    aria-pressed={active}
                    className={`px-2.5 py-1 rounded-full text-[11px] font-semibold border transition-colors cursor-pointer ${
                      active
                        ? 'bg-indigo-600 text-white border-indigo-600 shadow-sm'
                        : 'bg-slate-50 text-slate-700 border-slate-300 hover:border-indigo-500 dark:bg-slate-950 dark:text-slate-300 dark:border-slate-700 dark:hover:border-indigo-500'
                    }`}
                  >
                    {stack}
                  </button>
                );
              })}

              {customSelected.map((stack) => (
                <button
                  key={stack}
                  type="button"
                  onClick={() => toggleStack(stack)}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-semibold border bg-purple-600 text-white border-purple-600 cursor-pointer"
                  title="Click to remove custom stack"
                >
                  {stack}
                  <X className="w-3 h-3" />
                </button>
              ))}
            </div>

            <div className="flex flex-col sm:flex-row gap-2 max-w-md">
              <input
                type="text"
                value={customStack}
                onChange={(e) => setCustomStack(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    handleAddCustomStack();
                  }
                }}
                placeholder="Add custom stack (e.g. FastAPI, Terraform, GraphQL)..."
                className="flex-1 bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-800 rounded-lg px-3 py-1.5 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-indigo-500"
              />
              <Button
                type="button"
                size="sm"
                variant="outline"
                icon={Plus}
                onClick={handleAddCustomStack}
                disabled={!customStack.trim()}
              >
                Add Stack
              </Button>
            </div>
          </div>

          <label className="flex items-center gap-2 text-[11px] text-slate-600 dark:text-slate-400 cursor-pointer pt-1">
            <input
              type="checkbox"
              checked={consentToAi}
              onChange={(e) => setConsentToAi(e.target.checked)}
              className="rounded border-slate-300 dark:border-slate-700 accent-indigo-500"
            />
            Enable Cloud AI Grading & Fresh Questions (falls back automatically to anti-buzzword rubric if offline or unconfigured)
          </label>
        </form>
      </Card>

      {/* Active Session Simulation */}
      {activeSession && (
        <div className="space-y-6">
          {/* Active Session Summary Bar */}
          <Card className="border-indigo-300 dark:border-indigo-500/30 bg-indigo-50/40 dark:bg-slate-900/80">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <div className="flex flex-wrap items-center gap-2 mb-1">
                  <Badge variant={activeSession.status === 'completed' ? 'success' : 'primary'}>
                    {activeSession.status.toUpperCase()}
                  </Badge>
                  <Badge variant="neutral" className="capitalize">
                    {activeSession.seniority || 'mid'}
                  </Badge>
                  <span className="text-xs text-slate-600 dark:text-slate-400 capitalize">
                    {activeSession.interviewType.replace(/_/g, ' ')} Format
                  </span>
                </div>
                <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                  {activeSession.targetRole}
                </h2>
                {activeSession.techStacks?.length > 0 && (
                  <div className="flex flex-wrap gap-1 mt-1.5">
                    {activeSession.techStacks.map((stack) => (
                      <Badge key={stack} variant="purple">
                        {stack}
                      </Badge>
                    ))}
                  </div>
                )}
              </div>

              <div className="flex flex-col sm:flex-row sm:items-center gap-4">
                <div className="text-left sm:text-right">
                  <div className="text-2xl font-bold text-indigo-600 dark:text-indigo-400">
                    {activeSession.overallScore}/100
                  </div>
                  <div className="text-[11px] text-slate-600 dark:text-slate-400">
                    Answered {activeSession.answeredQuestions} of {activeSession.totalQuestions}
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto">
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={handleNewReshuffledRound}
                    isLoading={creating}
                    icon={RotateCcw}
                    className="w-full sm:w-auto"
                    title="Start a fresh round with newly reshuffled non-repeating questions"
                  >
                    New Round (Reshuffle)
                  </Button>
                  {activeSession.status === 'in_progress' && (
                    <>
                      <Button
                        size="sm"
                        variant={liveMode ? 'secondary' : 'primary'}
                        onClick={() => setLiveMode((v) => !v)}
                        icon={Video}
                        className="w-full sm:w-auto"
                      >
                        {liveMode ? 'Standard Mode' : 'Live Video Interview'}
                      </Button>
                      <Button
                        size="sm"
                        variant="success"
                        onClick={handleFinalizeSession}
                        isLoading={finalizing}
                        disabled={activeSession.answeredQuestions === 0}
                        icon={CheckCircle2}
                        className="w-full sm:w-auto"
                      >
                        Finalize Session
                      </Button>
                    </>
                  )}
                </div>
              </div>
            </div>

            {/* Question Selector Tabs */}
            <div className="flex items-center gap-2 mt-4 pt-4 border-t border-slate-200 dark:border-slate-800 overflow-x-auto pb-1">
              {activeSession.questions.map((q, idx) => {
                const isSelected = idx === currentQuestionIndex;
                const isAnswered = !!q.evaluation;

                return (
                  <button
                    key={q._id}
                    type="button"
                    onClick={() => {
                      setCurrentQuestionIndex(idx);
                      setAnswerText(q.userAnswer || '');
                      setFollowUpAnswerText(q.followUp?.userAnswer || '');
                    }}
                    className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-medium transition-all cursor-pointer ${
                      isSelected
                        ? 'bg-indigo-600 text-white shadow-sm'
                        : isAnswered
                        ? 'bg-emerald-50 text-emerald-800 border border-emerald-300 dark:bg-slate-800 dark:text-emerald-300 dark:border-emerald-500/30'
                        : 'bg-white text-slate-600 border border-slate-300 hover:text-slate-900 dark:bg-slate-950 dark:text-slate-400 dark:hover:text-white dark:border-slate-800'
                    }`}
                  >
                    <span>Q{idx + 1}</span>
                    <span className="truncate max-w-[90px]">{q.targetSkill}</span>
                    {isAnswered && <CheckCircle2 className="w-3 h-3 text-emerald-500 dark:text-emerald-400" />}
                  </button>
                );
              })}
            </div>
          </Card>

          {/* Question Prompt Card or Live Video Interview Room */}
          {currentQuestion && liveMode && activeSession.status === 'in_progress' ? (
            <LiveInterviewRoom
              email={email}
              session={activeSession}
              currentQuestion={currentQuestion}
              currentIndex={currentQuestionIndex}
              totalQuestions={activeSession.totalQuestions}
              answerText={answerText}
              setAnswerText={setAnswerText}
              codeText={codeText}
              setCodeText={setCodeText}
              codeOutput={codeOutput}
              setCodeOutput={setCodeOutput}
              followUpAnswerText={followUpAnswerText}
              setFollowUpAnswerText={setFollowUpAnswerText}
              submittingFollowUp={submittingFollowUp}
              onSubmitFollowUp={handleSubmitFollowUp}
              isListening={isListening}
              onToggleVoice={toggleVoiceAnswer}
              isSpeaking={isSpeaking}
              onToggleSpeak={toggleSpeakQuestion}
              submitting={submitting}
              onSubmitResponse={handleSubmitAnswer}
              onPrevQuestion={() => goToQuestion(currentQuestionIndex - 1)}
              onSkipQuestion={handleSkipQuestion}
              onNextQuestion={() => goToQuestion(Math.min(activeSession.questions.length - 1, currentQuestionIndex + 1))}
              onReshuffleRound={handleNewReshuffledRound}
              reshuffling={creating}
              onExitLiveMode={() => setLiveMode(false)}
              onFinalizeSession={handleFinalizeSession}
              finalizing={finalizing}
              voiceNote={voiceNote}
              onRequestHint={handleRequestHint}
              requestingHint={requestingHint}
              onRephraseQuestion={handleRephraseQuestion}
              rephrasing={rephrasing}
              rephrasedText={rephrasedText}
              timerMinutes={timerMinutes}
            />
          ) : currentQuestion && (
            <div className="space-y-6">
              <Card className="border-slate-200 dark:border-slate-800">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-3">
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge variant="purple">
                      Question {currentQuestionIndex + 1} of {activeSession.totalQuestions}
                    </Badge>
                    <Badge variant="neutral">
                      {currentQuestion.sectionCategory
                        ? currentQuestion.sectionCategory.replace(/_/g, ' ')
                        : currentQuestion.questionType}
                    </Badge>
                    <Badge variant="success">Skill: {currentQuestion.targetSkill}</Badge>
                  </div>
                  <Badge variant="neutral">{currentQuestion.difficulty}</Badge>
                </div>

                <h3 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white mb-3 leading-snug">
                  {currentQuestion.questionText}
                </h3>

                {currentQuestion.code && (
                  <div className="mb-3">
                    <SolutionCodeBlock
                      code={currentQuestion.code}
                      section={currentQuestion.targetSkill}
                      variant={
                        currentQuestion.sectionCategory === 'find_bug'
                          ? 'bug'
                          : currentQuestion.sectionCategory === 'fix_code'
                          ? 'broken'
                          : currentQuestion.sectionCategory === 'predict_output'
                          ? 'snippet'
                          : 'default'
                      }
                      labelOverride={
                        currentQuestion.sectionCategory === 'find_bug'
                          ? 'Buggy Code — Find the Issue'
                          : currentQuestion.sectionCategory === 'fix_code'
                          ? 'Broken Code — Fix It'
                          : currentQuestion.sectionCategory === 'predict_output'
                          ? 'Code Snippet — Predict Output'
                          : ''
                      }
                    />
                  </div>
                )}

                {/* Plain-English Answer Guide (Available on EVERY question — even before answering or if skipped!) */}
                <PlainEnglishAnswerBox question={currentQuestion} />

                {/* Standard Mode Navigation Bar: Previous, Skip, Fresh Shuffled Questions, Next */}
                <div className="mt-4 pt-3 border-t border-slate-200/80 dark:border-white/[0.08] flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => goToQuestion(currentQuestionIndex - 1)}
                      disabled={currentQuestionIndex === 0}
                      icon={ChevronLeft}
                    >
                      Previous
                    </Button>
                    {activeSession.status === 'in_progress' &&
                      !currentQuestion.evaluation &&
                      currentQuestionIndex < activeSession.questions.length - 1 && (
                        <Button
                          size="sm"
                          variant="secondary"
                          onClick={handleSkipQuestion}
                          icon={SkipForward}
                        >
                          Skip Question
                        </Button>
                      )}
                    {skippedIds[currentQuestion._id] && !currentQuestion.evaluation && (
                      <Badge variant="warning">Skipped</Badge>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={handleNewReshuffledRound}
                      isLoading={creating}
                      icon={RotateCcw}
                      title="Get a brand-new shuffled set of non-repeating questions"
                    >
                      Fresh Questions
                    </Button>
                    {currentQuestionIndex < activeSession.questions.length - 1 && (
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => goToQuestion(currentQuestionIndex + 1)}
                        icon={ChevronRight}
                      >
                        Next
                      </Button>
                    )}
                  </div>
                </div>
              </Card>

              {/* Answer Input */}
              {activeSession.status === 'in_progress' && !currentQuestion.evaluation && (
                <Card className="border-slate-200 dark:border-slate-800">
                  <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                    <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                      Your Simulated Interview Response
                    </label>
                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={() => toggleSpeakQuestion(currentQuestion.questionText)}
                        className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[11px] font-semibold border cursor-pointer ${
                          isSpeaking
                            ? 'bg-indigo-600 text-white border-indigo-600'
                            : 'bg-white text-slate-700 border-slate-300 hover:border-indigo-500 dark:bg-slate-950 dark:text-slate-200 dark:border-slate-700'
                        }`}
                      >
                        {isSpeaking ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
                        {isSpeaking ? 'Stop Audio' : 'Read Question'}
                      </button>
                      <button
                        type="button"
                        onClick={toggleVoiceAnswer}
                        className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[11px] font-semibold border cursor-pointer ${
                          isListening
                            ? 'bg-rose-600 text-white border-rose-600 animate-pulse'
                            : 'bg-white text-slate-700 border-slate-300 hover:border-indigo-500 dark:bg-slate-950 dark:text-slate-200 dark:border-slate-700'
                        }`}
                      >
                        {isListening ? <MicOff className="w-3.5 h-3.5" /> : <Mic className="w-3.5 h-3.5" />}
                        {isListening ? 'Listening... Stop' : 'Speak Answer'}
                      </button>
                      <span
                        className={`text-[11px] font-mono ${
                          wordCount < 30 ? 'text-amber-600 dark:text-amber-400' : 'text-slate-500 dark:text-slate-400'
                        }`}
                      >
                        {wordCount} words {wordCount < 30 && '(Aim for 30+ words or exact fix/output)'}
                      </span>
                    </div>
                  </div>

                  {voiceNote && (
                    <div className="mb-2 text-[11px] text-amber-800 bg-amber-50 border border-amber-200 rounded-lg px-2.5 py-1.5 dark:bg-amber-500/10 dark:border-amber-500/30 dark:text-amber-200">
                      {voiceNote}
                    </div>
                  )}

                  <textarea
                    rows={7}
                    value={answerText}
                    onChange={(e) => setAnswerText(e.target.value)}
                    placeholder="Provide a substantive response detailing architectural decisions, production trade-offs, and concrete technical mechanisms..."
                    className="w-full bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-800 rounded-xl p-3.5 text-xs text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-600 focus:outline-none focus:border-indigo-500 font-sans leading-relaxed"
                  />

                  <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-center justify-between mt-3">
                    <span className="text-[11px] text-slate-500">
                      Evaluated on Correctness, Clarity, Relevance, and Practical Trade-offs.
                    </span>
                    <Button
                      size="md"
                      onClick={handleSubmitAnswer}
                      isLoading={submitting}
                      disabled={wordCount === 0}
                      icon={Send}
                      className="w-full sm:w-auto"
                    >
                      Submit Answer for Rubric Evaluation
                    </Button>
                  </div>
                </Card>
              )}

              {/* Instant Evaluation Feedback Card */}
              {currentQuestion.evaluation && (
                <Card className="border-indigo-300 dark:border-indigo-500/40 bg-gradient-to-br from-indigo-50/40 to-white dark:from-slate-900 dark:to-indigo-950/20">
                  <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 pb-4 border-b border-slate-200 dark:border-slate-800 mb-4">
                    <div>
                      <div className="flex flex-wrap items-center gap-2 mb-1">
                        <CheckCircle2 className="w-5 h-5 text-emerald-600 dark:text-emerald-400 shrink-0" />
                        <h4 className="text-base font-bold text-slate-900 dark:text-white">
                          Answer Rubric Evaluation
                        </h4>
                        <Badge variant={currentQuestion.evaluation.gradingMode === 'semantic-llm' ? 'purple' : 'neutral'}>
                          {currentQuestion.evaluation.gradingMode === 'semantic-llm'
                            ? 'Semantic LLM'
                            : 'Anti-Buzzword Rubric'}
                        </Badge>
                      </div>
                      <p className="text-xs text-slate-600 dark:text-slate-400">
                        {currentQuestion.evaluation.evaluationNotes}
                      </p>
                    </div>

                    <div className="text-left sm:text-right">
                      <div className="text-2xl font-bold text-indigo-600 dark:text-indigo-400">
                        {currentQuestion.evaluation.overallQuestionScore}/100
                      </div>
                      <div className="text-[10px] text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                        Question Score
                      </div>
                    </div>
                  </div>

                  {/* 4 Rubric Meters */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
                    <div className="bg-white dark:bg-slate-950 p-3 rounded-xl border border-slate-200 dark:border-slate-800 space-y-1.5">
                      <div className="flex justify-between text-xs font-semibold">
                        <span className="text-slate-700 dark:text-slate-300">Correctness & Depth</span>
                        <span className="text-indigo-600 dark:text-indigo-400">
                          {currentQuestion.evaluation.correctness}%
                        </span>
                      </div>
                      <ProgressBar progress={currentQuestion.evaluation.correctness} color="indigo" />
                      <span className="text-[10px] text-slate-500 block">35% Rubric Weight</span>
                    </div>

                    <div className="bg-white dark:bg-slate-950 p-3 rounded-xl border border-slate-200 dark:border-slate-800 space-y-1.5">
                      <div className="flex justify-between text-xs font-semibold">
                        <span className="text-slate-700 dark:text-slate-300">Practical & Trade-offs</span>
                        <span className="text-emerald-600 dark:text-emerald-400">
                          {currentQuestion.evaluation.practicalUnderstanding}%
                        </span>
                      </div>
                      <ProgressBar progress={currentQuestion.evaluation.practicalUnderstanding} color="emerald" />
                      <span className="text-[10px] text-slate-500 block">25% Rubric Weight</span>
                    </div>

                    <div className="bg-white dark:bg-slate-950 p-3 rounded-xl border border-slate-200 dark:border-slate-800 space-y-1.5">
                      <div className="flex justify-between text-xs font-semibold">
                        <span className="text-slate-700 dark:text-slate-300">Clarity & Structure</span>
                        <span className="text-amber-600 dark:text-amber-400">
                          {currentQuestion.evaluation.clarity}%
                        </span>
                      </div>
                      <ProgressBar progress={currentQuestion.evaluation.clarity} color="amber" />
                      <span className="text-[10px] text-slate-500 block">20% Rubric Weight</span>
                    </div>

                    <div className="bg-white dark:bg-slate-950 p-3 rounded-xl border border-slate-200 dark:border-slate-800 space-y-1.5">
                      <div className="flex justify-between text-xs font-semibold">
                        <span className="text-slate-700 dark:text-slate-300">Relevance</span>
                        <span className="text-purple-600 dark:text-purple-400">
                          {currentQuestion.evaluation.relevance}%
                        </span>
                      </div>
                      <ProgressBar progress={currentQuestion.evaluation.relevance} color="purple" />
                      <span className="text-[10px] text-slate-500 block">20% Rubric Weight</span>
                    </div>
                  </div>

                  {/* Submitted Answer Display */}
                  <div className="mb-6">
                    <span className="text-[11px] font-semibold text-slate-600 dark:text-slate-400 uppercase tracking-wider block mb-1">
                      Candidate Submitted Answer
                    </span>
                    <div className="bg-white dark:bg-slate-950 p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 text-xs text-slate-800 dark:text-slate-300 leading-relaxed font-mono whitespace-pre-wrap">
                      {currentQuestion.userAnswer}
                    </div>
                  </div>

                  {/* Strengths & Improvements */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="bg-emerald-50 dark:bg-emerald-950/20 p-3.5 rounded-xl border border-emerald-200 dark:border-emerald-500/30">
                      <h5 className="font-semibold text-emerald-800 dark:text-emerald-300 text-xs mb-2 flex items-center gap-1.5">
                        <CheckCircle2 className="w-3.5 h-3.5" /> Identified Strengths
                      </h5>
                      <ul className="space-y-1.5 text-xs text-slate-700 dark:text-slate-300">
                        {currentQuestion.evaluation.strengths.map((str, sIdx) => (
                          <li key={sIdx} className="flex items-start gap-1.5">
                            <span className="text-emerald-600 dark:text-emerald-400 font-bold">•</span>
                            <span>{str}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div className="bg-amber-50 dark:bg-amber-950/20 p-3.5 rounded-xl border border-amber-200 dark:border-amber-500/30">
                      <h5 className="font-semibold text-amber-800 dark:text-amber-300 text-xs mb-2 flex items-center gap-1.5">
                        <AlertCircle className="w-3.5 h-3.5" /> Actionable Improvements
                      </h5>
                      <ul className="space-y-1.5 text-xs text-slate-700 dark:text-slate-300">
                        {currentQuestion.evaluation.improvements.map((imp, iIdx) => (
                          <li key={iIdx} className="flex items-start gap-1.5">
                            <span className="text-amber-600 dark:text-amber-400 font-bold">•</span>
                            <span>{imp}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>

                  {/* Red Flags / Technical Inaccuracy Warnings */}
                  {currentQuestion.evaluation.redFlagsDetected?.length > 0 && (
                    <div className="mt-4 p-3.5 rounded-xl bg-rose-50 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-500/40 space-y-1.5">
                      <div className="text-xs font-bold text-rose-700 dark:text-rose-300 flex items-center gap-1.5">
                        <AlertTriangle className="w-4 h-4" /> Technical Accuracy / Buzzword Alert
                      </div>
                      {currentQuestion.evaluation.redFlagsDetected.map((rf, idx) => (
                        <div key={idx} className="text-xs text-rose-800 dark:text-rose-200">
                          • {rf}
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Adaptive Follow-Up Question */}
                  {currentQuestion.followUp?.questionText && (
                    <div className="mt-6 pt-5 border-t border-slate-200 dark:border-slate-800 space-y-3">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="text-xs font-bold text-indigo-700 dark:text-indigo-300 flex items-center gap-1.5">
                          <Sparkles className="w-4 h-4" /> Adaptive Follow-Up Question
                        </div>
                        {currentQuestion.followUp.focusArea && (
                          <Badge variant="purple">Probing: {currentQuestion.followUp.focusArea}</Badge>
                        )}
                      </div>
                      <p className="text-sm font-semibold text-slate-900 dark:text-white">
                        {currentQuestion.followUp.questionText}
                      </p>
                      {currentQuestion.followUp.reason && (
                        <p className="text-[11px] text-slate-600 dark:text-slate-400 italic">
                          Why asked: {currentQuestion.followUp.reason}
                        </p>
                      )}

                      {currentQuestion.followUp.score !== null && currentQuestion.followUp.score !== undefined ? (
                        <div className="p-3.5 rounded-xl bg-white dark:bg-slate-950 border border-indigo-200 dark:border-indigo-500/30 space-y-1.5 text-xs">
                          <div className="flex items-center justify-between">
                            <span className="font-semibold text-emerald-700 dark:text-emerald-300">
                              Follow-Up Evaluated
                            </span>
                            <Badge variant={currentQuestion.followUp.score >= 70 ? 'success' : 'warning'}>
                              {currentQuestion.followUp.score}/100
                            </Badge>
                          </div>
                          <p className="text-slate-700 dark:text-slate-300">
                            {currentQuestion.followUp.userAnswer}
                          </p>
                          <p className="text-indigo-800 dark:text-indigo-200 pt-1 border-t border-slate-200 dark:border-slate-800">
                            {currentQuestion.followUp.feedback}
                          </p>
                        </div>
                      ) : activeSession.status === 'in_progress' ? (
                        <div className="space-y-2">
                          <textarea
                            rows={3}
                            value={followUpAnswerText}
                            onChange={(e) => setFollowUpAnswerText(e.target.value)}
                            placeholder="Answer this follow-up concisely with the exact mechanism or trade-off..."
                            className="w-full bg-white dark:bg-slate-950 border border-slate-300 dark:border-slate-800 rounded-xl p-3 text-xs text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none focus:border-indigo-500"
                          />
                          <div className="flex justify-end">
                            <Button
                              size="sm"
                              onClick={handleSubmitFollowUp}
                              isLoading={submittingFollowUp}
                              disabled={!followUpAnswerText.trim()}
                              icon={Send}
                            >
                              Submit Follow-Up
                            </Button>
                          </div>
                        </div>
                      ) : null}
                    </div>
                  )}

                  {/* Navigation: Previous & Next Question */}
                  <div className="mt-6 flex flex-wrap items-center justify-between gap-2">
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => goToQuestion(currentQuestionIndex - 1)}
                      disabled={currentQuestionIndex === 0}
                      icon={ChevronLeft}
                    >
                      Previous Question
                    </Button>
                    {currentQuestionIndex < activeSession.totalQuestions - 1 && (
                      <Button
                        size="sm"
                        onClick={() => goToQuestion(currentQuestionIndex + 1)}
                        icon={ChevronRight}
                      >
                        Proceed to Question {currentQuestionIndex + 2}
                      </Button>
                    )}
                  </div>
                </Card>
              )}
            </div>
          )}

          {/* Finalized Session Overview */}
          {activeSession.status === 'completed' && (
            <Card className="border-emerald-300 dark:border-emerald-500/40 bg-emerald-50/50 dark:bg-emerald-500/5">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-emerald-200 dark:border-slate-800 mb-4">
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <Award className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
                    <h3 className="text-base font-bold text-slate-900 dark:text-white">
                      Interview Session Finalized
                    </h3>
                  </div>
                  <p className="text-xs text-slate-700 dark:text-slate-300">
                    {activeSession.summaryFeedback?.overallNotes}
                  </p>
                </div>
                <Badge variant={activeSession.overallScore >= 75 ? 'success' : 'warning'}>
                  {activeSession.readinessAssessment?.replace(/_/g, ' ')}
                </Badge>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                <div>
                  <h5 className="font-semibold text-emerald-800 dark:text-emerald-300 mb-2">
                    Consolidated Strengths
                  </h5>
                  <ul className="space-y-1 text-slate-700 dark:text-slate-300">
                    {activeSession.summaryFeedback?.keyStrengths?.map((str, sIdx) => (
                      <li key={sIdx} className="flex items-start gap-1.5">
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                        <span>{str}</span>
                      </li>
                    ))}
                  </ul>
                </div>
                <div>
                  <h5 className="font-semibold text-amber-800 dark:text-amber-300 mb-2">
                    Priority Improvement Focus
                  </h5>
                  <ul className="space-y-1 text-slate-700 dark:text-slate-300">
                    {activeSession.summaryFeedback?.criticalGaps?.map((gap, gIdx) => (
                      <li key={gIdx} className="flex items-start gap-1.5">
                        <AlertCircle className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
                        <span>{gap}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              {(activeSession.summaryFeedback?.strongSkills?.length > 0 ||
                activeSession.summaryFeedback?.weakSkills?.length > 0) && (
                <div className="flex flex-wrap items-center gap-2 mt-4 pt-4 border-t border-emerald-200 dark:border-slate-800 text-xs">
                  {activeSession.summaryFeedback.strongSkills?.map((sk) => (
                    <Badge key={`s_${sk}`} variant="success">
                      Strong: {sk}
                    </Badge>
                  ))}
                  {activeSession.summaryFeedback.weakSkills?.map((sk) => (
                    <Badge key={`w_${sk}`} variant="warning">
                      Practice: {sk}
                    </Badge>
                  ))}
                </div>
              )}

              {activeSession.summaryFeedback?.recommendedPractice?.length > 0 && (
                <div className="mt-4 pt-4 border-t border-emerald-200 dark:border-slate-800 space-y-2">
                  <h5 className="text-xs font-bold text-slate-900 dark:text-white">
                    Recommended Next Steps
                  </h5>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5">
                    {activeSession.summaryFeedback.recommendedPractice.map((rec, idx) => (
                      <Link
                        key={idx}
                        to={rec.path || '/dsa'}
                        className="p-3 rounded-xl bg-white dark:bg-slate-950/70 border border-slate-200 dark:border-slate-800 hover:border-indigo-500 transition-colors text-xs block"
                      >
                        <div className="font-bold text-indigo-700 dark:text-indigo-300 mb-0.5">
                          {rec.label} -&gt;
                        </div>
                        <p className="text-[11px] text-slate-600 dark:text-slate-400">{rec.reason}</p>
                      </Link>
                    ))}
                  </div>
                </div>
              )}

              <HireReportSection
                session={activeSession}
                onRetryWeakTopics={handleRetryWeakTopics}
                retrying={creating}
              />
            </Card>
          )}
        </div>
      )}
    </div>
  );
};
