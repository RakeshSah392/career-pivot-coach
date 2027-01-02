import React, { useState, useEffect, useRef } from 'react';
import {
  Video,
  VideoOff,
  Mic,
  MicOff,
  Volume2,
  VolumeX,
  Code2,
  Send,
  ChevronRight,
  Bot,
  User,
  CheckCircle2,
  AlertTriangle,
  PhoneOff,
  Sparkles,
  Lightbulb,
  RefreshCw,
  Clock,
  Play,
  Terminal,
  ChevronLeft,
  SkipForward,
  RotateCcw,
} from 'lucide-react';
import { Card, Button, Badge } from '../UI.jsx';
import { SolutionCodeBlock } from '../questions/SolutionCodeBlock.jsx';
import { PlainEnglishAnswerBox } from './PlainEnglishAnswerBox.jsx';
import { interviewApi } from '../../api/client.js';
import { runJavaScriptInSandbox } from '../../utils/browserJsRunner.js';

const isCodingPrompt = (q) => {
  if (!q) return false;
  const text = `${q.questionText || ''} ${q.questionType || ''} ${q.sectionCategory || ''}`.toLowerCase();
  return (
    q.questionType === 'debugging' ||
    q.sectionCategory === 'find_bug' ||
    q.sectionCategory === 'fix_code' ||
    q.sectionCategory === 'predict_output' ||
    Boolean(q.codeSnippet) ||
    /\b(write a function|write code|implement|fix the bug|find the bug|predict the output|refactor|sql query|time complexity)\b/.test(text)
  );
};

/**
 * Live Video-Call Mock Interview Room.
 * Combines:
 *  - Local private webcam tile (`getUserMedia` video-only preview; never uploaded)
 *  - Animated AI Interviewer tile with TTS voice (`speechSynthesis`)
 *  - Live speech-to-text dictation (`SpeechRecognition`) + text response
 *  - Side-by-side Live Code Pad for coding/debugging/output rounds
 */
