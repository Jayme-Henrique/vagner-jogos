import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  Cpu,
  DoorOpen,
  Flag,
  KeyRound,
  Lock,
  Radio,
  ShieldAlert,
  Zap,
} from 'lucide-react';
import {
  Direction,
  ExecutionStatus,
  LevelConfig,
  RobotState,
  ScenarioTheme,
} from '../types/game';

interface RobotGridProps {
  level: LevelConfig;
  robot: RobotState;
  status: ExecutionStatus;
}

const DIR_TO_BASE_DEG: Record<Direction, number> = {
  N: 0,
  E: 90,
  S: 180,
  W: 270,
};

const DIR_LABELS: Record<Direction, string> = {
  N: 'Norte ↑',
  E: 'Leste →',
  S: 'Sul ↓',
  W: 'Oeste ←',
};

const THEME_STYLES: Record<
  ScenarioTheme,
  {
    frame: string;
    floor: string;
    wall: string;
    wallStripe: string;
  }
> = {
  LAB: {
    frame: 'bg-slate-900 border-slate-800',
    floor: 'bg-slate-800/80 border-slate-700/60',
    wall: 'bg-slate-700/95 border-slate-600/80',
    wallStripe: 'rgba(148,163,184,0.35)',
  },
  CRYO: {
    frame: 'bg-[#091526] border-[#172B47]',
    floor: 'bg-[#0F223D]/90 border-[#1E3A63]/70',
    wall: 'bg-[#1D3557] border-[#2C4E7E]',
    wallStripe: 'rgba(125,211,252,0.28)',
  },
  REACTOR: {
    frame: 'bg-[#1A1114] border-[#382229]',
    floor: 'bg-[#26181D]/90 border-[#422831]/75',
    wall: 'bg-[#3D252E] border-[#5E3A47]',
    wallStripe: 'rgba(251,146,60,0.3)',
  },
  ORBITAL: {
    frame: 'bg-[#07191C] border-[#13383F]',
    floor: 'bg-[#0D282D]/90 border-[#1A4A53]/75',
    wall: 'bg-[#184048] border-[#25606B]',
    wallStripe: 'rgba(52,211,153,0.28)',
  },
};

const CONVEYOR_ARROW: Record<Direction, React.ReactNode> = {
  N: <ArrowUp className="w-4 h-4 text-sky-300" />,
  E: <ArrowRight className="w-4 h-4 text-sky-300" />,
  S: <ArrowDown className="w-4 h-4 text-sky-300" />,
  W: <ArrowLeft className="w-4 h-4 text-sky-300" />,
};

