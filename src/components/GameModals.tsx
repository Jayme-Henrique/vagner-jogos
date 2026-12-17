import React from 'react';
import {
  ArrowRight,
  Award,
  CheckCircle2,
  Cpu,
  Flag,
  KeyRound,
  Radio,
  RotateCcw,
  ShieldAlert,
  Star,
  X,
  Zap,
} from 'lucide-react';
import { DifficultyMode, LevelConfig, LevelProgress } from '../types/game';
import { DIFFICULTY_RULES, getMaxBlocksForMode } from '../utils/interpreter';

interface LevelSelectModalProps {
  levels: LevelConfig[];
  currentLevelId: number;
  difficultyMode: DifficultyMode;
  progress: Record<number, LevelProgress>;
  onSelectLevel: (levelId: number) => void;
  onClose: () => void;
}

export const LevelSelectModal: React.FC<LevelSelectModalProps> = ({
  levels,
  currentLevelId,
  difficultyMode,
  progress,
  onSelectLevel,
  onClose,
}) => {
  const modeLabel = DIFFICULTY_RULES[difficultyMode].label;
  return (
    <div
      className="fixed inset-0 z-50 bg-slate-950/55 backdrop-blur-[2px] flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="level-modal-title"
    >
      <div className="bg-white border border-slate-200 rounded-2xl w-full max-w-3xl max-h-[88vh] flex flex-col shadow-xl overflow-hidden">
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100">
          <div>
            <h2
              id="level-modal-title"
              className="text-lg font-bold text-slate-900"
            >
              Selecionar Fase
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              10 desafios progressivos · Modo {modeLabel} ativo
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar seleção de fases"
            className="p-2 rounded-lg text-slate-500 hover:bg-slate-100 hover:text-slate-800 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 overflow-y-auto grid grid-cols-1 sm:grid-cols-2 gap-3">
          {levels.map((lvl) => {
            const p = progress[lvl.id];
            const isCurrent = lvl.id === currentLevelId;
            const modeMax = getMaxBlocksForMode(lvl, difficultyMode);
            return (
              <button
                key={lvl.id}
                type="button"
                onClick={() => onSelectLevel(lvl.id)}
                className={`text-left p-4 rounded-xl border transition-all cursor-pointer flex flex-col justify-between gap-3 ${
                  isCurrent
                    ? 'border-blue-600 bg-blue-50/50'
                    : 'border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50/60'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2 text-xs text-slate-500">
                    <span className="font-mono font-semibold text-slate-700">
                      Fase {String(lvl.id).padStart(2, '0')} · {lvl.themeLabel}
                    </span>
                    <span className="flex items-center gap-0.5">
                      {[1, 2, 3].map((s) => (
                        <Star
                          key={s}
                          className={`w-3.5 h-3.5 ${
                            p && p.stars >= s
                              ? 'fill-amber-400 text-amber-400'
                              : 'text-slate-300'
                          }`}
                        />
                      ))}
                    </span>
                  </div>
                  <h3 className="text-sm font-bold text-slate-900 mt-1">
                    {lvl.title}
                  </h3>
                  <p className="text-xs text-slate-500 mt-1">
                    {lvl.concept} · {lvl.difficulty}
                  </p>
                </div>

                <div className="flex items-center justify-between text-xs pt-2 border-t border-slate-100">
                  <span className="text-slate-600 font-mono tabular-nums">
                    Limite: {modeMax} · Meta: {lvl.parBlocks}
                  </span>
                  {p?.completed ? (
                    <span className="inline-flex items-center gap-1 text-emerald-700 font-medium">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      {p.bestScore} pts
                    </span>
                  ) : null}
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};

interface HowToPlayModalProps {
  onClose: () => void;
}

export const HowToPlayModal: React.FC<HowToPlayModalProps> = ({ onClose }) => {
  return (
    <div
      className="fixed inset-0 z-50 bg-slate-950/55 backdrop-blur-[2px] flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="rules-modal-title"
    >
      <div className="bg-white border border-slate-200 rounded-2xl w-full max-w-xl shadow-xl overflow-hidden">
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100">
          <h2
            id="rules-modal-title"
            className="text-lg font-bold text-slate-900"
          >
            Como Jogar
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar instruções"
            className="p-2 rounded-lg text-slate-500 hover:bg-slate-100 hover:text-slate-800 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-4 text-sm text-slate-600 leading-relaxed max-h-[75vh] overflow-y-auto">
          <div>
            <h3 className="text-sm font-semibold text-slate-900">
              Objetivo da Jornada
            </h3>
            <p className="mt-1">
              Avance pelas <strong className="text-slate-900">7 fases de Pensamento Computacional</strong>:{' '}
              <strong className="text-slate-900">Abstração e Variáveis</strong> (Fase 1),{' '}
              <strong className="text-slate-900">Padrões, Laços for/while e Arena do Robô</strong> (Fase 2),{' '}
              <strong className="text-slate-900">Decomposição e Decisões if/else</strong> (Fase 3),{' '}
              <strong className="text-slate-900">Modularização e Funções</strong> (Fase 4),{' '}
              <strong className="text-slate-900">Vetores e Filtragem (Arrays)</strong> (Fase 5),{' '}
              <strong className="text-slate-900">Modelagem com Objetos e Registros</strong> (Fase 6) e{' '}
              <strong className="text-slate-900">Matrizes 2D e Coordenadas</strong> (Fase 7).
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
            <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
              <div className="flex items-center gap-2 font-semibold text-slate-900 text-xs">
                <Cpu className="w-4 h-4 text-amber-600" />
                <span>Chips e Saída</span>
              </div>
              <p className="text-xs text-slate-600 mt-1">
                O portal só abre depois que todos os chips da fase forem
                coletados.
              </p>
            </div>

            <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
              <div className="flex items-center gap-2 font-semibold text-slate-900 text-xs">
                <Zap className="w-4 h-4 text-rose-600" />
                <span>Saltos e Obstáculos</span>
              </div>
              <p className="text-xs text-slate-600 mt-1">
                Use <strong>Pular</strong> para saltar 2 casas sobre lasers e
                fossos. Paredes não podem ser saltadas.
              </p>
            </div>

            <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
              <div className="flex items-center gap-2 font-semibold text-slate-900 text-xs">
                <KeyRound className="w-4 h-4 text-amber-600" />
                <span>Chaves e Portões</span>
              </div>
              <p className="text-xs text-slate-600 mt-1">
                Passe sobre a <strong>Chave</strong> para destrancar os portões
                de energia do cenário.
              </p>
            </div>

            <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
              <div className="flex items-center gap-2 font-semibold text-slate-900 text-xs">
                <Radio className="w-4 h-4 text-violet-600" />
                <span>Esteiras e Teleportes</span>
              </div>
              <p className="text-xs text-slate-600 mt-1">
                Esteiras empurram 1 casa na direção da seta; teleportes levam
                ao portal correspondente.
              </p>
            </div>
          </div>

          <div className="pt-2 border-t border-slate-100">
            <h3 className="text-xs font-semibold text-slate-900 mb-2">
              Atalhos de Teclado
            </h3>
            <div className="grid grid-cols-2 gap-y-1.5 text-xs text-slate-600">
              <span>
                <kbd className="px-1.5 py-0.5 rounded bg-slate-100 border border-slate-300 font-mono text-[11px]">
                  ↑
                </kbd>{' '}
                Avançar
              </span>
              <span>
                <kbd className="px-1.5 py-0.5 rounded bg-slate-100 border border-slate-300 font-mono text-[11px]">
                  ←
                </kbd>{' '}
                /
                <kbd className="px-1.5 py-0.5 rounded bg-slate-100 border border-slate-300 font-mono text-[11px] ml-1">
                  →
                </kbd>{' '}
                Virar
              </span>
              <span>
                <kbd className="px-1.5 py-0.5 rounded bg-slate-100 border border-slate-300 font-mono text-[11px]">
                  Espaço
                </kbd>{' '}
                Executar / Pausar
              </span>
              <span>
                <kbd className="px-1.5 py-0.5 rounded bg-slate-100 border border-slate-300 font-mono text-[11px]">
                  R
                </kbd>{' '}
                Reiniciar robô
              </span>
            </div>
          </div>
        </div>

        <div className="px-6 py-4 border-t border-slate-100 flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold cursor-pointer whitespace-nowrap shrink-0"
          >
            Entendi
          </button>
        </div>
      </div>
    </div>
  );
};

interface VictoryModalProps {
  level: LevelConfig;
  difficultyMode: DifficultyMode;
  hasNextLevel: boolean;
  stars: number;
  score: number;
  blocksUsed: number;
  phaseSummary?: {
    completedCount: number;
    totalCount: number;
    evolutionsCount: number;
    attemptsCount: number;
    hintsUsed: number;
  };
  onReplay: () => void;
  onNextLevel: () => void;
  onOpenPhaseSummary: () => void;
  onBackToTitle: () => void;
}

export const VictoryModal: React.FC<VictoryModalProps> = ({
  level,
  difficultyMode,
  hasNextLevel,
  stars,
  score,
  blocksUsed,
  phaseSummary,
  onReplay,
  onNextLevel,
  onOpenPhaseSummary,
  onBackToTitle,
}) => {
  const modeRule = DIFFICULTY_RULES[difficultyMode];
  return (
    <div
      className="fixed inset-0 z-50 bg-slate-950/55 backdrop-blur-[2px] flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="victory-modal-title"
    >
      <div className="bg-white border border-slate-200 rounded-2xl w-full max-w-md max-h-[90vh] overflow-y-auto p-6 shadow-xl text-center">
        <div className="w-12 h-12 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-600 flex items-center justify-center mx-auto">
          {hasNextLevel ? (
            <Flag className="w-6 h-6" />
          ) : (
            <Award className="w-6 h-6" />
          )}
        </div>

        <h2
          id="victory-modal-title"
          className="text-xl font-bold text-slate-900 mt-4"
        >
          {hasNextLevel
            ? `Mapa ${level.id} Concluído`
            : 'Todos os Mapas Concluídos'}
        </h2>
        <p className="text-sm text-slate-600 mt-1">
          {level.title} · Modo {modeRule.label} ({modeRule.multiplier}×)
        </p>

        {/* Stars */}
        <div
          className="flex items-center justify-center gap-2 my-4"
          aria-label={`${stars} de 3 estrelas`}
        >
          {[1, 2, 3].map((s) => (
            <Star
              key={s}
              className={`w-8 h-8 transition-transform ${
                stars >= s
                  ? 'fill-amber-400 text-amber-400 scale-105'
                  : 'text-slate-200'
              }`}
            />
          ))}
        </div>

        {/* Metrics breakdown */}
        <div className="grid grid-cols-3 gap-2 p-3 rounded-xl bg-slate-50 border border-slate-200 text-left">
          <div>
            <span className="block text-[11px] text-slate-500">Pontuação</span>
            <span className="font-mono tabular-nums text-sm font-bold text-slate-900">
              {score}
            </span>
          </div>
          <div>
            <span className="block text-[11px] text-slate-500">Blocos</span>
            <span className="font-mono tabular-nums text-sm font-bold text-slate-900">
              {blocksUsed}
            </span>
          </div>
          <div>
            <span className="block text-[11px] text-slate-500">Meta ideal</span>
            <span className="font-mono tabular-nums text-sm font-bold text-emerald-700">
              {level.parBlocks}
            </span>
          </div>
        </div>

        {phaseSummary && (
          <div className="mt-3 p-3 rounded-xl bg-slate-900 text-white text-left space-y-1">
            <div className="flex items-center justify-between text-[11px] text-slate-300">
              <span>Progresso na Fase 2</span>
              <span className="font-mono tabular-nums font-semibold text-emerald-300">
                {phaseSummary.completedCount}/{phaseSummary.totalCount} concluídos
              </span>
            </div>
            <div className="flex items-center justify-between text-[11px] font-mono tabular-nums text-slate-200">
              <span>
                Evoluções: {phaseSummary.evolutionsCount} ({phaseSummary.attemptsCount} tent.)
              </span>
              <span>Dicas: {phaseSummary.hintsUsed}</span>
            </div>
          </div>
        )}

        <div className="mt-5 flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={onReplay}
            className="flex-1 min-h-[44px] px-4 py-2.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-sm font-semibold inline-flex items-center justify-center gap-2 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" />
            <span>Repetir</span>
          </button>

          {hasNextLevel ? (
            <button
              type="button"
              onClick={onNextLevel}
              className="flex-1 min-h-[44px] px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold inline-flex items-center justify-center gap-2 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <span>Próximo Mapa</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          ) : (
            <button
              type="button"
              onClick={onOpenPhaseSummary}
              className="flex-1 min-h-[44px] px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold inline-flex items-center justify-center gap-2 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Award className="w-4 h-4" />
              <span>Card de Resumo</span>
            </button>
          )}
        </div>

        <button
          type="button"
          onClick={onBackToTitle}
          className="mt-3 text-xs font-medium text-slate-500 hover:text-slate-800 underline underline-offset-4 cursor-pointer"
        >
          Voltar ao Mapa da Trilha
        </button>
      </div>
    </div>
  );
};

interface OutOfAttemptsModalProps {
  level: LevelConfig;
  onRetryMap: () => void;
  onOpenLevels: () => void;
}

export const OutOfAttemptsModal: React.FC<OutOfAttemptsModalProps> = ({
  level,
  onRetryMap,
  onOpenLevels,
}) => {
  return (
    <div
      className="fixed inset-0 z-50 bg-slate-950/55 backdrop-blur-[2px] flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="attempts-modal-title"
    >
      <div className="bg-white border border-slate-200 rounded-2xl w-full max-w-md max-h-[90vh] overflow-y-auto p-6 shadow-xl text-center">
        <div className="w-12 h-12 rounded-2xl bg-rose-50 border border-rose-200 text-rose-600 flex items-center justify-center mx-auto">
          <ShieldAlert className="w-6 h-6" />
        </div>

        <h2
          id="attempts-modal-title"
          className="text-xl font-bold text-slate-900 mt-4"
        >
          Tentativas Esgotadas
        </h2>
        <p className="text-sm text-slate-600 mt-1">
          Você usou todas as 3 tentativas na Fase {level.id} ({level.title}).
          Reinicie o mapa para tentar novamente.
        </p>

        <div className="mt-6 flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={onOpenLevels}
            className="flex-1 min-h-[44px] px-4 py-2.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-sm font-semibold whitespace-nowrap shrink-0 cursor-pointer"
          >
            Trocar de Fase
          </button>
          <button
            type="button"
            onClick={onRetryMap}
            className="flex-1 min-h-[44px] px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold inline-flex items-center justify-center gap-2 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" />
            <span>Tentar Mapa Novamente</span>
          </button>
        </div>
      </div>
    </div>
  );
};
