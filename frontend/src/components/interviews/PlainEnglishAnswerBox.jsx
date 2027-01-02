import React, { useState, useEffect } from 'react';
import { BookOpen, Sparkles, ChevronDown, ChevronUp, CheckCircle2, Copy, Check } from 'lucide-react';

/**
 * Builds a beginner-friendly plain-English explanation and a model 95–100/100
 * interview answer from the question's metadata so candidates never need to
 * leave the site for another AI tool to see what a top-scoring answer looks like.
 */
const buildPlainEnglishGuide = (question) => {
  const skill = question?.targetSkill || 'this topic';
  const concepts = Array.isArray(question?.expectedKeyConcepts)
    ? question.expectedKeyConcepts.filter(Boolean)
    : [];
  const rawOutline = String(question?.sampleAnswerOutline || '').trim();
  const isBehavioral = question?.questionType === 'behavioral';
  const improvements = Array.isArray(question?.evaluation?.improvements)
    ? question.evaluation.improvements.filter(Boolean)
    : [];

  const simpleMeaning = isBehavioral
    ? 'In simple words: the interviewer wants a real story from your experience — not vague theory. Tell them what went wrong (Situation), what was your job (Task), what exact steps you took (Action), and what changed with numbers (Result).'
    : concepts.length > 0
    ? `In simple words: the interviewer is checking whether you truly understand how ${skill} works in real apps — specifically around ${concepts.slice(0, 4).join(', ')}. Start with one clear sentence anyone can understand, explain how it behaves under the hood, and finish with a real trade-off or failure case.`
    : `In simple words: the interviewer wants a clear, honest explanation of ${skill} using everyday logic first, followed by one real-world example and what can go wrong if you misuse it.`;

  const highScoreAnswer = rawOutline
    ? rawOutline
    : isBehavioral
    ? `A 95–100/100 answer follows STAR clearly: "In my previous project, [brief Situation]. My responsibility was [your exact Task]. I specifically solved it by [2 concrete technical Actions and why you chose them over an alternative]. As a result, [measurable Result, e.g., latency dropped or bugs decreased], and the key lesson I took forward was [reflection]."`
    : concepts.length > 0
    ? `Start simple: "${skill} helps solve this cleanly by handling ${concepts[0]}. Under the hood, the key pieces are ${concepts.join(', ')}. In production, I watch out for edge cases and trade-offs (performance vs. simplicity or consistency vs. latency), and I verify it works using concrete checks like automated tests, logs, or monitoring metrics."`
    : `Start with a 1-sentence plain-English definition of ${skill}, walk through how it works step by step with one real example, mention at least one edge case or trade-off, and explain how you would test or monitor it in production.`;

  const checklist =
    improvements.length > 0
      ? improvements
      : concepts.length > 0
      ? concepts.slice(0, 5).map((c) => `Clearly explain "${c}" in your own words with an example.`)
      : [
          'Give a simple 1-sentence definition first before diving into jargon.',
          'Add one real-world example or edge case.',
          'Mention one trade-off and how you verify it works.',
        ];

  return { simpleMeaning, highScoreAnswer, checklist };
};