export const RobotGrid: React.FC<RobotGridProps> = ({ level, robot, status }) => {
  const prevDirRef = useRef<Direction>(level.startDir);
  const prevLevelIdRef = useRef<number>(level.id);
  const [rotationDeg, setRotationDeg] = useState<number>(
    DIR_TO_BASE_DEG[level.startDir]
  );

  useEffect(() => {
    if (prevLevelIdRef.current !== level.id) {
      prevLevelIdRef.current = level.id;
      prevDirRef.current = robot.dir;
      setRotationDeg(DIR_TO_BASE_DEG[robot.dir]);
      return;
    }

    if (prevDirRef.current !== robot.dir) {
      const targetBase = DIR_TO_BASE_DEG[robot.dir];
      setRotationDeg((current) => {
        const currentMod = ((current % 360) + 360) % 360;
        let delta = targetBase - currentMod;
        if (delta > 180) delta -= 360;
        if (delta < -180) delta += 360;
        return current + delta;
      });
      prevDirRef.current = robot.dir;
    }
  }, [robot.dir, level.id]);

  useEffect(() => {
    if (
      status === 'EDITING' &&
      robot.pos.row === level.start.row &&
      robot.pos.col === level.start.col &&
      robot.dir === level.startDir &&
      robot.visitedPath.length === 1
    ) {
      prevDirRef.current = level.startDir;
      setRotationDeg(DIR_TO_BASE_DEG[level.startDir]);
    }
  }, [status, robot, level]);

  const isCoordIn = (list: { row: number; col: number }[], r: number, c: number) =>
    list.some((item) => item.row === r && item.col === c);

  const allChipsCollected = robot.collectedChips.length === level.chips.length;
  const gatesOpen =
    level.switches.length > 0 &&
    robot.activatedSwitches.length >= level.switches.length;

  const cellWidthPct = 100 / level.cols;
  const cellHeightPct = 100 / level.rows;

  const isCrashed = status === 'CRASHED';
  const isWon = status === 'WON';
  const themeStyle = THEME_STYLES[level.theme];
  const compactGrid = level.cols >= 8;

  return (
    <div className="w-full max-w-[560px] mx-auto">
      <div
        className={`relative w-full aspect-square rounded-2xl p-2.5 sm:p-4 border shadow-sm select-none transition-colors duration-300 ${themeStyle.frame}`}
        role="region"
        aria-label={`Tabuleiro da fase ${level.id}: ${level.title}`}
      >
        <div
          className="relative w-full h-full grid gap-1 sm:gap-1.5"
          style={{
            gridTemplateColumns: `repeat(${level.cols}, minmax(0, 1fr))`,
            gridTemplateRows: `repeat(${level.rows}, minmax(0, 1fr))`,
          }}
        >
          {Array.from({ length: level.rows }).map((_, r) =>
            Array.from({ length: level.cols }).map((__, c) => {
              const key = `${r},${c}`;
              const isStart = r === level.start.row && c === level.start.col;
              const isGoal = r === level.goal.row && c === level.goal.col;
              const isWall = isCoordIn(level.walls, r, c);
              const isBarrier = isCoordIn(level.barriers, r, c);
              const isPit = isCoordIn(level.pits, r, c);
              const conveyor = level.conveyors.find(
                (cv) => cv.row === r && cv.col === c
              );
              const tpFrom = level.teleporters.find(
                (tp) => tp.from.row === r && tp.from.col === c
              );
              const tpTo = level.teleporters.find(
                (tp) => tp.to.row === r && tp.to.col === c
              );
              const isSwitch = isCoordIn(level.switches, r, c);
              const switchActive = robot.activatedSwitches.includes(key);
              const isGate = isCoordIn(level.gates, r, c);

              const hasChip =
                isCoordIn(level.chips, r, c) &&
                !robot.collectedChips.includes(key);
              const isVisited =
                robot.visitedPath.includes(key) &&
                !(robot.pos.row === r && robot.pos.col === c);

              let tileClasses =
                'relative rounded-lg flex items-center justify-center transition-colors duration-150 overflow-hidden border ';
              if (isWall) {
                tileClasses += themeStyle.wall;
              } else if (isPit) {
                tileClasses += 'bg-slate-950 border-slate-800';
              } else if (isBarrier) {
                tileClasses += 'bg-red-950/60 border-red-500/45';
              } else if (isGate) {
                tileClasses += gatesOpen
                  ? 'bg-emerald-950/35 border-emerald-500/35 border-dashed'
                  : 'bg-rose-950/75 border-rose-400/60';
              } else if (conveyor) {
                tileClasses += 'bg-sky-950/70 border-sky-400/40';
              } else if (tpFrom) {
                tileClasses += 'bg-violet-950/75 border-violet-400/60';
              } else if (tpTo) {
                tileClasses += 'bg-indigo-950/60 border-indigo-400/45';
              } else if (isSwitch) {
                tileClasses += switchActive
                  ? 'bg-emerald-950/65 border-emerald-400/60'
                  : 'bg-amber-950/65 border-amber-400/60';
              } else if (isGoal) {
                tileClasses += allChipsCollected
                  ? 'bg-emerald-950/75 border-emerald-400/75'
                  : 'bg-slate-800/90 border-amber-400/50';
              } else {
                tileClasses += themeStyle.floor;
              }

              return (
                <div key={key} className={tileClasses}>
                  {isStart && !isGoal && (
                    <span className="absolute bottom-0.5 right-1 text-[8px] font-mono text-slate-400/80 uppercase">
                      Início
                    </span>
                  )}

                  {isVisited &&
                    !isWall &&
                    !isPit &&
                    !isBarrier &&
                    !isGoal &&
                    !conveyor &&
                    !tpFrom &&
                    !tpTo &&
                    !isSwitch &&
                    !isGate && (
                      <span
                        className="w-1.5 h-1.5 rounded-full bg-blue-400/40"
                        aria-hidden="true"
                      />
                    )}

                  {isWall && (
                    <div
                      className="w-full h-full opacity-40"
                      style={{
                        backgroundImage: `repeating-linear-gradient(45deg, transparent, transparent 6px, ${themeStyle.wallStripe} 6px, ${themeStyle.wallStripe} 8px)`,
                      }}
                    />
                  )}

                  {isPit && (
                    <div className="flex flex-col items-center justify-center">
                      <ShieldAlert className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-rose-400/80" />
                      <span
                        className={`font-mono text-slate-400 mt-0.5 leading-none ${
                          compactGrid ? 'text-[7px]' : 'text-[8px]'
                        }`}
                      >
                        FOSSO
                      </span>
                    </div>
                  )}

                  {isBarrier && (
                    <div className="w-full h-full flex flex-col items-center justify-center">
                      <div className="w-full h-1 bg-rose-500/85 shadow-[0_0_8px_rgba(244,63,94,0.75)]" />
                      <span
                        className={`mt-0.5 font-mono font-semibold text-rose-300 leading-none ${
                          compactGrid ? 'text-[7px]' : 'text-[8px]'
                        }`}
                      >
                        LASER
                      </span>
                    </div>
                  )}

                  {conveyor && (
                    <div className="flex flex-col items-center justify-center">
                      {CONVEYOR_ARROW[conveyor.dir]}
                      {!compactGrid && (
                        <span className="text-[7px] font-mono text-sky-300/80 mt-0.5">
                          ESTEIRA
                        </span>
                      )}
                    </div>
                  )}

                  {tpFrom && (
                    <div className="flex flex-col items-center justify-center text-violet-200">
                      <Radio className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                      <span
                        className={`font-mono font-semibold mt-0.5 leading-none ${
                          compactGrid ? 'text-[7px]' : 'text-[8px]'
                        }`}
                      >
                        {tpFrom.label}→
                      </span>
                    </div>
                  )}

                  {tpTo && (
                    <div className="flex flex-col items-center justify-center text-cyan-300/90">
                      <Radio className="w-3.5 h-3.5 sm:w-4 sm:h-4 opacity-75" />
                      <span
                        className={`font-mono font-medium mt-0.5 leading-none ${
                          compactGrid ? 'text-[7px]' : 'text-[8px]'
                        }`}
                      >
                        →{tpTo.label}
                      </span>
                    </div>
                  )}

                  {isSwitch && (
                    <div className="flex flex-col items-center justify-center">
                      <KeyRound
                        className={`w-3.5 h-3.5 sm:w-4 sm:h-4 ${
                          switchActive ? 'text-emerald-300' : 'text-amber-300'
                        }`}
                      />
                      <span
                        className={`text-[8px] font-mono font-semibold mt-0.5 ${
                          switchActive ? 'text-emerald-200' : 'text-amber-200'
                        }`}
                      >
                        {switchActive ? 'ABERTA' : 'CHAVE'}
                      </span>
                    </div>
                  )}

                  {isGate && (
                    <div className="flex flex-col items-center justify-center">
                      {gatesOpen ? (
                        <DoorOpen className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-emerald-300/80" />
                      ) : (
                        <>
                          <Lock className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-rose-300" />
                          <span
                            className={`font-mono text-rose-200 mt-0.5 leading-none ${
                              compactGrid ? 'text-[7px]' : 'text-[8px]'
                            }`}
                          >
                            PORTÃO
                          </span>
                        </>
                      )}
                    </div>
                  )}

                  {hasChip && (
                    <div className="animate-chip-float flex items-center justify-center">
                      <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-lg bg-amber-500/20 border border-amber-400/70 flex items-center justify-center">
                        <Cpu className="w-4 h-4 text-amber-300" />
                      </div>
                    </div>
                  )}

                  {isGoal && (
                    <div className="flex flex-col items-center justify-center">
                      {allChipsCollected ? (
                        <>
                          <Flag className="w-4 h-4 sm:w-5 sm:h-5 text-emerald-300" />
                          <span className="text-[8px] font-mono font-semibold text-emerald-200 mt-0.5">
                            SAÍDA
                          </span>
                        </>
                      ) : (
                        <>
                          <Lock className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-amber-300/90" />
                          <span className="text-[8px] font-mono text-amber-200/80 mt-0.5">
                            CHIPS
                          </span>
                        </>
                      )}
                    </div>
                  )}
                </div>
              );
            })
          )}

          {/* Animated Robot Layer */}
          <div
            className="pointer-events-none absolute top-0 left-0 flex items-center justify-center transition-transform duration-200 ease-[cubic-bezier(0.16,1,0.3,1)]"
            style={{
              width: `${cellWidthPct}%`,
              height: `${cellHeightPct}%`,
              transform: `translate(${robot.pos.col * 100}%, ${robot.pos.row * 100}%)`,
            }}
            aria-label={`Robô na linha ${robot.pos.row + 1}, coluna ${robot.pos.col + 1}`}
          >
            <div
              className="w-[74%] h-[74%] flex items-center justify-center transition-transform duration-200 ease-[cubic-bezier(0.16,1,0.3,1)]"
              style={{
                transform: `rotate(${rotationDeg}deg) scale(${
                  robot.justJumped ? 1.18 : isCrashed ? 0.92 : 1
                })`,
              }}
            >
              <svg
                viewBox="0 0 64 64"
                className="w-full h-full drop-shadow-md"
                aria-hidden="true"
              >
                <rect
                  x="8"
                  y="14"
                  width="8"
                  height="36"
                  rx="3"
                  fill={isCrashed ? '#7F1D1D' : '#334155'}
                  stroke="#94A3B8"
                  strokeWidth="1.5"
                />
                <rect
                  x="48"
                  y="14"
                  width="8"
                  height="36"
                  rx="3"
                  fill={isCrashed ? '#7F1D1D' : '#334155'}
                  stroke="#94A3B8"
                  strokeWidth="1.5"
                />
                <rect
                  x="15"
                  y="12"
                  width="34"
                  height="40"
                  rx="9"
                  fill={isCrashed ? '#DC2626' : isWon ? '#059669' : '#2563EB'}
                  stroke="#F8FAFC"
                  strokeWidth="2"
                />
                <rect
                  x="20"
                  y="17"
                  width="24"
                  height="11"
                  rx="4"
                  fill="#0F172A"
                />
                <circle cx="26.5" cy="22.5" r="2.6" fill="#38BDF8" />
                <circle cx="37.5" cy="22.5" r="2.6" fill="#38BDF8" />
                <polygon points="32,4 26,12 38,12" fill="#FBBF24" />
                <circle
                  cx="32"
                  cy="39"
                  r="5"
                  fill={isWon ? '#A7F3D0' : isCrashed ? '#FCA5A5' : '#DBEAFE'}
                />
              </svg>
            </div>
          </div>
        </div>
      </div>

      {/* Unboxed Legend Strip */}
      <div className="mt-3 flex flex-wrap items-center justify-between gap-x-4 gap-y-1.5 px-1 text-xs text-slate-600">
        <div className="flex flex-wrap items-center gap-3">
          <span>
            Frente:{' '}
            <strong className="font-mono text-slate-900">
              {DIR_LABELS[robot.dir]}
            </strong>
          </span>
          <span aria-hidden="true" className="text-slate-300">
            ·
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Cpu className="w-3.5 h-3.5 text-amber-600" />
            <span>
              Chips:{' '}
              <strong className="font-mono tabular-nums text-slate-900">
                {robot.collectedChips.length}/{level.chips.length}
              </strong>
            </span>
          </span>
          <span aria-hidden="true" className="text-slate-300">
            ·
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Flag className="w-3.5 h-3.5 text-emerald-600" />
            <span>{allChipsCollected ? 'Saída liberada' : 'Colete os chips'}</span>
          </span>
          {level.switches.length > 0 && (
            <>
              <span aria-hidden="true" className="text-slate-300">
                ·
              </span>
              <span className="inline-flex items-center gap-1.5">
                <KeyRound className="w-3.5 h-3.5 text-amber-600" />
                <span>{gatesOpen ? 'Portão aberto' : 'Portão trancado'}</span>
              </span>
            </>
          )}
        </div>
        {(level.barriers.length > 0 || level.pits.length > 0) && (
          <span className="inline-flex items-center gap-1 text-slate-500">
            <Zap className="w-3.5 h-3.5 text-rose-600" />
            <span>Pular (+2) atravessa 1 laser ou fosso</span>
          </span>
        )}
      </div>
    </div>
  );
};
