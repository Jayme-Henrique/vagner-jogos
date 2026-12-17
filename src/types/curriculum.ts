import { DifficultyMode, LevelProgress } from './game';

export type PhaseKind =
  | 'VARIABLES'
  | 'LOOPS'
  | 'CONDITIONALS'
  | 'FUNCTIONS'
  | 'ARRAYS'
  | 'OBJECTS'
  | 'MATRICES';

export type PhaseAvailability = 'AVAILABLE' | 'UPCOMING';

export interface VariableSnapshot {
  name: string;
  declaration: 'let' | 'const' | 'var';
  type: string;
  value: unknown;
  formattedValue: string;
}

export interface ChallengeAssertionResult {
  label: string;
  passed: boolean;
  detail?: string;
}

export interface ScenarioRunSnapshot {
  variables: Record<string, VariableSnapshot>;
  logs: string[];
  error: string | null;
}

export interface FunctionCallSnapshot {
  ok: boolean;
  returnValue: unknown;
  formattedReturn: string;
  logs: string[];
  error: string | null;
}

export interface CodeChallengeEvaluationContext {
  code: string;
  variables: Record<string, VariableSnapshot>;
  logs: string[];
  iterationsExecuted: number;
  runWithInputs: (overrides: Record<string, unknown>) => ScenarioRunSnapshot;
  callFunction: (fnName: string, ...args: unknown[]) => FunctionCallSnapshot;
}

export interface CodeChallengeCheck {
  id: string;
  label: string;
  verify: (ctx: CodeChallengeEvaluationContext) => {
    passed: boolean;
    detail?: string;
  };
}

export interface CodeSnippetHelper {
  label: string;
  snippet: string;
}

export interface CodeChallengeConfig {
  id: string;
  phaseId: string;
  order: number;
  title: string;
  concept: string;
  prompt: string;
  objectiveSummary: string;
  starterCode: string;
  solutionExample: string;
  quickHelpers: CodeSnippetHelper[];
  hints: string[];
  checks: CodeChallengeCheck[];
}

export interface CurriculumPhase {
  id: string;
  phaseNumber: number;
  dayLabel: string;
  kind: PhaseKind;
  pillar: string;
  title: string;
  shortTitle: string;
  concept: string;
  description: string;
  availability: PhaseAvailability;
  codeChallenges: CodeChallengeConfig[];
  includesRobotArena?: boolean;
  robotHintNote?: string;
}

export interface CodeChallengeProgress {
  completed: boolean;
  attempts: number;
  hintsRevealed: number;
  bestScore: number;
  lastCode?: string;
}

export interface PhaseMetrics {
  attempts: number;
  evolutions: number;
  hintsUsed: number;
}

export interface JourneyProgressState {
  version: number;
  challengeProgress: Record<string, CodeChallengeProgress>;
  robotProgress: Record<number, LevelProgress>;
  robotAttemptsByLevel: Record<number, number>;
  robotHintsRevealedByLevel: Record<number, number>;
  phaseMetrics: Record<string, PhaseMetrics>;
  difficultyMode: DifficultyMode;
}

export interface PerformanceSummaryData {
  phaseNumber: number | 'FINAL';
  phaseTitle: string;
  dayLabel: string;
  statusLabel: string;
  completedUnits: number;
  totalUnits: number;
  progressPercent: number;
  evolutionsCount: number;
  attemptsCount: number;
  hintsUsed: number;
  totalScore: number;
  starsEarned?: number;
  maxStars?: number;
  nextPhaseId?: string | null;
  nextPhaseLabel?: string | null;
}
