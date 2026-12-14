import {
  ChallengeAssertionResult,
  CodeChallengeConfig,
  CodeChallengeEvaluationContext,
  FunctionCallSnapshot,
  ScenarioRunSnapshot,
  VariableSnapshot,
} from '../types/curriculum';

const FORBIDDEN_PATTERN =
  /\b(window|document|globalThis|fetch|XMLHttpRequest|localStorage|sessionStorage|eval|Function|import|export|process|require|alert|confirm|prompt)\b/;

function formatRuntimeValue(val: unknown): string {
  if (typeof val === 'function') return '[função]';
  if (typeof val === 'string') return `"${val}"`;
  if (typeof val === 'boolean') return val ? 'true' : 'false';
  if (typeof val === 'number') return Number.isNaN(val) ? 'NaN' : String(val);
  if (val === null) return 'null';
  if (val === undefined) return 'undefined';
  try {
    return JSON.stringify(val);
  } catch {
    return String(val);
  }
}

/**
 * Extracts top-level variable names (`let`, `const`, `var`) and `function` declarations
 * from student code so we can snapshot them accurately after execution.
 */
function extractDeclaredBindings(
  code: string
): Array<{ name: string; declaration: 'let' | 'const' | 'var' }> {
  const cleaned = code
    .replace(/\/\/.*$/gm, '')
    .replace(/\/\*[\s\S]*?\*\//g, '');

  const bindings = new Map<string, 'let' | 'const' | 'var'>();
  const declRegex =
    /(?:^|[;\n{])\s*(let|const|var)\s+([a-zA-Z_$][a-zA-Z0-9_$]*)/gm;

  let match: RegExpExecArray | null;
  while ((match = declRegex.exec(cleaned)) !== null) {
    const declaration = match[1] as 'let' | 'const' | 'var';
    const name = match[2];
    if (
      name !== 'i' &&
      name !== 'j' &&
      name !== 'k' &&
      !name.startsWith('__')
    ) {
      bindings.set(name, declaration);
    } else if (!bindings.has(name)) {
      const prefix = cleaned.slice(0, match.index);
      const insideForHeader = /for\s*\(\s*$/.test(prefix);
      if (!insideForHeader) {
        bindings.set(name, declaration);
      }
    }
  }

  const fnRegex = /(?:^|[;\n])\s*function\s+([a-zA-Z_$][a-zA-Z0-9_$]*)\s*\(/gm;
  while ((match = fnRegex.exec(cleaned)) !== null) {
    const fnName = match[1];
    if (!fnName.startsWith('__') && !bindings.has(fnName)) {
      bindings.set(fnName, 'const');
    }
  }

  return Array.from(bindings.entries()).map(([name, declaration]) => ({
    name,
    declaration,
  }));
}

/**
 * Injects an infinite-loop safety guard into `for` and `while` loops so user typos
 * never freeze the browser tab.
 */
function instrumentLoopGuards(code: string): string {
  return code.replace(
    /\b(for|while)\s*\(([^)]*)\)\s*\{/g,
    '$1 ($2) { if (++__loopCount > 500) { throw new Error("Loop infinito detectado (mais de 500 repetições). Verifique a condição de parada."); }'
  );
}

function applyInputOverrides(
  rawCode: string,
  overrides: Record<string, unknown>
): string {
  let modified = rawCode;
  for (const [name, value] of Object.entries(overrides)) {
    const serialized = JSON.stringify(value);
    const declPattern = new RegExp(
      `(^|[;\\n])\\s*(?:let|const|var)\\s+${name}\\s*=\\s*[^;\\n]+;?`,
      'm'
    );
    if (declPattern.test(modified)) {
      modified = modified.replace(declPattern, `$1let ${name} = ${serialized};`);
    } else {
      modified = `let ${name} = ${serialized};\n${modified}`;
    }
  }
  return modified;
}

function executeRawSnippet(sourceCode: string): {
  variables: Record<string, VariableSnapshot>;
  variableList: VariableSnapshot[];
  logs: string[];
  iterationsExecuted: number;
  error: string | null;
} {
  const declared = extractDeclaredBindings(sourceCode);
  const guardedCode = instrumentLoopGuards(sourceCode);

  const captureLines = declared.map(
    ({ name, declaration }) =>
      `if (typeof ${name} !== "undefined") { __vars[${JSON.stringify(
        name
      )}] = { name: ${JSON.stringify(name)}, declaration: ${JSON.stringify(
        declaration
      )}, type: Array.isArray(${name}) ? "array" : typeof ${name}, value: typeof ${name} === "function" ? "[função]" : ${name} }; }`
  );

  const wrappedSource = `
    "use strict";
    let __loopCount = 0;
    const __logs = [];
    const __vars = {};
    const console = {
      log: (...args) => {
        __logs.push(args.map((a) => (typeof a === "object" ? JSON.stringify(a) : String(a))).join(" "));
      }
    };
    ${guardedCode}
    ${captureLines.join('\n')}
    return { vars: __vars, logs: __logs, iterations: __loopCount };
  `;

  try {
    const runner = new Function(wrappedSource) as () => {
      vars: Record<
        string,
        {
          name: string;
          declaration: 'let' | 'const' | 'var';
          type: string;
          value: unknown;
        }
      >;
      logs: string[];
      iterations: number;
    };

    const output = runner();
    const variableMap: Record<string, VariableSnapshot> = {};
    const variableList: VariableSnapshot[] = [];

    for (const key of Object.keys(output.vars)) {
      const entry = output.vars[key];
      const snapshot: VariableSnapshot = {
        name: entry.name,
        declaration: entry.declaration,
        type: entry.type,
        value: entry.value,
        formattedValue:
          entry.type === 'function'
            ? '[função]'
            : formatRuntimeValue(entry.value),
      };
      variableMap[key] = snapshot;
      variableList.push(snapshot);
    }

    return {
      variables: variableMap,
      variableList,
      logs: output.logs,
      iterationsExecuted: output.iterations,
      error: null,
    };
  } catch (err) {
    return {
      variables: {},
      variableList: [],
      logs: [],
      iterationsExecuted: 0,
      error:
        err instanceof Error
          ? err.message
          : 'Erro de sintaxe ao interpretar o código.',
    };
  }
}

function invokeFunctionInSnippet(
  sourceCode: string,
  fnName: string,
  args: unknown[]
): FunctionCallSnapshot {
  if (!/^[a-zA-Z_$][a-zA-Z0-9_$]*$/.test(fnName)) {
    return {
      ok: false,
      returnValue: undefined,
      formattedReturn: 'undefined',
      logs: [],
      error: 'Nome de função inválido.',
    };
  }

  const guardedCode = instrumentLoopGuards(sourceCode);
  const serializedArgs = args.map((a) => JSON.stringify(a)).join(', ');

  const wrappedSource = `
    "use strict";
    let __loopCount = 0;
    const __logs = [];
    const console = {
      log: (...items) => {
        __logs.push(items.map((a) => (typeof a === "object" ? JSON.stringify(a) : String(a))).join(" "));
      }
    };
    ${guardedCode}
    if (typeof ${fnName} !== "function") {
      throw new Error("Função '${fnName}' não foi declarada no código.");
    }
    const __ret = ${fnName}(${serializedArgs});
    return { ret: __ret, logs: __logs };
  `;

  try {
    const runner = new Function(wrappedSource) as () => {
      ret: unknown;
      logs: string[];
    };
    const out = runner();
    return {
      ok: true,
      returnValue: out.ret,
      formattedReturn: formatRuntimeValue(out.ret),
      logs: out.logs,
      error: null,
    };
  } catch (err) {
    return {
      ok: false,
      returnValue: undefined,
      formattedReturn: 'undefined',
      logs: [],
      error:
        err instanceof Error
          ? err.message
          : 'Erro ao executar a função informada.',
    };
  }
}

export interface SandboxRunResult {
  ok: boolean;
  passedAll: boolean;
  error: string | null;
  variables: VariableSnapshot[];
  logs: string[];
  iterationsExecuted: number;
  checks: ChallengeAssertionResult[];
}

export function evaluateCodeChallenge(
  challenge: CodeChallengeConfig,
  rawCode: string
): SandboxRunResult {
  const code = rawCode.trim();
  if (!code) {
    return {
      ok: false,
      passedAll: false,
      error: 'Escreva seu código antes de executar.',
      variables: [],
      logs: [],
      iterationsExecuted: 0,
      checks: challenge.checks.map((c) => ({
        label: c.label,
        passed: false,
      })),
    };
  }

  if (FORBIDDEN_PATTERN.test(code)) {
    return {
      ok: false,
      passedAll: false,
      error:
        'Instrução não permitida no laboratório. Use apenas variáveis, funções, condicionais if/else, console.log e laços for/while.',
      variables: [],
      logs: [],
      iterationsExecuted: 0,
      checks: challenge.checks.map((c) => ({
        label: c.label,
        passed: false,
      })),
    };
  }

  const baseExecution = executeRawSnippet(code);
  if (baseExecution.error) {
    return {
      ok: false,
      passedAll: false,
      error: baseExecution.error,
      variables: [],
      logs: [],
      iterationsExecuted: 0,
      checks: challenge.checks.map((c) => ({
        label: c.label,
        passed: false,
      })),
    };
  }

  const runWithInputs = (
    overrides: Record<string, unknown>
  ): ScenarioRunSnapshot => {
    const overriddenCode = applyInputOverrides(code, overrides);
    const res = executeRawSnippet(overriddenCode);
    return {
      variables: res.variables,
      logs: res.logs,
      error: res.error,
    };
  };

  const callFunction = (
    fnName: string,
    ...args: unknown[]
  ): FunctionCallSnapshot => {
    return invokeFunctionInSnippet(code, fnName, args);
  };

  const ctx: CodeChallengeEvaluationContext = {
    code,
    variables: baseExecution.variables,
    logs: baseExecution.logs,
    iterationsExecuted: baseExecution.iterationsExecuted,
    runWithInputs,
    callFunction,
  };

  const checkResults: ChallengeAssertionResult[] = challenge.checks.map(
    (check) => {
      const res = check.verify(ctx);
      return {
        label: check.label,
        passed: res.passed,
        detail: res.detail,
      };
    }
  );

  const passedAll = checkResults.every((r) => r.passed);

  return {
    ok: true,
    passedAll,
    error: null,
    variables: baseExecution.variableList,
    logs: baseExecution.logs,
    iterationsExecuted: baseExecution.iterationsExecuted,
    checks: checkResults,
  };
}
