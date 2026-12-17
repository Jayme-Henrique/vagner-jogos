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

function stripCommentsAndStrings(code: string): string {
  let out = '';
  let i = 0;
  while (i < code.length) {
    const ch = code[i];
    const next = code[i + 1];
    if (ch === '/' && next === '/') {
      while (i < code.length && code[i] !== '\n') i++;
      continue;
    }
    if (ch === '/' && next === '*') {
      i += 2;
      while (i < code.length && !(code[i] === '*' && code[i + 1] === '/')) i++;
      i += 2;
      continue;
    }
    if (ch === '"' || ch === "'" || ch === '`') {
      const quote = ch;
      out += ' ';
      i++;
      while (i < code.length) {
        if (code[i] === '\\') {
          i += 2;
          continue;
        }
        if (code[i] === quote) {
          i++;
          break;
        }
        if (code[i] === '\n') out += '\n';
        i++;
      }
      continue;
    }
    out += ch;
    i++;
  }
  return out;
}

/**
 * Extracts top-level variable names (`let`, `const`, `var`) and `function` declarations
 * from student code so we can snapshot them accurately after execution.
 */
function extractDeclaredBindings(
  code: string
): Array<{ name: string; declaration: 'let' | 'const' | 'var' }> {
  const cleaned = stripCommentsAndStrings(code);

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
      name !== 'l' &&
      name !== 'c' &&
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
 * Injects an infinite-loop safety guard into `for`, `while`, and `do` loops,
 * properly balancing nested parentheses in loop conditions (e.g. Math.min(...)).
 */
function instrumentLoopGuards(code: string): string {
  const guardStmt =
    ' if (++__loopCount > 500) { throw new Error("Loop infinito detectado (mais de 500 repetições). Verifique a condição de parada."); }';
  let out = '';
  let i = 0;
  const n = code.length;

  const isIdentChar = (c: string) => /[a-zA-Z0-9_$]/.test(c);

  while (i < n) {
    const ch = code[i];

    // Skip string literals & comments verbatim
    if (ch === '"' || ch === "'" || ch === '`') {
      const quote = ch;
      out += ch;
      i++;
      while (i < n) {
        out += code[i];
        if (code[i] === '\\' && i + 1 < n) {
          out += code[i + 1];
          i += 2;
          continue;
        }
        if (code[i] === quote) {
          i++;
          break;
        }
        i++;
      }
      continue;
    }
    if (ch === '/' && code[i + 1] === '/') {
      while (i < n && code[i] !== '\n') {
        out += code[i++];
      }
      continue;
    }
    if (ch === '/' && code[i + 1] === '*') {
      out += '/*';
      i += 2;
      while (i < n && !(code[i] === '*' && code[i + 1] === '/')) {
        out += code[i++];
      }
      if (i < n) {
        out += '*/';
        i += 2;
      }
      continue;
    }

    const prevOk = i === 0 || !isIdentChar(code[i - 1]);
    if (
      prevOk &&
      (code.startsWith('for', i) || code.startsWith('while', i))
    ) {
      const kw = code.startsWith('for', i) ? 'for' : 'while';
      const afterKw = i + kw.length;
      if (afterKw < n && !isIdentChar(code[afterKw])) {
        let j = afterKw;
        while (j < n && /\s/.test(code[j])) j++;
        if (code[j] === '(') {
          let depth = 0;
          let k = j;
          while (k < n) {
            const c = code[k];
            if (c === '"' || c === "'" || c === '`') {
              const q = c;
              k++;
              while (k < n) {
                if (code[k] === '\\') {
                  k += 2;
                  continue;
                }
                if (code[k] === q) {
                  k++;
                  break;
                }
                k++;
              }
              continue;
            }
            if (c === '(') depth++;
            else if (c === ')') {
              depth--;
              if (depth === 0) {
                k++;
                break;
              }
            }
            k++;
          }
          if (depth === 0) {
            let m = k;
            while (m < n && /\s/.test(code[m])) m++;
            if (code[m] === '{') {
              out += code.slice(i, m + 1) + guardStmt;
              i = m + 1;
              continue;
            }
          }
        }
      }
    } else if (prevOk && code.startsWith('do', i)) {
      const afterKw = i + 2;
      if (afterKw < n && !isIdentChar(code[afterKw])) {
        let j = afterKw;
        while (j < n && /\s/.test(code[j])) j++;
        if (code[j] === '{') {
          out += code.slice(i, j + 1) + guardStmt;
          i = j + 1;
          continue;
        }
      }
    }

    out += ch;
    i++;
  }

  return out;
}

function applyInputOverrides(
  rawCode: string,
  overrides: Record<string, unknown>
): string {
  let modified = rawCode;
  for (const [name, value] of Object.entries(overrides)) {
    const serialized = JSON.stringify(value);
    const declRegex = new RegExp(
      `(^|[;\\n])(\\s*)(?:let|const|var)\\s+${name}\\s*=\\s*`,
      'm'
    );
    const match = declRegex.exec(modified);
    if (match) {
      const startReplace = match.index + match[1].length + match[2].length;
      let idx = match.index + match[0].length;
      let depth = 0;
      while (idx < modified.length) {
        const c = modified[idx];
        if (c === '"' || c === "'" || c === '`') {
          const q = c;
          idx++;
          while (idx < modified.length) {
            if (modified[idx] === '\\') {
              idx += 2;
              continue;
            }
            if (modified[idx] === q) {
              idx++;
              break;
            }
            idx++;
          }
          continue;
        }
        if (c === '[' || c === '{' || c === '(') {
          depth++;
        } else if (c === ']' || c === '}' || c === ')') {
          depth = Math.max(0, depth - 1);
        } else if (depth === 0 && (c === ';' || c === '\n')) {
          if (c === ';') idx++;
          break;
        }
        idx++;
      }
      modified =
        modified.slice(0, startReplace) +
        `let ${name} = ${serialized};` +
        modified.slice(idx);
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

  if (FORBIDDEN_PATTERN.test(stripCommentsAndStrings(code))) {
    return {
      ok: false,
      passedAll: false,
      error:
        'Instrução não permitida no laboratório. Use apenas variáveis, objetos, vetores, funções, condicionais if/else, console.log e laços for/while.',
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
