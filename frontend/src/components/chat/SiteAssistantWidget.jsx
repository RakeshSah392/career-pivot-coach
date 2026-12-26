import React, { useState, useRef, useEffect, useMemo } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import {
  MessageCircle,
  X,
  Send,
  Sparkles,
  ArrowRight,
  ShieldCheck,
  Bot,
  Trash2,
  Square,
  Copy,
  Check,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext.jsx';
import { chatApi } from '../../api/client.js';

const STARTER_CHIPS = [
  'What should I do next?',
  'How does the 2-step ATS optimizer work?',
  'Where do I practice DSA + LeetCode?',
  'Why is my readiness score low?',
];

const ROUTE_STARTER_CHIPS = {
  '/ats': [
    'How does the 2-step ATS optimizer work?',
    'Why do metric tips stay outside my PDF?',
    'What should I do next?',
  ],
  '/ats-score': [
    'How is my ATS score calculated?',
    'How do I raise my ATS score safely?',
    'What should I do next?',
  ],
  '/analysis': [
    'Why is my readiness score low?',
    'Which missing skills matter most?',
    'What should I do next?',
  ],
  '/roadmap': [
    'What should I study next on my roadmap?',
    'How do Proof-of-Work links help?',
    'What should I do next?',
  ],
  '/dsa': [
    'Where do I practice DSA + LeetCode?',
    'How does spaced repetition work?',
    'What should I do next?',
  ],
  '/interviews': [
    'How are mock interview answers graded?',
    'How do voice mock interviews work?',
    'What should I do next?',
  ],
  '/analytics': [
    'How do I export my Proof Report?',
    'What should I do next?',
    'Why is my readiness score low?',
  ],
};

const WELCOME_MESSAGE = {
  role: 'assistant',
  content:
    'Hi! I’m your Career Pivot Coach Assistant. I can explain any page, troubleshoot issues, or check your live pipeline progress to suggest your next move.',
  suggestedActions: [
    { label: 'Open Dashboard', path: '/dashboard' },
    { label: 'Open ATS Optimizer', path: '/ats' },
  ],
  mode: 'welcome',
};

/** Renders safe inline bold (`**text**`) and code (`` `text` ``) without dangerouslySetInnerHTML. */
const renderFormattedText = (text = '') => {
  const parts = String(text).split(/(\*\*[^*]+\*\*|`[^`]+`)/g);
  return parts.map((part, idx) => {
    if (part.startsWith('**') && part.endsWith('**') && part.length > 4) {
      return (
        <strong key={idx} className="font-semibold text-slate-900 dark:text-white">
          {part.slice(2, -2)}
        </strong>
      );
    }
    if (part.startsWith('`') && part.endsWith('`') && part.length > 2) {
      return (
        <code
          key={idx}
          className="px-1 py-0.5 rounded bg-slate-100 dark:bg-slate-800 font-mono text-[11px] text-indigo-700 dark:text-indigo-300"
        >
          {part.slice(1, -1)}
        </code>
      );
    }
    return <React.Fragment key={idx}>{part}</React.Fragment>;
  });
};

/** Safe offline FAQ answer if the backend or network is temporarily unreachable. */
const buildOfflineFaqReply = (text = '') => {
  const lower = text.toLowerCase();
  if (lower.includes('ats')) {
    return {
      reply:
        'You appear to be offline. Quick tip: the ATS Optimizer (/ats) uses a 2-step flow — Step 1 audits missing keywords, and Step 2 weaves only your approved keywords while locking Contact & Education verbatim.',
      suggestedActions: [{ label: 'Open ATS Optimizer', path: '/ats' }],
      mode: 'offline-faq',
    };
  }
  if (lower.includes('dsa') || lower.includes('leetcode')) {
    return {
      reply:
        'You appear to be offline. Open /dsa to browse all 250 questions with formatted multi-line code, Copy Code buttons, direct LeetCode links, and YouTube tutorial links.',
      suggestedActions: [{ label: 'Practice DSA & Qs', path: '/dsa' }],
      mode: 'offline-faq',
    };
  }
  if (lower.includes('score') || lower.includes('readiness')) {
    return {
      reply:
        'You appear to be offline. Check /analysis to see your priority skill gaps and /roadmap to track milestones and Proof-of-Work projects.',
      suggestedActions: [
        { label: 'Skill Gap Analysis', path: '/analysis' },
        { label: 'Learning Roadmap', path: '/roadmap' },
      ],
      mode: 'offline-faq',
    };
  }
  return {
    reply:
      'You appear to be offline right now. Your DSA progress, game scores, and tracker updates stay saved locally and auto-sync when the API comes back online.',
    suggestedActions: [
      { label: 'Open Dashboard', path: '/dashboard' },
      { label: 'Practice DSA & Qs', path: '/dsa' },
    ],
    mode: 'offline-faq',
  };
};

/**
 * Floating Site-Aware RAG Assistant available across all authenticated workspace pages.
 * Renders clickable in-app navigation buttons from `suggestedActions`.
 */
export const SiteAssistantWidget = () => {
  const { email } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const storageKey = email ? `cpc_chat_history_v1:${email.toLowerCase()}` : null;

  const [open, setOpen] = useState(false);
  const [consentAi, setConsentAi] = useState(false);
  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);
  const [copiedIdx, setCopiedIdx] = useState(null);
  const [messages, setMessages] = useState(() => {
    if (storageKey) {
      try {
        const saved = JSON.parse(localStorage.getItem(storageKey) || 'null');
        if (Array.isArray(saved) && saved.length > 0) return saved;
      } catch {
        // ignore invalid localStorage
      }
    }
    return [WELCOME_MESSAGE];
  });

  const activeChips = useMemo(
    () => ROUTE_STARTER_CHIPS[location.pathname] || STARTER_CHIPS,
    [location.pathname]
  );

  const scrollRef = useRef(null);
  const streamAbortRef = useRef(null);
  const msgCounterRef = useRef(0);

  useEffect(() => {
    if (!storageKey) return;
    try {
      const persistable = messages.filter((m) => !m.streaming).slice(-24);
      localStorage.setItem(storageKey, JSON.stringify(persistable));
    } catch {
      // ignore quota errors
    }
  }, [messages, storageKey]);

  useEffect(() => {
    return () => {
      if (streamAbortRef.current) {
        streamAbortRef.current.abort();
      }
    };
  }, []);

  useEffect(() => {
    if (open && scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, open]);

  const sendMessage = async (rawText) => {
    const trimmed = String(rawText || '').trim();
    if (!trimmed || sending) return;

    const history = messages
      .filter((m) => m.mode !== 'welcome')
      .slice(-8)
      .map((m) => ({ role: m.role, content: m.content }));

    msgCounterRef.current += 1;
    const msgId = `msg_${msgCounterRef.current}`;
    setMessages((prev) => [
      ...prev,
      { role: 'user', content: trimmed },
      {
        id: msgId,
        role: 'assistant',
        content: '',
        suggestedActions: [],
        mode: 'streaming',
        streaming: true,
        isAiGenerated: false,
      },
    ]);
    setInput('');
    setSending(true);

    if (streamAbortRef.current) streamAbortRef.current.abort();
    const controller = new AbortController();
    streamAbortRef.current = controller;

    let receivedDone = false;
    try {
      await chatApi.stream(
        email,
        {
          message: trimmed,
          history,
          consentToAiProcessing: consentAi,
          currentRoute: location.pathname,
        },
        {
          signal: controller.signal,
          onMeta: (meta) => {
            setMessages((prev) =>
              prev.map((m) =>
                m.id === msgId
                  ? {
                      ...m,
                      suggestedActions: meta.suggestedActions || [],
                      usedRagChunks: meta.usedRagChunks || [],
                    }
                  : m
              )
            );
          },
          onToken: (tok) => {
            if (!tok?.text) return;
            setMessages((prev) =>
              prev.map((m) =>
                m.id === msgId ? { ...m, content: `${m.content}${tok.text}` } : m
              )
            );
          },
          onDone: (finalData) => {
            receivedDone = true;
            setMessages((prev) =>
              prev.map((m) =>
                m.id === msgId
                  ? {
                      ...m,
                      content: finalData?.reply || m.content,
                      suggestedActions: finalData?.suggestedActions || m.suggestedActions,
                      usedRagChunks: finalData?.usedRagChunks || m.usedRagChunks || [],
                      nextRecommendedStep: finalData?.nextRecommendedStep || '',
                      mode: finalData?.mode || 'deterministic-rag',
                      isAiGenerated: Boolean(finalData?.isAiGenerated),
                      streaming: false,
                    }
                  : m
              )
            );
          },
        }
      );

      if (!receivedDone) {
        setMessages((prev) =>
          prev.map((m) => (m.id === msgId ? { ...m, streaming: false } : m))
        );
      }
    } catch (err) {
      if (err?.name === 'AbortError' || controller.signal.aborted) {
        setMessages((prev) =>
          prev.map((m) =>
            m.id === msgId
              ? { ...m, streaming: false, content: m.content || 'Stopped generating.' }
              : m
          )
        );
        return;
      }
      try {
        const res = await chatApi.ask(email, {
          message: trimmed,
          history,
          consentToAiProcessing: consentAi,
          currentRoute: location.pathname,
        });
        const data = res?.data;
        if (data?.reply) {
          setMessages((prev) =>
            prev.map((m) =>
              m.id === msgId
                ? {
                    ...m,
                    content: data.reply,
                    suggestedActions: data.suggestedActions || [],
                    usedRagChunks: data.usedRagChunks || [],
                    nextRecommendedStep: data.nextRecommendedStep || '',
                    mode: data.mode || 'deterministic-rag',
                    isAiGenerated: Boolean(data.isAiGenerated),
                    streaming: false,
                  }
                : m
            )
          );
          return;
        }
      } catch {
        // fall through to offline FAQ
      }
      const fallback = buildOfflineFaqReply(trimmed);
      setMessages((prev) =>
        prev.map((m) =>
          m.id === msgId
            ? {
                ...m,
                content: fallback.reply,
                suggestedActions: fallback.suggestedActions,
                mode: fallback.mode,
                isAiGenerated: false,
                streaming: false,
              }
            : m
        )
      );
    } finally {
      setSending(false);
    }
  };

  const stopStreaming = () => {
    if (streamAbortRef.current) {
      streamAbortRef.current.abort();
    }
    setSending(false);
  };

  const clearChat = () => {
    stopStreaming();
    setMessages([WELCOME_MESSAGE]);
    if (storageKey) {
      try {
        localStorage.removeItem(storageKey);
      } catch {
        // ignore
      }
    }
  };

  const copyReply = async (idx, text) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedIdx(idx);
      setTimeout(() => setCopiedIdx(null), 1600);
    } catch {
      // ignore clipboard errors
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    sendMessage(input);
  };

  const handleNavigate = (path) => {
    navigate(path);
    if (window.innerWidth < 640) {
      setOpen(false);
    }
  };

  return (
    <div className="fixed bottom-4 right-4 sm:bottom-5 sm:right-5 z-40 flex flex-col items-end gap-2">
      {open && (
        <section
          aria-label="Career Pivot Coach AI Assistant"
          className="w-[calc(100vw-2rem)] sm:w-[390px] h-[520px] max-h-[76vh] rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 shadow-2xl flex flex-col overflow-hidden"
        >
          {/* Header */}
          <div className="px-4 py-3 border-b border-slate-200 dark:border-slate-800 bg-indigo-600 text-white flex items-center justify-between gap-2 shrink-0">
            <div className="flex items-center gap-2 min-w-0">
              <div className="w-8 h-8 rounded-xl bg-white/15 flex items-center justify-center shrink-0">
                <Bot className="w-4 h-4" />
              </div>
              <div className="min-w-0">
                <h2 className="text-xs font-bold leading-tight truncate">Site Assistant</h2>
                <p className="text-[10px] text-indigo-100 truncate">
                  {consentAi ? 'Cloud AI + Live RAG' : 'Site RAG + Live Progress'}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                onClick={() => setConsentAi((v) => !v)}
                aria-pressed={consentAi}
                title={
                  consentAi
                    ? 'Cloud AI enabled (PII redacted before calls)'
                    : 'Private local RAG mode — click to enable optional Cloud AI'
                }
                className={`inline-flex items-center gap-1 px-2 py-1 rounded-full text-[10px] font-semibold border transition-colors cursor-pointer ${
                  consentAi
                    ? 'bg-emerald-400/20 border-emerald-200/60 text-white'
                    : 'bg-white/10 border-white/25 text-indigo-100 hover:bg-white/20'
                }`}
              >
                {consentAi ? <Sparkles className="w-3 h-3" /> : <ShieldCheck className="w-3 h-3" />}
                {consentAi ? 'AI On' : 'Private'}
              </button>
              <button
                type="button"
                onClick={clearChat}
                title="Clear conversation"
                aria-label="Clear conversation"
                className="p-1.5 rounded-lg text-indigo-100 hover:text-white hover:bg-white/15 cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Close assistant"
                className="p-1.5 rounded-lg text-indigo-100 hover:text-white hover:bg-white/15 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Message Feed */}
          <div
            ref={scrollRef}
            className="flex-1 overflow-y-auto p-3.5 space-y-3 bg-slate-50 dark:bg-slate-950/60"
          >
            {messages.map((msg, idx) => (
              <div
                key={idx}
                className={`flex flex-col ${msg.role === 'user' ? 'items-end' : 'items-start'}`}
              >
                <div
                  className={`max-w-[88%] rounded-2xl px-3.5 py-2.5 text-xs leading-relaxed whitespace-pre-wrap ${
                    msg.role === 'user'
                      ? 'bg-indigo-600 text-white rounded-br-sm'
                      : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-800 dark:text-slate-200 rounded-bl-sm shadow-sm'
                  }`}
                >
                  {msg.role === 'assistant' ? renderFormattedText(msg.content) : msg.content}
                  {msg.streaming && (
                    <span className="inline-block w-1.5 h-3.5 ml-1 align-middle bg-indigo-500 animate-pulse" />
                  )}
                </div>

                {msg.role === 'assistant' && msg.usedRagChunks?.length > 0 && !msg.streaming && (
                  <div className="flex flex-wrap items-center gap-1 mt-1 max-w-[90%]">
                    <span className="text-[9px] text-slate-400 dark:text-slate-500">Grounded:</span>
                    {msg.usedRagChunks.slice(0, 3).map((src) => (
                      <span
                        key={`${idx}-${src}`}
                        className="px-1.5 py-0.5 rounded bg-slate-200/70 dark:bg-slate-800 text-[9px] font-mono text-slate-600 dark:text-slate-400"
                      >
                        {src}
                      </span>
                    ))}
                  </div>
                )}

                {msg.role === 'assistant' && msg.suggestedActions?.length > 0 && (
                  <div className="flex flex-wrap gap-1.5 mt-1.5 max-w-[90%]">
                    {msg.suggestedActions.map((action) => (
                      <button
                        key={`${idx}-${action.path}`}
                        type="button"
                        onClick={() => handleNavigate(action.path)}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-semibold bg-indigo-50 text-indigo-700 border border-indigo-200 hover:bg-indigo-100 dark:bg-indigo-500/15 dark:text-indigo-200 dark:border-indigo-500/40 dark:hover:bg-indigo-500/25 cursor-pointer transition-colors"
                      >
                        <span>{action.label}</span>
                        <ArrowRight className="w-2.5 h-2.5" />
                      </button>
                    ))}
                  </div>
                )}

                {msg.role === 'assistant' && msg.mode && msg.mode !== 'welcome' && !msg.streaming && (
                  <div className="mt-1 flex items-center gap-2 px-1">
                    <span className="text-[9px] text-slate-400 dark:text-slate-500">
                      {msg.isAiGenerated
                        ? 'Cloud AI (Streamed) · PII redacted'
                        : msg.mode === 'offline-faq'
                        ? 'Offline FAQ fallback'
                        : 'Instant Site RAG'}
                    </span>
                    <button
                      type="button"
                      onClick={() => copyReply(idx, msg.content)}
                      className="inline-flex items-center gap-0.5 text-[9px] text-slate-400 hover:text-indigo-600 dark:hover:text-indigo-400 cursor-pointer"
                    >
                      {copiedIdx === idx ? (
                        <>
                          <Check className="w-2.5 h-2.5 text-emerald-500" /> Copied
                        </>
                      ) : (
                        <>
                          <Copy className="w-2.5 h-2.5" /> Copy
                        </>
                      )}
                    </button>
                  </div>
                )}
              </div>
            ))}

            {sending && (
              <div className="flex items-center gap-2 text-[11px] text-slate-500 dark:text-slate-400 px-1">
                <Sparkles className="w-3.5 h-3.5 text-indigo-500 animate-pulse" />
                Checking site docs & your progress...
              </div>
            )}
          </div>

          {/* Starter Prompt Chips */}
          <div className="px-3 py-2 border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 flex gap-1.5 overflow-x-auto shrink-0">
            {activeChips.map((chip) => (
              <button
                key={chip}
                type="button"
                disabled={sending}
                onClick={() => sendMessage(chip)}
                className="whitespace-nowrap px-2.5 py-1 rounded-full text-[10px] font-medium bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700 hover:border-indigo-500 cursor-pointer disabled:opacity-60"
              >
                {chip}
              </button>
            ))}
          </div>

          {/* Input Bar */}
          <form
            onSubmit={handleSubmit}
            className="p-2.5 border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 flex items-center gap-2 shrink-0"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask about any page, score, or workflow..."
              disabled={sending}
              className="flex-1 bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 rounded-xl px-3 py-2 text-xs text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:border-indigo-500"
            />
            {sending ? (
              <button
                type="button"
                onClick={stopStreaming}
                aria-label="Stop generating"
                title="Stop generating"
                className="p-2 rounded-xl bg-rose-600 text-white hover:bg-rose-500 cursor-pointer shrink-0 transition-colors"
              >
                <Square className="w-4 h-4 fill-current" />
              </button>
            ) : (
              <button
                type="submit"
                disabled={!input.trim()}
                aria-label="Send message"
                className="p-2 rounded-xl bg-indigo-600 text-white hover:bg-indigo-500 disabled:opacity-50 cursor-pointer shrink-0 transition-colors"
              >
                <Send className="w-4 h-4" />
              </button>
            )}
          </form>
        </section>
      )}

      {/* Floating Toggle Button */}
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-label={open ? 'Close site assistant' : 'Open site assistant'}
        className="w-12 h-12 rounded-full bg-indigo-600 hover:bg-indigo-500 text-white shadow-lg shadow-indigo-600/30 flex items-center justify-center cursor-pointer transition-transform active:scale-95"
      >
        {open ? <X className="w-5 h-5" /> : <MessageCircle className="w-5 h-5" />}
      </button>
    </div>
  );
};
