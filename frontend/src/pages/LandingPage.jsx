import React from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  ShieldCheck,
  FileText,
  BarChart2,
  Map,
  MessageSquare,
  Layers,
  Sparkles,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';
import { Badge, Button, Card } from '../components/UI.jsx';

export const LandingPage = () => {
  const { isAuthenticated, candidate } = useAuth();

  const features = [
    {
      icon: FileText,
      title: 'Resume Intelligence & Evidence',
      description:
        'Upload your PDF or TXT resume. We extract text in RAM with 0 byte disk persistence, parsing genuine accomplishments into structured technical evidence.',
      tag: 'Zero Storage Leakage',
    },
    {
      icon: BarChart2,
      title: 'Explainable Skill-Gap Engine',
      description:
        'Paste any target job description. We categorize competencies as Demonstrated (proven in resume), Partial (declared in profile), or Missing Evidence—never assuming absent skills without context.',
      tag: 'Transparent Scoring',
    },
    {
      icon: Map,
      title: 'Personalized Weekly Roadmap',
      description:
        'A customized 4-8 week milestone plan with measurable completion criteria, hands-on exercises, and 100% free official documentation resources.',
      tag: 'Official Curated Docs',
    },
    {
      icon: Layers,
      title: 'Resume-Worthy Portfolio Projects',
      description:
        'No generic to-do apps. Get production blueprints designed specifically to address your gap skills with architectural diagrams, test suites, and Dockerized setups.',
      tag: 'Production Grade',
    },
    {
      icon: MessageSquare,
      title: 'Mock Interview Simulator',
      description:
        'Practice role-specific technical and behavioral questions targeted directly at your skill gaps. Evaluated instantaneously across correctness, clarity, and trade-offs.',
      tag: 'Multi-Factor Rubric',
    },
    {
      icon: ShieldCheck,
      title: 'Deterministic AI Integrity',
      description:
        'We never fabricate candidate credentials or hide behind opaque API wrappers. Every score, rubric, and roadmap is grounded in explainable deterministic NLP.',
      tag: '100% Explainable',
    },
  ];

  return (
    <div className="space-y-24 py-12">
      {/* Hero Section (Reference-Based Cyan -> Violet -> Magenta Liquid Gradient) */}
      <section className="relative max-w-6xl mx-auto px-4 pt-8 sm:pt-12 animate-fade-in-up">
        <div className="max-w-3xl">
          <div className="kicker-label text-[#477CFF] dark:text-[#00E5E5] font-semibold mb-5 flex items-center gap-2">
            <span className="inline-block w-6 h-[2px] rounded-full liquid-gradient-fill" />
            <span>Resume · Skill Gaps · Live Interviews</span>
          </div>

          <h1 className="text-4xl sm:text-6xl lg:text-[64px] font-extrabold text-[#080808] dark:text-white tracking-tight leading-[1.03] uppercase mb-6">
            Architect Your Pivot <br />
            In A <span className="liquid-gradient-text">Straight Line.</span>
          </h1>

          <p className="text-base sm:text-lg text-slate-600 dark:text-[#b4b7c7] max-w-2xl mb-8 leading-relaxed">
            Bridge the delta between your existing software experience and senior engineering roles using
            explainable ATS scoring, custom weekly roadmaps, and real-time AI mock interview evaluation.
          </p>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3.5 max-w-md sm:max-w-none">
            {isAuthenticated ? (
              <Link to="/dashboard" className="w-full sm:w-auto">
                <Button size="lg" icon={ArrowRight} className="w-full sm:w-auto">
                  Enter Dashboard ({candidate?.fullName || 'Active'})
                </Button>
              </Link>
            ) : (
              <>
                <Link to="/auth?mode=register" className="w-full sm:w-auto">
                  <Button size="lg" icon={ArrowRight} className="w-full sm:w-auto">
                    Create Candidate Profile
                  </Button>
                </Link>
                <Link to="/auth?mode=login" className="w-full sm:w-auto">
                  <Button size="lg" variant="secondary" className="w-full sm:w-auto">
                    Explore Workspace
                  </Button>
                </Link>
              </>
            )}
          </div>
        </div>

        {/* Asymmetric Liquid Gradient Bento Showcase */}
        <div className="mt-14 grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch animate-fade-in-up stagger-2">
          {/* Left Bento: Deep Black Live Readiness Curve Card */}
          <div
            className="lg:col-span-7 rounded-3xl bg-[#080808] text-white liquid-border p-6 sm:p-7 relative overflow-hidden shadow-2xl flex flex-col justify-between"
            style={{
              backgroundImage:
                'radial-gradient(at 15% 15%, rgba(0,229,229,0.22) 0px, transparent 52%), radial-gradient(at 88% 20%, rgba(163,60,242,0.24) 0px, transparent 52%), radial-gradient(at 70% 90%, rgba(240,0,200,0.18) 0px, transparent 55%)',
            }}
          >
            <div className="relative z-10">
              <div className="flex items-center justify-between gap-2 mb-4">
                <span className="kicker-label text-[#b4b7c7]">Readiness Position · Live</span>
                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-mono bg-[#00E5E5]/12 text-[#00E5E5] border border-[#00E5E5]/30">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#00E5E5] animate-pulse" />
                  Synced in RAM
                </span>
              </div>

              <div className="flex items-baseline gap-1 font-mono tabular-nums">
                <span className="text-4xl sm:text-5xl font-bold tracking-tight text-white">92.4</span>
                <span className="text-xl liquid-gradient-text font-bold">%</span>
              </div>
              <p className="text-xs text-[#b4b7c7] mt-1">
                Across ATS Match · Skill Evidence · 5-Dimension Mock Rubric
              </p>

              {/* Precision Liquid Gradient Sparkline */}
              <div className="mt-6 mb-5">
                <svg viewBox="0 0 420 96" className="w-full h-24 overflow-visible" aria-hidden="true">
                  <defs>
                    <linearGradient id="lgSparkStroke" x1="0" y1="0" x2="1" y2="0">
                      <stop offset="0%" stopColor="#00E5E5" />
                      <stop offset="35%" stopColor="#269BFF" />
                      <stop offset="70%" stopColor="#A33CF2" />
                      <stop offset="100%" stopColor="#F000C8" />
                    </linearGradient>
                    <linearGradient id="lgSparkFill" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#7958F5" stopOpacity="0.34" />
                      <stop offset="100%" stopColor="#00E5E5" stopOpacity="0" />
                    </linearGradient>
                  </defs>
                  <path
                    d="M0,78 C60,72 105,64 155,58 C210,51 255,34 315,28 C355,24 388,16 416,12 L416,96 L0,96 Z"
                    fill="url(#lgSparkFill)"
                  />
                  <path
                    d="M0,78 C60,72 105,64 155,58 C210,51 255,34 315,28 C355,24 388,16 416,12"
                    fill="none"
                    stroke="url(#lgSparkStroke)"
                    strokeWidth="3"
                    strokeLinecap="round"
                  />
                  <circle cx="416" cy="12" r="4.5" fill="#F000C8" />
                </svg>
              </div>
            </div>

            <div className="relative z-10 grid grid-cols-3 gap-3 pt-4 border-t border-white/[0.1] text-xs font-mono tabular-nums">
              <div>
                <div className="text-[10px] text-[#b4b7c7] uppercase">Curated Qs</div>
                <div className="text-sm font-bold text-white mt-0.5">250+</div>
              </div>
              <div>
                <div className="text-[10px] text-[#b4b7c7] uppercase">Explainable</div>
                <div className="text-sm font-bold text-[#00E5E5] mt-0.5">100%</div>
              </div>
              <div>
                <div className="text-[10px] text-[#b4b7c7] uppercase">Resume Parse</div>
                <div className="text-sm font-bold text-white mt-0.5">PDF · DOCX</div>
              </div>
            </div>
          </div>

          {/* Right Bento: Soft White Contrast Card with Liquid Gradient Bars */}
          <div className="lg:col-span-5 relative rounded-3xl bg-[#F3F4F8] text-[#080808] border border-white/80 p-6 sm:p-7 shadow-2xl flex flex-col justify-between overflow-hidden">
            <div aria-hidden="true" className="absolute -bottom-14 -right-14 w-52 h-52 rounded-full bg-gradient-to-br from-[#00E5E5]/20 via-[#7958F5]/20 to-[#F000C8]/20 blur-2xl pointer-events-none" />
            <div className="relative z-10">
              <div className="flex items-center justify-between gap-2 mb-5">
                <span className="kicker-label text-slate-600">Sprint Momentum · 7 Days</span>
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-mono font-semibold bg-[#080808] text-white">
                  <Sparkles className="w-3 h-3 text-[#00E5E5]" />
                  5D Rubric
                </span>
              </div>

              {/* Liquid Gradient Bar Chart */}
              <div className="flex items-end justify-between gap-2 h-28 px-2 pb-3 border-b border-slate-300/70">
                {[38, 52, 92, 46, 61, 78, 56].map((h, i) => (
                  <div key={i} className="flex-1 flex flex-col items-center gap-1.5 h-full justify-end">
                    <div
                      className={`w-full rounded-t-md transition-all ${
                        i === 2
                          ? 'bg-gradient-to-t from-[#7958F5] via-[#A33CF2] to-[#E000E8]'
                          : i === 5
                          ? 'bg-gradient-to-t from-[#00D9D5] to-[#269BFF]'
                          : 'bg-slate-300/80'
                      }`}
                      style={{ height: `${h}%` }}
                    />
                    <span className="text-[10px] font-mono text-slate-600">
                      {['M', 'T', 'W', 'T', 'F', 'S', 'S'][i]}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <div className="relative z-10 space-y-2.5 mt-4 text-xs font-mono tabular-nums">
              <div className="flex items-center justify-between">
                <span className="text-slate-600 font-sans">ATS Keyword Delta</span>
                <span className="font-bold text-[#080808]">+24 pts</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-600 font-sans">Evidence Coverage</span>
                <span className="font-bold text-[#477CFF]">94%</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-600 font-sans">AI Eval Guardrails</span>
                <span className="font-bold text-[#7958F5]">16/16 Pass</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Feature Grid */}
      <section className="max-w-7xl mx-auto px-4">
        <div className="text-center max-w-2xl mx-auto mb-16">
          <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white mb-4">
            A Genuinely Functional Full-Stack Pipeline
          </h2>
          <p className="text-sm text-slate-600 dark:text-slate-400">
            From resume upload to mock interview feedback, every component is integrated directly with live
            Express and MongoDB micro-services.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {features.map((f, idx) => {
            const Icon = f.icon;
            return (
              <Card key={idx} hover className="flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <div className="w-10 h-10 rounded-lg bg-indigo-50 dark:bg-indigo-600/10 border border-indigo-200 dark:border-indigo-500/20 flex items-center justify-center text-indigo-600 dark:text-indigo-400">
                      <Icon className="w-5 h-5" />
                    </div>
                    <Badge variant="neutral">{f.tag}</Badge>
                  </div>
                  <h3 className="text-base font-semibold text-slate-900 dark:text-white mb-2">{f.title}</h3>
                  <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed mb-4">{f.description}</p>
                </div>
              </Card>
            );
          })}
        </div>
      </section>

      {/* Step by Step Workflow */}
      <section className="max-w-5xl mx-auto px-4">
        <div className="liquid-surface liquid-border rounded-3xl p-8 sm:p-12 relative overflow-hidden">
          <div className="absolute -top-16 -right-16 w-96 h-96 bg-gradient-to-br from-[#00E5E5]/20 via-[#7958F5]/20 to-[#F000C8]/18 rounded-full blur-3xl pointer-events-none" />

          <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white mb-8">
            How The Career Pivot Pipeline Operates
          </h2>

          <div className="space-y-6">
            <div className="flex items-start gap-4">
              <div className="w-8 h-8 rounded-full bg-indigo-600 text-white font-bold flex items-center justify-center text-xs shrink-0">
                1
              </div>
              <div>
                <h4 className="text-sm font-semibold text-slate-900 dark:text-white">Create Profile & Upload Resume</h4>
                <p className="text-xs text-slate-600 dark:text-slate-400">
                  Provide your target career aspirations and upload a text-based PDF or .txt resume. We extract text and compute metadata locally.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-4">
              <div className="w-8 h-8 rounded-full bg-indigo-600 text-white font-bold flex items-center justify-center text-xs shrink-0">
                2
              </div>
              <div>
                <h4 className="text-sm font-semibold text-slate-900 dark:text-white">Paste Target Role Job Description</h4>
                <p className="text-xs text-slate-600 dark:text-slate-400">
                  Our semantic parser isolates Required Skills, Preferred Qualifications, and Core Responsibilities.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-4">
              <div className="w-8 h-8 rounded-full bg-indigo-600 text-white font-bold flex items-center justify-center text-xs shrink-0">
                3
              </div>
              <div>
                <h4 className="text-sm font-semibold text-slate-900 dark:text-white">Inspect Transparent Skill Gaps</h4>
                <p className="text-xs text-slate-600 dark:text-slate-400">
                  Review exact text excerpts verifying demonstrated skills alongside actionable gap priorities (HIGH, MEDIUM, LOW).
                </p>
              </div>
            </div>

            <div className="flex items-start gap-4">
              <div className="w-8 h-8 rounded-full bg-indigo-600 text-white font-bold flex items-center justify-center text-xs shrink-0">
                4
              </div>
              <div>
                <h4 className="text-sm font-semibold text-slate-900 dark:text-white">Execute Weekly Roadmap & Portfolio Projects</h4>
                <p className="text-xs text-slate-600 dark:text-slate-400">
                  Work through organized weekly milestones, track progress dynamically in MongoDB, and build portfolio blueprints that address your gaps.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-4">
              <div className="w-8 h-8 rounded-full bg-indigo-600 text-white font-bold flex items-center justify-center text-xs shrink-0">
                5
              </div>
              <div>
                <h4 className="text-sm font-semibold text-slate-900 dark:text-white">Rehearse with Gap-Targeted Mock Interviews</h4>
                <p className="text-xs text-slate-600 dark:text-slate-400">
                  Answer scenario-based technical and STAR behavioral questions with instant multi-rubric evaluation and readiness scoring.
                </p>
              </div>
            </div>
          </div>

          <div className="mt-10 pt-6 border-t border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
            <span className="text-xs text-slate-600 dark:text-slate-400">Ready to start your pivot journey?</span>
            <Link to={isAuthenticated ? '/dashboard' : '/auth?mode=register'} className="w-full sm:w-auto">
              <Button size="md" icon={ArrowRight} className="w-full sm:w-auto">
                {isAuthenticated ? 'Go to Dashboard' : 'Launch Free Platform'}
              </Button>
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
};

