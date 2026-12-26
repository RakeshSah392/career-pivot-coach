import React, { useState, useEffect, useRef } from 'react';
import {
  Mic,
  MicOff,
  Send,
  ChevronLeft,
  ChevronRight,
  CheckCircle2,
  AlertCircle,
  Sparkles,
  RotateCcw,
} from 'lucide-react';
import { evaluateUserAnswer } from '../../utils/answerEvaluator.js';
import { Button, Badge, ProgressBar } from '../UI.jsx';
import { SolutionCodeBlock } from './SolutionCodeBlock.jsx';

const CODE_SECTIONS = new Set(['fix_code']);

/**
 * PracticeCardWorkspace
 *
 * Inline interactive practice box rendered directly inside ANY question card:
 * - Write answer OR code (never leave the website!)
 * - Voice-to-text dictation (Web Speech API, zero server cost)
 * - Submit & Check Answer -> instant 0-100% score, matched concepts,
 *   exact missing improvements, and official reference answer + clean fix
 * - Previous / Next Question navigation for focused single-screen practice
 */
export const PracticeCardWorkspace = ({
  question,
  sectionLabel = '',
  hasPrev = false,
  hasNext = false,
  onPrev,
  onNext,
  onGraded,
}) => {
  const isCodeMode = CODE_SECTIONS.has(question.section) || question.isDsaCode;
  const [draft, setDraft] = useState('');
  const [result, setResult] = useState(null);
  const [isListening, setIsListening] = useState(false);
  const [voiceNote, setVoiceNote] = useState('');
  const recognitionRef = useRef(null);
  const inputRef = useRef(null);

  // Stop speech recognition cleanly when unmounting or switching questions
  useEffect(() => {
    return () => {
      if (recognitionRef.current) {
        try {
          recognitionRef.current.stop();
        } catch {
          // ignore
        }
        recognitionRef.current = null;
      }
    };
  }, []);

  const toggleVoice = () => {
    if (isListening && recognitionRef.current) {
      recognitionRef.current.stop();
      setIsListening(false);
      return;
    }

    const SpeechRecognition =
      typeof window !== 'undefined' &&
      (window.SpeechRecognition || window.webkitSpeechRecognition);

    if (!SpeechRecognition) {
      setVoiceNote(
        'Voice typing is not supported in this browser (try Chrome or Edge). You can type your answer directly.'
      );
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
        if (event.results[i].isFinal) {
          chunk += `${event.results[i][0].transcript} `;
        }
      }
      if (chunk.trim()) {
        setDraft((prev) => `${prev ? `${prev.trim()} ` : ''}${chunk.trim()}`);
      }
    };

    recognition.onerror = (event) => {
      if (event.error === 'not-allowed') {
        setVoiceNote('Microphone access blocked — allow mic permission in your browser bar.');
      } else if (event.error !== 'no-speech' && event.error !== 'aborted') {
        setVoiceNote(`Voice capture stopped (${event.error}).`);
      }
      setIsListening(false);
    };

    recognition.onend = () => {
      setIsListening(false);
    };

    recognitionRef.current = recognition;
    try {
      recognition.start();
      setIsListening(true);
    } catch {
      setVoiceNote('Could not start microphone — please try again.');
      setIsListening(false);
    }
  };

  const handleSubmit = () => {
    if (isListening && recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch {
        // ignore
      }
      setIsListening(false);
    }
    const evaluation = evaluateUserAnswer({ question, userAnswer: draft });
    setResult(evaluation);
    if (onGraded && evaluation.score >= 80) {
      onGraded(question, evaluation);
    }
  };

  const handleReset = () => {
    setDraft('');
    setResult(null);
    setVoiceNote('');
    if (inputRef.current) inputRef.current.focus();
  };

  const placeholderText =
    question.section === 'predict_output'
      ? 'Type the exact expected output here (or use Voice)...'
      : question.section === 'find_bug'
      ? 'Describe the exact bug and how to fix it (or paste the fixed snippet)...'
      : question.section === 'fix_code'
      ? 'Write your corrected code here (e.g., add await, return, AbortController, etc.)...'
      : question.isDsaCode
      ? 'Explain your approach, Big-O time/space, or write your solution code here...'
      : 'Type or speak your answer as if explaining to an interviewer...';

  const scoreColor = !result
    ? 'indigo'
    : result.score >= 85
    ? 'emerald'
    : result.score >= 55
    ? 'amber'
    : 'indigo';

  return (
    <div className="pt-3 border-t border-slate-200 dark:border-slate-800 space-y-3">
      {/* Practice Label & Voice Controls */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="text-[11px] font-bold uppercase tracking-wider text-indigo-700 dark:text-indigo-300 flex items-center gap-1.5">
          <Sparkles className="w-3.5 h-3.5" />
          Practice Here {sectionLabel ? `· ${sectionLabel}` : ''}
        </span>

        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={toggleVoice}
            className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[11px] font-semibold border transition-all cursor-pointer ${
              isListening
                ? 'bg-rose-600 text-white border-rose-600 animate-pulse'
                : 'bg-white text-slate-700 border-slate-300 hover:border-indigo-500 dark:bg-slate-950 dark:text-slate-200 dark:border-slate-700 dark:hover:border-indigo-500'
            }`}
          >
            {isListening ? <MicOff className="w-3.5 h-3.5" /> : <Mic className="w-3.5 h-3.5" />}
            {isListening ? 'Listening... Stop' : 'Speak Answer'}
          </button>
          {draft && (
            <button
              type="button"
              onClick={handleReset}
              className="inline-flex items-center gap-1 px-2 py-1 rounded-lg text-[11px] font-medium border border-slate-300 text-slate-600 hover:text-slate-900 dark:border-slate-700 dark:text-slate-400 dark:hover:text-white cursor-pointer"
              title="Clear draft"
            >
              <RotateCcw className="w-3 h-3" /> Clear
            </button>
          )}
        </div>
      </div>

      {voiceNote && (
        <div className="text-[11px] text-amber-800 bg-amber-50 border border-amber-200 rounded-lg px-2.5 py-1.5 dark:bg-amber-500/10 dark:border-amber-500/30 dark:text-amber-200">
          {voiceNote}
        </div>
      )}

      {/* Textarea / Code Input */}
      <textarea
        ref={inputRef}
        rows={isCodeMode ? 5 : question.section === 'predict_output' ? 2 : 3}
        value={draft}
        onChange={(e) => setDraft(e.target.value)}
        placeholder={placeholderText}
        className={`w-full rounded-xl p-3 text-xs border bg-white dark:bg-slate-950 border-slate-300 dark:border-slate-700 text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 leading-relaxed ${
          isCodeMode || question.section === 'predict_output' ? 'font-mono' : 'font-sans'
        }`}
      />

      {/* Action Row: Submit + Prev / Next Navigation */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Button
            size="sm"
            variant="primary"
            icon={Send}
            disabled={!draft.trim()}
            onClick={handleSubmit}
          >
            Submit &amp; Check Answer
          </Button>
          {result && (
            <Badge
              variant={
                result.score >= 85 ? 'success' : result.score >= 55 ? 'warning' : 'danger'
              }
            >
              {result.score}% Match
            </Badge>
          )}
        </div>

        {(onPrev || onNext) && (
          <div className="flex items-center gap-1.5">
            <Button
              size="sm"
              variant="outline"
              icon={ChevronLeft}
              disabled={!hasPrev}
              onClick={onPrev}
            >
              Prev
            </Button>
            <Button
              size="sm"
              variant="secondary"
              disabled={!hasNext}
              onClick={onNext}
            >
              Next <ChevronRight className="w-3.5 h-3.5 inline ml-0.5" />
            </Button>
          </div>
        )}
      </div>

      {/* Instant Evaluation Feedback + Official Answer */}
      {result && (
        <div className="space-y-2.5 pt-2">
          <div
            className={`p-3.5 rounded-xl border space-y-2.5 text-xs ${
              result.score >= 85
                ? 'bg-emerald-50 border-emerald-300 dark:bg-emerald-500/10 dark:border-emerald-500/40'
                : result.score >= 55
                ? 'bg-amber-50 border-amber-300 dark:bg-amber-500/10 dark:border-amber-500/40'
                : 'bg-indigo-50 border-indigo-300 dark:bg-indigo-500/10 dark:border-indigo-500/40'
            }`}
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
                {result.score >= 85 ? (
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                ) : (
                  <AlertCircle className="w-4 h-4 text-amber-600 dark:text-amber-400" />
                )}
                {result.verdictLabel}
              </div>
              <span className="text-[11px] font-semibold text-slate-600 dark:text-slate-300">
                {result.score >= 85
                  ? 'Auto-marked ready!'
                  : 'Review missing points & retry'}
              </span>
            </div>

            <ProgressBar progress={result.score} color={scoreColor} />

            <p className="text-slate-800 dark:text-slate-200 leading-relaxed">{result.feedback}</p>

            {(result.matchedConcepts?.length > 0 || result.missingConcepts?.length > 0) && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1">
                {result.matchedConcepts?.length > 0 && (
                  <div className="p-2 rounded-lg bg-white/80 dark:bg-slate-950/60 border border-emerald-200 dark:border-emerald-500/30">
                    <div className="text-[10px] font-bold uppercase text-emerald-700 dark:text-emerald-300 mb-1">
                      Covered ({result.matchedConcepts.length})
                    </div>
                    <div className="flex flex-wrap gap-1">
                      {result.matchedConcepts.slice(0, 8).map((c) => (
                        <span
                          key={c}
                          className="px-1.5 py-0.5 rounded bg-emerald-100 text-emerald-800 dark:bg-emerald-500/20 dark:text-emerald-200 text-[10px] font-mono"
                        >
                          {c}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {result.missingConcepts?.length > 0 && (
                  <div className="p-2 rounded-lg bg-white/80 dark:bg-slate-950/60 border border-amber-200 dark:border-amber-500/30">
                    <div className="text-[10px] font-bold uppercase text-amber-700 dark:text-amber-300 mb-1">
                      Add to Improve ({result.missingConcepts.length})
                    </div>
                    <div className="flex flex-wrap gap-1">
                      {result.missingConcepts.slice(0, 8).map((c) => (
                        <span
                          key={c}
                          className="px-1.5 py-0.5 rounded bg-amber-100 text-amber-800 dark:bg-amber-500/20 dark:text-amber-200 text-[10px] font-mono"
                        >
                          {c}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Official Reference Answer & Clean Fix */}
          <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 text-slate-800 dark:bg-slate-950 dark:border-slate-800 dark:text-slate-200 text-xs space-y-2.5">
            {(() => {
              const raw = String(question.answer || question.keyIdea || '');
              const techSplit = raw.split(/\n?\s*Technical detail:\s*/i);
              const hasSplit = techSplit.length > 1;
              const simpleText = techSplit[0].replace(/^In simple terms:\s*/i, '').trim();
              const technicalText = hasSplit ? techSplit.slice(1).join(' ').trim() : '';

              return hasSplit ? (
                <div className="space-y-2">
                  <div className="p-2.5 rounded-lg bg-sky-50 border border-sky-200 text-sky-950 dark:bg-sky-500/10 dark:border-sky-500/30 dark:text-sky-100 leading-relaxed">
                    <strong className="text-sky-800 dark:text-sky-300">
                      In Simple Terms:{' '}
                    </strong>
                    {simpleText}
                  </div>
                  <div className="leading-relaxed">
                    <strong className="text-emerald-700 dark:text-emerald-400">
                      Technical Explanation:{' '}
                    </strong>
                    {technicalText}
                  </div>
                </div>
              ) : (
                <div>
                  <strong className="text-emerald-700 dark:text-emerald-400">
                    {question.section === 'predict_output'
                      ? 'Exact Output: '
                      : question.section === 'find_bug'
                      ? 'Bug & Fix Explanation: '
                      : question.section === 'fix_code'
                      ? 'Fix Explanation: '
                      : 'Reference Answer: '}
                  </strong>
                  <span className="leading-relaxed">{raw}</span>
                </div>
              );
            })()}
            {question.fixCode && (
              <SolutionCodeBlock
                code={question.fixCode}
                section={question.stack || 'code'}
                variant="fix"
                labelOverride="Corrected Code"
              />
            )}
            {question.explanation && (
              <div className="text-[11px] text-slate-700 dark:text-slate-300 pt-2 border-t border-slate-200 dark:border-slate-800 leading-relaxed">
                <strong className="text-indigo-700 dark:text-indigo-300">
                  Logic &amp; Why It Matters:{' '}
                </strong>
                {question.explanation}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
