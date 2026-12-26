/**
 * interviewChallenges/index.js
 *
 * Exports role-specific interactive challenge sections (Bug Hunt, Predict Output,
 * Complexity Big-O, Edge Cases, Real-World Scenarios, Logical & Conceptual,
 * plus Common for All Roles) and the Recovery Playbook.
 */

import { CHALLENGE_CATEGORIES, COMMON_CHALLENGES, RECOVERY_PLAYBOOK } from './commonAndTips.js';
import { FRONTEND_MERN_CHALLENGES } from './challengesFrontendMern.js';
import { SYSTEMS_AI_CHALLENGES } from './challengesSystemsAi.js';

export { CHALLENGE_CATEGORIES, COMMON_CHALLENGES, RECOVERY_PLAYBOOK };

export const CHALLENGE_STACKS = [
  { id: 'mern', label: 'MERN Full-Stack', shortLabel: 'MERN' },
  { id: 'react_frontend', label: 'React / Frontend', shortLabel: 'Frontend' },
  { id: 'node_backend', label: 'Node.js / Express', shortLabel: 'Node.js' },
  { id: 'angular_vue', label: 'Angular / Vue', shortLabel: 'Angular/Vue' },
  { id: 'python', label: 'Python / FastAPI', shortLabel: 'Python' },
  { id: 'java_spring', label: 'Java / Spring Boot', shortLabel: 'Java' },
  { id: 'go', label: 'Go / Concurrency', shortLabel: 'Go' },
  { id: 'sql_db', label: 'SQL / Databases', shortLabel: 'SQL/DB' },
  { id: 'ai_genai_rag', label: 'AI / GenAI / RAG', shortLabel: 'AI / RAG' },
  { id: 'cloud_devops', label: 'Cloud / DevOps', shortLabel: 'Cloud/DevOps' },
  { id: 'qa_sdet', label: 'QA / SDET', shortLabel: 'QA / SDET' },
  { id: 'system_design', label: 'System Design (HLD/LLD)', shortLabel: 'System Design' },
];

export const STACK_CHALLENGES = [...FRONTEND_MERN_CHALLENGES, ...SYSTEMS_AI_CHALLENGES];

export const ALL_CHALLENGES = [...COMMON_CHALLENGES, ...STACK_CHALLENGES];

/**
 * Returns challenges strictly filtered to the chosen stack (+ Common for All when selected/all).
 */
export const getChallengesForStack = (stackId, categoryId = 'all') => {
  if (categoryId === 'common') {
    return COMMON_CHALLENGES;
  }

  const stackSpecific = STACK_CHALLENGES.filter((c) => c.stack === stackId);
  if (categoryId === 'all') {
    return [...stackSpecific, ...COMMON_CHALLENGES];
  }

  return stackSpecific.filter((c) => c.category === categoryId);
};
