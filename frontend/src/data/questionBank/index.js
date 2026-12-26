import { CHEAT_SHEETS, SECTION_ORDER } from '../cheatSheets/index.js';
import { ARRAYS_STRINGS_QS } from './dsa/arraysStrings.js';
import { TREES_GRAPHS_QS } from './dsa/treesGraphs.js';
import { DP_GREEDY_QS } from './dsa/dpGreedy.js';
import { FRONTEND_QS } from './frontend.js';
import { BACKEND_QS } from './backend.js';
import { SQL_DB_QS } from './sqlDb.js';
import { CLOUD_DEVOPS_QS } from './cloudDevops.js';
import { SYSTEM_DESIGN_QS } from './systemDesign.js';
import { QA_SDET_QS } from './qaSdet.js';
import { AI_AGENTS_QS } from './aiAgents.js';
import { enrichQuestionWithLinks } from './links.js';

const RAW_QUESTION_BANK = [
  ...ARRAYS_STRINGS_QS,
  ...TREES_GRAPHS_QS,
  ...DP_GREEDY_QS,
  ...FRONTEND_QS,
  ...BACKEND_QS,
  ...SQL_DB_QS,
  ...CLOUD_DEVOPS_QS,
  ...SYSTEM_DESIGN_QS,
  ...QA_SDET_QS,
  ...AI_AGENTS_QS,
];

/** Enrich every entry once at module load with LeetCode/docs practiceUrl and YouTube videoUrl. */
export const QUESTION_BANK = RAW_QUESTION_BANK.map(enrichQuestionWithLinks);

export const QUESTIONS_BY_SECTION = SECTION_ORDER.reduce((acc, sectionId) => {
  acc[sectionId] = QUESTION_BANK.filter((item) => item.section === sectionId);
  return acc;
}, {});

export const SECTIONS = SECTION_ORDER.map((id) => ({
  id,
  title: CHEAT_SHEETS[id].title,
  count: QUESTIONS_BY_SECTION[id]?.length || 0,
}));

export { CHEAT_SHEETS, SECTION_ORDER };
