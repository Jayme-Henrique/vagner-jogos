import React from 'react';
import {
  ArrowRight,
  Award,
  Braces,
  CheckCircle2,
  Clock,
  Cpu,
  Database,
  GitBranch,
  Grid3X3,
  Layers,
  Lightbulb,
  Play,
  Repeat,
  Star,
  TrendingUp,
} from 'lucide-react';
import {
  CURRICULUM_PHASES,
  getPhaseStats,
} from '../data/curriculum';
import {
  CurriculumPhase,
  JourneyProgressState,
  PhaseKind,
} from '../types/curriculum';
import { DifficultyMode } from '../types/game';
import { DIFFICULTY_RULES } from '../utils/interpreter';

interface ProgressionMapProps {
  journey: JourneyProgressState;
  activeRobotLevelId: number;
  onSelectDifficulty: (mode: DifficultyMode) => void;
  onOpenCodePhase: (phaseId: string) => void;
  onOpenRobotArena: (levelId?: number) => void;
  onOpenOverallSummary: () => void;
  onOpenPhaseSummary: (phase: CurriculumPhase) => void;
  onOpenRules: () => void;
}

const MODE_ORDER: DifficultyMode[] = ['EASY', 'MEDIUM', 'HARD', 'IMPOSSIBLE'];

const PHASE_ICON: Record<PhaseKind, React.ReactNode> = {
  VARIABLES: <Braces className="w-5 h-5" />,
  LOOPS: <Repeat className="w-5 h-5" />,
  CONDITIONALS: <GitBranch className="w-5 h-5" />,
  FUNCTIONS: <Cpu className="w-5 h-5" />,
  ARRAYS: <Layers className="w-5 h-5" />,
  OBJECTS: <Database className="w-5 h-5" />,
  MATRICES: <Grid3X3 className="w-5 h-5" />,
};

