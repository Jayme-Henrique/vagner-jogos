import React, { useState } from 'react';
import {
  ArrowUp,
  ChevronDown,
  ChevronUp,
  Code2,
  CornerUpLeft,
  CornerUpRight,
  FastForward,
  Pause,
  Play,
  Repeat,
  RotateCcw,
  StepForward,
  Trash2,
  Zap,
} from 'lucide-react';
import {
  CommandType,
  DifficultyMode,
  ExecutionStatus,
  FlattenedStep,
  LevelConfig,
  ProgramItem,
} from '../types/game';
import {
  countProgramBlocks,
  DIFFICULTY_RULES,
  generateJsCode,
  getMaxBlocksForMode,
} from '../utils/interpreter';

interface CommandWorkspaceProps {
  level: LevelConfig;
  difficultyMode: DifficultyMode;
  attemptsLeft: number;
  program: ProgramItem[];
  activeLoopId: string | null;
  status: ExecutionStatus;
  activeStep: FlattenedStep | null;
  speed: 1 | 2;
  errorMessage: string | null;
  onAddCommand: (cmd: CommandType) => void;
  onAddLoop: (count: 2 | 3 | 4) => void;
  onSelectLoop: (loopId: string | null) => void;
  onRemoveItem: (id: string, parentLoopId?: string) => void;
  onMoveItem: (index: number, direction: -1 | 1, parentLoopId?: string) => void;
  onClearProgram: () => void;
  onRunOrPause: () => void;
  onStep: () => void;
  onResetRobot: () => void;
  onToggleSpeed: () => void;
}

const COMMAND_META: Record<
  CommandType,
  { label: string; short: string; icon: React.ReactNode; keyHint: string }
> = {
  FORWARD: {
    label: 'Avançar',
    short: 'Avançar',
    icon: <ArrowUp className="w-4 h-4" />,
    keyHint: '↑',
  },
  TURN_LEFT: {
    label: 'Virar Esq.',
    short: 'Virar Esq.',
    icon: <CornerUpLeft className="w-4 h-4" />,
    keyHint: '←',
  },
  TURN_RIGHT: {
    label: 'Virar Dir.',
    short: 'Virar Dir.',
    icon: <CornerUpRight className="w-4 h-4" />,
    keyHint: '→',
  },
  JUMP: {
    label: 'Pular (+2)',
    short: 'Pular (+2)',
    icon: <Zap className="w-4 h-4" />,
    keyHint: 'J',
  },
};

