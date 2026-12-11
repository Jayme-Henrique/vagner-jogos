export type Direction = 'N' | 'E' | 'S' | 'W';

export type ScenarioTheme = 'LAB' | 'CRYO' | 'REACTOR' | 'ORBITAL';

export type DifficultyMode = 'EASY' | 'MEDIUM' | 'HARD' | 'IMPOSSIBLE';

export type CommandType = 'FORWARD' | 'TURN_LEFT' | 'TURN_RIGHT' | 'JUMP';

export interface SingleCommandItem {
  id: string;
  kind: 'COMMAND';
  command: CommandType;
}

export interface LoopBlockItem {
  id: string;
  kind: 'LOOP';
  count: 2 | 3 | 4;
  children: SingleCommandItem[];
}

export type ProgramItem = SingleCommandItem | LoopBlockItem;

export interface Coord {
  row: number;
  col: number;
}

export interface ConveyorTile extends Coord {
  dir: Direction;
}

export interface TeleporterPair {
  id: string;
  from: Coord;
  to: Coord;
  label: string;
}

export interface LevelConfig {
  id: number;
  title: string;
  concept: string;
  theme: ScenarioTheme;
  themeLabel: string;
  difficulty: 'Iniciante' | 'Intermediário' | 'Avançado' | 'Mestre';
  description: string;
  hint: string;
  rows: number;
  cols: number;
  start: Coord;
  startDir: Direction;
  goal: Coord;
  walls: Coord[];
  barriers: Coord[];
  pits: Coord[];
  conveyors: ConveyorTile[];
  teleporters: TeleporterPair[];
  switches: Coord[];
  gates: Coord[];
  chips: Coord[];
  allowedCommands: CommandType[];
  allowLoops: boolean;
  parBlocks: number;
  maxBlocks: number;
}

export interface LevelProgress {
  completed: boolean;
  stars: number;
  bestScore: number;
  bestBlocks: number | null;
  bestMode?: DifficultyMode;
}

export type GameState = 'TITLE_MENU' | 'PLAYING';

export type ExecutionStatus =
  | 'EDITING'
  | 'RUNNING'
  | 'PAUSED'
  | 'CRASHED'
  | 'INCOMPLETE'
  | 'WON';

export interface FlattenedStep {
  stepIndex: number;
  command: CommandType;
  blockId: string;
  loopId?: string;
  iteration?: number;
  totalIterations?: number;
}

export interface RobotState {
  pos: Coord;
  dir: Direction;
  collectedChips: string[];
  activatedSwitches: string[];
  visitedPath: string[];
  justJumped: boolean;
  lastEffect?: 'TELEPORT' | 'CONVEYOR' | 'SWITCH' | null;
}
