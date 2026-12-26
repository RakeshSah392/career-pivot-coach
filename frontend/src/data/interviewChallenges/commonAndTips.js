/**
 * commonAndTips.js
 *
 * Shared challenge categories, "Common for All Roles" interview Q&A,
 * and the honest Recovery Playbook for when you get stuck or don't know an answer.
 */

export const CHALLENGE_CATEGORIES = [
  { id: 'all', label: 'All Sections', shortLabel: 'All' },
  { id: 'common', label: 'Common for All', shortLabel: 'Common' },
  { id: 'find_bug', label: 'Find & Fix the Bug', shortLabel: 'Find Bug' },
  { id: 'predict_output', label: 'Predict the Output', shortLabel: 'Output' },
  { id: 'complexity', label: 'Time & Space Big-O', shortLabel: 'Big-O' },
  { id: 'edge_cases', label: 'Find Edge Cases', shortLabel: 'Edge Cases' },
  { id: 'scenario', label: 'Real-World Scenarios', shortLabel: 'Scenarios' },
  { id: 'logical', label: 'Logical & Conceptual', shortLabel: 'Logical' },
];

export const COMMON_CHALLENGES = [
  {
    id: 'common_01',
    stack: 'common',
    category: 'common',
    difficulty: 'Easy',
    title: 'Tell Me About Yourself (90-Second Formula)',
    prompt: 'Deliver a crisp, structured introduction without reciting your entire resume word-for-word.',
    answer: 'Use Present -> Past -> Proof -> Future (60–90 seconds): 1) Your current role/focus & core stack. 2) 1–2 concrete things you built or improved with measurable impact. 3) Why this exact role/team is your logical next step.',
    explanation: 'Interviewers decide early whether you communicate clearly. Starting with a crisp summary lets them pick the most impressive thread to ask about next.',
    sampleScript:
      '"I\'m a full-stack developer focused on React, Node.js, and MongoDB. Recently I built a resume-parsing and analytics web app that extracts text from PDF/DOCX files and gives section-level feedback with sub-second response times. Earlier I spent time optimizing API latency and writing automated tests to cut regressions. I\'m excited about this role because your team ships user-facing web tools where performance and clean engineering directly matter."',
  },
  {
    id: 'common_02',
    stack: 'common',
    category: 'common',
    difficulty: 'Easy',
    title: 'What If You Don\'t Know the Exact Answer?',
    prompt: 'The interviewer asks a concept or tool question you have never used before. How do you respond?',
    answer: 'Never bluff or invent APIs. Pause 2–3 seconds, admit what you don\'t know honestly, connect it to the closest concept you DO know, and reason through how you would verify or solve it.',
    explanation: 'Senior interviewers respect intellectual honesty and problem-solving instinct way more than guessing. Bluffing triggers follow-up questions that collapse credibility immediately.',
    sampleScript:
      '"I haven\'t used that exact flag/API directly, so I don\'t want to guess its name. From first principles, though, the problem sounds similar to how [related concept] works — I\'d handle it by checking [A] and [B]. In production I\'d verify the exact behavior in the official docs or a quick test."',
  },
  {
    id: 'common_03',
    stack: 'common',
    category: 'common',
    difficulty: 'Medium',
    title: 'Tell Me About a Tough Bug You Solved',
    prompt: 'Share a debugging story that proves you don\'t guess blindly under pressure.',
    answer: 'Walk through STAR: Symptom -> Hypothesis -> Isolation (logs/debugger/binary search) -> Root Cause -> Fix -> Guardrail (test/alert/lint rule) so it cannot return.',
    explanation: 'The last sentence (prevention guardrail) separates engineers who patch bugs from engineers who raise team quality.',
    sampleScript:
      '"Users reported stale totals after updating filters. I reproduced it with React DevTools Profiler, traced a stale closure inside a debounced effect missing its cleanup, switched to AbortController + functional state updates, and added an integration test verifying rapid filter changes."',
  },
  {
    id: 'common_04',
    stack: 'common',
    category: 'common',
    difficulty: 'Medium',
    title: 'Describe a Disagreement With a Teammate',
    prompt: 'How do you handle technical disagreement without making it personal?',
    answer: 'Show respect, focus on measurable criteria (latency, maintainability, delivery risk), prototype or benchmark when possible, and explicitly mention "disagree and commit" once the team decides.',
    explanation: 'Interviewers are checking ego and collaboration safety — never trash-talk a former coworker or manager.',
  },
  {
    id: 'common_05',
    stack: 'common',
    category: 'common',
    difficulty: 'Easy',
    title: 'Why Should We Hire You / Why This Company?',
    prompt: 'Give an authentic, specific answer instead of generic praise.',
    answer: 'Tie 1 specific thing about their product/engineering challenge to 2 proven strengths you already demonstrated in code or projects.',
    explanation: 'Mentioning something real from their product, docs, or engineering blog immediately puts you ahead of 80% of candidates.',
  },
  {
    id: 'common_06',
    stack: 'common',
    category: 'common',
    difficulty: 'Medium',
    title: 'Handling Tight Deadlines & Changing Requirements',
    prompt: 'A stakeholder asks to double the scope two days before launch. What do you do?',
    answer: 'Acknowledge the goal, lay out clear trade-offs (Scope vs Timeline vs Quality), propose an MVP cut that hits the launch date safely, and move nice-to-haves into a fast follow-up PR/sprint.',
    explanation: 'Good engineers protect reliability and offer options instead of silently burning out or saying flatly "impossible."',
  },
  {
    id: 'common_07',
    stack: 'common',
    category: 'common',
    difficulty: 'Easy',
    title: 'What Is Your Biggest Weakness?',
    prompt: 'Give a real, non-cliché growth area plus the concrete system you built to improve it.',
    answer: 'Pick a genuine habit (e.g., over-engineering early, jumping into code before clarifying requirements, hesitating to ask for review early) and show the exact habit fixing it now.',
    explanation: 'Avoid fake weaknesses like "I work too hard." Self-awareness + visible improvement signals coachability.',
  },
  {
    id: 'common_08',
    stack: 'common',
    category: 'common',
    difficulty: 'Easy',
    title: 'Walk Through One Project You\'re Most Proud Of',
    prompt: 'Explain architecture, your exact role, one hard trade-off, and what you\'d change at 10× scale.',
    answer: 'State the problem in 1 sentence, sketch the data flow end-to-end, clarify what YOU owned vs teammates, highlight one bug or trade-off you navigated, and share 1 honest improvement you\'d make next.',
    explanation: 'Always be ready to explain every single technology listed on your resume down to why you picked it over an alternative.',
  },
];

