import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  Award,
  HelpCircle,
  Lightbulb,
  Play,
  ShieldAlert,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { LEVELS } from './data/levels';
import {
  buildOverallJourneySummary,
  buildPhaseSummaryData,
  CURRICULUM_PHASES,
  getPhaseStats,
} from './data/curriculum';
import {
  CurriculumPhase,
  JourneyProgressState,
  PerformanceSummaryData,
} from './types/curriculum';
import {
  CommandType,
  DifficultyMode,
  ExecutionStatus,
  LevelProgress,
  ProgramItem,
  RobotState,
  SingleCommandItem,
} from './types/game';
import {
  calculateLevelScore,
  countProgramBlocks,
  createInitialRobotState,
  DIFFICULTY_RULES,
  executeSingleStep,
  flattenProgram,
  getMaxBlocksForMode,
} from './utils/interpreter';
import { sound } from './utils/sound';
import { RobotGrid } from './components/RobotGrid';
import { CommandWorkspace } from './components/CommandWorkspace';
import { ProgressionMap } from './components/ProgressionMap';
import { CodeLabWorkspace } from './components/CodeLabWorkspace';
import { PerformanceSummaryModal } from './components/PerformanceSummaryCard';
import {
  HowToPlayModal,
  LevelSelectModal,
  OutOfAttemptsModal,
  VictoryModal,
} from './components/GameModals';

type AppView = 'MAP' | 'CODE_PHASE' | 'ROBOT_ARENA';

const LEGACY_PROGRESS_KEY = 'robo_logico_progress_v1';
const LEGACY_MODE_KEY = 'robo_logico_mode_v1';
const JOURNEY_STORAGE_KEY = 'robo_logico_journey_v2';
const MAX_ATTEMPTS = 3;
const MODE_ORDER: DifficultyMode[] = ['EASY', 'MEDIUM', 'HARD', 'IMPOSSIBLE'];

function createDefaultJourney(): JourneyProgressState {
  let legacyRobotProgress: Record<number, LevelProgress> = {};
  let legacyMode: DifficultyMode = 'MEDIUM';

  try {
    const rawProgress = localStorage.getItem(LEGACY_PROGRESS_KEY);
    if (rawProgress) {
      const parsed: unknown = JSON.parse(rawProgress);
      if (typeof parsed === 'object' && parsed !== null && !Array.isArray(parsed)) {
        legacyRobotProgress = parsed as Record<number, LevelProgress>;
      }
    }
    const rawMode = localStorage.getItem(LEGACY_MODE_KEY);
    if (
      rawMode === 'EASY' ||
      rawMode === 'MEDIUM' ||
      rawMode === 'HARD' ||
      rawMode === 'IMPOSSIBLE'
    ) {
      legacyMode = rawMode;
    }
  } catch {
    // Ignore storage read errors
  }

  const completedLegacy = Object.values(legacyRobotProgress).filter(
    (p) => p.completed
  ).length;

  return {
    version: 2,
    challengeProgress: {},
    robotProgress: legacyRobotProgress,
    robotAttemptsByLevel: {},
    robotHintsRevealedByLevel: {},
    phaseMetrics: {
      'phase-1': { attempts: 0, evolutions: 0, hintsUsed: 0 },
      'phase-2': {
        attempts: completedLegacy,
        evolutions: completedLegacy,
        hintsUsed: 0,
      },
      'phase-3': { attempts: 0, evolutions: 0, hintsUsed: 0 },
      'phase-4': { attempts: 0, evolutions: 0, hintsUsed: 0 },
      'phase-5': { attempts: 0, evolutions: 0, hintsUsed: 0 },
      'phase-6': { attempts: 0, evolutions: 0, hintsUsed: 0 },
    },
    difficultyMode: legacyMode,
  };
}

function loadJourneyProgress(): JourneyProgressState {
  try {
    const raw = localStorage.getItem(JOURNEY_STORAGE_KEY);
    if (!raw) return createDefaultJourney();
    const parsed = JSON.parse(raw) as Partial<JourneyProgressState>;
    if (!parsed || typeof parsed !== 'object') return createDefaultJourney();
    return {
      version: 2,
      challengeProgress: parsed.challengeProgress || {},
      robotProgress: parsed.robotProgress || {},
      robotAttemptsByLevel: parsed.robotAttemptsByLevel || {},
      robotHintsRevealedByLevel: parsed.robotHintsRevealedByLevel || {},
      phaseMetrics: {
        'phase-1': { attempts: 0, evolutions: 0, hintsUsed: 0 },
        'phase-2': { attempts: 0, evolutions: 0, hintsUsed: 0 },
        'phase-3': { attempts: 0, evolutions: 0, hintsUsed: 0 },
        'phase-4': { attempts: 0, evolutions: 0, hintsUsed: 0 },
        'phase-5': { attempts: 0, evolutions: 0, hintsUsed: 0 },
        'phase-6': { attempts: 0, evolutions: 0, hintsUsed: 0 },
        ...(parsed.phaseMetrics || {}),
      },
      difficultyMode:
        parsed.difficultyMode === 'EASY' ||
        parsed.difficultyMode === 'MEDIUM' ||
        parsed.difficultyMode === 'HARD' ||
        parsed.difficultyMode === 'IMPOSSIBLE'
          ? parsed.difficultyMode
          : 'MEDIUM',
    };
  } catch {
    return createDefaultJourney();
  }
}

