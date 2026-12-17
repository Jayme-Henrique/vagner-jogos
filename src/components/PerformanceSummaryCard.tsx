import React from 'react';
import {
  ArrowRight,
  Award,
  CheckCircle2,
  Compass,
  Lightbulb,
  RotateCcw,
  Star,
  TrendingUp,
  X,
} from 'lucide-react';
import { PerformanceSummaryData } from '../types/curriculum';

interface PerformanceSummaryCardProps {
  summary: PerformanceSummaryData;
  onClose?: () => void;
  onBackToMap: () => void;
  onReplayPhase?: () => void;
  onNextPhase?: (nextPhaseId: string) => void;
}

export const PerformanceSummaryCard: React.FC<PerformanceSummaryCardProps> = ({
  summary,
  onClose,
  onBackToMap,
  onReplayPhase,
  onNextPhase,
}) => {
  const isFinal = summary.phaseNumber === 'FINAL';
  const headingText = isFinal
    ? summary.phaseTitle
    : `Fase ${summary.phaseNumber} · ${summary.phaseTitle}`;

  return (
    <div className="bg-white border border-slate-200 rounded-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto shadow-xl text-left">
      {/* Header Banner */}
      <div className="bg-slate-900 text-white px-6 py-5 flex items-start justify-between gap-4">
        <div className="flex items-start gap-3.5">
          <div className="w-11 h-11 rounded-xl bg-emerald-500/20 border border-emerald-400/40 text-emerald-300 flex items-center justify-center shrink-0">
            <Award className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs font-mono text-emerald-300">
              {summary.dayLabel} · Card de Desempenho
            </p>
            <h2
              id="performance-summary-title"
              className="text-xl font-display font-bold tracking-tight text-white mt-0.5"
            >
              {headingText}
            </h2>
          </div>
        </div>
        {onClose && (
          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar resumo de desempenho"
            className="p-2 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </div>

      {/* Body */}
      <div className="p-6 space-y-5">
        {/* Progress Status Strip */}
        <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2.5">
          <div className="flex items-center justify-between gap-2 text-xs">
            <span className="inline-flex items-center gap-1.5 font-semibold text-slate-900">
              <CheckCircle2 className="w-4 h-4 text-emerald-600" />
              <span>Status: {summary.statusLabel}</span>
            </span>
            <span className="font-mono tabular-nums font-semibold text-slate-700">
              {summary.completedUnits}/{summary.totalUnits} etapas ({summary.progressPercent}%)
            </span>
          </div>
          <div
            className="w-full h-2.5 rounded-full bg-slate-200 overflow-hidden"
            role="progressbar"
            aria-valuenow={summary.progressPercent}
            aria-valuemin={0}
            aria-valuemax={100}
          >
            <div
              className="h-full bg-emerald-600 rounded-full transition-all duration-300"
              style={{ width: `${Math.min(100, summary.progressPercent)}%` }}
            />
          </div>
        </div>

        {/* 3 Core Required Metrics Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div className="p-3.5 rounded-xl border border-slate-200 bg-white">
            <div className="flex items-center gap-1.5 text-xs text-slate-500">
              <TrendingUp className="w-3.5 h-3.5 text-blue-600" />
              <span>Evoluções</span>
            </div>
            <p className="text-2xl font-display font-bold font-mono tabular-nums text-slate-900 mt-1">
              {summary.evolutionsCount}
            </p>
            <p className="text-[11px] text-slate-500 mt-0.5 font-mono tabular-nums">
              {summary.attemptsCount}{' '}
              {summary.attemptsCount === 1 ? 'tentativa' : 'tentativas'}
            </p>
          </div>

          <div className="p-3.5 rounded-xl border border-slate-200 bg-white">
            <div className="flex items-center gap-1.5 text-xs text-slate-500">
              <Lightbulb className="w-3.5 h-3.5 text-amber-600" />
              <span>Dicas Usadas</span>
            </div>
            <p className="text-2xl font-display font-bold font-mono tabular-nums text-slate-900 mt-1">
              {summary.hintsUsed}
            </p>
            <p className="text-[11px] text-slate-500 mt-0.5">
              {summary.hintsUsed === 0
                ? 'Sem ajuda externa'
                : 'Consultas registradas'}
            </p>
          </div>

          <div className="p-3.5 rounded-xl border border-slate-200 bg-white">
            <div className="flex items-center gap-1.5 text-xs text-slate-500">
              <Star className="w-3.5 h-3.5 text-emerald-600" />
              <span>Pontuação</span>
            </div>
            <p className="text-2xl font-display font-bold font-mono tabular-nums text-slate-900 mt-1">
              {summary.totalScore}
            </p>
            {typeof summary.starsEarned === 'number' &&
              typeof summary.maxStars === 'number' && (
                <p className="text-[11px] text-slate-500 mt-0.5 font-mono tabular-nums">
                  {summary.starsEarned}/{summary.maxStars} estrelas
                </p>
              )}
          </div>
        </div>

        {/* Actions */}
        <div className="flex flex-wrap items-center gap-2.5 pt-1">
          <button
            type="button"
            onClick={onBackToMap}
            className="flex-1 min-h-[44px] px-4 py-2.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-sm font-semibold inline-flex items-center justify-center gap-2 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Compass className="w-4 h-4" />
            <span>Mapa da Trilha</span>
          </button>

          {onReplayPhase && (
            <button
              type="button"
              onClick={onReplayPhase}
              className="min-h-[44px] px-4 py-2.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-sm font-semibold inline-flex items-center justify-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
              <span>Revisar</span>
            </button>
          )}

          {summary.nextPhaseId && summary.nextPhaseLabel && onNextPhase && (
            <button
              type="button"
              onClick={() => onNextPhase(summary.nextPhaseId!)}
              className="flex-1 min-h-[44px] px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold inline-flex items-center justify-center gap-2 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <span>{summary.nextPhaseLabel}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

interface PerformanceSummaryModalProps extends PerformanceSummaryCardProps {}

export const PerformanceSummaryModal: React.FC<
  PerformanceSummaryModalProps
> = (props) => {
  return (
    <div
      className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-[2px] flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="performance-summary-title"
    >
      <PerformanceSummaryCard {...props} />
    </div>
  );
};
