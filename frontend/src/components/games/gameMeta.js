import { PatternMatchGame } from './PatternMatchGame.jsx';
import { ComplexitySprintGame } from './ComplexitySprintGame.jsx';
import { BugHuntGame } from './BugHuntGame.jsx';
import { TechMemoryGame } from './TechMemoryGame.jsx';
import { CodeSnakeGame } from './CodeSnakeGame.jsx';

export const GAME_META = {
  code_snake: {
    title: 'Code Snake',
    subtitle: 'Classic offline arcade break — collect { } & </> tokens',
    Component: CodeSnakeGame,
  },
  pattern_match: {
    title: 'Pattern Match',
    subtitle: 'Pick the right solving pattern fast (non-repeating + AI rounds)',
    Component: PatternMatchGame,
  },
  complexity_sprint: {
    title: 'Complexity Sprint',
    subtitle: '45-second Big-O reflex quiz (shuffled + AI rounds)',
    Component: ComplexitySprintGame,
  },
  bug_hunt: {
    title: 'Bug Hunt',
    subtitle: 'Spot the real production bug (shuffled + AI rounds)',
    Component: BugHuntGame,
  },
  tech_memory: {
    title: 'Tech Concept Match',
    subtitle: 'Connect each visible term to its exact definition (zero luck)',
    Component: TechMemoryGame,
  },
};
