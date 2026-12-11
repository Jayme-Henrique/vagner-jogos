import {
  CommandType,
  Coord,
  DifficultyMode,
  Direction,
  FlattenedStep,
  LevelConfig,
  ProgramItem,
  RobotState,
} from '../types/game';

export const coordKey = (c: Coord): string => `${c.row},${c.col}`;

const DIR_DELTAS: Record<Direction, Coord> = {
  N: { row: -1, col: 0 },
  E: { row: 0, col: 1 },
  S: { row: 1, col: 0 },
  W: { row: 0, col: -1 },
};

const LEFT_TURN: Record<Direction, Direction> = {
  N: 'W',
  W: 'S',
  S: 'E',
  E: 'N',
};

const RIGHT_TURN: Record<Direction, Direction> = {
  N: 'E',
  E: 'S',
  S: 'W',
  W: 'N',
};

export function createInitialRobotState(level: LevelConfig): RobotState {
  return {
    pos: { ...level.start },
    dir: level.startDir,
    collectedChips: [],
    activatedSwitches: [],
    visitedPath: [coordKey(level.start)],
    justJumped: false,
    lastEffect: null,
  };
}

export function countProgramBlocks(program: ProgramItem[]): number {
  return program.reduce((total, item) => {
    if (item.kind === 'COMMAND') return total + 1;
    return total + 1 + item.children.length;
  }, 0);
}

export function flattenProgram(program: ProgramItem[]): FlattenedStep[] {
  const steps: FlattenedStep[] = [];
  for (const item of program) {
    if (item.kind === 'COMMAND') {
      steps.push({
        stepIndex: steps.length,
        command: item.command,
        blockId: item.id,
      });
    } else {
      for (let iter = 1; iter <= item.count; iter++) {
        for (const child of item.children) {
          steps.push({
            stepIndex: steps.length,
            command: child.command,
            blockId: child.id,
            loopId: item.id,
            iteration: iter,
            totalIterations: item.count,
          });
        }
      }
    }
  }
  return steps;
}

export interface StepResult {
  nextRobot: RobotState;
  collectedChipNow: boolean;
  activatedSwitchNow: boolean;
  teleportedNow: boolean;
  crashedReason?: string;
  wonNow: boolean;
}