/**
 * Recovery Playbook surfaced prominently on InterviewTipsPage and QuestionBankPage.
 */
export const RECOVERY_PLAYBOOK = {
  introFormula: [
    { step: '1. Present (15s)', detail: 'Role/focus + primary stack (e.g., React, Node.js, SQL/MongoDB).' },
    { step: '2. Past / Proof (35s)', detail: '1–2 projects or features you personally built with concrete outcomes.' },
    { step: '3. Why You (20s)', detail: 'One strength that directly matches the job description (speed, debugging, testing, UX).' },
    { step: '4. Future (15s)', detail: 'Why this exact team/role is the exciting next step.' },
  ],
  whenYouDontKnowScripts: [
    {
      situation: 'Completely unfamiliar tool or syntax',
      script:
        '"I haven\'t worked with [X] hands-on yet, so I don\'t want to bluff. Conceptually it sounds close to [Y] that I have used — here is how I\'d reason through the trade-off, and I\'d double-check the exact API in docs."',
      whyItWorks: 'Honest, calm, and proves transferable engineering judgment.',
    },
    {
      situation: 'Blanking out during a live coding problem',
      script:
        '"Let me pause 10 seconds to trace a small input by hand. First I\'ll explain a brute-force solution that works correctly so we have a baseline, then I\'ll optimize the repeated work."',
      whyItWorks: 'Gives your brain oxygen and guarantees working progress instead of silence.',
    },
    {
      situation: 'Ambiguous system design or scenario prompt',
      script:
        '"Before I jump into components, let me clarify 3 things: expected read/write ratio, acceptable latency/consistency trade-offs, and our team\'s current failure budget."',
      whyItWorks: 'Turns an open-ended trap into a collaborative senior-level conversation.',
    },
    {
      situation: 'You realize you made a mistake mid-answer',
      script:
        '"Wait — good catch by me tracing that example: my previous line breaks when the input is empty/negative. Let me update that boundary condition so it stays safe."',
      whyItWorks: 'Self-correction during an interview is a HUGE green flag, not a penalty.',
    },
    {
      situation: 'Interviewer gives you a subtle hint',
      script:
        '"That makes sense — if we track [hint concept] as we scan, we eliminate the inner loop and drop complexity from O(n²) to O(n). Let me trace that carefully."',
      whyItWorks: 'Shows you listen well and collaborate naturally during pairing.',
    },
  ],
  phrasesToAvoid: [
    { bad: '"Yeah, I know everything about that."', better: '"I\'ve used it for X and Y; I\'m still deepening my experience with Z."' },
    { bad: '"That\'s easy / obviously just..."', better: '"One clean approach is..., though the trade-off is..."' },
    { bad: '"My previous team wrote terrible code."', better: '"We inherited tight deadlines and prioritized adding tests around high-risk flows."' },
    { bad: 'Silence for 2+ minutes while stuck', better: '"I\'m weighing two ideas right now: A vs B. Let me trace A on this example."' },
    { bad: '"I just followed a tutorial / ChatGPT wrote it."', better: '"I used references to unblock myself, then verified why each line works and tested edge cases."' },
  ],
  smartQuestionsToAsk: [
    'What does a great first 90 days look like for someone joining this role?',
    'What is the biggest technical bottleneck or reliability headache the team wants to solve this quarter?',
    'How do code reviews, testing, and deployments typically happen on a normal feature?',
    'If I joined tomorrow, which codebase area or customer workflow would I touch first?',
  ],
};