export const LiveInterviewRoom = ({
  email = '',
  session,
  currentQuestion,
  currentIndex,
  totalQuestions,
  answerText,
  setAnswerText,
  codeText,
  setCodeText,
  codeOutput = '',
  setCodeOutput,
  followUpAnswerText = '',
  setFollowUpAnswerText,
  submittingFollowUp = false,
  onSubmitFollowUp,
  isListening,
  onToggleVoice,
  isSpeaking,
  onToggleSpeak,
  submitting,
  onSubmitResponse,
  onPrevQuestion,
  onSkipQuestion,
  onNextQuestion,
  onReshuffleRound,
  reshuffling = false,
  onExitLiveMode,
  onFinalizeSession,
  finalizing,
  voiceNote,
  onRequestHint,
  requestingHint = false,
  onRephraseQuestion,
  rephrasing = false,
  rephrasedText = '',
  timerMinutes = 30,
}) => {
  const videoRef = useRef(null);
  const streamRef = useRef(null);

  const [cameraOn, setCameraOn] = useState(false);
  const [cameraError, setCameraError] = useState('');
  const [autoSpeak, setAutoSpeak] = useState(true);
  const [showCodePad, setShowCodePad] = useState(() => isCodingPrompt(currentQuestion));
  const [secondsLeft, setSecondsLeft] = useState(timerMinutes > 0 ? timerMinutes * 60 : null);
  const wrapUpAnnouncedRef = useRef(false);
  const mediaRecorderRef = useRef(null);
  const audioChunksRef = useRef([]);
  const [isRecordingAudio, setIsRecordingAudio] = useState(false);
  const [transcribing, setTranscribing] = useState(false);
  const [sttStatus, setSttStatus] = useState('');
  const [codeLang, setCodeLang] = useState('javascript');
  const [runningCode, setRunningCode] = useState(false);

  const toggleSmartMic = async () => {
    // If browser Web Speech fallback is already active, stop it
    if (isListening) {
      onToggleVoice?.();
      return;
    }

    // Stop active MediaRecorder -> send to Groq Whisper
    if (isRecordingAudio && mediaRecorderRef.current) {
      mediaRecorderRef.current.stop();
      setIsRecordingAudio(false);
      return;
    }

    if (typeof MediaRecorder === 'undefined' || !navigator?.mediaDevices?.getUserMedia || !email) {
      onToggleVoice?.();
      return;
    }

    setSttStatus('');
    try {
      const audioStream = await navigator.mediaDevices.getUserMedia({ audio: true });
      audioChunksRef.current = [];
      const recorder = new MediaRecorder(audioStream);

      recorder.ondataavailable = (ev) => {
        if (ev.data && ev.data.size > 0) audioChunksRef.current.push(ev.data);
      };

      recorder.onstop = async () => {
        audioStream.getTracks().forEach((t) => t.stop());
        const blob = new Blob(audioChunksRef.current, { type: recorder.mimeType || 'audio/webm' });
        if (blob.size < 200) return;

        setTranscribing(true);
        try {
          const res = await interviewApi.transcribeAudio(
            email,
            blob,
            currentQuestion?.targetSkill || ''
          );
          const data = res?.data;
          if (data?.text) {
            setAnswerText((prev) => `${prev ? `${prev.trim()} ` : ''}${data.text.trim()}`);
            setSttStatus('Transcribed via Groq Whisper');
          } else if (data?.fallbackToBrowser) {
            setSttStatus('Groq Whisper unavailable — switched to Browser Voice Dictation (click Speak).');
            onToggleVoice?.();
          }
        } catch {
          setSttStatus('Audio upload failed — using Browser Voice Dictation.');
          onToggleVoice?.();
        } finally {
          setTranscribing(false);
        }
      };

      mediaRecorderRef.current = recorder;
      recorder.start();
      setIsRecordingAudio(true);
    } catch {
      onToggleVoice?.();
    }
  };

  const handleRunCode = async () => {
    if (!codeText.trim()) return;
    setRunningCode(true);
    try {
      if (codeLang === 'javascript') {
        const res = await runJavaScriptInSandbox(codeText);
        const formatted = [
          res.stdout ? `STDOUT:\n${res.stdout}` : '',
          res.stderr ? `STDERR:\n${res.stderr}` : '',
          !res.stdout && !res.stderr ? '(Executed with exit code 0, no console output)' : '',
        ]
          .filter(Boolean)
          .join('\n\n');
        setCodeOutput?.(formatted);
      } else {
        const res = await interviewApi.executeCode(email, {
          language: codeLang,
          code: codeText,
        });
        const data = res?.data || {};
        const formatted = [
          data.stdout ? `STDOUT:\n${data.stdout}` : '',
          data.stderr ? `STDERR:\n${data.stderr}` : '',
          !data.stdout && !data.stderr ? `(Exit code ${data.exitCode ?? 0}, no output)` : '',
        ]
          .filter(Boolean)
          .join('\n\n');
        setCodeOutput?.(formatted);
      }
    } catch (err) {
      setCodeOutput?.(`Execution error: ${err.message}`);
    } finally {
      setRunningCode(false);
    }
  };

  const lastSpokenQIdRef = useRef('');

  // Reset timer if timerMinutes setting changes
  useEffect(() => {
    setSecondsLeft(timerMinutes > 0 ? timerMinutes * 60 : null);
    wrapUpAnnouncedRef.current = false;
  }, [timerMinutes]);

  // Countdown tick & < 5 min smooth wrap-up prompt
  useEffect(() => {
    if (secondsLeft === null || secondsLeft <= 0) return;
    const id = setInterval(() => {
      setSecondsLeft((prev) => (prev !== null && prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(id);
  }, [secondsLeft !== null]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (
      secondsLeft !== null &&
      secondsLeft > 0 &&
      secondsLeft <= 300 &&
      !wrapUpAnnouncedRef.current
    ) {
      wrapUpAnnouncedRef.current = true;
      if (autoSpeak) {
        onToggleSpeak?.(
          'We have under five minutes remaining in this interview. Let us wrap up your current thought cleanly.',
          true
        );
      }
    }
  }, [secondsLeft, autoSpeak, onToggleSpeak]);

  const formatTimer = (secs) => {
    if (secs === null) return null;
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  // Auto-open code pad when question involves coding/debugging
  useEffect(() => {
    if (isCodingPrompt(currentQuestion)) {
      setShowCodePad(true);
    }
  }, [currentQuestion]);

  // Auto-speak new question aloud when entering a new question
  useEffect(() => {
    if (!autoSpeak || !currentQuestion?.questionText || currentQuestion?.evaluation) return;
    const key = `${currentIndex}:${currentQuestion.questionText}`;
    if (lastSpokenQIdRef.current === key) return;
    lastSpokenQIdRef.current = key;
    onToggleSpeak?.(currentQuestion.questionText, true);
  }, [autoSpeak, currentIndex, currentQuestion, onToggleSpeak]);

  // Manage local webcam lifecycle safely
  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
    setCameraOn(false);
  };

  const toggleCamera = async () => {
    if (cameraOn) {
      stopCamera();
      return;
    }
    setCameraError('');
    if (!navigator?.mediaDevices?.getUserMedia) {
      setCameraError('Camera preview is not supported in this browser or requires HTTPS/localhost.');
      return;
    }
    try {
      const mediaStream = await navigator.mediaDevices.getUserMedia({ video: true, audio: false });
      streamRef.current = mediaStream;
      if (videoRef.current) {
        videoRef.current.srcObject = mediaStream;
      }
      setCameraOn(true);
    } catch {
      setCameraError('Camera permission denied or no webcam detected. You can continue with voice/text.');
      setCameraOn(false);
    }
  };

  useEffect(() => {
    return () => {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((t) => t.stop());
      }
    };
  }, []);

  // Re-attach stream if video element mounts after cameraOn
  useEffect(() => {
    if (cameraOn && videoRef.current && streamRef.current && !videoRef.current.srcObject) {
      videoRef.current.srcObject = streamRef.current;
    }
  }, [cameraOn]);

  const handleCodeKeyDown = (e) => {
    if (e.key === 'Tab') {
      e.preventDefault();
      const start = e.target.selectionStart;
      const end = e.target.selectionEnd;
      const next = `${codeText.slice(0, start)}  ${codeText.slice(end)}`;
      setCodeText(next);
      setTimeout(() => {
        e.target.selectionStart = e.target.selectionEnd = start + 2;
      }, 0);
    }
  };

  const evaluation = currentQuestion?.evaluation;
  const isLast = currentIndex + 1 >= totalQuestions;

  return (
    <Card className="border-indigo-300 dark:border-indigo-500/40 bg-slate-50/60 dark:bg-slate-950/70 space-y-5">
      {/* Top Call Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-200 dark:border-slate-800">
        <div className="flex items-center gap-2.5">
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold bg-rose-500/15 text-rose-600 dark:text-rose-400 border border-rose-500/30">
            <span className="w-2 h-2 rounded-full bg-rose-500 animate-ping" />
            LIVE INTERVIEW ROOM
          </span>
          <span className="text-xs font-semibold text-slate-800 dark:text-slate-200">
            {session?.targetRole} · Q{currentIndex + 1} / {totalQuestions}
          </span>
          <Badge variant="purple">{currentQuestion?.targetSkill || 'Core'}</Badge>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {secondsLeft !== null && (
            <span
              className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[11px] font-mono font-semibold border ${
                secondsLeft <= 300
                  ? 'bg-amber-500/15 border-amber-500/40 text-amber-700 dark:text-amber-300 animate-pulse'
                  : 'bg-white dark:bg-slate-900 border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-200'
              }`}
              title={secondsLeft <= 300 ? 'Less than 5 minutes left — wrapping up' : 'Session countdown timer'}
            >
              <Clock className="w-3.5 h-3.5" />
              {formatTimer(secondsLeft)}
              {secondsLeft <= 300 && <span className="font-sans text-[10px]">Wrap-up</span>}
            </span>
          )}
          <button
            type="button"
            onClick={() => setAutoSpeak((v) => !v)}
            className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold border cursor-pointer ${
              autoSpeak
                ? 'bg-indigo-600/15 border-indigo-500/40 text-indigo-700 dark:text-indigo-300'
                : 'bg-white dark:bg-slate-900 border-slate-300 dark:border-slate-700 text-slate-600 dark:text-slate-400'
            }`}
          >
            Auto-Speak: {autoSpeak ? 'On' : 'Off'}
          </button>
          <button
            type="button"
            onClick={() => setShowCodePad((v) => !v)}
            className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[11px] font-semibold border cursor-pointer ${
              showCodePad
                ? 'bg-emerald-600 text-white border-emerald-600'
                : 'bg-white dark:bg-slate-900 border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-200'
            }`}
          >
            <Code2 className="w-3.5 h-3.5" />
            {showCodePad ? 'Hide Code Pad' : 'Open Code Pad'}
          </button>
          <button
            type="button"
            onClick={() => {
              stopCamera();
              onExitLiveMode();
            }}
            className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[11px] font-semibold bg-slate-200 dark:bg-slate-800 text-slate-800 dark:text-slate-200 hover:bg-rose-600 hover:text-white transition-colors cursor-pointer"
          >
            <PhoneOff className="w-3.5 h-3.5" /> Exit Video Mode
          </button>
        </div>
      </div>

      {/* Video Stage: AI Interviewer + Candidate Camera */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* AI Interviewer Tile */}
        <div
          className="relative rounded-2xl border border-white/[0.12] bg-[#080808] text-white p-5 h-56 flex flex-col items-center justify-center overflow-hidden shadow-inner"
          style={{
            backgroundImage:
              'radial-gradient(at 18% 20%, rgba(0,229,229,0.22) 0px, transparent 52%), radial-gradient(at 85% 80%, rgba(224,0,232,0.22) 0px, transparent 52%), radial-gradient(at 50% 50%, rgba(121,88,245,0.18) 0px, transparent 60%)',
          }}
        >
          <div
            className={`w-20 h-20 rounded-full flex items-center justify-center border-2 transition-all ${
              isSpeaking
                ? 'border-[#00E5E5] bg-gradient-to-br from-[#00E5E5]/30 via-[#7958F5]/30 to-[#E000E8]/30 ring-8 ring-[#00E5E5]/20 animate-pulse'
                : 'border-[#7958F5]/60 bg-gradient-to-br from-[#269BFF]/20 to-[#A33CF2]/20'
            }`}
          >
            <Bot className="w-10 h-10 text-white" />
          </div>
          <div className="mt-3 text-xs font-bold tracking-wide">
            AI Technical Interviewer
          </div>
          <div className="text-[11px] text-[#b4b7c7] mt-0.5">
            {isSpeaking ? 'Speaking question...' : submitting ? 'Evaluating your answer...' : 'Listening to your explanation'}
          </div>

          <button
            type="button"
            onClick={() => onToggleSpeak?.(currentQuestion?.questionText, false)}
            className="absolute bottom-3 right-3 inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-semibold bg-white/15 hover:bg-white/25 text-white cursor-pointer"
          >
            {isSpeaking ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
            {isSpeaking ? 'Mute AI' : 'Replay Question'}
          </button>
        </div>

        {/* Candidate Webcam Tile */}
        <div className="relative rounded-2xl border border-slate-900/10 dark:border-white/[0.12] bg-[#101014] text-white h-56 flex flex-col items-center justify-center overflow-hidden">
          {cameraOn ? (
            <video
              ref={videoRef}
              autoPlay
              muted
              playsInline
              className="w-full h-full object-cover scale-x-[-1]"
            />
          ) : (
            <div className="flex flex-col items-center justify-center text-center px-4">
              <div className="w-16 h-16 rounded-full bg-slate-800 border border-slate-700 flex items-center justify-center mb-2">
                <User className="w-8 h-8 text-slate-400" />
              </div>
              <p className="text-xs font-semibold text-slate-200">Your Camera Is Off</p>
              <p className="text-[11px] text-slate-400 mt-0.5">
                Turn on camera for a realistic video interview (stays 100% local in browser)
              </p>
            </div>
          )}

          {/* Bottom Controls Overlay */}
          <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between gap-2">
            <span className="px-2 py-0.5 rounded bg-slate-950/75 text-[10px] font-medium text-slate-200">
              You (Candidate)
            </span>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={toggleCamera}
                className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-semibold cursor-pointer ${
                  cameraOn
                    ? 'bg-emerald-600 text-white'
                    : 'bg-slate-800/90 hover:bg-slate-700 text-white border border-slate-600'
                }`}
              >
                {cameraOn ? <Video className="w-3.5 h-3.5" /> : <VideoOff className="w-3.5 h-3.5" />}
                {cameraOn ? 'Cam On' : 'Turn On Cam'}
              </button>
              <button
                type="button"
                onClick={toggleSmartMic}
                disabled={transcribing}
                className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-semibold cursor-pointer disabled:opacity-60 ${
                  isRecordingAudio || isListening
                    ? 'bg-rose-600 text-white animate-pulse'
                    : 'bg-indigo-600 hover:bg-indigo-500 text-white'
                }`}
              >
                {isRecordingAudio || isListening ? (
                  <MicOff className="w-3.5 h-3.5" />
                ) : (
                  <Mic className="w-3.5 h-3.5" />
                )}
                {transcribing
                  ? 'Transcribing...'
                  : isRecordingAudio
                  ? 'Stop & Transcribe'
                  : isListening
                  ? 'Stop Mic'
                  : 'Push-to-Talk'}
              </button>
            </div>
          </div>
        </div>
      </div>

      {cameraError && (
        <div className="text-[11px] text-amber-800 dark:text-amber-200 bg-amber-50 dark:bg-amber-500/10 border border-amber-200 dark:border-amber-500/30 rounded-lg px-3 py-2">
          {cameraError}
        </div>
      )}
      {(voiceNote || sttStatus) && (
        <div className="text-[11px] text-amber-800 dark:text-amber-200 bg-amber-50 dark:bg-amber-500/10 border border-amber-200 dark:border-amber-500/30 rounded-lg px-3 py-2">
          {sttStatus || voiceNote}
        </div>
      )}

      {/* Question Prompt */}
      <div className="p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="info">{currentQuestion?.questionType || 'technical'}</Badge>
            <Badge variant="neutral">{currentQuestion?.difficulty || 'intermediate'}</Badge>
            {currentQuestion?.subtopic && (
              <Badge variant="purple">{currentQuestion.subtopic}</Badge>
            )}
          </div>
          {!evaluation && (
            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                onClick={onRequestHint}
                disabled={requestingHint}
                title="Ask interviewer for a subtle hint (-5 pts adjustment)"
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-semibold border border-amber-300 dark:border-amber-500/40 bg-amber-50 dark:bg-amber-500/10 text-amber-800 dark:text-amber-300 hover:bg-amber-100 dark:hover:bg-amber-500/20 cursor-pointer disabled:opacity-60"
              >
                <Lightbulb className="w-3.5 h-3.5" />
                {requestingHint ? 'Thinking...' : `Ask for Hint${currentQuestion?.hintsUsed ? ` (${currentQuestion.hintsUsed})` : ''}`}
              </button>
              <button
                type="button"
                onClick={onRephraseQuestion}
                disabled={rephrasing}
                title="Have the interviewer rephrase or repeat the question in simpler words"
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-semibold border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:border-indigo-500 cursor-pointer disabled:opacity-60"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${rephrasing ? 'animate-spin' : ''}`} />
                {rephrasing ? 'Rephrasing...' : 'Rephrase Question'}
              </button>
            </div>
          )}
        </div>
        <p className="text-sm sm:text-base font-semibold text-slate-900 dark:text-white leading-relaxed">
          {rephrasedText || currentQuestion?.questionText}
        </p>
        {rephrasedText && (
          <div className="text-[11px] text-indigo-700 dark:text-indigo-300">
            Rephrased conversationally by your interviewer.
          </div>
        )}
        {currentQuestion?.hints?.length > 0 && (
          <div className="p-2.5 rounded-lg bg-amber-50 dark:bg-amber-500/10 border border-amber-200 dark:border-amber-500/30 space-y-1">
            {currentQuestion.hints.map((h, i) => (
              <div key={i} className="text-[11px] text-amber-900 dark:text-amber-200 flex items-start gap-1.5">
                <Lightbulb className="w-3.5 h-3.5 shrink-0 mt-0.5 text-amber-600 dark:text-amber-400" />
                <span>
                  <strong>Hint {i + 1}:</strong> {h}
                </span>
              </div>
            ))}
          </div>
        )}
        {currentQuestion?.codeSnippet && (
          <SolutionCodeBlock code={currentQuestion.codeSnippet} title="PROMPT CODE SNIPPET" />
        )}
        <PlainEnglishAnswerBox question={currentQuestion} />
      </div>

      {/* Answer & Optional Side-by-Side Live Code Pad */}
      {!evaluation ? (
        <div className={`grid gap-4 ${showCodePad ? 'grid-cols-1 lg:grid-cols-2' : 'grid-cols-1'}`}>
          <div className="space-y-2">
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
              Spoken / Written Explanation
            </label>
            <textarea
              rows={showCodePad ? 9 : 5}
              value={answerText}
              onChange={(e) => setAnswerText(e.target.value)}
              placeholder="Click 'Speak' above and explain your approach as in a real interview, or type here..."
              className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3.5 py-2.5 text-xs sm:text-sm text-slate-900 dark:text-white focus:outline-none focus:border-indigo-500"
            />
          </div>

          {showCodePad && (
            <div className="space-y-2">
              <div className="flex items-center justify-between gap-2">
                <label className="block text-xs font-semibold text-emerald-700 dark:text-emerald-400">
                  Runnable Live Code Pad
                </label>
                <div className="flex items-center gap-1.5">
                  <select
                    value={codeLang}
                    onChange={(e) => setCodeLang(e.target.value)}
                    className="rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2 py-0.5 text-[11px] text-slate-800 dark:text-slate-200"
                  >
                    <option value="javascript">JavaScript (In-Browser)</option>
                    <option value="python">Python 3</option>
                    <option value="java">Java 15</option>
                    <option value="go">Go</option>
                    <option value="cpp">C++</option>
                  </select>
                  <button
                    type="button"
                    onClick={handleRunCode}
                    disabled={runningCode || !codeText.trim()}
                    className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-md text-[11px] font-semibold bg-emerald-600 hover:bg-emerald-500 text-white disabled:opacity-50 cursor-pointer"
                  >
                    <Play className="w-3 h-3" />
                    {runningCode ? 'Running...' : 'Run Code'}
                  </button>
                </div>
              </div>
              <textarea
                rows={8}
                value={codeText}
                onChange={(e) => setCodeText(e.target.value)}
                onKeyDown={handleCodeKeyDown}
                spellCheck={false}
                placeholder="// Write your function, bug fix, or algorithm here and click Run Code..."
                className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-950 text-emerald-300 font-mono text-xs px-3.5 py-2.5 focus:outline-none focus:border-emerald-500"
              />
              {codeOutput && (
                <div className="rounded-xl border border-slate-700 bg-slate-950 p-2.5 text-[11px] font-mono text-slate-200 whitespace-pre-wrap max-h-36 overflow-y-auto">
                  <div className="flex items-center gap-1.5 text-[10px] uppercase text-emerald-400 font-bold mb-1">
                    <Terminal className="w-3 h-3" /> Console Output
                  </div>
                  {codeOutput}
                </div>
              )}
            </div>
          )}
        </div>
      ) : (
        <div className="p-4 rounded-xl border border-emerald-200 dark:border-emerald-500/30 bg-emerald-50/70 dark:bg-emerald-950/20 space-y-2.5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-xs font-bold text-emerald-800 dark:text-emerald-300">
              <CheckCircle2 className="w-4 h-4" /> Interviewer Verdict
            </div>
            <Badge variant={evaluation.overallQuestionScore >= 70 ? 'success' : evaluation.overallQuestionScore >= 45 ? 'warning' : 'danger'}>
              Score: {evaluation.overallQuestionScore}/100
            </Badge>
          </div>
          <p className="text-xs text-slate-700 dark:text-slate-200">{evaluation.evaluationNotes}</p>
          {evaluation.redFlagsDetected?.length > 0 && (
            <div className="flex items-start gap-1.5 text-[11px] text-rose-700 dark:text-rose-300">
              <AlertTriangle className="w-3.5 h-3.5 shrink-0 mt-0.5" />
              <span>{evaluation.redFlagsDetected.join(' ')}</span>
            </div>
          )}
          {/* Multi-Turn Follow-Up Thread (1 to 3 adaptive probes) */}
          {(currentQuestion?.followUpHistory?.length > 0 || currentQuestion?.followUp?.questionText) && (
            <div className="pt-3 border-t border-emerald-200 dark:border-emerald-500/20 space-y-2.5">
              {(currentQuestion.followUpHistory?.length
                ? currentQuestion.followUpHistory
                : [currentQuestion.followUp]
              ).map((fu, idx) => (
                <div
                  key={idx}
                  className="p-3 rounded-lg bg-white/90 dark:bg-slate-900/80 border border-indigo-200 dark:border-indigo-500/30 space-y-1.5"
                >
                  <div className="flex items-center justify-between gap-2 text-[11px]">
                    <span className="font-bold text-indigo-700 dark:text-indigo-300 flex items-center gap-1">
                      <Sparkles className="w-3 h-3" /> Follow-Up Probe {idx + 1}/3: {fu.focusArea}
                    </span>
                    {typeof fu.score === 'number' && (
                      <Badge variant={fu.score >= 70 ? 'success' : 'warning'}>{fu.score}/100</Badge>
                    )}
                  </div>
                  <p className="text-xs font-medium text-slate-900 dark:text-white">{fu.questionText}</p>
                  {fu.userAnswer && (
                    <p className="text-[11px] text-slate-600 dark:text-slate-300 italic">
                      Your answer: {fu.userAnswer}
                    </p>
                  )}
                  {fu.feedback && (
                    <p className="text-[11px] text-emerald-700 dark:text-emerald-300">
                      Feedback: {fu.feedback}
                    </p>
                  )}
                </div>
              ))}

              {currentQuestion?.followUp && !currentQuestion.followUp.userAnswer && onSubmitFollowUp && (
                <div className="space-y-2 pt-1">
                  <textarea
                    rows={3}
                    value={followUpAnswerText}
                    onChange={(e) => setFollowUpAnswerText?.(e.target.value)}
                    placeholder="Answer this follow-up probe (or speak using the Mic button above)..."
                    className="w-full rounded-lg border border-indigo-300 dark:border-indigo-500/40 bg-white dark:bg-slate-900 px-3 py-2 text-xs text-slate-900 dark:text-white focus:outline-none focus:border-indigo-500"
                  />
                  <Button
                    size="sm"
                    variant="primary"
                    onClick={onSubmitFollowUp}
                    loading={submittingFollowUp}
                    disabled={!followUpAnswerText.trim()}
                  >
                    <Send className="w-3.5 h-3.5 mr-1.5" /> Reply to Follow-Up
                  </Button>
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* Action Footer: Previous, Skip, Fresh Questions, Submit/Next/Finish */}
      <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
        <div className="flex flex-wrap items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={onPrevQuestion}
            disabled={currentIndex === 0}
          >
            <ChevronLeft className="w-4 h-4 mr-1" /> Previous
          </Button>
          {!evaluation && !isLast && (
            <Button
              variant="secondary"
              size="sm"
              onClick={onSkipQuestion}
            >
              <SkipForward className="w-3.5 h-3.5 mr-1" /> Skip
            </Button>
          )}
          {onReshuffleRound && (
            <Button
              variant="ghost"
              size="sm"
              onClick={onReshuffleRound}
              isLoading={reshuffling}
              title="Start a brand-new shuffled set of non-repeating questions"
            >
              <RotateCcw className="w-3.5 h-3.5 mr-1" /> Fresh Questions
            </Button>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {!evaluation ? (
            <Button
              variant="primary"
              onClick={onSubmitResponse}
              loading={submitting}
              disabled={!answerText.trim() && !codeText.trim()}
            >
              <Send className="w-4 h-4 mr-1.5" /> Submit Explanation &amp; Code
            </Button>
          ) : !isLast ? (
            <Button variant="primary" onClick={onNextQuestion}>
              Next Interview Question <ChevronRight className="w-4 h-4 ml-1" />
            </Button>
          ) : (
            <Button variant="success" onClick={onFinalizeSession} loading={finalizing}>
              Finish &amp; View Final Interview Scorecard
            </Button>
          )}
        </div>
      </div>
    </Card>
  );
};