export function executeSingleStep(
  level: LevelConfig,
  robot: RobotState,
  command: CommandType
): StepResult {
  const isInside = (c: Coord) =>
    c.row >= 0 && c.row < level.rows && c.col >= 0 && c.col < level.cols;

  const hasCoord = (list: Coord[], c: Coord) =>
    list.some((item) => item.row === c.row && item.col === c.col);

  const gatesOpen =
    level.switches.length > 0 &&
    robot.activatedSwitches.length >= level.switches.length;

  const checkLandingHazard = (
    pos: Coord,
    currentGatesOpen: boolean,
    fromConveyor = false
  ): string | undefined => {
    if (!isInside(pos)) {
      return fromConveyor
        ? 'A esteira empurrou o robô para fora do tabuleiro.'
        : 'O robô saiu dos limites do tabuleiro.';
    }
    if (hasCoord(level.walls, pos)) {
      return fromConveyor
        ? 'A esteira empurrou o robô contra uma parede.'
        : 'Colisão com parede de circuito.';
    }
    if (hasCoord(level.barriers, pos)) {
      return fromConveyor
        ? 'A esteira empurrou o robô para uma barreira de laser.'
        : 'O robô atingiu uma barreira de laser. Use Pular para atravessar.';
    }
    if (hasCoord(level.pits, pos)) {
      return fromConveyor
        ? 'A esteira derrubou o robô em um fosso aberto.'
        : 'O robô caiu em um fosso aberto. Use Pular para atravessar.';
    }
    if (hasCoord(level.gates, pos) && !currentGatesOpen) {
      return 'O portão de energia está trancado. Acione a chave primeiro!';
    }
    return undefined;
  };

  if (command === 'TURN_LEFT') {
    return {
      nextRobot: {
        ...robot,
        dir: LEFT_TURN[robot.dir],
        justJumped: false,
        lastEffect: null,
      },
      collectedChipNow: false,
      activatedSwitchNow: false,
      teleportedNow: false,
      wonNow: false,
    };
  }

  if (command === 'TURN_RIGHT') {
    return {
      nextRobot: {
        ...robot,
        dir: RIGHT_TURN[robot.dir],
        justJumped: false,
        lastEffect: null,
      },
      collectedChipNow: false,
      activatedSwitchNow: false,
      teleportedNow: false,
      wonNow: false,
    };
  }

  const delta = DIR_DELTAS[robot.dir];
  let landedPos: Coord;
  const didJump = command === 'JUMP';

  if (command === 'FORWARD') {
    landedPos = {
      row: robot.pos.row + delta.row,
      col: robot.pos.col + delta.col,
    };

    const hazard = checkLandingHazard(landedPos, gatesOpen);
    if (hazard) {
      return {
        nextRobot: {
          ...robot,
          pos: isInside(landedPos) && !hasCoord(level.walls, landedPos) ? landedPos : robot.pos,
          justJumped: false,
          lastEffect: null,
        },
        collectedChipNow: false,
        activatedSwitchNow: false,
        teleportedNow: false,
        crashedReason: hazard,
        wonNow: false,
      };
    }
  } else {
    // JUMP: moves 2 tiles forward over a single tile
    const overPos: Coord = {
      row: robot.pos.row + delta.row,
      col: robot.pos.col + delta.col,
    };
    landedPos = {
      row: robot.pos.row + delta.row * 2,
      col: robot.pos.col + delta.col * 2,
    };

    if (!isInside(overPos) || !isInside(landedPos)) {
      return {
        nextRobot: { ...robot, justJumped: false, lastEffect: null },
        collectedChipNow: false,
        activatedSwitchNow: false,
        teleportedNow: false,
        crashedReason: 'O salto levou o robô para fora do tabuleiro.',
        wonNow: false,
      };
    }

    if (hasCoord(level.walls, overPos)) {
      return {
        nextRobot: { ...robot, justJumped: false, lastEffect: null },
        collectedChipNow: false,
        activatedSwitchNow: false,
        teleportedNow: false,
        crashedReason: 'Não é possível saltar por cima de uma parede alta.',
        wonNow: false,
      };
    }

    if (hasCoord(level.gates, overPos) && !gatesOpen) {
      return {
        nextRobot: { ...robot, justJumped: false, lastEffect: null },
        collectedChipNow: false,
        activatedSwitchNow: false,
        teleportedNow: false,
        crashedReason: 'Não é possível saltar por cima de um portão trancado.',
        wonNow: false,
      };
    }

    const hazard = checkLandingHazard(landedPos, gatesOpen);
    if (hazard) {
      return {
        nextRobot: {
          ...robot,
          pos: !hasCoord(level.walls, landedPos) ? landedPos : robot.pos,
          justJumped: true,
          lastEffect: null,
        },
        collectedChipNow: false,
        activatedSwitchNow: false,
        teleportedNow: false,
        crashedReason: hazard,
        wonNow: false,
      };
    }
  }

  let currentPos = landedPos;
  let updatedChips = [...robot.collectedChips];
  let updatedSwitches = [...robot.activatedSwitches];
  const updatedPath = [...robot.visitedPath, coordKey(currentPos)];
  let collectedChipNow = false;
  let activatedSwitchNow = false;
  let teleportedNow = false;
  let lastEffect: RobotState['lastEffect'] = null;

  const collectTileItems = (p: Coord) => {
    const k = coordKey(p);
    if (hasCoord(level.chips, p) && !updatedChips.includes(k)) {
      updatedChips.push(k);
      collectedChipNow = true;
    }
    if (hasCoord(level.switches, p) && !updatedSwitches.includes(k)) {
      updatedSwitches.push(k);
      activatedSwitchNow = true;
      lastEffect = 'SWITCH';
    }
  };

  collectTileItems(currentPos);

  // Check Conveyor push (up to 3 chained conveyors max)
  for (let chain = 0; chain < 3; chain++) {
    const conveyor = level.conveyors.find(
      (c) => c.row === currentPos.row && c.col === currentPos.col
    );
    if (!conveyor) break;

    const cDelta = DIR_DELTAS[conveyor.dir];
    const pushedPos: Coord = {
      row: currentPos.row + cDelta.row,
      col: currentPos.col + cDelta.col,
    };
    const nowGatesOpen =
      level.switches.length > 0 &&
      updatedSwitches.length >= level.switches.length;
    const pushHazard = checkLandingHazard(pushedPos, nowGatesOpen, true);
    if (pushHazard) {
      return {
        nextRobot: {
          pos: isInside(pushedPos) && !hasCoord(level.walls, pushedPos) ? pushedPos : currentPos,
          dir: robot.dir,
          collectedChips: updatedChips,
          activatedSwitches: updatedSwitches,
          visitedPath: updatedPath,
          justJumped: didJump,
          lastEffect: 'CONVEYOR',
        },
        collectedChipNow,
        activatedSwitchNow,
        teleportedNow,
        crashedReason: pushHazard,
        wonNow: false,
      };
    }

    currentPos = pushedPos;
    updatedPath.push(coordKey(currentPos));
    lastEffect = 'CONVEYOR';
    collectTileItems(currentPos);
  }

  // Check Teleporter warp
  const teleporter = level.teleporters.find(
    (tp) => tp.from.row === currentPos.row && tp.from.col === currentPos.col
  );
  if (teleporter) {
    currentPos = { ...teleporter.to };
    updatedPath.push(coordKey(currentPos));
    teleportedNow = true;
    lastEffect = 'TELEPORT';
    collectTileItems(currentPos);
  }

  const atGoal =
    currentPos.row === level.goal.row && currentPos.col === level.goal.col;
  const allChipsCollected = updatedChips.length === level.chips.length;

  return {
    nextRobot: {
      pos: currentPos,
      dir: robot.dir,
      collectedChips: updatedChips,
      activatedSwitches: updatedSwitches,
      visitedPath: updatedPath,
      justJumped: didJump,
      lastEffect,
    },
    collectedChipNow,
    activatedSwitchNow,
    teleportedNow,
    wonNow: atGoal && allChipsCollected,
  };
}

