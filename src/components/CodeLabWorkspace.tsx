import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Award,
  CheckCircle2,
  Circle,
  Cpu,
  Lightbulb,
  Play,
  RotateCcw,
  Terminal,
  XCircle,
} from 'lucide-react';
import {
  CodeChallengeConfig,
  CodeChallengeProgress,
  CurriculumPhase,
  PhaseMetrics,
} from '../types/curriculum';
import { evaluateCodeChallenge, SandboxRunResult } from '../utils/codeSandbox';
import { sound } from '../utils/sound';

interface CodeLabWorkspaceProps {
  phase: CurriculumPhase;
  allPhases: CurriculumPhase[];
  challengeProgress: Record<string, CodeChallengeProgress>;
  phaseMetrics: PhaseMetrics;
  onSelectPhase: (phaseId: string) => void;
  onBackToMap: () => void;
  onOpenRobotArena?: () => void;
  onRecordAttempt: (
    phaseId: string,
    challengeId: string,
    passed: boolean,
    code: string,
    scoreEarned: number
  ) => { newlyCompleted: boolean; allPhaseCodeCompleted: boolean };
  onRevealHint: (
    phaseId: string,
    challengeId: string,
    nextRevealedCount: number
  ) => void;
  onShowPhaseSummary: () => void;
}