export const CommandWorkspace: React.FC<CommandWorkspaceProps> = ({
  level,
  difficultyMode,
  attemptsLeft,
  program,
  activeLoopId,
  status,
  activeStep,
  speed,
  errorMessage,
  onAddCommand,
  onAddLoop,
  onSelectLoop,
  onRemoveItem,
  onMoveItem,
  onClearProgram,
  onRunOrPause,
  onStep,
  onResetRobot,
  onToggleSpeed,
}) => {
  const [showJsCode, setShowJsCode] = useState(false);

  const rule = DIFFICULTY_RULES[difficultyMode];
  const effectiveMaxBlocks = getMaxBlocksForMode(level, difficultyMode);
  const blocksUsed = countProgramBlocks(program);
  const totalSteps = program.reduce(
    (sum, item) =>
      sum + (item.kind === 'COMMAND' ? 1 : item.count * item.children.length),
    0
  );
  const atBlockLimit = blocksUsed >= effectiveMaxBlocks;
  const isRunning = status === 'RUNNING';
  const outOfAttempts = attemptsLeft <= 0;
  const isLocked = isRunning || outOfAttempts;

  const activeLoopExists =
    activeLoopId !== null &&
    program.some((item) => item.kind === 'LOOP' && item.id === activeLoopId);

  return (
    <div className="bg-white border border-slate-200 rounded-2xl p-4 sm:p-5 flex flex-col gap-4 shadow-xs">
      {/* Header row of workspace */}
      <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-100">
        <div>
          <h2 className="text-base font-semibold text-slate-900">
            Painel de Algoritmo
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Blocos: <span className={`font-mono tabular-nums font-medium ${atBlockLimit ? 'text-amber-700' : 'text-slate-800'}`}>{blocksUsed}/{effectiveMaxBlocks}</span>
            <span className="mx-1.5 text-slate-300" aria-hidden="true">·</span>
            Passos: <span className="font-mono tabular-nums font-medium text-slate-700">{totalSteps}</span>
            <span className="mx-1.5 text-slate-300" aria-hidden="true">·</span>
            Meta ideal: <span className="font-mono tabular-nums font-medium text-emerald-700">{level.parBlocks}</span>
          </p>
        </div>

        <button
          type="button"
          onClick={() => setShowJsCode((prev) => !prev)}
          className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
            showJsCode
              ? 'bg-slate-900 text-white border-slate-900'
              : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
          }`}
        >
          <Code2 className="w-3.5 h-3.5" />
          <span>{showJsCode ? 'Ver Blocos' : 'Ver Código JS'}</span>
        </button>
      </div>

      {/* Command Palette */}
      <div>
        <div className="flex items-center justify-between mb-2">
          <span className="text-xs font-medium text-slate-600">
            {activeLoopExists
              ? 'Adicionando dentro do bloco Repetir'
              : 'Adicionar instrução ao programa'}
          </span>
          {activeLoopExists && (
            <button
              type="button"
              onClick={() => onSelectLoop(null)}
              className="text-xs font-medium text-blue-600 hover:text-blue-700 underline underline-offset-2 whitespace-nowrap shrink-0 cursor-pointer"
            >
              Sair do bloco Repetir
            </button>
          )}
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
          {level.allowedCommands.map((cmd) => {
            const meta = COMMAND_META[cmd];
            return (
              <button
                key={cmd}
                type="button"
                disabled={isLocked || atBlockLimit}
                onClick={() => onAddCommand(cmd)}
                title={
                  cmd === 'JUMP'
                    ? 'Salta 1 laser ou fosso e cai 2 casas à frente'
                    : `${meta.label} (tecla ${meta.keyHint})`
                }
                className="min-h-[44px] px-3 py-2 rounded-xl border border-slate-200 bg-slate-50 hover:bg-blue-50 hover:border-blue-300 hover:text-blue-800 active:scale-[0.98] disabled:opacity-45 disabled:pointer-events-none transition-all flex items-center justify-center gap-2 text-xs font-semibold text-slate-800 whitespace-nowrap shrink-0 cursor-pointer"
              >
                {meta.icon}
                <span>{meta.label}</span>
              </button>
            );
          })}
        </div>

        {level.allowLoops && (
          <div className="grid grid-cols-3 gap-2 mt-2">
            {([2, 3, 4] as const).map((count) => (
              <button
                key={count}
                type="button"
                disabled={isLocked || atBlockLimit}
                onClick={() => onAddLoop(count)}
                className="min-h-[42px] px-3 py-2 rounded-xl border border-indigo-200 bg-indigo-50/70 hover:bg-indigo-100 hover:border-indigo-300 active:scale-[0.98] disabled:opacity-45 disabled:pointer-events-none transition-all flex items-center justify-center gap-1.5 text-xs font-semibold text-indigo-800 whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Repeat className="w-3.5 h-3.5" />
                <span>Repetir {count}×</span>
              </button>
            ))}
          </div>
        )}

        {atBlockLimit && (
          <p className="mt-2 text-xs font-medium text-amber-800 bg-amber-50 border border-amber-200 rounded-lg px-3 py-1.5">
            Limite de {effectiveMaxBlocks} blocos do modo {rule.label} atingido.{' '}
            {level.allowLoops
              ? 'Use blocos Repetir para economizar ou remova um comando.'
              : 'Remova um bloco para ajustar sua sequência.'}
          </p>
        )}
      </div>

      {/* Program Sequence OR JS Code View */}
      {showJsCode ? (
        <div className="rounded-xl bg-slate-900 text-slate-100 p-4 font-mono text-xs leading-relaxed overflow-x-auto min-h-[210px] max-h-[280px] overflow-y-auto border border-slate-800">
          <pre className="whitespace-pre">{generateJsCode(program)}</pre>
        </div>
      ) : (
        <div className="rounded-xl bg-slate-50 border border-slate-200 p-2.5 min-h-[210px] max-h-[280px] overflow-y-auto flex flex-col gap-1.5">
          {program.length === 0 ? (
            <div className="flex-1 flex flex-col items-center justify-center text-center px-4 py-8 text-slate-500">
              <p className="text-sm font-medium text-slate-700">
                Seu algoritmo está vazio
              </p>
              <p className="text-xs text-slate-500 mt-1 max-w-xs">
                Clique nos botões acima ou use as setas do teclado para montar a sequência do robô.
              </p>
            </div>
          ) : (
            program.map((item, idx) => {
              if (item.kind === 'COMMAND') {
                const meta = COMMAND_META[item.command];
                const isActive = activeStep?.blockId === item.id;
                return (
                  <div
                    key={item.id}
                    className={`flex items-center justify-between gap-2 px-3 py-2 rounded-lg border transition-colors ${
                      isActive
                        ? 'bg-blue-600 text-white border-blue-600'
                        : 'bg-white text-slate-800 border-slate-200'
                    }`}
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span
                        className={`text-[11px] font-mono tabular-nums ${
                          isActive ? 'text-blue-100' : 'text-slate-400'
                        }`}
                      >
                        {String(idx + 1).padStart(2, '0')}
                      </span>
                      <span className="shrink-0">{meta.icon}</span>
                      <span className="text-xs font-semibold truncate">
                        {meta.short}
                      </span>
                    </div>

                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        disabled={isLocked || idx === 0}
                        onClick={() => onMoveItem(idx, -1)}
                        aria-label="Mover para cima"
                        className={`p-1.5 rounded-md disabled:opacity-30 cursor-pointer ${
                          isActive
                            ? 'hover:bg-blue-500 text-white'
                            : 'hover:bg-slate-100 text-slate-500'
                        }`}
                      >
                        <ChevronUp className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        disabled={isLocked || idx === program.length - 1}
                        onClick={() => onMoveItem(idx, 1)}
                        aria-label="Mover para baixo"
                        className={`p-1.5 rounded-md disabled:opacity-30 cursor-pointer ${
                          isActive
                            ? 'hover:bg-blue-500 text-white'
                            : 'hover:bg-slate-100 text-slate-500'
                        }`}
                      >
                        <ChevronDown className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        disabled={isLocked}
                        onClick={() => onRemoveItem(item.id)}
                        aria-label="Remover comando"
                        className={`p-1.5 rounded-md disabled:opacity-30 cursor-pointer ${
                          isActive
                            ? 'hover:bg-blue-500 text-white'
                            : 'hover:bg-rose-50 hover:text-rose-600 text-slate-400'
                        }`}
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                );
              }

              // LOOP BLOCK
              const isLoopSelected = activeLoopId === item.id;
              const isLoopExecuting = activeStep?.loopId === item.id;

              return (
                <div
                  key={item.id}
                  className={`rounded-lg border p-2 transition-colors ${
                    isLoopSelected
                      ? 'bg-indigo-50/90 border-indigo-400'
                      : isLoopExecuting
                        ? 'bg-indigo-50 border-indigo-300'
                        : 'bg-white border-indigo-200'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 pb-1.5">
                    <button
                      type="button"
                      disabled={isLocked}
                      onClick={() =>
                        onSelectLoop(isLoopSelected ? null : item.id)
                      }
                      className="flex items-center gap-2 text-left min-w-0 cursor-pointer"
                    >
                      <span className="text-[11px] font-mono tabular-nums text-indigo-400">
                        {String(idx + 1).padStart(2, '0')}
                      </span>
                      <Repeat className="w-3.5 h-3.5 text-indigo-600 shrink-0" />
                      <span className="text-xs font-semibold text-indigo-950 truncate">
                        Repetir {item.count}×
                      </span>
                      {isLoopExecuting && activeStep?.iteration && (
                        <span className="text-[11px] font-mono text-indigo-700 whitespace-nowrap">
                          ({activeStep.iteration}/{activeStep.totalIterations})
                        </span>
                      )}
                      {isLoopSelected && !isLocked && (
                        <span className="text-[11px] font-medium text-blue-700 whitespace-nowrap">
                          · Ativo
                        </span>
                      )}
                    </button>

                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        disabled={isLocked || idx === 0}
                        onClick={() => onMoveItem(idx, -1)}
                        aria-label="Mover bloco para cima"
                        className="p-1.5 rounded-md hover:bg-indigo-100 text-indigo-500 disabled:opacity-30 cursor-pointer"
                      >
                        <ChevronUp className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        disabled={isLocked || idx === program.length - 1}
                        onClick={() => onMoveItem(idx, 1)}
                        aria-label="Mover bloco para baixo"
                        className="p-1.5 rounded-md hover:bg-indigo-100 text-indigo-500 disabled:opacity-30 cursor-pointer"
                      >
                        <ChevronDown className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        disabled={isLocked}
                        onClick={() => onRemoveItem(item.id)}
                        aria-label="Remover bloco repetir"
                        className="p-1.5 rounded-md hover:bg-rose-50 hover:text-rose-600 text-slate-400 disabled:opacity-30 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  {/* Loop children */}
                  <div className="pl-4 flex flex-col gap-1">
                    {item.children.length === 0 ? (
                      <button
                        type="button"
                        disabled={isLocked}
                        onClick={() => onSelectLoop(item.id)}
                        className="text-left text-[11px] text-indigo-600/80 py-1.5 px-2 rounded border border-dashed border-indigo-200 hover:border-indigo-400 cursor-pointer"
                      >
                        Clique aqui e depois nos comandos acima para preencher este laço
                      </button>
                    ) : (
                      item.children.map((child, childIdx) => {
                        const childMeta = COMMAND_META[child.command];
                        const isChildActive = activeStep?.blockId === child.id;
                        return (
                          <div
                            key={child.id}
                            className={`flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-md border text-xs ${
                              isChildActive
                                ? 'bg-blue-600 text-white border-blue-600'
                                : 'bg-slate-50 text-slate-800 border-slate-200'
                            }`}
                          >
                            <div className="flex items-center gap-2 min-w-0">
                              <span className="shrink-0">{childMeta.icon}</span>
                              <span className="font-medium truncate">
                                {childMeta.short}
                              </span>
                            </div>
                            <div className="flex items-center gap-0.5 shrink-0">
                              <button
                                type="button"
                                disabled={isLocked || childIdx === 0}
                                onClick={() =>
                                  onMoveItem(childIdx, -1, item.id)
                                }
                                aria-label="Mover para cima dentro do loop"
                                className={`p-1 rounded disabled:opacity-30 cursor-pointer ${
                                  isChildActive
                                    ? 'hover:bg-blue-500 text-white'
                                    : 'hover:bg-slate-200 text-slate-500'
                                }`}
                              >
                                <ChevronUp className="w-3 h-3" />
                              </button>
                              <button
                                type="button"
                                disabled={
                                  isLocked ||
                                  childIdx === item.children.length - 1
                                }
                                onClick={() => onMoveItem(childIdx, 1, item.id)}
                                aria-label="Mover para baixo dentro do loop"
                                className={`p-1 rounded disabled:opacity-30 cursor-pointer ${
                                  isChildActive
                                    ? 'hover:bg-blue-500 text-white'
                                    : 'hover:bg-slate-200 text-slate-500'
                                }`}
                              >
                                <ChevronDown className="w-3 h-3" />
                              </button>
                              <button
                                type="button"
                                disabled={isLocked}
                                onClick={() => onRemoveItem(child.id, item.id)}
                                aria-label="Remover comando do loop"
                                className={`p-1 rounded disabled:opacity-30 cursor-pointer ${
                                  isChildActive
                                    ? 'hover:bg-blue-500 text-white'
                                    : 'hover:bg-rose-50 hover:text-rose-600 text-slate-400'
                                }`}
                              >
                                <Trash2 className="w-3 h-3" />
                              </button>
                            </div>
                          </div>
                        );
                      })
                    )}
                  </div>
                </div>
              );
            })
          )}
        </div>
      )}

      {/* Feedback Banner if crashed or incomplete */}
      {errorMessage && (
        <div
          role="alert"
          className="px-3.5 py-2.5 rounded-xl bg-rose-50 border border-rose-200 text-xs font-medium text-rose-800 flex items-center justify-between gap-3"
        >
          <span>{errorMessage}</span>
          <button
            type="button"
            onClick={onResetRobot}
            className="text-rose-900 underline underline-offset-2 font-semibold whitespace-nowrap shrink-0 cursor-pointer"
          >
            Reposicionar
          </button>
        </div>
      )}

      {/* Execution Action Bar */}
      <div className="flex flex-wrap items-center gap-2 pt-1">
        <button
          type="button"
          disabled={
            program.length === 0 ||
            status === 'WON' ||
            outOfAttempts ||
            (isRunning && !rule.allowPause)
          }
          onClick={onRunOrPause}
          className="flex-1 min-w-[140px] min-h-[44px] px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 active:scale-[0.99] disabled:opacity-45 disabled:pointer-events-none text-white text-sm font-semibold transition-all flex items-center justify-center gap-2 whitespace-nowrap shrink-0 cursor-pointer"
        >
          {isRunning ? (
            <>
              <Pause className="w-4 h-4" />
              <span>{rule.allowPause ? 'Pausar' : 'Executando'}</span>
            </>
          ) : (
            <>
              <Play className="w-4 h-4" />
              <span>{status === 'PAUSED' ? 'Continuar' : 'Executar'}</span>
            </>
          )}
        </button>

        {rule.allowStep && (
          <button
            type="button"
            disabled={
              program.length === 0 || isRunning || status === 'WON' || outOfAttempts
            }
            onClick={onStep}
            title="Executar passo a passo"
            className="min-h-[44px] px-3.5 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 disabled:opacity-45 disabled:pointer-events-none text-slate-700 text-xs font-semibold transition-colors flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <StepForward className="w-4 h-4" />
            <span>Passo</span>
          </button>
        )}

        <button
          type="button"
          onClick={onResetRobot}
          title="Reposicionar robô no início"
          className="min-h-[44px] px-3.5 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-semibold transition-colors flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
        >
          <RotateCcw className="w-4 h-4" />
          <span>Reiniciar</span>
        </button>

        <button
          type="button"
          onClick={onToggleSpeed}
          title="Alternar velocidade de execução"
          className="min-h-[44px] px-3 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 font-mono text-xs font-semibold transition-colors flex items-center gap-1 whitespace-nowrap shrink-0 cursor-pointer"
        >
          <FastForward className="w-3.5 h-3.5" />
          <span>{speed}×</span>
        </button>

        <button
          type="button"
          disabled={program.length === 0 || isLocked}
          onClick={onClearProgram}
          title="Limpar todas as instruções"
          className="min-h-[44px] px-3 py-2 rounded-xl border border-slate-200 bg-white hover:bg-rose-50 hover:text-rose-700 hover:border-rose-200 disabled:opacity-45 disabled:pointer-events-none text-slate-600 text-xs font-semibold transition-colors flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Trash2 className="w-3.5 h-3.5" />
          <span>Limpar</span>
        </button>
      </div>
    </div>
  );
};