export interface DifficultyRule {
  mode: DifficultyMode;
  label: string;
  summary: string;
  multiplier: number;
  allowHint: boolean;
  allowStep: boolean;
  allowPause: boolean;
}

export const DIFFICULTY_RULES: Record<DifficultyMode, DifficultyRule> = {
  EASY: {
    mode: 'EASY',
    label: 'Fácil',
    summary: '+6 blocos extras, dicas, passo a passo e 3 tentativas.',
    multiplier: 1,
    allowHint: true,
    allowStep: true,
    allowPause: true,
  },
  MEDIUM: {
    mode: 'MEDIUM',
    label: 'Médio',
    summary: 'Limite amplo de blocos, dicas, passo a passo e 3 tentativas.',
    multiplier: 1.25,
    allowHint: true,
    allowStep: true,
    allowPause: true,
  },
  HARD: {
    mode: 'HARD',
    label: 'Difícil',
    summary: 'Limite reduzido de blocos, dicas contabilizadas, 3 tentativas e +50% pontos.',
    multiplier: 1.5,
    allowHint: true,
    allowStep: true,
    allowPause: true,
  },
  IMPOSSIBLE: {
    mode: 'IMPOSSIBLE',
    label: 'Impossível',
    summary: 'Blocos exatos na meta ideal, sem passo/pausa, dicas contabilizadas e 2× pontos.',
    multiplier: 2,
    allowHint: true,
    allowStep: false,
    allowPause: false,
  },
};

export function getMaxBlocksForMode(
  level: LevelConfig,
  mode: DifficultyMode
): number {
  if (mode === 'EASY') return level.maxBlocks + 6;
  if (mode === 'MEDIUM') return level.maxBlocks;
  if (mode === 'HARD') {
    return Math.min(
      level.maxBlocks,
      Math.max(level.parBlocks + 2, Math.floor((level.parBlocks + level.maxBlocks) / 2))
    );
  }
  return level.parBlocks;
}

export function calculateLevelScore(
  level: LevelConfig,
  blocksUsed: number,
  mode: DifficultyMode = 'MEDIUM'
): { stars: number; score: number } {
  const withinPar = blocksUsed <= level.parBlocks;
  const closeToPar = blocksUsed <= level.parBlocks + 2;
  const stars = withinPar ? 3 : closeToPar ? 2 : 1;

  const effectiveMax = getMaxBlocksForMode(level, mode);
  const base = level.id * 150 + 250;
  const efficiencyBonus = Math.max(0, (effectiveMax - blocksUsed) * 25);
  const parBonus = withinPar ? 200 : 0;
  const multiplier = DIFFICULTY_RULES[mode].multiplier;

  return {
    stars,
    score: Math.round((base + efficiencyBonus + parBonus) * multiplier),
  };
}

const COMMAND_JS_MAP: Record<CommandType, string> = {
  FORWARD: 'robo.avancar();',
  TURN_LEFT: 'robo.virarEsquerda();',
  TURN_RIGHT: 'robo.virarDireita();',
  JUMP: 'robo.pular();',
};

export function generateJsCode(program: ProgramItem[]): string {
  if (program.length === 0) {
    return 'function executar() {\n  // Adicione comandos ao algoritmo\n}';
  }

  const lines: string[] = ['function executar() {'];
  for (const item of program) {
    if (item.kind === 'COMMAND') {
      lines.push(`  ${COMMAND_JS_MAP[item.command]}`);
    } else {
      lines.push(`  for (let i = 0; i < ${item.count}; i++) {`);
      if (item.children.length === 0) {
        lines.push('    /* bloco vazio */');
      } else {
        for (const child of item.children) {
          lines.push(`    ${COMMAND_JS_MAP[child.command]}`);
        }
      }
      lines.push('  }');
    }
  }
  lines.push('}');
  return lines.join('\n');
}