export const ProgressionMap: React.FC<ProgressionMapProps> = ({
  journey,
  activeRobotLevelId,
  onSelectDifficulty,
  onOpenCodePhase,
  onOpenRobotArena,
  onOpenOverallSummary,
  onOpenPhaseSummary,
  onOpenRules,
}) => {
  const availablePhases = CURRICULUM_PHASES.filter(
    (p) => p.availability === 'AVAILABLE'
  );
  const allStats = availablePhases.map((p) => getPhaseStats(p, journey));

  const totalUnits = allStats.reduce((s, x) => s + x.totalUnits, 0);
  const completedUnits = allStats.reduce((s, x) => s + x.completedUnits, 0);
  const overallPercent =
    totalUnits > 0 ? Math.round((completedUnits / totalUnits) * 100) : 0;

  const totalAttempts = allStats.reduce((s, x) => s + x.attempts, 0);
  const totalEvolutions = allStats.reduce((s, x) => s + x.evolutions, 0);
  const totalHints = allStats.reduce((s, x) => s + x.hintsUsed, 0);
  const totalScore = allStats.reduce((s, x) => s + x.score, 0);
  const totalStars = allStats.reduce((s, x) => s + x.starsEarned, 0);
  const maxStars = allStats.reduce((s, x) => s + x.maxStars, 0);

  const activeModeRule = DIFFICULTY_RULES[journey.difficultyMode];

  return (
    <div className="space-y-8">
      {/* Hero Banner */}
      <section className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
        <div className="lg:col-span-7 space-y-4">
          <p className="text-xs font-medium text-slate-500">
            Pensamento Computacional em 7 Fases · Turma IIW2026A
          </p>
          <h1 className="text-3xl sm:text-4xl font-display font-bold tracking-tight text-slate-900 leading-[1.12]">
            Domine o pensamento lógico em sete fases práticas.
          </h1>
          <p className="text-sm sm:text-base text-slate-600 leading-relaxed max-w-xl">
            Cada fase desenvolve um pilar do pensamento computacional:{' '}
            <strong className="text-slate-800">Abstração e Variáveis</strong>,{' '}
            <strong className="text-slate-800">Padrões e Repetições</strong>{' '}
            (com a Arena do Robô),{' '}
            <strong className="text-slate-800">Decomposição e Decisões</strong>,{' '}
            <strong className="text-slate-800">Modularização com Funções</strong>,{' '}
            <strong className="text-slate-800">Organização em Vetores</strong>,{' '}
            <strong className="text-slate-800">Modelagem com Objetos</strong> e{' '}
            <strong className="text-slate-800">Matrizes 2D e Coordenadas</strong>.
          </p>

          <div className="flex flex-wrap items-center gap-3 pt-1">
            <button
              type="button"
              onClick={() => onOpenCodePhase('phase-1')}
              className="min-h-[46px] px-5 py-3 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold inline-flex items-center gap-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Play className="w-4 h-4" />
              <span>Iniciar Fase 1: Variáveis</span>
            </button>

            <button
              type="button"
              onClick={() => onOpenRobotArena(activeRobotLevelId)}
              className="min-h-[46px] px-5 py-3 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-800 text-sm font-semibold inline-flex items-center gap-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <span>Arena do Robô (10 Mapas)</span>
              <ArrowRight className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={onOpenOverallSummary}
              className="min-h-[46px] px-4 py-3 rounded-xl border border-slate-200 bg-slate-50 hover:bg-slate-100 text-slate-700 text-sm font-semibold inline-flex items-center gap-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Award className="w-4 h-4 text-emerald-600" />
              <span>Card de Resumo</span>
            </button>
          </div>
        </div>

        {/* Live Telemetry Summary Card */}
        <div className="lg:col-span-5 bg-slate-900 text-white rounded-2xl p-5 sm:p-6 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <div>
              <p className="text-xs font-mono text-slate-400">
                Painel de Evolução
              </p>
              <h2 className="text-lg font-display font-bold text-white">
                Andamento da Jornada
              </h2>
            </div>
            <span className="font-mono tabular-nums text-lg font-bold text-emerald-400">
              {overallPercent}%
            </span>
          </div>

          <div className="w-full h-2 rounded-full bg-slate-800 overflow-hidden">
            <div
              className="h-full bg-emerald-500 rounded-full transition-all duration-300"
              style={{ width: `${overallPercent}%` }}
            />
          </div>

          <div className="grid grid-cols-2 gap-3 pt-1">
            <div className="p-3 rounded-xl bg-slate-800/80 border border-slate-700/80">
              <div className="flex items-center gap-1.5 text-[11px] text-slate-400">
                <TrendingUp className="w-3.5 h-3.5 text-sky-400" />
                <span>Evoluções / Tentativas</span>
              </div>
              <p className="font-mono tabular-nums text-base font-bold text-white mt-1">
                {totalEvolutions}{' '}
                <span className="text-xs font-normal text-slate-400">
                  · {totalAttempts} exec.
                </span>
              </p>
            </div>

            <div className="p-3 rounded-xl bg-slate-800/80 border border-slate-700/80">
              <div className="flex items-center gap-1.5 text-[11px] text-slate-400">
                <Lightbulb className="w-3.5 h-3.5 text-amber-400" />
                <span>Dicas Utilizadas</span>
              </div>
              <p className="font-mono tabular-nums text-base font-bold text-white mt-1">
                {totalHints}
              </p>
            </div>

            <div className="p-3 rounded-xl bg-slate-800/80 border border-slate-700/80">
              <div className="flex items-center gap-1.5 text-[11px] text-slate-400">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                <span>Etapas Concluídas</span>
              </div>
              <p className="font-mono tabular-nums text-base font-bold text-white mt-1">
                {completedUnits}/{totalUnits}
              </p>
            </div>

            <div className="p-3 rounded-xl bg-slate-800/80 border border-slate-700/80">
              <div className="flex items-center gap-1.5 text-[11px] text-slate-400">
                <Star className="w-3.5 h-3.5 text-amber-300" />
                <span>Pontos e Estrelas</span>
              </div>
              <p className="font-mono tabular-nums text-base font-bold text-white mt-1">
                {totalScore}{' '}
                <span className="text-xs font-normal text-slate-400">
                  ({totalStars}/{maxStars}★)
                </span>
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Visual Progression Map */}
      <section aria-labelledby="progression-map-heading" className="space-y-4">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2
              id="progression-map-heading"
              className="text-xl sm:text-2xl font-display font-bold text-slate-900"
            >
              Mapa das 7 Fases de Pensamento Computacional
            </h2>
            <p className="text-sm text-slate-600 mt-0.5">
              Cada etapa trabalha um fundamento lógico-computacional diferente.
              Avance na sequência ou pratique livremente qualquer fase.
            </p>
          </div>
          <button
            type="button"
            onClick={onOpenRules}
            className="text-xs font-semibold text-slate-600 hover:text-slate-900 underline underline-offset-4 cursor-pointer"
          >
            Ver guia completo da jornada
          </button>
        </div>

        {/* Connected Vertical/Step Map */}
        <div className="relative space-y-4">
          {CURRICULUM_PHASES.map((phase, index) => {
            const isAvailable = phase.availability === 'AVAILABLE';
            const stats = getPhaseStats(phase, journey);
            const hasConnector = index < CURRICULUM_PHASES.length - 1;

            return (
              <div key={phase.id} className="relative flex gap-4 sm:gap-5">
                {/* Node Column with Track Line */}
                <div className="flex flex-col items-center shrink-0 pt-1">
                  <div
                    className={`w-11 h-11 rounded-xl border flex items-center justify-center font-mono text-sm font-bold transition-colors ${
                      stats.isCompleted
                        ? 'bg-emerald-600 border-emerald-600 text-white'
                        : isAvailable
                          ? 'bg-blue-600 border-blue-600 text-white'
                          : 'bg-slate-100 border-slate-300 text-slate-400'
                    }`}
                  >
                    {stats.isCompleted ? (
                      <CheckCircle2 className="w-5 h-5" />
                    ) : (
                      String(phase.phaseNumber).padStart(2, '0')
                    )}
                  </div>
                  {hasConnector && (
                    <div
                      aria-hidden="true"
                      className={`w-0.5 flex-1 my-1.5 min-h-[28px] ${
                        stats.isCompleted
                          ? 'bg-emerald-400'
                          : isAvailable
                            ? 'bg-slate-300'
                            : 'bg-slate-200 border-l border-dashed border-slate-300'
                      }`}
                    />
                  )}
                </div>

                {/* Stage Content Card */}
                <div
                  className={`flex-1 rounded-2xl border p-5 sm:p-6 transition-colors ${
                    isAvailable
                      ? 'bg-white border-slate-200'
                      : 'bg-slate-50/80 border-slate-200 border-dashed'
                  }`}
                >
                  <div className="flex flex-wrap items-start justify-between gap-4">
                    <div className="space-y-1.5 max-w-2xl">
                      <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                        <span className="font-mono font-semibold text-slate-800">
                          {phase.dayLabel}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span className="font-semibold text-blue-700">
                          {phase.pillar}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span>{phase.concept}</span>
                        <span aria-hidden="true">·</span>
                        {isAvailable ? (
                          <span
                            className={`font-semibold ${
                              stats.isCompleted
                                ? 'text-emerald-700'
                                : stats.completedUnits > 0
                                  ? 'text-blue-700'
                                  : 'text-slate-700'
                            }`}
                          >
                            {stats.isCompleted
                              ? 'Concluída'
                              : stats.completedUnits > 0
                                ? 'Em andamento'
                                : 'Liberada'}
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 text-slate-500 font-medium">
                            <Clock className="w-3.5 h-3.5" />
                            <span>Próxima etapa · Estrutura escalável pronta</span>
                          </span>
                        )}
                      </div>

                      <h3 className="text-lg sm:text-xl font-display font-bold text-slate-900 flex items-center gap-2.5">
                        <span
                          className={
                            isAvailable ? 'text-blue-600' : 'text-slate-400'
                          }
                        >
                          {PHASE_ICON[phase.kind]}
                        </span>
                        <span>{phase.title}</span>
                      </h3>

                      <p className="text-sm text-slate-600 leading-relaxed">
                        {phase.description}
                      </p>
                    </div>

                    {isAvailable && (
                      <div className="text-right shrink-0">
                        <span className="block text-xs text-slate-500">
                          Progresso
                        </span>
                        <span className="font-mono tabular-nums text-lg font-bold text-slate-900">
                          {stats.completedUnits}/{stats.totalUnits}
                        </span>
                      </div>
                    )}
                  </div>

                  {/* Available Phase Details & Controls */}
                  {isAvailable && (
                    <div className="mt-4 pt-4 border-t border-slate-100 space-y-4">
                      {/* Progress bar + Inline stats */}
                      <div className="flex flex-wrap items-center justify-between gap-3 text-xs text-slate-600">
                        <div className="flex flex-wrap items-center gap-3 font-mono tabular-nums">
                          <span>
                            Desafios de código:{' '}
                            <strong className="text-slate-900">
                              {stats.completedCode}/{stats.totalCode}
                            </strong>
                          </span>
                          {phase.includesRobotArena && (
                            <>
                              <span aria-hidden="true" className="text-slate-300">
                                ·
                              </span>
                              <span>
                                Arena do Robô:{' '}
                                <strong className="text-slate-900">
                                  {stats.completedRobot}/{stats.totalRobot}
                                </strong>
                              </span>
                            </>
                          )}
                          <span aria-hidden="true" className="text-slate-300">
                            ·
                          </span>
                          <span>
                            Evoluções:{' '}
                            <strong className="text-slate-900">
                              {stats.evolutions}
                            </strong>{' '}
                            ({stats.attempts} tent.)
                          </span>
                          <span aria-hidden="true" className="text-slate-300">
                            ·
                          </span>
                          <span>
                            Dicas:{' '}
                            <strong className="text-slate-900">
                              {stats.hintsUsed}
                            </strong>
                          </span>
                        </div>
                      </div>

                      {/* Difficulty Selector directly inside Fase 2 (which owns the Robot Arena) */}
                      {phase.includesRobotArena && (
                        <div className="bg-slate-50 border border-slate-200 rounded-xl p-3 flex flex-wrap items-center justify-between gap-3">
                          <div className="space-y-0.5">
                            <span className="block text-xs font-semibold text-slate-800">
                              Modo da Arena do Robô: {activeModeRule.label}
                            </span>
                            <span className="block text-xs text-slate-500">
                              {activeModeRule.summary}
                            </span>
                          </div>
                          <div
                            role="group"
                            aria-label="Selecionar dificuldade da Arena do Robô"
                            className="inline-flex flex-wrap items-center gap-1 p-1 bg-white rounded-lg border border-slate-200"
                          >
                            {MODE_ORDER.map((mode) => {
                              const info = DIFFICULTY_RULES[mode];
                              const active = journey.difficultyMode === mode;
                              return (
                                <button
                                  key={mode}
                                  type="button"
                                  onClick={() => onSelectDifficulty(mode)}
                                  className={`min-h-[34px] px-2.5 py-1 rounded-md text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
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
                        </div>
                      )}

                      {/* Action Buttons */}
                      <div className="flex flex-wrap items-center gap-2.5">
                        <button
                          type="button"
                          onClick={() => onOpenCodePhase(phase.id)}
                          className="min-h-[42px] px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs sm:text-sm font-semibold inline-flex items-center gap-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                        >
                          <Play className="w-4 h-4" />
                          <span>
                            {stats.completedCode > 0
                              ? `Continuar Desafios de Código (${stats.completedCode}/${stats.totalCode})`
                              : `Abrir Desafios da Fase ${phase.phaseNumber}`}
                          </span>
                        </button>

                        {phase.includesRobotArena && (
                          <button
                            type="button"
                            onClick={() => onOpenRobotArena(activeRobotLevelId)}
                            className="min-h-[42px] px-4 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-800 text-xs sm:text-sm font-semibold inline-flex items-center gap-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                          >
                            <span>
                              Arena do Robô ({stats.completedRobot}/{stats.totalRobot})
                            </span>
                            <ArrowRight className="w-4 h-4" />
                          </button>
                        )}

                        {(stats.completedUnits > 0 || stats.attempts > 0) && (
                          <button
                            type="button"
                            onClick={() => onOpenPhaseSummary(phase)}
                            className="min-h-[42px] px-3.5 py-2 rounded-xl border border-slate-200 bg-slate-50 hover:bg-slate-100 text-slate-700 text-xs font-semibold inline-flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                          >
                            <Award className="w-3.5 h-3.5 text-emerald-600" />
                            <span>Resumo da Fase</span>
                          </button>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
};