function renderInlineCode(
  text: string,
  tone: 'neutral' | 'amber' = 'neutral'
): React.ReactNode {
  const parts = text.split(/(`[^`]+`)/g);
  return parts.map((part, i) => {
    if (part.startsWith('`') && part.endsWith('`') && part.length >= 2) {
      return (
        <code
          key={i}
          className={`px-1.5 py-0.5 rounded font-mono text-[0.9em] ${
            tone === 'amber'
              ? 'bg-amber-100/90 text-amber-950 border border-amber-200/80'
              : 'bg-slate-100 text-slate-900 border border-slate-200/80'
          }`}
        >
          {part.slice(1, -1)}
        </code>
      );
    }
    return <React.Fragment key={i}>{part}</React.Fragment>;
  });
}

export const CodeLabWorkspace: React.FC<CodeLabWorkspaceProps> = ({
  phase,
  allPhases,
  challengeProgress,
  phaseMetrics,
  onSelectPhase,
  onBackToMap,
  onOpenRobotArena,
  onRecordAttempt,
  onRevealHint,
  onShowPhaseSummary,
}) => {
  const challenges = phase.codeChallenges;

  const [activeIndex, setActiveIndex] = useState<number>(() => {
    const idx = challenges.findIndex((c) => !challengeProgress[c.id]?.completed);
    return idx >= 0 ? idx : 0;
  });

  const prevPhaseIdRef = useRef<string>(phase.id);
  const currentChallenge: CodeChallengeConfig =
    challenges[activeIndex] || challenges[0];

  const savedForCurrent = challengeProgress[currentChallenge.id];
  const [code, setCode] = useState<string>(
    savedForCurrent?.lastCode || currentChallenge.starterCode
  );
  const [runResult, setRunResult] = useState<SandboxRunResult | null>(null);
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);

  // Only jump to first pending challenge when switching to a different phase
  useEffect(() => {
    if (prevPhaseIdRef.current !== phase.id) {
      prevPhaseIdRef.current = phase.id;
      const idx = challenges.findIndex((c) => !challengeProgress[c.id]?.completed);
      setActiveIndex(idx >= 0 ? idx : 0);
    }
  }, [phase.id, challenges, challengeProgress]);

  // Only reset editor state when switching to a different challenge
  const prevChallengeIdRef = useRef<string>(currentChallenge.id);
  useEffect(() => {
    if (prevChallengeIdRef.current !== currentChallenge.id) {
      prevChallengeIdRef.current = currentChallenge.id;
      const saved = challengeProgress[currentChallenge.id];
      setCode(saved?.lastCode || currentChallenge.starterCode);
      setRunResult(null);
    }
  }, [currentChallenge.id, currentChallenge.starterCode, challengeProgress]);

  const hintsRevealed = savedForCurrent?.hintsRevealed || 0;
  const totalHintsAvailable = currentChallenge.hints.length;
  const canRequestMoreHints = hintsRevealed < totalHintsAvailable;

  const completedInPhase = challenges.filter(
    (c) => challengeProgress[c.id]?.completed
  ).length;

  const handleSelectChallenge = (idx: number) => {
    sound.playClick();
    setActiveIndex(idx);
  };

  const handleInsertSnippet = (snippet: string) => {
    sound.playClick();
    const el = textareaRef.current;
    if (!el) {
      setCode((prev) => `${prev.trimEnd()}\n${snippet}`);
      return;
    }
    const start = el.selectionStart ?? code.length;
    const end = el.selectionEnd ?? code.length;
    const before = code.slice(0, start);
    const after = code.slice(end);
    const needsLeadingNewline =
      before.length > 0 && !before.endsWith('\n') && !before.endsWith(' ');
    const insertText = `${needsLeadingNewline ? '\n' : ''}${snippet}`;
    const updated = before + insertText + after;
    setCode(updated);

    window.requestAnimationFrame(() => {
      el.focus();
      const cursor = before.length + insertText.length;
      el.setSelectionRange(cursor, cursor);
    });
  };

  const handleResetStarter = () => {
    sound.playClick();
    setCode(currentChallenge.starterCode);
    setRunResult(null);
  };

  const handleRequestHint = () => {
    if (!canRequestMoreHints) return;
    sound.playClick();
    onRevealHint(phase.id, currentChallenge.id, hintsRevealed + 1);
  };

  const handleExecuteCode = () => {
    const result = evaluateCodeChallenge(currentChallenge, code);
    setRunResult(result);

    if (result.passedAll) {
      sound.playWin();
      const hintPenalty = hintsRevealed * 30;
      const score = Math.max(120, 300 - hintPenalty);
      const { allPhaseCodeCompleted } = onRecordAttempt(
        phase.id,
        currentChallenge.id,
        true,
        code,
        score
      );
      if (allPhaseCodeCompleted) {
        onShowPhaseSummary();
      }
    } else {
      sound.playCrash();
      onRecordAttempt(phase.id, currentChallenge.id, false, code, 0);
    }
  };

  const handleEditorKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
      e.preventDefault();
      handleExecuteCode();
      return;
    }
    if (e.key === 'Tab') {
      e.preventDefault();
      const el = e.currentTarget;
      const start = el.selectionStart;
      const end = el.selectionEnd;
      const next = code.slice(0, start) + '  ' + code.slice(end);
      setCode(next);
      window.requestAnimationFrame(() => {
        el.setSelectionRange(start + 2, start + 2);
      });
    }
  };

  const lineCount = Math.max(6, code.split('\n').length);
  const isCurrentCompleted = Boolean(savedForCurrent?.completed);
  const hasNextChallenge = activeIndex < challenges.length - 1;

  return (
    <div className="space-y-5">
      {/* Phase Subheader */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
            <button
              type="button"
              onClick={onBackToMap}
              className="inline-flex items-center gap-1 font-semibold text-slate-700 hover:text-blue-700 cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Mapa da Trilha</span>
            </button>
            <span aria-hidden="true">·</span>
            <span className="font-mono font-semibold text-slate-700">
              {phase.dayLabel}
            </span>
            <span aria-hidden="true">·</span>
            <span className="font-semibold text-blue-700">{phase.pillar}</span>
            <span aria-hidden="true">·</span>
            <span className="font-mono tabular-nums text-slate-700">
              Progresso: {completedInPhase}/{challenges.length}
            </span>
            <span aria-hidden="true">·</span>
            <span className="font-mono tabular-nums text-slate-700">
              Evoluções: {phaseMetrics.evolutions} ({phaseMetrics.attempts} tent.)
            </span>
            <span aria-hidden="true">·</span>
            <span className="font-mono tabular-nums text-slate-700">
              Dicas usadas: {phaseMetrics.hintsUsed}
            </span>
          </div>
          <h1 className="text-2xl font-display font-bold text-slate-900 mt-1">
            {phase.title}
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {phase.includesRobotArena && onOpenRobotArena && (
            <button
              type="button"
              onClick={onOpenRobotArena}
              className="min-h-[40px] px-3.5 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-800 text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <span>Arena do Robô (10 Mapas)</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          )}
          <button
            type="button"
            onClick={onShowPhaseSummary}
            className="min-h-[40px] px-3.5 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Award className="w-3.5 h-3.5 text-emerald-600" />
            <span>Resumo da Fase</span>
          </button>
        </div>
      </div>

      {/* Quick Phase Switcher Strip */}
      <div
        role="navigation"
        aria-label="Alternar entre fases"
        className="flex items-center gap-1.5 overflow-x-auto pb-1"
      >
        {allPhases.map((p) => {
          const active = p.id === phase.id;
          const doneCount = p.codeChallenges.filter(
            (c) => challengeProgress[c.id]?.completed
          ).length;
          const allDone = doneCount === p.codeChallenges.length;
          return (
            <button
              key={p.id}
              type="button"
              onClick={() => onSelectPhase(p.id)}
              className={`min-h-[36px] px-3 py-1.5 rounded-lg border text-xs font-semibold transition-colors whitespace-nowrap shrink-0 inline-flex items-center gap-1.5 cursor-pointer ${
                active
                  ? 'bg-slate-900 border-slate-900 text-white'
                  : allDone
                    ? 'bg-emerald-50/80 border-emerald-200 text-emerald-900 hover:bg-emerald-100/70'
                    : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
              }`}
            >
              <span>
                {p.phaseNumber} · {p.shortTitle}
              </span>
              {allDone && (
                <CheckCircle2
                  className={`w-3.5 h-3.5 ${active ? 'text-emerald-400' : 'text-emerald-600'}`}
                />
              )}
            </button>
          );
        })}
      </div>

      {/* Challenge Selector Strip */}
      <div
        role="tablist"
        aria-label="Desafios da fase"
        className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5"
      >
        {challenges.map((ch, idx) => {
          const prog = challengeProgress[ch.id];
          const isActive = idx === activeIndex;
          const done = Boolean(prog?.completed);
          return (
            <button
              key={ch.id}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => handleSelectChallenge(idx)}
              className={`text-left p-3 rounded-xl border transition-colors cursor-pointer flex items-start justify-between gap-2 ${
                isActive
                  ? 'bg-slate-900 border-slate-900 text-white'
                  : done
                    ? 'bg-emerald-50/70 border-emerald-200 text-slate-900 hover:bg-emerald-50'
                    : 'bg-white border-slate-200 text-slate-800 hover:bg-slate-50'
              }`}
            >
              <div className="min-w-0">
                <span
                  className={`block text-[11px] font-mono ${
                    isActive ? 'text-slate-300' : 'text-slate-500'
                  }`}
                >
                  Desafio {ch.order}/{challenges.length}
                </span>
                <span className="block text-xs font-semibold truncate mt-0.5">
                  {ch.title}
                </span>
              </div>
              {done ? (
                <CheckCircle2
                  className={`w-4 h-4 shrink-0 mt-0.5 ${
                    isActive ? 'text-emerald-400' : 'text-emerald-600'
                  }`}
                />
              ) : (
                <Circle
                  className={`w-4 h-4 shrink-0 mt-0.5 ${
                    isActive ? 'text-slate-500' : 'text-slate-300'
                  }`}
                />
              )}
            </button>
          );
        })}
      </div>

      {/* Two-Zone Interactive Sandbox */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Briefing + Code Editor */}
        <div className="lg:col-span-7 bg-white border border-slate-200 rounded-2xl p-4 sm:p-5 space-y-4 shadow-xs">
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-mono font-semibold text-blue-700">
                {currentChallenge.concept}
              </span>
              <span className="text-xs text-slate-500 font-mono tabular-nums">
                {savedForCurrent?.attempts || 0}{' '}
                {savedForCurrent?.attempts === 1 ? 'tentativa' : 'tentativas'} neste
                desafio
              </span>
            </div>
            <h2 className="text-lg font-display font-bold text-slate-900">
              {currentChallenge.order}. {currentChallenge.title}
            </h2>
            <p className="text-sm text-slate-700 leading-relaxed">
              {renderInlineCode(currentChallenge.prompt)}
            </p>
          </div>

          {/* Quick Syntax Helpers */}
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-medium text-slate-500">
              Atalhos de sintaxe:
            </span>
            {currentChallenge.quickHelpers.map((helper) => (
              <button
                key={helper.label}
                type="button"
                onClick={() => handleInsertSnippet(helper.snippet)}
                className="min-h-[34px] px-2.5 py-1 rounded-lg border border-slate-200 bg-slate-50 hover:bg-blue-50 hover:border-blue-300 hover:text-blue-800 font-mono text-xs text-slate-700 transition-colors cursor-pointer"
              >
                + {helper.label}
              </button>
            ))}
          </div>

          {/* Monospace Dark Editor */}
          <div className="rounded-xl bg-slate-950 border border-slate-800 overflow-hidden">
            <div className="flex items-center justify-between px-3.5 py-2 bg-slate-900 border-b border-slate-800 text-xs text-slate-400">
              <span className="inline-flex items-center gap-1.5 font-mono">
                <Terminal className="w-3.5 h-3.5 text-sky-400" />
                <span>editor.js</span>
              </span>
              <span className="text-[11px] font-mono">
                Ctrl + Enter para executar
              </span>
            </div>
            <div className="flex font-mono text-xs sm:text-sm leading-6">
              <div
                aria-hidden="true"
                className="select-none py-3 px-3 text-right text-slate-600 bg-slate-900/50 border-r border-slate-800/80 min-w-[42px]"
              >
                {Array.from({ length: lineCount }).map((_, idx) => (
                  <div key={idx}>{idx + 1}</div>
                ))}
              </div>
              <textarea
                ref={textareaRef}
                value={code}
                onChange={(e) => setCode(e.target.value)}
                onKeyDown={handleEditorKeyDown}
                spellCheck={false}
                rows={Math.max(8, lineCount)}
                aria-label={`Editor de código do desafio ${currentChallenge.title}`}
                className="w-full p-3 bg-transparent text-slate-100 focus:outline-none resize-y font-mono text-xs sm:text-sm leading-6"
              />
            </div>
          </div>

          {/* Action Bar */}
          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={handleExecuteCode}
              className="flex-1 min-w-[170px] min-h-[44px] px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Play className="w-4 h-4" />
              <span>Executar e Validar</span>
            </button>

            <button
              type="button"
              onClick={handleRequestHint}
              disabled={!canRequestMoreHints}
              className={`min-h-[44px] px-4 py-2.5 rounded-xl border text-xs sm:text-sm font-semibold inline-flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 ${
                canRequestMoreHints
                  ? 'border-amber-300 bg-amber-50 hover:bg-amber-100 text-amber-900 cursor-pointer'
                  : 'border-slate-200 bg-slate-50 text-slate-400 cursor-not-allowed'
              }`}
            >
              <Lightbulb className="w-4 h-4 text-amber-600" />
              <span>
                {canRequestMoreHints
                  ? `Pedir Dica (${hintsRevealed}/${totalHintsAvailable})`
                  : `Todas as dicas (${hintsRevealed}/${totalHintsAvailable})`}
              </span>
            </button>

            <button
              type="button"
              onClick={handleResetStarter}
              className="min-h-[44px] px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
              <span>Restaurar</span>
            </button>
          </div>

          {/* Progressive Hints Panel */}
          {hintsRevealed > 0 && (
            <div className="rounded-xl bg-amber-50 border border-amber-200 p-3.5 space-y-2">
              <div className="flex items-center justify-between text-xs font-semibold text-amber-900">
                <span className="inline-flex items-center gap-1.5">
                  <Lightbulb className="w-4 h-4 text-amber-600" />
                  <span>
                    Dicas desbloqueadas ({hintsRevealed}/{totalHintsAvailable})
                  </span>
                </span>
              </div>
              <ol className="space-y-1.5 text-xs text-amber-950 list-decimal pl-4">
                {currentChallenge.hints
                  .slice(0, hintsRevealed)
                  .map((hint, idx) => (
                    <li key={idx} className="leading-relaxed">
                      {renderInlineCode(hint, 'amber')}
                    </li>
                  ))}
              </ol>
            </div>
          )}
        </div>

        {/* Right: Memory Inspector + Test Checks + Console */}
        <div className="lg:col-span-5 space-y-4">
          {/* Validation Checklist */}
          <div className="bg-white border border-slate-200 rounded-2xl p-4 sm:p-5 space-y-3 shadow-xs">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-slate-900">
                Validação do Desafio
              </h3>
              {runResult && (
                <span
                  className={`text-xs font-semibold ${
                    runResult.passedAll ? 'text-emerald-700' : 'text-rose-700'
                  }`}
                >
                  {runResult.passedAll
                    ? 'Aprovado!'
                    : runResult.error
                      ? 'Erro no código'
                      : 'Ajuste necessário'}
                </span>
              )}
            </div>

            {runResult?.error && (
              <div
                role="alert"
                className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-800 font-mono leading-relaxed"
              >
                {runResult.error}
              </div>
            )}

            <ul className="space-y-2">
              {(runResult
                ? runResult.checks
                : currentChallenge.checks.map((c) => ({
                    label: c.label,
                    passed: isCurrentCompleted,
                    detail: undefined,
                  }))
              ).map((chk, idx) => (
                <li
                  key={idx}
                  className={`p-2.5 rounded-xl border text-xs flex items-start gap-2.5 ${
                    runResult
                      ? chk.passed
                        ? 'bg-emerald-50/70 border-emerald-200 text-emerald-950'
                        : 'bg-rose-50/70 border-rose-200 text-rose-950'
                      : chk.passed
                        ? 'bg-emerald-50/50 border-emerald-200 text-slate-800'
                        : 'bg-slate-50 border-slate-200 text-slate-700'
                  }`}
                >
                  {runResult ? (
                    chk.passed ? (
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                    ) : (
                      <XCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                    )
                  ) : chk.passed ? (
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                  ) : (
                    <Circle className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" />
                  )}
                  <div className="min-w-0">
                    <span className="font-medium block">
                      {renderInlineCode(chk.label)}
                    </span>
                    {chk.detail && (
                      <span className="block text-[11px] opacity-80 font-mono mt-0.5">
                        {chk.detail}
                      </span>
                    )}
                  </div>
                </li>
              ))}
            </ul>

            {isCurrentCompleted && (
              <div className="pt-2 flex flex-wrap items-center gap-2">
                {hasNextChallenge ? (
                  <button
                    type="button"
                    onClick={() => handleSelectChallenge(activeIndex + 1)}
                    className="w-full min-h-[42px] px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs sm:text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
                  >
                    <span>Próximo Desafio</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={onShowPhaseSummary}
                    className="w-full min-h-[42px] px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs sm:text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
                  >
                    <Award className="w-4 h-4" />
                    <span>Ver Card de Resumo da Fase</span>
                  </button>
                )}
              </div>
            )}
          </div>

          {/* Live Memory State Inspector */}
          <div className="bg-white border border-slate-200 rounded-2xl p-4 sm:p-5 space-y-3 shadow-xs">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                <Cpu className="w-4 h-4 text-blue-600" />
                <span>Memória de Variáveis</span>
              </h3>
              {runResult && runResult.iterationsExecuted > 0 && (
                <span className="text-[11px] font-mono tabular-nums text-slate-500">
                  {runResult.iterationsExecuted} iterações
                </span>
              )}
            </div>

            {!runResult ? (
              <p className="text-xs text-slate-500 py-3">
                Execute o código para inspecionar cada variável declarada, seu
                tipo de dado e valor em memória.
              </p>
            ) : runResult.variables.length === 0 ? (
              <p className="text-xs text-slate-500 py-3">
                Nenhuma variável capturada na execução.
              </p>
            ) : (
              <div className="divide-y divide-slate-100 border border-slate-200 rounded-xl overflow-hidden">
                {runResult.variables.map((v) => (
                  <div
                    key={v.name}
                    className="px-3 py-2.5 bg-slate-50/70 flex items-center justify-between gap-2 text-xs font-mono"
                  >
                    <div className="min-w-0">
                      <span className="text-indigo-700 font-semibold">
                        {v.declaration}
                      </span>{' '}
                      <span className="text-slate-900 font-semibold">
                        {v.name}
                      </span>
                      <span className="block text-[11px] text-slate-500">
                        tipo: {v.type}
                      </span>
                    </div>
                    <span className="px-2 py-1 rounded-md bg-white border border-slate-200 text-slate-900 font-semibold truncate max-w-[160px]">
                      {v.formattedValue}
                    </span>
                  </div>
                ))}
              </div>
            )}

            {runResult && runResult.logs.length > 0 && (
              <div className="rounded-xl bg-slate-900 text-slate-100 p-3 font-mono text-xs space-y-1">
                <span className="block text-[10px] uppercase tracking-wider text-slate-400">
                  Saída console.log
                </span>
                {runResult.logs.map((line, i) => (
                  <div key={i} className="text-emerald-300">
                    &gt; {line}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