export const PlainEnglishAnswerBox = ({ question, defaultOpen = false }) => {
  const score = question?.evaluation?.overallQuestionScore;
  const shouldAutoOpen = defaultOpen || (typeof score === 'number' && score < 90);
  const [open, setOpen] = useState(shouldAutoOpen);
  const [copied, setCopied] = useState(false);

  // Sync open state when switching to a different question or after receiving a <90 score
  useEffect(() => {
    setOpen(defaultOpen || (typeof score === 'number' && score < 90));
    setCopied(false);
  }, [question?._id, question?.questionText, defaultOpen, score]);

  if (!question) return null;

  const { simpleMeaning, highScoreAnswer, checklist } = buildPlainEnglishGuide(question);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(`${simpleMeaning}\n\n${highScoreAnswer}`);
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    } catch {
      // ignore clipboard errors
    }
  };

  return (
    <div className="mt-3 rounded-2xl border border-[#269BFF]/30 dark:border-[#00E5E5]/30 bg-gradient-to-br from-[#00E5E5]/[0.06] via-[#269BFF]/[0.05] to-[#A33CF2]/[0.06] overflow-hidden">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="w-full px-4 py-2.5 flex items-center justify-between gap-2 text-left cursor-pointer hover:bg-white/40 dark:hover:bg-white/[0.04] transition-colors"
      >
        <div className="flex items-center gap-2 min-w-0">
          <BookOpen className="w-4 h-4 text-[#269BFF] dark:text-[#00E5E5] shrink-0" />
          <span className="text-xs font-bold text-[#080808] dark:text-white truncate">
            Plain-English Answer Guide (Aim for 95–100/100)
          </span>
          {typeof score === 'number' && score < 90 && (
            <span className="hidden sm:inline-flex px-2 py-0.5 rounded-full text-[10px] font-mono font-semibold bg-[#7958F5]/15 text-[#7958F5] dark:text-[#d59bff]">
              Your Score: {score} → How to hit 95+
            </span>
          )}
        </div>
        <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#477CFF] dark:text-[#00E5E5] shrink-0">
          {open ? 'Hide' : 'Show Answer'}
          {open ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
        </span>
      </button>

      {open && (
        <div className="px-4 pb-4 pt-2 space-y-3 border-t border-slate-900/8 dark:border-white/[0.08] animate-fade-in">
          {/* 1. Plain-English Explanation */}
          <div className="p-3 rounded-xl bg-white/80 dark:bg-[#080808]/60 border border-slate-900/8 dark:border-white/[0.08]">
            <p className="text-[10px] font-mono uppercase tracking-wider font-bold text-[#007a78] dark:text-[#00E5E5] mb-1">
              1. Plain-English Meaning (No Heavy Jargon)
            </p>
            <p className="text-xs text-[#080808] dark:text-[#F3F4F8] leading-relaxed">
              {simpleMeaning}
            </p>
          </div>

          {/* 2. Model 95–100/100 Answer */}
          <div className="p-3 rounded-xl bg-white/80 dark:bg-[#080808]/60 border border-[#7958F5]/25 dark:border-[#A33CF2]/30">
            <div className="flex items-center justify-between gap-2 mb-1">
              <p className="text-[10px] font-mono uppercase tracking-wider font-bold text-[#7958F5] dark:text-[#d59bff] flex items-center gap-1">
                <Sparkles className="w-3 h-3" /> 2. Example 95–100/100 Answer (What to Say)
              </p>
              <button
                type="button"
                onClick={handleCopy}
                className="inline-flex items-center gap-1 text-[10px] font-semibold text-slate-600 dark:text-[#b4b7c7] hover:text-[#080808] dark:hover:text-white cursor-pointer"
              >
                {copied ? <Check className="w-3 h-3 text-[#00D9D5]" /> : <Copy className="w-3 h-3" />}
                {copied ? 'Copied' : 'Copy'}
              </button>
            </div>
            <p className="text-xs text-[#080808] dark:text-[#F3F4F8] leading-relaxed whitespace-pre-wrap">
              {highScoreAnswer}
            </p>
          </div>

          {/* 3. Checklist to reach 95–100 */}
          {checklist.length > 0 && (
            <div className="p-3 rounded-xl bg-[#00D9D5]/[0.06] border border-[#00D9D5]/25">
              <p className="text-[10px] font-mono uppercase tracking-wider font-bold text-[#007a78] dark:text-[#00E5E5] mb-1.5">
                3. Key Points That Push Your Score to 95–100
              </p>
              <ul className="space-y-1">
                {checklist.slice(0, 5).map((item, idx) => (
                  <li
                    key={idx}
                    className="text-xs text-[#080808] dark:text-[#F3F4F8] flex items-start gap-1.5"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5 shrink-0 mt-0.5 text-[#00a8b5] dark:text-[#00E5E5]" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default PlainEnglishAnswerBox;