export default function App() {
  const [appView, setAppView] = useState<AppView>('MAP');
  const [activeCodePhaseId, setActiveCodePhaseId] = useState<string>('phase-1');
  const [currentLevelId, setCurrentLevelId] = useState<number>(1);
  const [journey, setJourney] = useState<JourneyProgressState>(() =>
    loadJourneyProgress()
  );

  const difficultyMode = journey.difficultyMode;
  const progress = journey.robotProgress;

  const activeCodePhase: CurriculumPhase = useMemo(
    () =>
      CURRICULUM_PHASES.find((p) => p.id === activeCodePhaseId) ||
      CURRICULUM_PHASES[0],
    [activeCodePhaseId]
  );

  const currentLevel = useMemo(
    () => LEVELS.find((l) => l.id === currentLevelId) || LEVELS[0],
    [currentLevelId]
  );

  const activeRule = DIFFICULTY_RULES[difficultyMode];
  const effectiveMaxBlocks = getMaxBlocksForMode(currentLevel, difficultyMode);

  const [program, setProgram] = useState<ProgramItem[]>([]);
  const [activeLoopId, setActiveLoopId] = useState<string | null>(null);
  const [robot, setRobot] = useState<RobotState>(() =>
    createInitialRobotState(LEVELS[0])
  );
  const [status, setStatus] = useState<ExecutionStatus>('EDITING');
  const [stepCursor, setStepCursor] = useState<number>(0);
  const [speed, setSpeed] = useState<1 | 2>(1);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [showHint, setShowHint] = useState<boolean>(false);
  const [muted, setMuted] = useState<boolean>(false);
  const [attemptsLeft, setAttemptsLeft] = useState<number>(MAX_ATTEMPTS);

  const [showLevelsModal, setShowLevelsModal] = useState<boolean>(false);
  const [showRulesModal, setShowRulesModal] = useState<boolean>(false);
  const [summaryRequest, setSummaryRequest] = useState<
    | {
        kind: 'PHASE';
        phaseId: string;
        track?: 'CODE_ONLY' | 'ROBOT_ONLY' | 'FULL';
      }
    | { kind: 'OVERALL' }
    | null
  >(null);

  const [lastWinResult, setLastWinResult] = useState<{
    stars: number;
    score: number;
    blocksUsed: number;
  } | null>(null);

  const idCounterRef = useRef<number>(1);
  const nextId = () => {
    idCounterRef.current += 1;
    return `blk_${idCounterRef.current}_${Date.now()}`;
  };

  useEffect(() => {
    try {
      localStorage.setItem(JOURNEY_STORAGE_KEY, JSON.stringify(journey));
    } catch {
      // Ignore storage quota errors
    }
  }, [journey]);

  const flattenedSteps = useMemo(() => flattenProgram(program), [program]);
  const activeStep =
    (status === 'RUNNING' || status === 'PAUSED') &&
    stepCursor > 0 &&
    stepCursor <= flattenedSteps.length
      ? flattenedSteps[stepCursor - 1]
      : null;

  const phase2 = useMemo(
    () => CURRICULUM_PHASES.find((p) => p.id === 'phase-2') || CURRICULUM_PHASES[1],
    []
  );
  const phase2Stats = useMemo(
    () => getPhaseStats(phase2, journey),
    [phase2, journey]
  );

  const totalScore = useMemo(
    () =>
      CURRICULUM_PHASES.filter((p) => p.availability === 'AVAILABLE').reduce(
        (sum, p) => sum + getPhaseStats(p, journey).score,
        0
      ),
    [journey]
  );

  const activeSummary: PerformanceSummaryData | null = useMemo(() => {
    if (!summaryRequest) return null;
    if (summaryRequest.kind === 'OVERALL') {
      return buildOverallJourneySummary(journey);
    }
    const phaseObj =
      CURRICULUM_PHASES.find((p) => p.id === summaryRequest.phaseId) ||
      CURRICULUM_PHASES[0];
    return buildPhaseSummaryData(phaseObj, journey, {
      overrideTrack: summaryRequest.track,
    });
  }, [summaryRequest, journey]);

  const resetRobotOnly = useCallback(
    (levelToReset = currentLevel) => {
      setRobot(createInitialRobotState(levelToReset));
      setStatus('EDITING');
      setStepCursor(0);
      setErrorMessage(null);
      setLastWinResult(null);
    },
    [currentLevel]
  );

  const openCodePhase = useCallback((phaseId: string) => {
    sound.playClick();
    setActiveCodePhaseId(phaseId);
    setAppView('CODE_PHASE');
    setSummaryRequest(null);
  }, []);

  const loadLevel = useCallback((levelId: number) => {
    const target = LEVELS.find((l) => l.id === levelId) || LEVELS[0];
    setCurrentLevelId(target.id);
    setProgram([]);
    setActiveLoopId(null);
    setRobot(createInitialRobotState(target));
    setStatus('EDITING');
    setStepCursor(0);
    setErrorMessage(null);
    setShowHint(false);
    setLastWinResult(null);
    setAttemptsLeft(MAX_ATTEMPTS);
    setAppView('ROBOT_ARENA');
    setShowLevelsModal(false);
    setSummaryRequest(null);
  }, []);

  const handleSelectDifficulty = useCallback(
    (mode: DifficultyMode) => {
      sound.playClick();
      setJourney((prev) => ({ ...prev, difficultyMode: mode }));
      setShowHint(false);
      if (appView === 'ROBOT_ARENA') {
        setProgram([]);
        setActiveLoopId(null);
        setRobot(createInitialRobotState(currentLevel));
        setStatus('EDITING');
        setStepCursor(0);
        setErrorMessage(null);
        setLastWinResult(null);
        setAttemptsLeft(MAX_ATTEMPTS);
      }
    },
    [appView, currentLevel]
  );

  const handleToggleMute = () => {
    const nextMuted = !muted;
    setMuted(nextMuted);
    sound.setMuted(nextMuted);
    if (!nextMuted) {
      sound.playClick();
    }
  };

  // Code Lab telemetry callbacks
  const handleRecordCodeAttempt = useCallback(
    (
      phaseId: string,
      challengeId: string,
      passed: boolean,
      submittedCode: string,
      scoreEarned: number
    ): { newlyCompleted: boolean; allPhaseCodeCompleted: boolean } => {
      const prevChallenge = journey.challengeProgress[challengeId];
      const newlyCompleted = passed && !prevChallenge?.completed;

      const phaseObj =
        CURRICULUM_PHASES.find((p) => p.id === phaseId) || CURRICULUM_PHASES[0];
      const allPhaseCodeCompleted =
        newlyCompleted &&
        phaseObj.codeChallenges.every((c) =>
          c.id === challengeId ? true : Boolean(journey.challengeProgress[c.id]?.completed)
        );

      setJourney((prev) => {
        const existing = prev.challengeProgress[challengeId] || {
          completed: false,
          attempts: 0,
          hintsRevealed: 0,
          bestScore: 0,
        };
        const prevMetrics = prev.phaseMetrics[phaseId] || {
          attempts: 0,
          evolutions: 0,
          hintsUsed: 0,
        };

        return {
          ...prev,
          challengeProgress: {
            ...prev.challengeProgress,
            [challengeId]: {
              ...existing,
              completed: existing.completed || passed,
              attempts: existing.attempts + 1,
              bestScore: passed
                ? Math.max(existing.bestScore, scoreEarned)
                : existing.bestScore,
              lastCode: submittedCode,
            },
          },
          phaseMetrics: {
            ...prev.phaseMetrics,
            [phaseId]: {
              ...prevMetrics,
              attempts: prevMetrics.attempts + 1,
              evolutions:
                prevMetrics.evolutions + (passed && !existing.completed ? 1 : 0),
            },
          },
        };
      });

      return { newlyCompleted, allPhaseCodeCompleted };
    },
    [journey.challengeProgress]
  );

  const handleRevealCodeHint = useCallback(
    (phaseId: string, challengeId: string, nextRevealedCount: number) => {
      setJourney((prev) => {
        const existing = prev.challengeProgress[challengeId] || {
          completed: false,
          attempts: 0,
          hintsRevealed: 0,
          bestScore: 0,
        };
        if (nextRevealedCount <= existing.hintsRevealed) {
          return prev;
        }
        const delta = nextRevealedCount - existing.hintsRevealed;
        const prevMetrics = prev.phaseMetrics[phaseId] || {
          attempts: 0,
          evolutions: 0,
          hintsUsed: 0,
        };
        return {
          ...prev,
          challengeProgress: {
            ...prev.challengeProgress,
            [challengeId]: {
              ...existing,
              hintsRevealed: nextRevealedCount,
            },
          },
          phaseMetrics: {
            ...prev.phaseMetrics,
            [phaseId]: {
              ...prevMetrics,
              hintsUsed: prevMetrics.hintsUsed + delta,
            },
          },
        };
      });
    },
    []
  );

  // Robot Arena hint tracking (counts once per map when hint is unlocked/requested)
  const handleToggleRobotHint = () => {
    sound.playClick();
    const nextShow = !showHint;
    setShowHint(nextShow);

    if (nextShow) {
      setJourney((prev) => {
        const alreadyUnlocked =
          (prev.robotHintsRevealedByLevel[currentLevel.id] || 0) > 0;
        if (alreadyUnlocked) return prev;
        const prevMetrics = prev.phaseMetrics['phase-2'] || {
          attempts: 0,
          evolutions: 0,
          hintsUsed: 0,
        };
        return {
          ...prev,
          robotHintsRevealedByLevel: {
            ...prev.robotHintsRevealedByLevel,
            [currentLevel.id]: 1,
          },
          phaseMetrics: {
            ...prev.phaseMetrics,
            'phase-2': {
              ...prevMetrics,
              hintsUsed: prevMetrics.hintsUsed + 1,
            },
          },
        };
      });
    }
  };

  const recordRobotExecutionAttempt = useCallback((levelId: number) => {
    setJourney((prev) => {
      const prevMetrics = prev.phaseMetrics['phase-2'] || {
        attempts: 0,
        evolutions: 0,
        hintsUsed: 0,
      };
      return {
        ...prev,
        robotAttemptsByLevel: {
          ...prev.robotAttemptsByLevel,
          [levelId]: (prev.robotAttemptsByLevel[levelId] || 0) + 1,
        },
        phaseMetrics: {
          ...prev.phaseMetrics,
          'phase-2': {
            ...prevMetrics,
            attempts: prevMetrics.attempts + 1,
          },
        },
      };
    });
  }, []);

  const outOfAttempts = attemptsLeft <= 0;

  const handleAddCommand = useCallback(
    (cmd: CommandType) => {
      if (status === 'RUNNING' || outOfAttempts) return;
      if (!currentLevel.allowedCommands.includes(cmd)) return;
      if (countProgramBlocks(program) >= effectiveMaxBlocks) return;

      if (status !== 'EDITING') {
        resetRobotOnly();
      }

      sound.playClick();
      const newCmd: SingleCommandItem = {
        id: nextId(),
        kind: 'COMMAND',
        command: cmd,
      };

      setProgram((prev) => {
        if (activeLoopId) {
          const hasLoop = prev.some(
            (p) => p.kind === 'LOOP' && p.id === activeLoopId
          );
          if (hasLoop) {
            return prev.map((p) =>
              p.kind === 'LOOP' && p.id === activeLoopId
                ? { ...p, children: [...p.children, newCmd] }
                : p
            );
          }
        }
        return [...prev, newCmd];
      });
    },
    [
      status,
      outOfAttempts,
      currentLevel,
      program,
      effectiveMaxBlocks,
      activeLoopId,
      resetRobotOnly,
    ]
  );

  const handleAddLoop = useCallback(
    (count: 2 | 3 | 4) => {
      if (status === 'RUNNING' || outOfAttempts || !currentLevel.allowLoops)
        return;
      if (countProgramBlocks(program) >= effectiveMaxBlocks) return;

      if (status !== 'EDITING') {
        resetRobotOnly();
      }

      sound.playClick();
      const loopId = nextId();
      setProgram((prev) => [
        ...prev,
        { id: loopId, kind: 'LOOP', count, children: [] },
      ]);
      setActiveLoopId(loopId);
    },
    [
      status,
      outOfAttempts,
      currentLevel,
      program,
      effectiveMaxBlocks,
      resetRobotOnly,
    ]
  );

  const handleRemoveItem = (id: string, parentLoopId?: string) => {
    if (status === 'RUNNING' || outOfAttempts) return;
    if (status !== 'EDITING') resetRobotOnly();
    sound.playClick();

    if (parentLoopId) {
      setProgram((prev) =>
        prev.map((item) =>
          item.kind === 'LOOP' && item.id === parentLoopId
            ? {
                ...item,
                children: item.children.filter((child) => child.id !== id),
              }
            : item
        )
      );
    } else {
      if (activeLoopId === id) setActiveLoopId(null);
      setProgram((prev) => prev.filter((item) => item.id !== id));
    }
  };

  const handleMoveItem = (
    index: number,
    direction: -1 | 1,
    parentLoopId?: string
  ) => {
    if (status === 'RUNNING' || outOfAttempts) return;
    if (status !== 'EDITING') resetRobotOnly();
    sound.playClick();

    const swap = <T,>(arr: T[], i: number, j: number): T[] => {
      if (j < 0 || j >= arr.length) return arr;
      const copy = [...arr];
      const temp = copy[i];
      copy[i] = copy[j];
      copy[j] = temp;
      return copy;
    };

    if (parentLoopId) {
      setProgram((prev) =>
        prev.map((item) =>
          item.kind === 'LOOP' && item.id === parentLoopId
            ? { ...item, children: swap(item.children, index, index + direction) }
            : item
        )
      );
    } else {
      setProgram((prev) => swap(prev, index, index + direction));
    }
  };

  const handleClearProgram = () => {
    if (status === 'RUNNING' || outOfAttempts) return;
    sound.playClick();
    setProgram([]);
    setActiveLoopId(null);
    resetRobotOnly();
  };

  const registerFailedAttempt = useCallback(
    (message: string, nextStatus: 'CRASHED' | 'INCOMPLETE') => {
      sound.playCrash();
      setErrorMessage(message);
      setStatus(nextStatus);
      setAttemptsLeft((prev) => Math.max(0, prev - 1));
    },
    []
  );

  const advanceOneStep = useCallback(() => {
    if (outOfAttempts) return;

    if (flattenedSteps.length === 0) {
      setErrorMessage(
        program.length > 0
          ? 'Adicione comandos dentro do bloco Repetir antes de executar.'
          : 'Adicione pelo menos uma instrução antes de executar.'
      );
      setStatus('EDITING');
      return;
    }

    if (stepCursor >= flattenedSteps.length) {
      const missingChips =
        currentLevel.chips.length - robot.collectedChips.length;
      if (missingChips > 0) {
        registerFailedAttempt(
          `Fim do algoritmo: ainda falta coletar ${missingChips} chip(s) e chegar ao portal.`,
          'INCOMPLETE'
        );
      } else {
        registerFailedAttempt(
          'Fim do algoritmo: o robô ainda não alcançou o portal de saída.',
          'INCOMPLETE'
        );
      }
      return;
    }

    const step = flattenedSteps[stepCursor];
    const outcome = executeSingleStep(currentLevel, robot, step.command);

    setRobot(outcome.nextRobot);
    setStepCursor((c) => c + 1);

    if (outcome.crashedReason) {
      registerFailedAttempt(outcome.crashedReason, 'CRASHED');
      return;
    }

    if (outcome.teleportedNow) {
      sound.playTeleport();
    } else if (outcome.activatedSwitchNow) {
      sound.playSwitch();
    } else if (outcome.collectedChipNow) {
      sound.playChip();
    } else if (step.command === 'JUMP') {
      sound.playJump();
    } else if (step.command === 'TURN_LEFT' || step.command === 'TURN_RIGHT') {
      sound.playTurn();
    } else {
      sound.playStep();
    }

    if (outcome.wonNow) {
      sound.playWin();
      setStatus('WON');
      const blocksUsed = countProgramBlocks(program);
      const { stars, score } = calculateLevelScore(
        currentLevel,
        blocksUsed,
        difficultyMode
      );
      setLastWinResult({ stars, score, blocksUsed });

      setJourney((prev) => {
        const existing = prev.robotProgress[currentLevel.id];
        const gainedEvolution =
          !existing?.completed || stars > (existing?.stars || 0);
        const prevMetrics = prev.phaseMetrics['phase-2'] || {
          attempts: 0,
          evolutions: 0,
          hintsUsed: 0,
        };

        return {
          ...prev,
          robotProgress: {
            ...prev.robotProgress,
            [currentLevel.id]: {
              completed: true,
              stars: existing ? Math.max(existing.stars, stars) : stars,
              bestScore: existing ? Math.max(existing.bestScore, score) : score,
              bestBlocks:
                existing && existing.bestBlocks !== null
                  ? Math.min(existing.bestBlocks, blocksUsed)
                  : blocksUsed,
              bestMode: difficultyMode,
            },
          },
          phaseMetrics: {
            ...prev.phaseMetrics,
            'phase-2': {
              ...prevMetrics,
              evolutions: prevMetrics.evolutions + (gainedEvolution ? 1 : 0),
            },
          },
        };
      });
      return;
    }

    if (stepCursor + 1 >= flattenedSteps.length) {
      const missingChips =
        currentLevel.chips.length - outcome.nextRobot.collectedChips.length;
      const atGoal =
        outcome.nextRobot.pos.row === currentLevel.goal.row &&
        outcome.nextRobot.pos.col === currentLevel.goal.col;

      if (atGoal && missingChips > 0) {
        registerFailedAttempt(
          `Você chegou ao portal, mas ainda falta coletar ${missingChips} chip(s) de energia.`,
          'INCOMPLETE'
        );
      } else {
        registerFailedAttempt(
          'O algoritmo terminou antes do robô chegar ao portal de saída.',
          'INCOMPLETE'
        );
      }
    }
  }, [
    outOfAttempts,
    flattenedSteps,
    program,
    stepCursor,
    currentLevel,
    robot,
    difficultyMode,
    registerFailedAttempt,
  ]);

  useEffect(() => {
    if (status !== 'RUNNING' || outOfAttempts || appView !== 'ROBOT_ARENA')
      return;
    const delayMs = speed === 2 ? 210 : 400;
    const timer = window.setTimeout(() => {
      advanceOneStep();
    }, delayMs);

    return () => window.clearTimeout(timer);
  }, [status, speed, outOfAttempts, appView, advanceOneStep]);

  const handleRunOrPause = useCallback(() => {
    if (outOfAttempts) return;

    if (status === 'RUNNING') {
      if (!activeRule.allowPause) return;
      sound.playClick();
      setStatus('PAUSED');
      return;
    }

    if (flattenedSteps.length === 0) {
      setErrorMessage(
        program.length > 0
          ? 'Adicione comandos dentro do bloco Repetir antes de executar.'
          : 'Adicione comandos antes de executar o algoritmo.'
      );
      return;
    }

    if (status === 'CRASHED' || status === 'INCOMPLETE' || status === 'WON') {
      setRobot(createInitialRobotState(currentLevel));
      setStepCursor(0);
      setErrorMessage(null);
      setLastWinResult(null);
      sound.playClick();
      recordRobotExecutionAttempt(currentLevel.id);
      setStatus('RUNNING');
      return;
    }

    if (status === 'EDITING') {
      recordRobotExecutionAttempt(currentLevel.id);
    }

    setErrorMessage(null);
    sound.playClick();
    setStatus('RUNNING');
  }, [
    outOfAttempts,
    status,
    activeRule.allowPause,
    flattenedSteps.length,
    program.length,
    currentLevel,
    recordRobotExecutionAttempt,
  ]);

  const handleStep = useCallback(() => {
    if (!activeRule.allowStep || outOfAttempts) return;
    if (status === 'RUNNING' || status === 'WON') return;
    if (flattenedSteps.length === 0) {
      setErrorMessage(
        program.length > 0
          ? 'Adicione comandos dentro do bloco Repetir antes de executar.'
          : 'Adicione comandos antes de executar o algoritmo.'
      );
      return;
    }
    if (status === 'CRASHED' || status === 'INCOMPLETE') {
      setRobot(createInitialRobotState(currentLevel));
      setStepCursor(0);
      setErrorMessage(null);
      setStatus('PAUSED');
      return;
    }
    setErrorMessage(null);
    if (status === 'EDITING') {
      recordRobotExecutionAttempt(currentLevel.id);
      setStatus('PAUSED');
    }
    advanceOneStep();
  }, [
    activeRule.allowStep,
    outOfAttempts,
    status,
    flattenedSteps.length,
    program.length,
    currentLevel,
    recordRobotExecutionAttempt,
    advanceOneStep,
  ]);

  useEffect(() => {
    if (
      appView !== 'ROBOT_ARENA' ||
      showLevelsModal ||
      showRulesModal ||
      activeSummary ||
      lastWinResult ||
      outOfAttempts
    ) {
      return;
    }

    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA')
      ) {
        return;
      }

      if (e.key === 'ArrowUp' || e.key.toLowerCase() === 'w') {
        e.preventDefault();
        handleAddCommand('FORWARD');
      } else if (e.key === 'ArrowLeft' || e.key.toLowerCase() === 'a') {
        e.preventDefault();
        handleAddCommand('TURN_LEFT');
      } else if (e.key === 'ArrowRight' || e.key.toLowerCase() === 'd') {
        e.preventDefault();
        handleAddCommand('TURN_RIGHT');
      } else if (e.key.toLowerCase() === 'j') {
        e.preventDefault();
        handleAddCommand('JUMP');
      } else if (e.key === ' ') {
        e.preventDefault();
        handleRunOrPause();
      } else if (e.key.toLowerCase() === 'r') {
        e.preventDefault();
        resetRobotOnly();
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [
    appView,
    showLevelsModal,
    showRulesModal,
    activeSummary,
    lastWinResult,
    outOfAttempts,
    handleAddCommand,
    handleRunOrPause,
    resetRobotOnly,
  ]);

  const handleShowPhaseSummary = useCallback(
    (phase: CurriculumPhase, track?: 'CODE_ONLY' | 'ROBOT_ONLY' | 'FULL') => {
      setSummaryRequest({ kind: 'PHASE', phaseId: phase.id, track });
    },
    []
  );

  const handleShowOverallSummary = useCallback(() => {
    setSummaryRequest({ kind: 'OVERALL' });
  }, []);

  const nextLevelExists = currentLevel.id < LEVELS.length;
  const robotHintUnlocked =
    (journey.robotHintsRevealedByLevel[currentLevel.id] || 0) > 0;

  return (
    <div className="min-h-screen flex flex-col bg-slate-100 text-slate-900">
      {/* Top Bar: strict 3-zone contract */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-30">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-6">
          {/* Zone 1: Single-line Brand Title */}
          <button
            type="button"
            onClick={() => setAppView('MAP')}
            className="text-lg font-display font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0 cursor-pointer"
          >
            Robô Lógico
          </button>

          {/* Zone 2: Concise single-line navigation links */}
          <nav
            aria-label="Navegação principal"
            className="hidden md:flex items-center gap-2.5 lg:gap-3.5 text-xs lg:text-sm font-medium text-slate-600"
          >
            <button
              type="button"
              onClick={() => setAppView('MAP')}
              className={`hover:text-slate-900 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                appView === 'MAP' ? 'text-slate-900 font-semibold' : ''
              }`}
            >
              Mapa
            </button>
            <button
              type="button"
              onClick={() => openCodePhase('phase-1')}
              className={`hover:text-slate-900 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                appView === 'CODE_PHASE' && activeCodePhaseId === 'phase-1'
                  ? 'text-slate-900 font-semibold'
                  : ''
              }`}
            >
              1 · Variáveis
            </button>
            <button
              type="button"
              onClick={() => openCodePhase('phase-2')}
              className={`hover:text-slate-900 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                appView === 'CODE_PHASE' && activeCodePhaseId === 'phase-2'
                  ? 'text-slate-900 font-semibold'
                  : ''
              }`}
            >
              2 · Laços
            </button>
            <button
              type="button"
              onClick={() => openCodePhase('phase-3')}
              className={`hover:text-slate-900 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                appView === 'CODE_PHASE' && activeCodePhaseId === 'phase-3'
                  ? 'text-slate-900 font-semibold'
                  : ''
              }`}
            >
              3 · Decisões
            </button>
            <button
              type="button"
              onClick={() => openCodePhase('phase-4')}
              className={`hover:text-slate-900 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                appView === 'CODE_PHASE' && activeCodePhaseId === 'phase-4'
                  ? 'text-slate-900 font-semibold'
                  : ''
              }`}
            >
              4 · Funções
            </button>
            <button
              type="button"
              onClick={() => openCodePhase('phase-5')}
              className={`hover:text-slate-900 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                appView === 'CODE_PHASE' && activeCodePhaseId === 'phase-5'
                  ? 'text-slate-900 font-semibold'
                  : ''
              }`}
            >
              5 · Vetores
            </button>
            <button
              type="button"
              onClick={() => openCodePhase('phase-6')}
              className={`hover:text-slate-900 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                appView === 'CODE_PHASE' && activeCodePhaseId === 'phase-6'
                  ? 'text-slate-900 font-semibold'
                  : ''
              }`}
            >
              6 · Objetos
            </button>
            <button
              type="button"
              onClick={() => loadLevel(currentLevelId)}
              className={`hover:text-slate-900 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                appView === 'ROBOT_ARENA' ? 'text-slate-900 font-semibold' : ''
              }`}
            >
              Arena
            </button>
            <button
              type="button"
              onClick={() => setShowRulesModal(true)}
              className="hover:text-slate-900 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Regras
            </button>
            <button
              type="button"
              onClick={handleToggleMute}
              className="inline-flex items-center gap-1.5 hover:text-slate-900 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {muted ? (
                <VolumeX className="w-4 h-4 text-slate-400" />
              ) : (
                <Volume2 className="w-4 h-4 text-slate-600" />
              )}
              <span>{muted ? 'Mudo' : 'Som'}</span>
            </button>
          </nav>

          {/* Zone 3: 1 primary action */}
          <div className="flex items-center gap-2 shrink-0">
            {appView === 'MAP' ? (
              <button
                type="button"
                onClick={() => openCodePhase('phase-1')}
                className="px-4 py-2 text-xs sm:text-sm font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-xl transition-colors whitespace-nowrap shrink-0 inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Play className="w-3.5 h-3.5" />
                <span>Iniciar Trilha</span>
              </button>
            ) : appView === 'CODE_PHASE' ? (
              <button
                type="button"
                onClick={() => setAppView('MAP')}
                className="px-4 py-2 text-xs sm:text-sm font-semibold text-white bg-slate-900 hover:bg-slate-800 rounded-xl transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                Mapa da Trilha
              </button>
            ) : (
              <button
                type="button"
                onClick={() =>
                  outOfAttempts ? loadLevel(currentLevel.id) : resetRobotOnly()
                }
                className="px-4 py-2 text-xs sm:text-sm font-semibold text-white bg-slate-900 hover:bg-slate-800 rounded-xl transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                Reposicionar
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 py-6 sm:py-8">
        {appView === 'MAP' && (
          <ProgressionMap
            journey={journey}
            activeRobotLevelId={currentLevelId}
            onSelectDifficulty={handleSelectDifficulty}
            onOpenCodePhase={openCodePhase}
            onOpenRobotArena={(lvlId) => loadLevel(lvlId || currentLevelId)}
            onOpenOverallSummary={handleShowOverallSummary}
            onOpenPhaseSummary={(phase) => handleShowPhaseSummary(phase, 'FULL')}
            onOpenRules={() => setShowRulesModal(true)}
          />
        )}

        {appView === 'CODE_PHASE' && (
          <CodeLabWorkspace
            phase={activeCodePhase}
            challengeProgress={journey.challengeProgress}
            phaseMetrics={
              journey.phaseMetrics[activeCodePhase.id] || {
                attempts: 0,
                evolutions: 0,
                hintsUsed: 0,
              }
            }
            onBackToMap={() => setAppView('MAP')}
            onOpenRobotArena={
              activeCodePhase.includesRobotArena
                ? () => loadLevel(currentLevelId)
                : undefined
            }
            onRecordAttempt={handleRecordCodeAttempt}
            onRevealHint={handleRevealCodeHint}
            onShowPhaseSummary={() =>
              handleShowPhaseSummary(
                activeCodePhase,
                activeCodePhase.includesRobotArena ? 'CODE_ONLY' : 'FULL'
              )
            }
          />
        )}

        {appView === 'ROBOT_ARENA' && (
          <div className="space-y-5">
            {/* Sub-header metadata & quick actions */}
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                  <button
                    type="button"
                    onClick={() => setAppView('MAP')}
                    className="inline-flex items-center gap-1 font-semibold text-slate-700 hover:text-blue-700 cursor-pointer"
                  >
                    <ArrowLeft className="w-3.5 h-3.5" />
                    <span>Mapa</span>
                  </button>
                  <span aria-hidden="true">·</span>
                  <span className="font-mono font-semibold text-slate-700">
                    Fase 2 · Mapa {currentLevel.id}/{LEVELS.length}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>{currentLevel.themeLabel}</span>
                  <span aria-hidden="true">·</span>
                  <span className="font-mono tabular-nums text-slate-700">
                    Total: {totalScore} pts
                  </span>
                  <span aria-hidden="true">·</span>
                  <span
                    className={`inline-flex items-center gap-1 font-mono tabular-nums font-semibold ${
                      attemptsLeft <= 1 ? 'text-rose-600' : 'text-slate-800'
                    }`}
                  >
                    <ShieldAlert className="w-3.5 h-3.5" />
                    <span>
                      Tentativas: {attemptsLeft}/{MAX_ATTEMPTS}
                    </span>
                  </span>
                  <span aria-hidden="true">·</span>
                  <span className="font-mono tabular-nums text-slate-700">
                    Dicas (Fase 2): {phase2Stats.hintsUsed}
                  </span>
                </div>
                <h1 className="text-2xl font-display font-bold text-slate-900 mt-1">
                  {currentLevel.title}
                </h1>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {/* Inline Mode Segmented Switcher */}
                <div
                  role="group"
                  aria-label="Modo de dificuldade"
                  className="inline-flex items-center gap-0.5 p-1 bg-white border border-slate-200 rounded-xl"
                >
                  {MODE_ORDER.map((mode) => {
                    const info = DIFFICULTY_RULES[mode];
                    const active = difficultyMode === mode;
                    return (
                      <button
                        key={mode}
                        type="button"
                        onClick={() => handleSelectDifficulty(mode)}
                        className={`min-h-[34px] px-2.5 py-1 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                          active
                            ? mode === 'IMPOSSIBLE'
                              ? 'bg-rose-600 text-white'
                              : 'bg-slate-900 text-white'
                            : 'text-slate-600 hover:text-slate-900'
                        }`}
                      >
                        {info.label}
                      </button>
                    );
                  })}
                </div>

                <button
                  type="button"
                  onClick={handleToggleRobotHint}
                  className={`min-h-[40px] px-3.5 py-2 rounded-xl border text-xs font-semibold inline-flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    showHint
                      ? 'bg-amber-50 border-amber-300 text-amber-900'
                      : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  <Lightbulb className="w-3.5 h-3.5 text-amber-600" />
                  <span>
                    {showHint
                      ? 'Ocultar Dica'
                      : robotHintUnlocked
                        ? 'Ver Dica'
                        : 'Pedir Dica'}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => setShowLevelsModal(true)}
                  className="min-h-[40px] px-3.5 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Mapas
                </button>

                <button
                  type="button"
                  onClick={() => handleShowPhaseSummary(phase2, 'FULL')}
                  className="min-h-[40px] px-3 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Award className="w-3.5 h-3.5 text-emerald-600" />
                  <span className="hidden sm:inline">Resumo</span>
                </button>

                <button
                  type="button"
                  onClick={() => setShowRulesModal(true)}
                  aria-label="Como jogar"
                  className="md:hidden min-h-[40px] px-3 py-2 rounded-xl border border-slate-200 bg-white text-slate-700 cursor-pointer"
                >
                  <HelpCircle className="w-4 h-4" />
                </button>

                <button
                  type="button"
                  onClick={handleToggleMute}
                  aria-label={muted ? 'Ligar som' : 'Desligar som'}
                  className="md:hidden min-h-[40px] px-3 py-2 rounded-xl border border-slate-200 bg-white text-slate-700 cursor-pointer"
                >
                  {muted ? (
                    <VolumeX className="w-4 h-4" />
                  ) : (
                    <Volume2 className="w-4 h-4" />
                  )}
                </button>
              </div>
            </div>

            {/* Mission Briefing & Active Mode Rule */}
            <div className="bg-white border border-slate-200 rounded-xl px-4 py-3 text-sm text-slate-700 flex flex-col gap-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p>{currentLevel.description}</p>
                <span className="text-xs text-slate-500">
                  {activeRule.summary}
                </span>
              </div>
              {showHint && (
                <p className="text-xs text-amber-900 bg-amber-50 border border-amber-200 rounded-lg px-3 py-2">
                  <strong>Dica contabilizada:</strong> {currentLevel.hint}
                </p>
              )}
            </div>

            {/* 2-Column Gameplay Workbench */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              <div className="lg:col-span-6">
                <RobotGrid
                  level={currentLevel}
                  robot={robot}
                  status={status}
                />
              </div>

              <div className="lg:col-span-6">
                <CommandWorkspace
                  level={currentLevel}
                  difficultyMode={difficultyMode}
                  attemptsLeft={attemptsLeft}
                  program={program}
                  activeLoopId={activeLoopId}
                  status={status}
                  activeStep={activeStep}
                  speed={speed}
                  errorMessage={errorMessage}
                  onAddCommand={handleAddCommand}
                  onAddLoop={handleAddLoop}
                  onSelectLoop={setActiveLoopId}
                  onRemoveItem={handleRemoveItem}
                  onMoveItem={handleMoveItem}
                  onClearProgram={handleClearProgram}
                  onRunOrPause={handleRunOrPause}
                  onStep={handleStep}
                  onResetRobot={() => resetRobotOnly()}
                  onToggleSpeed={() => setSpeed((s) => (s === 1 ? 2 : 1))}
                />
              </div>
            </div>
          </div>
        )}
      </main>

      {/* Modals */}
      {showLevelsModal && (
        <LevelSelectModal
          levels={LEVELS}
          currentLevelId={currentLevelId}
          difficultyMode={difficultyMode}
          progress={progress}
          onSelectLevel={(id) => loadLevel(id)}
          onClose={() => setShowLevelsModal(false)}
        />
      )}

      {showRulesModal && (
        <HowToPlayModal onClose={() => setShowRulesModal(false)} />
      )}

      {appView === 'ROBOT_ARENA' &&
        outOfAttempts &&
        !showLevelsModal &&
        !showRulesModal &&
        !activeSummary && (
          <OutOfAttemptsModal
            level={currentLevel}
            onRetryMap={() => loadLevel(currentLevel.id)}
            onOpenLevels={() => setShowLevelsModal(true)}
          />
        )}

      {lastWinResult && !activeSummary && (
        <VictoryModal
          level={currentLevel}
          difficultyMode={difficultyMode}
          hasNextLevel={nextLevelExists}
          stars={lastWinResult.stars}
          score={lastWinResult.score}
          blocksUsed={lastWinResult.blocksUsed}
          phaseSummary={{
            completedCount: phase2Stats.completedUnits,
            totalCount: phase2Stats.totalUnits,
            evolutionsCount: phase2Stats.evolutions,
            attemptsCount: phase2Stats.attempts,
            hintsUsed: phase2Stats.hintsUsed,
          }}
          onReplay={() => loadLevel(currentLevel.id)}
          onNextLevel={() => loadLevel(currentLevel.id + 1)}
          onOpenPhaseSummary={() => {
            setLastWinResult(null);
            handleShowPhaseSummary(phase2, 'FULL');
          }}
          onBackToTitle={() => {
            setLastWinResult(null);
            setAppView('MAP');
          }}
        />
      )}

      {activeSummary && (
        <PerformanceSummaryModal
          summary={activeSummary}
          onClose={() => setSummaryRequest(null)}
          onBackToMap={() => {
            setSummaryRequest(null);
            setAppView('MAP');
          }}
          onReplayPhase={
            summaryRequest?.kind === 'PHASE'
              ? () => {
                  const target = summaryRequest.phaseId;
                  setSummaryRequest(null);
                  openCodePhase(target);
                }
              : undefined
          }
          onNextPhase={(nextId) => {
            setSummaryRequest(null);
            openCodePhase(nextId);
          }}
        />
      )}
    </div>
  );
}
