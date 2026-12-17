import {
  CodeChallengeConfig,
  CurriculumPhase,
  JourneyProgressState,
  PerformanceSummaryData,
} from '../types/curriculum';
import { LEVELS } from './levels';

/**
 * ============================================================================
 * ARQUITETURA MODULAR DE FASES DIÁRIAS (ESTRUTURA ESCALÁVEL)
 * ----------------------------------------------------------------------------
 * Para adicionar uma nova fase amanhã (ex.: Fase 3 - Condicionais if/else),
 * basta:
 *   1. Criar o array de desafios `CODE_CHALLENGES_FASE_X: CodeChallengeConfig[]`
 *   2. Adicionar um novo objeto `CurriculumPhase` em `CURRICULUM_PHASES`
 *      com `availability: 'AVAILABLE'`.
 * O Mapa de Navegação, o Laboratório de Código, o contador de evolução/dicas
 * e o Card de Resumo Final reconhecem novas fases automaticamente.
 * ============================================================================
 */

export const VARIABLE_CHALLENGES: CodeChallengeConfig[] = [
  {
    id: 'var-1-ficha-robo',
    phaseId: 'phase-1',
    order: 1,
    title: 'Ficha de Inicialização',
    concept: 'const, let e Tipos Básicos',
    prompt:
      'Para ligar o núcleo do robô, declare uma constante string chamada `nomeRobo` (não vazia), uma variável numérica `energia` igual a 100 e uma booleana `ativo` igual a true.',
    objectiveSummary:
      'Declare `nomeRobo` (string), `energia = 100` (number) e `ativo = true` (boolean).',
    starterCode: `// Declare as 3 variáveis de inicialização abaixo:
const nomeRobo = "Atlas";
let energia = 0;
let ativo = false;`,
    solutionExample: `const nomeRobo = "Atlas";
let energia = 100;
let ativo = true;`,
    quickHelpers: [
      { label: 'const texto', snippet: 'const nomeRobo = "Atlas";' },
      { label: 'let número', snippet: 'let energia = 100;' },
      { label: 'let booleano', snippet: 'let ativo = true;' },
    ],
    hints: [
      'Use `const` para valores que não mudam (como `nomeRobo`) e `let` para valores que podem mudar durante a missão.',
      'Textos (`string`) ficam entre aspas: `"Atlas"`. Números (`number`) não usam aspas: `100`. Booleanos (`boolean`) são `true` ou `false`.',
      'Ajuste as linhas iniciais para: `let energia = 100;` e `let ativo = true;`.',
    ],
    checks: [
      {
        id: 'nome-const-string',
        label: '`nomeRobo` declarado como `const` do tipo `string`',
        verify: ({ variables }) => {
          const v = variables.nomeRobo;
          const passed =
            Boolean(v) &&
            v.declaration === 'const' &&
            v.type === 'string' &&
            String(v.value).trim().length > 0;
          return {
            passed,
            detail: v
              ? `Atual: ${v.declaration} (${v.type}) = ${v.formattedValue}`
              : 'Variável `nomeRobo` não encontrada.',
          };
        },
      },
      {
        id: 'energia-number',
        label: '`energia` igual a `100` do tipo `number`',
        verify: ({ variables }) => {
          const v = variables.energia;
          const passed = Boolean(v) && v.type === 'number' && v.value === 100;
          return {
            passed,
            detail: v
              ? `Atual: ${v.formattedValue} (${v.type})`
              : 'Variável `energia` não encontrada.',
          };
        },
      },
      {
        id: 'ativo-boolean',
        label: '`ativo` igual a `true` do tipo `boolean`',
        verify: ({ variables }) => {
          const v = variables.ativo;
          const passed = Boolean(v) && v.type === 'boolean' && v.value === true;
          return {
            passed,
            detail: v
              ? `Atual: ${v.formattedValue} (${v.type})`
              : 'Variável `ativo` não encontrada.',
          };
        },
      },
    ],
  },
  {
    id: 'var-2-recarga',
    phaseId: 'phase-1',
    order: 2,
    title: 'Reatribuição e Recarga',
    concept: 'Manipulação de Variáveis (let)',
    prompt:
      'O robô começa com `let bateria = 40;`. Atualize o valor de `bateria` somando `60` para atingir `100`, e atualize `modoTurbo` para `true`.',
    objectiveSummary:
      'Inicie `bateria = 40`, manipule somando `+ 60` para chegar a `100` e defina `modoTurbo = true`.',
    starterCode: `let bateria = 40;
// Reatribua bateria somando 60 abaixo:

let modoTurbo = false;`,
    solutionExample: `let bateria = 40;
bateria = bateria + 60;
let modoTurbo = true;`,
    quickHelpers: [
      { label: 'bateria = bateria + 60;', snippet: 'bateria = bateria + 60;' },
      { label: 'bateria += 60;', snippet: 'bateria += 60;' },
      { label: 'modoTurbo = true;', snippet: 'modoTurbo = true;' },
    ],
    hints: [
      'Variáveis declaradas com `let` podem receber um novo valor sem repetir a palavra `let`.',
      'Escreva `bateria = bateria + 60;` (ou `bateria += 60;`) na linha abaixo da declaração para somar `60` ao valor `40`.',
      'Altere a última linha de `false` para `true` (`let modoTurbo = true;`), evitando declarar `let modoTurbo` duas vezes.',
    ],
    checks: [
      {
        id: 'bateria-let-100',
        label: '`bateria` declarada com `let` e atualizada para `100`',
        verify: ({ variables, code }) => {
          const v = variables.bateria;
          const reassigned =
            /bateria\s*=\s*bateria\s*\+|bateria\s*\+=\s*/.test(code);
          const passed =
            Boolean(v) &&
            v.declaration === 'let' &&
            v.type === 'number' &&
            v.value === 100 &&
            reassigned;
          return {
            passed,
            detail: !reassigned
              ? 'Use uma expressão de reatribuição (`bateria = bateria + 60` ou `bateria += 60`).'
              : v
                ? `Valor final: ${v.formattedValue}`
                : 'Variável `bateria` não encontrada.',
          };
        },
      },
      {
        id: 'turbo-true',
        label: '`modoTurbo` igual a `true` (`boolean`)',
        verify: ({ variables }) => {
          const v = variables.modoTurbo;
          const passed = Boolean(v) && v.type === 'boolean' && v.value === true;
          return {
            passed,
            detail: v
              ? `Atual: ${v.formattedValue} (${v.type})`
              : 'Variável `modoTurbo` não encontrada.',
          };
        },
      },
    ],
  },
  {
    id: 'var-3-etiqueta-missao',
    phaseId: 'phase-1',
    order: 3,
    title: 'Etiqueta do Setor',
    concept: 'Strings e Expressões Numéricas',
    prompt:
      'Monte o código de identificação juntando texto e número: defina `const setor = "Cryo";`, `const numero = 4;`, crie `const codigo` combinando os dois para resultar em `"Cryo-4"`, e calcule `let chipsRestantes = 5 - 2;`.',
    objectiveSummary:
      'Concatene `codigo` como `"Cryo-4"` e calcule `chipsRestantes = 3`.',
    starterCode: `const setor = "Cryo";
const numero = 4;
const codigo = setor; // Junte setor + "-" + numero
let chipsRestantes = 5;`,
    solutionExample: `const setor = "Cryo";
const numero = 4;
const codigo = setor + "-" + numero;
let chipsRestantes = 5 - 2;`,
    quickHelpers: [
      { label: 'setor + "-" + numero', snippet: 'setor + "-" + numero' },
      { label: 'Template string', snippet: '`${setor}-${numero}`' },
      { label: 'chipsRestantes = 5 - 2;', snippet: 'chipsRestantes = 5 - 2;' },
    ],
    hints: [
      'Em vez de digitar `"Cryo-4"` direto, a verificação confere se você usou as variáveis `setor` e `numero` para montar `codigo`.',
      'Para unir texto e número com um traço no meio, troque `setor` por `setor + "-" + numero` ou use o atalho "Template string" acima.',
      'Na última linha, altere `5` para a expressão `5 - 2` (`let chipsRestantes = 5 - 2;`), resultando em `3`.',
    ],
    checks: [
      {
        id: 'codigo-concat',
        label: '`codigo` formado dinamicamente resultando em `"Cryo-4"`',
        verify: ({ variables, code }) => {
          const v = variables.codigo;
          const usesDynamic = /setor/.test(code) && /numero/.test(code);
          const passed =
            Boolean(v) &&
            v.type === 'string' &&
            v.value === 'Cryo-4' &&
            usesDynamic;
          return {
            passed,
            detail: !usesDynamic
              ? 'Combine as variáveis `setor` e `numero` para gerar `codigo`.'
              : v
                ? `Atual: ${v.formattedValue}`
                : 'Variável `codigo` não encontrada.',
          };
        },
      },
      {
        id: 'chips-restantes',
        label: '`chipsRestantes` igual a `3` (`number`)',
        verify: ({ variables }) => {
          const v = variables.chipsRestantes;
          const passed = Boolean(v) && v.type === 'number' && v.value === 3;
          return {
            passed,
            detail: v
              ? `Atual: ${v.formattedValue}`
              : 'Variável `chipsRestantes` não encontrada.',
          };
        },
      },
    ],
  },
  {
    id: 'var-4-sensor-carga',
    phaseId: 'phase-1',
    order: 4,
    title: 'Sensor de Carga',
    concept: 'Constantes, Cálculo e Booleano',
    prompt:
      'Com `const capacidadeMax = 100;` e `let cargaAtual = 75;`, calcule `let restante = capacidadeMax - cargaAtual;` e defina `let pronto = restante <= 25;` para validar se o robô pode partir.',
    objectiveSummary:
      'Calcule `restante` (`25`) a partir das variáveis e derive `pronto` (`true`).',
    starterCode: `const capacidadeMax = 100;
let cargaAtual = 75;
let restante = 0;
let pronto = false;`,
    solutionExample: `const capacidadeMax = 100;
let cargaAtual = 75;
let restante = capacidadeMax - cargaAtual;
let pronto = restante <= 25;`,
    quickHelpers: [
      {
        label: 'restante = capacidadeMax - cargaAtual;',
        snippet: 'restante = capacidadeMax - cargaAtual;',
      },
      { label: 'pronto = restante <= 25;', snippet: 'pronto = restante <= 25;' },
    ],
    hints: [
      'Em vez de digitar `25` direto, faça a conta usando as variáveis: `capacidadeMax - cargaAtual`.',
      'Uma comparação como `restante <= 25` gera automaticamente um valor booleano (`true` ou `false`).',
      'Substitua as duas últimas linhas do código inicial por: `let restante = capacidadeMax - cargaAtual;` e `let pronto = restante <= 25;`.',
    ],
    checks: [
      {
        id: 'restante-calc',
        label: '`restante` calculado como `capacidadeMax - cargaAtual` (`25`)',
        verify: ({ variables, code }) => {
          const v = variables.restante;
          const usesFormula =
            /capacidadeMax\s*-\s*cargaAtual/.test(code);
          const passed =
            Boolean(v) &&
            v.type === 'number' &&
            v.value === 25 &&
            usesFormula;
          return {
            passed,
            detail: !usesFormula
              ? 'Use a expressão `capacidadeMax - cargaAtual` para calcular `restante`.'
              : v
                ? `Atual: ${v.formattedValue}`
                : 'Variável `restante` não encontrada.',
          };
        },
      },
      {
        id: 'pronto-bool',
        label: '`pronto` avaliado como `true` (`boolean`)',
        verify: ({ variables }) => {
          const v = variables.pronto;
          const passed = Boolean(v) && v.type === 'boolean' && v.value === true;
          return {
            passed,
            detail: v
              ? `Atual: ${v.formattedValue} (${v.type})`
              : 'Variável `pronto` não encontrada.',
          };
        },
      },
    ],
  },
];

export const LOOP_CODE_CHALLENGES: CodeChallengeConfig[] = [
  {
    id: 'loop-1-for-passos',
    phaseId: 'phase-2',
    order: 1,
    title: 'Marcha com Laço for',
    concept: 'Estrutura de Repetição for',
    prompt:
      'Use um laço `for` que repita 5 vezes para incrementar a variável `passos` de `0` até `5`, registrando o progresso sem escrever 5 linhas repetidas.',
    objectiveSummary:
      'Execute um laço `for` de 5 iterações para que `passos` chegue a `5`.',
    starterCode: `let passos = 0;

for (let i = 0; i < 1; i++) {
  passos = passos + 1;
}`,
    solutionExample: `let passos = 0;

for (let i = 0; i < 5; i++) {
  passos = passos + 1;
  console.log("Passo " + passos);
}`,
    quickHelpers: [
      {
        label: 'for (5×)',
        snippet: 'for (let i = 0; i < 5; i++) {\n  passos = passos + 1;\n}',
      },
      { label: 'passos++', snippet: 'passos++;' },
      { label: 'console.log', snippet: 'console.log("Passo", passos);' },
    ],
    hints: [
      'No cabeçalho do `for`, a condição `i < 1` faz o laço rodar apenas 1 vez. Troque `1` por `5` para repetir 5 vezes.',
      'Com `for (let i = 0; i < 5; i++)`, o bloco interno é repetido exatamente 5 vezes (para `i` = 0, 1, 2, 3 e 4).',
      'Dentro do bloco `for`, mantenha `passos = passos + 1;` (ou `passos++;`).',
    ],
    checks: [
      {
        id: 'uses-for',
        label: 'Utilizou estrutura `for` com pelo menos 5 iterações',
        verify: ({ code, iterationsExecuted }) => {
          const hasFor = /\bfor\s*\(/.test(code);
          const passed = hasFor && iterationsExecuted >= 5;
          return {
            passed,
            detail: `Iterações executadas: ${iterationsExecuted}`,
          };
        },
      },
      {
        id: 'passos-5',
        label: '`passos` igual a `5` ao final do laço',
        verify: ({ variables }) => {
          const v = variables.passos;
          const passed = Boolean(v) && v.type === 'number' && v.value === 5;
          return {
            passed,
            detail: v
              ? `Valor final de passos: ${v.formattedValue}`
              : 'Variável `passos` não encontrada.',
          };
        },
      },
    ],
  },
  {
    id: 'loop-2-for-chips',
    phaseId: 'phase-2',
    order: 2,
    title: 'Coleta Acumulada (for)',
    concept: 'Acumulador em Laço for',
    prompt:
      'Cada chip coletado vale `25` de energia. Use um laço `for` de 4 repetições para somar `25` a `energiaTotal` em cada ciclo até atingir `100` (e registre quantos chips foram coletados em `chipsColetados`).',
    objectiveSummary:
      'Com um laço `for` de 4 ciclos, acumule `energiaTotal = 100` e `chipsColetados = 4`.',
    starterCode: `let energiaTotal = 0;
let chipsColetados = 0;

for (let i = 0; i < 4; i++) {
  // Some 25 em energiaTotal e 1 em chipsColetados
}`,
    solutionExample: `let energiaTotal = 0;
let chipsColetados = 0;

for (let i = 0; i < 4; i++) {
  energiaTotal += 25;
  chipsColetados += 1;
}`,
    quickHelpers: [
      { label: 'energiaTotal += 25;', snippet: 'energiaTotal += 25;' },
      { label: 'chipsColetados += 1;', snippet: 'chipsColetados += 1;' },
    ],
    hints: [
      'O cabeçalho `for (let i = 0; i < 4; i++)` já executa 4 vezes.',
      'Dentro das chaves `{ ... }` do `for`, atualize as duas variáveis: `energiaTotal += 25;` e `chipsColetados += 1;`.',
      'Ao final das 4 voltas, `25 × 4` resultará em `100`!',
    ],
    checks: [
      {
        id: 'uses-for-4',
        label: 'Laço `for` executou 4 iterações',
        verify: ({ code, iterationsExecuted }) => {
          const hasFor = /\bfor\s*\(/.test(code);
          const passed = hasFor && iterationsExecuted === 4;
          return {
            passed,
            detail: `Iterações executadas: ${iterationsExecuted}`,
          };
        },
      },
      {
        id: 'energia-100',
        label: '`energiaTotal` acumulada igual a `100`',
        verify: ({ variables }) => {
          const v = variables.energiaTotal;
          const passed = Boolean(v) && v.type === 'number' && v.value === 100;
          return {
            passed,
            detail: v
              ? `Atual: ${v.formattedValue}`
              : 'Variável `energiaTotal` não encontrada.',
          };
        },
      },
      {
        id: 'chips-4',
        label: '`chipsColetados` igual a `4`',
        verify: ({ variables }) => {
          const v = variables.chipsColetados;
          const passed = Boolean(v) && v.type === 'number' && v.value === 4;
          return {
            passed,
            detail: v
              ? `Atual: ${v.formattedValue}`
              : 'Variável `chipsColetados` não encontrada.',
          };
        },
      },
    ],
  },
  {
    id: 'loop-3-while-recarga',
    phaseId: 'phase-2',
    order: 3,
    title: 'Recarga Condicional (while)',
    concept: 'Estrutura de Repetição while',
    prompt:
      'Quando não sabemos de antemão quantos ciclos faltam, usamos `while`. Inicie `let bateria = 20;` e `let ciclos = 0;`. Enquanto `bateria < 100`, some `20` na bateria e `1` em `ciclos`.',
    objectiveSummary:
      'Use `while (bateria < 100)` somando `+ 20` até `bateria = 100` e `ciclos = 4`.',
    starterCode: `let bateria = 20;
let ciclos = 0;

while (bateria < 100) {
  // Atualize bateria e ciclos para evitar loop infinito!
  break;
}`,
    solutionExample: `let bateria = 20;
let ciclos = 0;

while (bateria < 100) {
  bateria += 20;
  ciclos += 1;
}`,
    quickHelpers: [
      { label: 'bateria += 20;', snippet: 'bateria += 20;' },
      { label: 'ciclos += 1;', snippet: 'ciclos += 1;' },
    ],
    hints: [
      'Remova o `break;` de segurança e atualize `bateria` dentro do `while` para que a condição `bateria < 100` eventualmente se torne falsa.',
      'Escreva `bateria = bateria + 20;` e `ciclos = ciclos + 1;` dentro do bloco `while`.',
      'Partindo de 20 e somando 20 por vez: 40 (1), 60 (2), 80 (3), 100 (4) — exatamente 4 ciclos!',
    ],
    checks: [
      {
        id: 'uses-while',
        label: 'Utilizou laço `while` com condição de parada válida',
        verify: ({ code, iterationsExecuted }) => {
          const hasWhile = /\bwhile\s*\(/.test(code);
          const passed = hasWhile && iterationsExecuted === 4;
          return {
            passed,
            detail: hasWhile
              ? `Iterações executadas: ${iterationsExecuted}`
              : 'Use a estrutura `while (...) { ... }`.',
          };
        },
      },
      {
        id: 'bateria-cheia',
        label: '`bateria` atingiu `100`',
        verify: ({ variables }) => {
          const v = variables.bateria;
          const passed = Boolean(v) && v.type === 'number' && v.value === 100;
          return {
            passed,
            detail: v
              ? `Atual: ${v.formattedValue}`
              : 'Variável `bateria` não encontrada.',
          };
        },
      },
      {
        id: 'ciclos-4',
        label: '`ciclos` contou `4` repetições',
        verify: ({ variables }) => {
          const v = variables.ciclos;
          const passed = Boolean(v) && v.type === 'number' && v.value === 4;
          return {
            passed,
            detail: v
              ? `Atual: ${v.formattedValue}`
              : 'Variável `ciclos` não encontrada.',
          };
        },
      },
    ],
  },
];

export const CONDITIONAL_CHALLENGES: CodeChallengeConfig[] = [
  {
    id: 'cond-1-desvio-obstaculo',
    phaseId: 'phase-3',
    order: 1,
    title: 'Sensor de Obstáculo (if / else)',
    concept: 'Lógica Condicional Binária',
    prompt:
      'O sensor frontal informa `let obstaculo = true;` (o sistema testará sua lógica com `true` e `false`). Use `if / else` para definir `acao` como `"pular"` quando houver obstáculo e `"avancar"` quando o caminho estiver livre.',
    objectiveSummary:
      'Defina `acao = "pular"` se `obstaculo` for verdadeiro, senão `"avancar"`.',
    starterCode: `let obstaculo = true;
let acao = "";

// Escreva um bloco if / else usando obstaculo:
if (obstaculo === true) {
  acao = "";
} else {
  acao = "";
}`,
    solutionExample: `let obstaculo = true;
let acao = "";

if (obstaculo === true) {
  acao = "pular";
} else {
  acao = "avancar";
}`,
    quickHelpers: [
      {
        label: 'if (obstaculo) { ... }',
        snippet:
          'if (obstaculo === true) {\n  acao = "pular";\n} else {\n  acao = "avancar";\n}',
      },
      { label: 'acao = "pular";', snippet: 'acao = "pular";' },
      { label: 'acao = "avancar";', snippet: 'acao = "avancar";' },
    ],
    hints: [
      'Em Pensamento Computacional, um desvio condicional avalia uma condição booleana (`true` ou `false`) para escolher um caminho.',
      'No bloco `if (obstaculo === true)`, atribua `acao = "pular";`. No bloco `else`, atribua `acao = "avancar";`.',
      'Escreva `"avancar"` sem cedilha (`c`) e não fixe o valor fora do `if` — o teste executa seu código duas vezes (`true` e `false`).',
    ],
    checks: [
      {
        id: 'uses-if-else',
        label: 'Utilizou estrutura condicional `if` e `else`',
        verify: ({ code }) => {
          const passed = /\bif\s*\(/.test(code) && /\belse\b/.test(code);
          return {
            passed,
            detail: passed
              ? 'Estrutura if / else detectada.'
              : 'Use os dois ramos `if (...) { ... } else { ... }`.',
          };
        },
      },
      {
        id: 'caso-obstaculo-true',
        label: 'Quando `obstaculo = true`, `acao` resulta em `"pular"`',
        verify: ({ runWithInputs }) => {
          const sim = runWithInputs({ obstaculo: true });
          const v = sim.variables.acao;
          const passed = !sim.error && Boolean(v) && v.value === 'pular';
          return {
            passed,
            detail: sim.error
              ? sim.error
              : v
                ? `Resultado: ${v.formattedValue}`
                : 'Variável `acao` não encontrada.',
          };
        },
      },
      {
        id: 'caso-obstaculo-false',
        label: 'Quando `obstaculo = false`, `acao` resulta em `"avancar"`',
        verify: ({ runWithInputs }) => {
          const sim = runWithInputs({ obstaculo: false });
          const v = sim.variables.acao;
          const passed = !sim.error && Boolean(v) && v.value === 'avancar';
          return {
            passed,
            detail: sim.error
              ? sim.error
              : v
                ? `Resultado: ${v.formattedValue}`
                : 'Variável `acao` não encontrada.',
          };
        },
      },
    ],
  },
  {
    id: 'cond-2-nivel-bateria',
    phaseId: 'phase-3',
    order: 2,
    title: 'Classificador de Energia (else if)',
    concept: 'Decomposição em Faixas de Decisão',
    prompt:
      'Decomponha o nível de `energia` em 3 faixas: se `energia >= 70`, `status` deve ser `"otima"`; senão se `energia >= 30`, `"atencao"`; senão, `"critica"`. Sua lógica será testada com valores altos, médios e baixos.',
    objectiveSummary:
      'Classifique `status` em `"otima"` (>=70), `"atencao"` (>=30) ou `"critica"` (<30).',
    starterCode: `let energia = 45;
let status = "";

if (energia >= 70) {
  status = "otima";
} else if (energia >= 30) {
  // Defina status para atenção
} else {
  // Defina status para crítica
}`,
    solutionExample: `let energia = 45;
let status = "";

if (energia >= 70) {
  status = "otima";
} else if (energia >= 30) {
  status = "atencao";
} else {
  status = "critica";
}`,
    quickHelpers: [
      { label: 'status = "atencao";', snippet: 'status = "atencao";' },
      { label: 'status = "critica";', snippet: 'status = "critica";' },
      {
        label: 'else if (energia >= 30)',
        snippet: 'else if (energia >= 30) {\n  status = "atencao";\n}',
      },
    ],
    hints: [
      'A ordem das condições importa: primeiro testamos o limite maior (`>= 70`), depois o intermediário (`>= 30`) e por fim o `else`.',
      'Dentro do `else if (energia >= 30)`, escreva `status = "atencao";` (sem acento nem cedilha).',
      'Dentro do `else` final, escreva `status = "critica";` (também sem acento, exatamente como pedido).',
    ],
    checks: [
      {
        id: 'energia-alta',
        label: 'Para `energia = 85`, `status` resulta em `"otima"`',
        verify: ({ runWithInputs }) => {
          const sim = runWithInputs({ energia: 85 });
          const v = sim.variables.status;
          const passed = !sim.error && Boolean(v) && v.value === 'otima';
          return {
            passed,
            detail: v ? `Resultado: ${v.formattedValue}` : 'Sem valor em `status`.',
          };
        },
      },
      {
        id: 'energia-media',
        label: 'Para `energia = 45`, `status` resulta em `"atencao"`',
        verify: ({ runWithInputs }) => {
          const sim = runWithInputs({ energia: 45 });
          const v = sim.variables.status;
          const passed = !sim.error && Boolean(v) && v.value === 'atencao';
          return {
            passed,
            detail: v ? `Resultado: ${v.formattedValue}` : 'Sem valor em `status`.',
          };
        },
      },
      {
        id: 'energia-baixa',
        label: 'Para `energia = 15`, `status` resulta em `"critica"`',
        verify: ({ runWithInputs }) => {
          const sim = runWithInputs({ energia: 15 });
          const v = sim.variables.status;
          const passed = !sim.error && Boolean(v) && v.value === 'critica';
          return {
            passed,
            detail: v ? `Resultado: ${v.formattedValue}` : 'Sem valor em `status`.',
          };
        },
      },
    ],
  },
  {
    id: 'cond-3-portal-seguro',
    phaseId: 'phase-3',
    order: 3,
    title: 'Portão Lógico com Operador E (&&)',
    concept: 'Álgebra Booleana (&&)',
    prompt:
      'O portal só libera passagem quando DUAS condições acontecem ao mesmo tempo: `chips >= 3` E (`&&`) `temChave === true`. Defina `portalAberto = true` apenas quando ambas forem verdadeiras.',
    objectiveSummary:
      'Use `&&` para abrir `portalAberto` somente com `chips >= 3` e `temChave === true`.',
    starterCode: `let chips = 3;
let temChave = true;
let portalAberto = false;

if (chips >= 3) {
  portalAberto = true;
} else {
  portalAberto = false;
}`,
    solutionExample: `let chips = 3;
let temChave = true;
let portalAberto = false;

if (chips >= 3 && temChave === true) {
  portalAberto = true;
} else {
  portalAberto = false;
}`,
    quickHelpers: [
      {
        label: 'chips >= 3 && temChave === true',
        snippet: 'chips >= 3 && temChave === true',
      },
      { label: 'portalAberto = true;', snippet: 'portalAberto = true;' },
      { label: 'portalAberto = false;', snippet: 'portalAberto = false;' },
    ],
    hints: [
      'O operador `&&` significa "E": o resultado só é verdadeiro se os dois lados forem verdadeiros.',
      'Substitua `if (chips >= 3)` por `if (chips >= 3 && temChave === true)`.',
      'Garanta que no `else` a variável `portalAberto` receba `false`.',
    ],
    checks: [
      {
        id: 'uses-and',
        label: 'Utilizou o operador lógico `&&` na condição',
        verify: ({ code }) => {
          const passed = /&&/.test(code);
          return {
            passed,
            detail: passed ? 'Operador && detectado.' : 'Combine as duas regras com `&&`.',
          };
        },
      },
      {
        id: 'portal-abre-ok',
        label: 'Com `chips = 3` e `temChave = true`, `portalAberto` é `true`',
        verify: ({ runWithInputs }) => {
          const sim = runWithInputs({ chips: 3, temChave: true });
          const v = sim.variables.portalAberto;
          const passed = !sim.error && Boolean(v) && v.value === true;
          return {
            passed,
            detail: v ? `Resultado: ${v.formattedValue}` : 'Sem valor em `portalAberto`.',
          };
        },
      },
      {
        id: 'portal-bloqueia-sem-chave',
        label: 'Com `chips = 3` e `temChave = false`, `portalAberto` é `false`',
        verify: ({ runWithInputs }) => {
          const sim = runWithInputs({ chips: 3, temChave: false });
          const v = sim.variables.portalAberto;
          const passed = !sim.error && Boolean(v) && v.value === false;
          return {
            passed,
            detail: v ? `Resultado: ${v.formattedValue}` : 'Sem valor em `portalAberto`.',
          };
        },
      },
      {
        id: 'portal-bloqueia-poucos-chips',
        label: 'Com `chips = 2` e `temChave = true`, `portalAberto` é `false`',
        verify: ({ runWithInputs }) => {
          const sim = runWithInputs({ chips: 2, temChave: true });
          const v = sim.variables.portalAberto;
          const passed = !sim.error && Boolean(v) && v.value === false;
          return {
            passed,
            detail: v ? `Resultado: ${v.formattedValue}` : 'Sem valor em `portalAberto`.',
          };
        },
      },
    ],
  },
  {
    id: 'cond-4-roteamento-inteligente',
    phaseId: 'phase-3',
    order: 4,
    title: 'Roteamento Inteligente (|| e else if)',
    concept: 'Decomposição Algorítmica Completa',
    prompt:
      'Monte o cérebro de decisão do robô usando `||` (OU): se `bateria < 20 || modoSeguro === true`, defina `comando = "recarregar"`; senão se `laserFrente === true`, defina `comando = "pular"`; senão, `comando = "avancar"`.',
    objectiveSummary:
      'Combine `||` e `else if` para escolher entre `"recarregar"`, `"pular"` e `"avancar"`.',
    starterCode: `let bateria = 60;
let laserFrente = true;
let modoSeguro = false;
let comando = "";

// Implemente a árvore de decisão lógica abaixo:
`,
    solutionExample: `let bateria = 60;
let laserFrente = true;
let modoSeguro = false;
let comando = "";

if (bateria < 20 || modoSeguro === true) {
  comando = "recarregar";
} else if (laserFrente === true) {
  comando = "pular";
} else {
  comando = "avancar";
}`,
    quickHelpers: [
      {
        label: 'if (bateria < 20 || modoSeguro)',
        snippet:
          'if (bateria < 20 || modoSeguro === true) {\n  comando = "recarregar";\n}',
      },
      {
        label: 'else if (laserFrente)',
        snippet: 'else if (laserFrente === true) {\n  comando = "pular";\n}',
      },
      {
        label: 'else avancar',
        snippet: 'else {\n  comando = "avancar";\n}',
      },
    ],
    hints: [
      'O operador `||` significa "OU": basta que UMA das condições (`bateria < 20` ou `modoSeguro === true`) seja verdadeira para entrar no primeiro `if` e definir `comando = "recarregar";`.',
      'Use `else if (laserFrente === true)` como segunda prioridade para definir `comando = "pular";`.',
      'Se nenhuma das anteriores for verdadeira, o `else` final define `comando = "avancar";` (escrito sem cedilha).',
    ],
    checks: [
      {
        id: 'uses-or',
        label: 'Utilizou o operador lógico `||` (OU)',
        verify: ({ code }) => {
          const passed = /\|\|/.test(code);
          return {
            passed,
            detail: passed ? 'Operador || detectado.' : 'Use `||` na primeira regra.',
          };
        },
      },
      {
        id: 'recarregar-bateria-baixa',
        label: 'Bateria baixa (`10`) escolhe `"recarregar"`',
        verify: ({ runWithInputs }) => {
          const sim = runWithInputs({
            bateria: 10,
            laserFrente: true,
            modoSeguro: false,
          });
          const v = sim.variables.comando;
          const passed = !sim.error && Boolean(v) && v.value === 'recarregar';
          return {
            passed,
            detail: v ? `Resultado: ${v.formattedValue}` : 'Sem valor em `comando`.',
          };
        },
      },
      {
        id: 'recarregar-modo-seguro',
        label: '`modoSeguro = true` também escolhe `"recarregar"`',
        verify: ({ runWithInputs }) => {
          const sim = runWithInputs({
            bateria: 80,
            laserFrente: false,
            modoSeguro: true,
          });
          const v = sim.variables.comando;
          const passed = !sim.error && Boolean(v) && v.value === 'recarregar';
          return {
            passed,
            detail: v ? `Resultado: ${v.formattedValue}` : 'Sem valor em `comando`.',
          };
        },
      },
      {
        id: 'pular-laser',
        label: 'Bateria boa + `laserFrente = true` escolhe `"pular"`',
        verify: ({ runWithInputs }) => {
          const sim = runWithInputs({
            bateria: 60,
            laserFrente: true,
            modoSeguro: false,
          });
          const v = sim.variables.comando;
          const passed = !sim.error && Boolean(v) && v.value === 'pular';
          return {
            passed,
            detail: v ? `Resultado: ${v.formattedValue}` : 'Sem valor em `comando`.',
          };
        },
      },
      {
        id: 'avancar-livre',
        label: 'Caminho livre + bateria boa escolhe `"avancar"`',
        verify: ({ runWithInputs }) => {
          const sim = runWithInputs({
            bateria: 60,
            laserFrente: false,
            modoSeguro: false,
          });
          const v = sim.variables.comando;
          const passed = !sim.error && Boolean(v) && v.value === 'avancar';
          return {
            passed,
            detail: v ? `Resultado: ${v.formattedValue}` : 'Sem valor em `comando`.',
          };
        },
      },
    ],
  },
];

export const FUNCTION_CHALLENGES: CodeChallengeConfig[] = [
  {
    id: 'fn-1-dobrar-energia',
    phaseId: 'phase-4',
    order: 1,
    title: 'Sub-rotina de Amplificação',
    concept: 'Função, Parâmetro e return',
    prompt:
      'Modularize o cálculo de energia criando a função `function dobrarEnergia(atual) { ... }` que recebe o parâmetro `atual` e devolve (`return`) o dobro desse valor (`atual * 2`).',
    objectiveSummary:
      'Declare `dobrarEnergia(atual)` retornando `atual * 2` para qualquer entrada.',
    starterCode: `function dobrarEnergia(atual) {
  // Retorne o dobro do parâmetro atual:
  return 0;
}`,
    solutionExample: `function dobrarEnergia(atual) {
  return atual * 2;
}`,
    quickHelpers: [
      { label: 'return atual * 2;', snippet: 'return atual * 2;' },
      {
        label: 'function dobrarEnergia(atual)',
        snippet: 'function dobrarEnergia(atual) {\n  return atual * 2;\n}',
      },
    ],
    hints: [
      'Em vez de calcular para um único número fixo, um parâmetro (`atual`) funciona como uma entrada genérica reutilizável.',
      'Use a palavra-chave `return` para devolver o resultado para quem chamou a função: `return atual * 2;`.',
      'Não escreva um número fixo como `return 30;` — o sistema testará sua função com 15, 50 e 0.',
    ],
    checks: [
      {
        id: 'fn-declared',
        label: 'Função `dobrarEnergia` declarada corretamente',
        verify: ({ variables }) => {
          const v = variables.dobrarEnergia;
          const passed = Boolean(v) && v.type === 'function';
          return {
            passed,
            detail: passed
              ? 'Função reconhecida em memória.'
              : 'Declare `function dobrarEnergia(atual) { ... }`.',
          };
        },
      },
      {
        id: 'dobrar-15',
        label: '`dobrarEnergia(15)` retorna `30`',
        verify: ({ callFunction }) => {
          const res = callFunction('dobrarEnergia', 15);
          const passed = res.ok && res.returnValue === 30;
          return {
            passed,
            detail: res.error || `Retorno obtido: ${res.formattedReturn}`,
          };
        },
      },
      {
        id: 'dobrar-50-e-0',
        label: '`dobrarEnergia(50)` retorna `100` e `dobrarEnergia(0)` retorna `0`',
        verify: ({ callFunction }) => {
          const r50 = callFunction('dobrarEnergia', 50);
          const r0 = callFunction('dobrarEnergia', 0);
          const passed =
            r50.ok &&
            r50.returnValue === 100 &&
            r0.ok &&
            r0.returnValue === 0;
          return {
            passed,
            detail: `Para 50: ${r50.formattedReturn} · Para 0: ${r0.formattedReturn}`,
          };
        },
      },
    ],
  },
  {
    id: 'fn-2-custo-rota',
    phaseId: 'phase-4',
    order: 2,
    title: 'Cálculo de Custo com 2 Parâmetros',
    concept: 'Generalização Multi-Parâmetros',
    prompt:
      'Crie a função `function calcularCusto(passos, saltos) { ... }`. Cada passo consome `2` de bateria e cada salto consome `5`. Retorne o consumo total (`passos * 2 + saltos * 5`).',
    objectiveSummary:
      'Receba `(passos, saltos)` e retorne `passos * 2 + saltos * 5`.',
    starterCode: `function calcularCusto(passos, saltos) {
  // Calcule passos * 2 + saltos * 5 e retorne o total:
  
}`,
    solutionExample: `function calcularCusto(passos, saltos) {
  return passos * 2 + saltos * 5;
}`,
    quickHelpers: [
      {
        label: 'return passos * 2 + saltos * 5;',
        snippet: 'return passos * 2 + saltos * 5;',
      },
      {
        label: 'let total = ...',
        snippet: 'let total = passos * 2 + saltos * 5;\nreturn total;',
      },
    ],
    hints: [
      'Uma função pode receber vários parâmetros separados por vírgula: `(passos, saltos)`.',
      'Multiplique `passos` por `2`, multiplique `saltos` por `5`, some os dois e devolva com `return`.',
      'Exemplo de teste: para `3` passos e `2` saltos, `3 * 2 + 2 * 5` resulta em `16`.',
    ],
    checks: [
      {
        id: 'custo-3-2',
        label: '`calcularCusto(3, 2)` retorna `16`',
        verify: ({ callFunction }) => {
          const res = callFunction('calcularCusto', 3, 2);
          const passed = res.ok && res.returnValue === 16;
          return {
            passed,
            detail: res.error || `Retorno: ${res.formattedReturn}`,
          };
        },
      },
      {
        id: 'custo-5-0',
        label: '`calcularCusto(5, 0)` retorna `10`',
        verify: ({ callFunction }) => {
          const res = callFunction('calcularCusto', 5, 0);
          const passed = res.ok && res.returnValue === 10;
          return {
            passed,
            detail: res.error || `Retorno: ${res.formattedReturn}`,
          };
        },
      },
      {
        id: 'custo-0-4',
        label: '`calcularCusto(0, 4)` retorna `20`',
        verify: ({ callFunction }) => {
          const res = callFunction('calcularCusto', 0, 4);
          const passed = res.ok && res.returnValue === 20;
          return {
            passed,
            detail: res.error || `Retorno: ${res.formattedReturn}`,
          };
        },
      },
    ],
  },
  {
    id: 'fn-3-predicado-logico',
    phaseId: 'phase-4',
    order: 3,
    title: 'Função Predicado (Retorno Booleano)',
    concept: 'Encapsulamento de Regra Lógica',
    prompt:
      'Encapsule a decisão de segurança em uma função booleana: `function podeAvancar(bateria, caminhoLivre) { ... }` deve retornar `true` apenas quando `bateria >= 25` E `caminhoLivre === true`, e `false` nos demais casos.',
    objectiveSummary:
      'Retorne `true` se `bateria >= 25 && caminhoLivre === true`, senão `false`.',
    starterCode: `function podeAvancar(bateria, caminhoLivre) {
  // Retorne true ou false conforme as duas condições:
  return false;
}`,
    solutionExample: `function podeAvancar(bateria, caminhoLivre) {
  return bateria >= 25 && caminhoLivre === true;
}`,
    quickHelpers: [
      {
        label: 'return bateria >= 25 && caminhoLivre === true;',
        snippet: 'return bateria >= 25 && caminhoLivre === true;',
      },
      {
        label: 'if (...) return true;',
        snippet:
          'if (bateria >= 25 && caminhoLivre === true) {\n  return true;\n}\nreturn false;',
      },
    ],
    hints: [
      'Funções predicado respondem "sim" (`true`) ou "não" (`false`) para uma pergunta lógica reutilizável.',
      'Você pode usar um `if (bateria >= 25 && caminhoLivre === true) { return true; } else { return false; }` ou retornar direto a expressão booleana.',
      'Teste mental: `(50, true)` deve dar `true`, mas `(10, true)` e `(50, false)` devem dar `false`.',
    ],
    checks: [
      {
        id: 'pode-50-true',
        label: '`podeAvancar(50, true)` retorna `true`',
        verify: ({ callFunction }) => {
          const res = callFunction('podeAvancar', 50, true);
          const passed = res.ok && res.returnValue === true;
          return {
            passed,
            detail: res.error || `Retorno: ${res.formattedReturn}`,
          };
        },
      },
      {
        id: 'pode-10-true',
        label: '`podeAvancar(10, true)` retorna `false` (bateria insuficiente)',
        verify: ({ callFunction }) => {
          const res = callFunction('podeAvancar', 10, true);
          const passed = res.ok && res.returnValue === false;
          return {
            passed,
            detail: res.error || `Retorno: ${res.formattedReturn}`,
          };
        },
      },
      {
        id: 'pode-50-false',
        label: '`podeAvancar(50, false)` retorna `false` (caminho bloqueado)',
        verify: ({ callFunction }) => {
          const res = callFunction('podeAvancar', 50, false);
          const passed = res.ok && res.returnValue === false;
          return {
            passed,
            detail: res.error || `Retorno: ${res.formattedReturn}`,
          };
        },
      },
    ],
  },
  {
    id: 'fn-4-composicao-modular',
    phaseId: 'phase-4',
    order: 4,
    title: 'Composição de Funções (Reuso)',
    concept: 'Modularização Composta',
    prompt:
      'A função `pontosPorChip(qtd)` já calcula `qtd * 100`. Crie uma segunda função `function pontuacaoTotal(chips, bonus) { ... }` que **chame** `pontosPorChip(chips)` dentro dela e some `bonus` ao resultado retornado.',
    objectiveSummary:
      'Implemente `pontuacaoTotal(chips, bonus)` reutilizando `pontosPorChip(chips) + bonus`.',
    starterCode: `function pontosPorChip(qtd) {
  return qtd * 100;
}

function pontuacaoTotal(chips, bonus) {
  // Chame pontosPorChip(chips) e some bonus:
  return 0;
}`,
    solutionExample: `function pontosPorChip(qtd) {
  return qtd * 100;
}

function pontuacaoTotal(chips, bonus) {
  return pontosPorChip(chips) + bonus;
}`,
    quickHelpers: [
      {
        label: 'pontosPorChip(chips) + bonus',
        snippet: 'return pontosPorChip(chips) + bonus;',
      },
      {
        label: 'let base = pontosPorChip(chips);',
        snippet: 'let base = pontosPorChip(chips);\nreturn base + bonus;',
      },
    ],
    hints: [
      'A grande vantagem de modularizar em funções é poder chamar uma função já pronta dentro de outra!',
      'Dentro de `pontuacaoTotal(chips, bonus)`, substitua `return 0;` por `return pontosPorChip(chips) + bonus;`.',
      'Não multiplique por `100` manualmente dentro de `pontuacaoTotal` — reutilize `pontosPorChip(chips)`.',
    ],
    checks: [
      {
        id: 'reuses-pontos-por-chip',
        label: '`pontuacaoTotal` chama a função `pontosPorChip(...)`',
        verify: ({ code }) => {
          const bodyMatch = code.match(
            /function\s+pontuacaoTotal[\s\S]*$/
          );
          const passed = Boolean(
            bodyMatch && /pontosPorChip\s*\(/.test(bodyMatch[0])
          );
          return {
            passed,
            detail: passed
              ? 'Chamada modular detectada.'
              : 'Reutilize `pontosPorChip(chips)` dentro de `pontuacaoTotal`.',
          };
        },
      },
      {
        id: 'total-3-50',
        label: '`pontuacaoTotal(3, 50)` retorna `350`',
        verify: ({ callFunction }) => {
          const res = callFunction('pontuacaoTotal', 3, 50);
          const passed = res.ok && res.returnValue === 350;
          return {
            passed,
            detail: res.error || `Retorno: ${res.formattedReturn}`,
          };
        },
      },
      {
        id: 'total-0-20',
        label: '`pontuacaoTotal(0, 20)` retorna `20`',
        verify: ({ callFunction }) => {
          const res = callFunction('pontuacaoTotal', 0, 20);
          const passed = res.ok && res.returnValue === 20;
          return {
            passed,
            detail: res.error || `Retorno: ${res.formattedReturn}`,
          };
        },
      },
    ],
  },
];

export const ARRAY_CHALLENGES: CodeChallengeConfig[] = [
  {
    id: 'arr-1-indices-tamanho',
    phaseId: 'phase-5',
    order: 1,
    title: 'Vetor, Índices e Tamanho',
    concept: 'Listas Indexadas (Array)',
    prompt:
      'Organize os setores em um vetor `const setores = ["Lab", "Cryo", "Reator"];`. Em seguida, guarde o primeiro item (`setores[0]`) em `const primeiroSetor`, o último (`setores[2]`) em `const ultimoSetor` e o tamanho da lista (`setores.length`) em `const totalSetores`.',
    objectiveSummary:
      'Use `setores[0]`, `setores[2]` e `setores.length` para ler dados da lista.',
    starterCode: `const setores = ["Lab", "Cryo", "Reator"];
const primeiroSetor = "";
const ultimoSetor = "";
const totalSetores = 0;`,
    solutionExample: `const setores = ["Lab", "Cryo", "Reator"];
const primeiroSetor = setores[0];
const ultimoSetor = setores[2];
const totalSetores = setores.length;`,
    quickHelpers: [
      { label: 'setores[0]', snippet: 'setores[0]' },
      { label: 'setores[2]', snippet: 'setores[2]' },
      { label: 'setores.length', snippet: 'setores.length' },
    ],
    hints: [
      'Em listas (`arrays`), a contagem das posições sempre começa no índice `0`: substitua `""` por `setores[0]` em `primeiroSetor`.',
      'Com 3 itens, os índices válidos são `0`, `1` e `2`. Portanto, o último item é `setores[2]` ("Reator").',
      'A propriedade `.length` retorna quantos elementos existem no vetor: substitua `0` por `setores.length` em `totalSetores`.',
    ],
    checks: [
      {
        id: 'setores-array',
        label: '`setores` declarado como lista (`array`) de 3 setores',
        verify: ({ variables }) => {
          const v = variables.setores;
          const passed =
            Boolean(v) &&
            v.type === 'array' &&
            Array.isArray(v.value) &&
            v.value.length === 3 &&
            v.value[0] === 'Lab' &&
            v.value[1] === 'Cryo' &&
            v.value[2] === 'Reator';
          return {
            passed,
            detail: v ? `Atual: ${v.formattedValue}` : 'Vetor `setores` não encontrado.',
          };
        },
      },
      {
        id: 'primeiro-e-ultimo',
        label: '`primeiroSetor` ("Lab") e `ultimoSetor` ("Reator") lidos por índice',
        verify: ({ variables, code }) => {
          const p = variables.primeiroSetor;
          const u = variables.ultimoSetor;
          const usesIndex =
            /setores\s*\[\s*0\s*\]/.test(code) &&
            (/setores\s*\[\s*2\s*\]/.test(code) ||
              /setores\s*\[\s*setores\.length\s*-\s*1\s*\]/.test(code));
          const passed =
            usesIndex &&
            Boolean(p) &&
            p.value === 'Lab' &&
            Boolean(u) &&
            u.value === 'Reator';
          return {
            passed,
            detail: !usesIndex
              ? 'Acesse via índice (`setores[0]` e `setores[2]`).'
              : `primeiro=${p?.formattedValue} · ultimo=${u?.formattedValue}`,
          };
        },
      },
      {
        id: 'total-setores',
        label: '`totalSetores` obtido via `setores.length` (`3`)',
        verify: ({ variables, code }) => {
          const t = variables.totalSetores;
          const usesLength = /setores\.length/.test(code);
          const passed = usesLength && Boolean(t) && t.value === 3;
          return {
            passed,
            detail: !usesLength
              ? 'Use `setores.length` em vez de número fixo.'
              : `Atual: ${t?.formattedValue}`,
          };
        },
      },
    ],
  },
  {
    id: 'arr-2-soma-energia',
    phaseId: 'phase-5',
    order: 2,
    title: 'Soma Acumulada em Vetor',
    concept: 'Iteração sobre Coleção (for + length)',
    prompt:
      'Dado `const chips = [15, 25, 40, 20];`, percorra toda a lista com um laço `for` (usando `i < chips.length`) e some cada item em `let energiaTotal = 0;`. O código será testado com listas de tamanhos diferentes.',
    objectiveSummary:
      'Percorra `chips` com `for (let i = 0; i < chips.length; i++)` acumulando em `energiaTotal`.',
    starterCode: `const chips = [15, 25, 40, 20];
let energiaTotal = 0;

for (let i = 0; i < chips.length; i++) {
  // Some chips[i] em energiaTotal:
  
}`,
    solutionExample: `const chips = [15, 25, 40, 20];
let energiaTotal = 0;

for (let i = 0; i < chips.length; i++) {
  energiaTotal += chips[i];
}`,
    quickHelpers: [
      { label: 'energiaTotal += chips[i];', snippet: 'energiaTotal += chips[i];' },
      {
        label: 'energiaTotal = energiaTotal + chips[i];',
        snippet: 'energiaTotal = energiaTotal + chips[i];',
      },
    ],
    hints: [
      'A variável `i` varia de `0` até `chips.length - 1`, funcionando como o índice de cada item sem depender de um tamanho fixo.',
      'A expressão `chips[i]` acessa o valor do chip na posição atual durante cada volta do laço.',
      'Mantenha `i < chips.length` no `for` (o teste usa listas de 3 e 4 itens) e escreva `energiaTotal += chips[i];` dentro das chaves.',
    ],
    checks: [
      {
        id: 'uses-for-length',
        label: 'Percorreu `chips` dinamicamente com `for` e `.length`',
        verify: ({ code }) => {
          const passed =
            /\bfor\s*\(/.test(code) && /chips\.length/.test(code);
          return {
            passed,
            detail: passed
              ? 'Laço baseado em chips.length detectado.'
              : 'Use `for (...; i < chips.length; ...)`.',
          };
        },
      },
      {
        id: 'soma-padrao-100',
        label: 'Para `[15, 25, 40, 20]`, `energiaTotal` resulta em `100`',
        verify: ({ runWithInputs }) => {
          const sim = runWithInputs({ chips: [15, 25, 40, 20] });
          const v = sim.variables.energiaTotal;
          const passed = !sim.error && Boolean(v) && v.value === 100;
          return {
            passed,
            detail: sim.error || `Total: ${v?.formattedValue}`,
          };
        },
      },
      {
        id: 'soma-dinamica-50',
        label: 'Para `[10, 10, 30]`, `energiaTotal` resulta em `50`',
        verify: ({ runWithInputs }) => {
          const sim = runWithInputs({ chips: [10, 10, 30] });
          const v = sim.variables.energiaTotal;
          const passed = !sim.error && Boolean(v) && v.value === 50;
          return {
            passed,
            detail: sim.error || `Total: ${v?.formattedValue}`,
          };
        },
      },
    ],
  },
  {
    id: 'arr-3-busca-maior',
    phaseId: 'phase-5',
    order: 3,
    title: 'Busca do Maior Valor',
    concept: 'Algoritmo de Busca em Vetor',
    prompt:
      'Dado o vetor `const leituras = [18, 42, 27, 65, 31];`, encontre automaticamente o maior valor percorrendo a lista com `for` e `if`, armazenando o resultado em `let maiorLeitura = leituras[0];`.',
    objectiveSummary:
      'Compare `leituras[i] > maiorLeitura` dentro do `for` e atualize `maiorLeitura`.',
    starterCode: `const leituras = [18, 42, 27, 65, 31];
let maiorLeitura = leituras[0];

for (let i = 0; i < leituras.length; i++) {
  // Se leituras[i] for maior que maiorLeitura, atualize maiorLeitura:
  
}`,
    solutionExample: `const leituras = [18, 42, 27, 65, 31];
let maiorLeitura = leituras[0];

for (let i = 0; i < leituras.length; i++) {
  if (leituras[i] > maiorLeitura) {
    maiorLeitura = leituras[i];
  }
}`,
    quickHelpers: [
      {
        label: 'if (leituras[i] > maiorLeitura)',
        snippet:
          'if (leituras[i] > maiorLeitura) {\n  maiorLeitura = leituras[i];\n}',
      },
    ],
    hints: [
      'Começamos assumindo que o primeiro item (`leituras[0]`) é o maior até encontrarmos outro maior.',
      'A cada passo do `for`, teste: `if (leituras[i] > maiorLeitura)`.',
      'Quando a condição for verdadeira, atualize: `maiorLeitura = leituras[i];`.',
    ],
    checks: [
      {
        id: 'uses-for-if',
        label: 'Combinou laço `for` e decisão `if` na busca',
        verify: ({ code }) => {
          const passed = /\bfor\s*\(/.test(code) && /\bif\s*\(/.test(code);
          return {
            passed,
            detail: passed
              ? 'Busca iterativa detectada.'
              : 'Use `for` com `if` para comparar cada leitura.',
          };
        },
      },
      {
        id: 'maior-65',
        label: 'Para `[18, 42, 27, 65, 31]`, `maiorLeitura` é `65`',
        verify: ({ runWithInputs }) => {
          const sim = runWithInputs({ leituras: [18, 42, 27, 65, 31] });
          const v = sim.variables.maiorLeitura;
          const passed = !sim.error && Boolean(v) && v.value === 65;
          return {
            passed,
            detail: sim.error || `Resultado: ${v?.formattedValue}`,
          };
        },
      },
      {
        id: 'maior-99',
        label: 'Para `[5, 99, 12]`, `maiorLeitura` é `99`',
        verify: ({ runWithInputs }) => {
          const sim = runWithInputs({ leituras: [5, 99, 12] });
          const v = sim.variables.maiorLeitura;
          const passed = !sim.error && Boolean(v) && v.value === 99;
          return {
            passed,
            detail: sim.error || `Resultado: ${v?.formattedValue}`,
          };
        },
      },
    ],
  },
  {
    id: 'arr-4-filtro-logico',
    phaseId: 'phase-5',
    order: 4,
    title: 'Filtragem Lógica de Baterias',
    concept: 'Filtragem em Coleções (.push + if)',
    prompt:
      'Dado `const baterias = [15, 80, 25, 95, 40];`, filtre apenas as baterias carregadas (`>= 50`). Para cada item aprovado no `for`, adicione-o com `aprovadas.push(baterias[i]);` e salve o total em `let qtdAprovadas = aprovadas.length;`.',
    objectiveSummary:
      'Adicione em `aprovadas` somente valores `>= 50` e calcule `qtdAprovadas`.',
    starterCode: `const baterias = [15, 80, 25, 95, 40];
const aprovadas = [];

for (let i = 0; i < baterias.length; i++) {
  // Se baterias[i] >= 50, faça aprovadas.push(baterias[i]);
}

let qtdAprovadas = aprovadas.length;`,
    solutionExample: `const baterias = [15, 80, 25, 95, 40];
const aprovadas = [];

for (let i = 0; i < baterias.length; i++) {
  if (baterias[i] >= 50) {
    aprovadas.push(baterias[i]);
  }
}

let qtdAprovadas = aprovadas.length;`,
    quickHelpers: [
      {
        label: 'if (baterias[i] >= 50) aprovadas.push(...)',
        snippet:
          'if (baterias[i] >= 50) {\n  aprovadas.push(baterias[i]);\n}',
      },
    ],
    hints: [
      'O método `.push(valor)` insere um novo elemento ao final do vetor `aprovadas`.',
      'Dentro do `for`, verifique `if (baterias[i] >= 50)` antes de chamar `aprovadas.push(baterias[i]);`.',
      'Com `[15, 80, 25, 95, 40]`, apenas `[80, 95]` passam no critério e `qtdAprovadas` será `2`.',
    ],
    checks: [
      {
        id: 'filtro-padrao',
        label: 'Para `[15, 80, 25, 95, 40]`, `aprovadas` é `[80, 95]` e `qtdAprovadas` é `2`',
        verify: ({ runWithInputs }) => {
          const sim = runWithInputs({ baterias: [15, 80, 25, 95, 40] });
          const arr = sim.variables.aprovadas;
          const qtd = sim.variables.qtdAprovadas;
          const passed =
            !sim.error &&
            Boolean(arr) &&
            Array.isArray(arr.value) &&
            JSON.stringify(arr.value) === JSON.stringify([80, 95]) &&
            Boolean(qtd) &&
            qtd.value === 2;
          return {
            passed,
            detail:
              sim.error ||
              `aprovadas=${arr?.formattedValue} · qtd=${qtd?.formattedValue}`,
          };
        },
      },
      {
        id: 'filtro-alternativo',
        label: 'Para `[60, 10, 50]`, `aprovadas` é `[60, 50]` e `qtdAprovadas` é `2`',
        verify: ({ runWithInputs }) => {
          const sim = runWithInputs({ baterias: [60, 10, 50] });
          const arr = sim.variables.aprovadas;
          const qtd = sim.variables.qtdAprovadas;
          const passed =
            !sim.error &&
            Boolean(arr) &&
            Array.isArray(arr.value) &&
            JSON.stringify(arr.value) === JSON.stringify([60, 50]) &&
            Boolean(qtd) &&
            qtd.value === 2;
          return {
            passed,
            detail:
              sim.error ||
              `aprovadas=${arr?.formattedValue} · qtd=${qtd?.formattedValue}`,
          };
        },
      },
    ],
  },
];

export const OBJECT_CHALLENGES: CodeChallengeConfig[] = [
  {
    id: 'obj-1-registro-robo',
    phaseId: 'phase-6',
    order: 1,
    title: 'Registro de Entidade (Objeto Literal)',
    concept: 'Objeto, Chaves e Notação de Ponto',
    prompt:
      'Modele os dados completos do robô em um único objeto `const robo = { ... };` com `nome: "Atlas"`, `energia: 100` e `escudo: true`. Em seguida, leia a energia do objeto em `const energiaInicial = robo.energia;`.',
    objectiveSummary:
      'Configure `robo` (`nome: "Atlas"`, `energia: 100`, `escudo: true`) e leia `robo.energia`.',
    starterCode: `const robo = {
  nome: "Atlas",
  energia: 0,
  escudo: false
};

const energiaInicial = 0;`,
    solutionExample: `const robo = {
  nome: "Atlas",
  energia: 100,
  escudo: true
};

const energiaInicial = robo.energia;`,
    quickHelpers: [
      { label: 'energia: 100,', snippet: 'energia: 100,' },
      { label: 'escudo: true', snippet: 'escudo: true' },
      { label: 'robo.energia', snippet: 'robo.energia' },
    ],
    hints: [
      'Um objeto agrupa várias propriedades relacionadas dentro de chaves `{ chave: valor }`, separadas por vírgula.',
      'Altere as propriedades dentro de `robo` para `energia: 100,` e `escudo: true`.',
      'Na última linha, troque `0` por `robo.energia` para ler a propriedade usando notação de ponto.',
    ],
    checks: [
      {
        id: 'robo-objeto-completo',
        label: '`robo` modelado como objeto com `nome: "Atlas"`, `energia: 100` e `escudo: true`',
        verify: ({ variables }) => {
          const v = variables.robo;
          const obj =
            v && typeof v.value === 'object' && v.value !== null && !Array.isArray(v.value)
              ? (v.value as Record<string, unknown>)
              : null;
          const passed =
            Boolean(obj) &&
            obj?.nome === 'Atlas' &&
            obj?.energia === 100 &&
            obj?.escudo === true;
          return {
            passed,
            detail: v ? `Atual: ${v.formattedValue}` : 'Objeto `robo` não encontrado.',
          };
        },
      },
      {
        id: 'energia-inicial-ponto',
        label: '`energiaInicial` lida dinamicamente via `robo.energia` (`100`)',
        verify: ({ variables, code }) => {
          const v = variables.energiaInicial;
          const usesDot = /robo\.energia/.test(code);
          const passed = usesDot && Boolean(v) && v.value === 100;
          return {
            passed,
            detail: !usesDot
              ? 'Use `robo.energia` em vez de digitar `100` diretamente.'
              : `Atual: ${v?.formattedValue}`,
          };
        },
      },
    ],
  },
  {
    id: 'obj-2-atualizar-estado',
    phaseId: 'phase-6',
    order: 2,
    title: 'Atualização de Estado em Objeto',
    concept: 'Mutação Segura de Propriedades',
    prompt:
      'Crie a função `function aplicarDano(robo, dano) { ... }` que recebe um objeto `robo` (com `energia`) e um número `dano`. Subtraia `dano` de `robo.energia`, impeça que fique menor que `0` e retorne o objeto `robo`.',
    objectiveSummary:
      'Reduza `robo.energia` pelo valor de `dano` (com mínimo `0`) e retorne `robo`.',
    starterCode: `function aplicarDano(robo, dano) {
  // Subtraia dano de robo.energia (sem deixar menor que 0) e retorne robo:
  return robo;
}`,
    solutionExample: `function aplicarDano(robo, dano) {
  robo.energia = robo.energia - dano;
  if (robo.energia < 0) {
    robo.energia = 0;
  }
  return robo;
}`,
    quickHelpers: [
      { label: 'robo.energia -= dano;', snippet: 'robo.energia -= dano;' },
      {
        label: 'if (robo.energia < 0)',
        snippet: 'if (robo.energia < 0) {\n  robo.energia = 0;\n}',
      },
    ],
    hints: [
      'Você pode atualizar uma propriedade de um objeto recebido por parâmetro com `robo.energia -= dano;` (ou `robo.energia = robo.energia - dano;`).',
      'Depois de subtrair, proteja o limite mínimo com `if (robo.energia < 0) { robo.energia = 0; }`.',
      'Finalize a função retornando o próprio objeto atualizado: `return robo;`.',
    ],
    checks: [
      {
        id: 'dano-normal',
        label: '`aplicarDano({ nome: "Atlas", energia: 100 }, 35)` reduz `energia` para `65`',
        verify: ({ callFunction }) => {
          const res = callFunction('aplicarDano', { nome: 'Atlas', energia: 100 }, 35);
          const ret = res.returnValue as Record<string, unknown> | undefined;
          const passed =
            res.ok &&
            Boolean(ret) &&
            typeof ret === 'object' &&
            ret.nome === 'Atlas' &&
            ret.energia === 65;
          return {
            passed,
            detail: res.error || `Retorno: ${res.formattedReturn}`,
          };
        },
      },
      {
        id: 'dano-limite-zero',
        label: '`aplicarDano({ nome: "Atlas", energia: 20 }, 50)` limita `energia` em `0`',
        verify: ({ callFunction }) => {
          const res = callFunction('aplicarDano', { nome: 'Atlas', energia: 20 }, 50);
          const ret = res.returnValue as Record<string, unknown> | undefined;
          const passed =
            res.ok &&
            Boolean(ret) &&
            typeof ret === 'object' &&
            ret.energia === 0;
          return {
            passed,
            detail: res.error || `Retorno: ${res.formattedReturn}`,
          };
        },
      },
    ],
  },
  {
    id: 'obj-3-catalogo-modulos',
    phaseId: 'phase-6',
    order: 3,
    title: 'Lista de Objetos (Módulos Ativos)',
    concept: 'Vetores de Registros Estruturados',
    prompt:
      'Combine listas e objetos! Implemente `function somarEnergiaAtivos(modulos) { ... }` recebendo um vetor de objetos `{ nome, carga, ativo }`. Percorra com `for` e retorne a soma de `modulos[i].carga` apenas dos módulos com `modulos[i].ativo === true`.',
    objectiveSummary:
      'Percorra `modulos` e some `modulos[i].carga` quando `modulos[i].ativo === true`.',
    starterCode: `function somarEnergiaAtivos(modulos) {
  let total = 0;
  for (let i = 0; i < modulos.length; i++) {
    // Se modulos[i].ativo === true, some modulos[i].carga em total:
    
  }
  return total;
}`,
    solutionExample: `function somarEnergiaAtivos(modulos) {
  let total = 0;
  for (let i = 0; i < modulos.length; i++) {
    if (modulos[i].ativo === true) {
      total += modulos[i].carga;
    }
  }
  return total;
}`,
    quickHelpers: [
      {
        label: 'if (modulos[i].ativo === true)',
        snippet:
          'if (modulos[i].ativo === true) {\n  total += modulos[i].carga;\n}',
      },
    ],
    hints: [
      'Cada item `modulos[i]` dentro da lista é um objeto; acesse suas propriedades com ponto: `modulos[i].ativo` e `modulos[i].carga`.',
      'Dentro do `for`, teste `if (modulos[i].ativo === true) { total += modulos[i].carga; }`.',
      'Mantenha `return total;` logo após o fechamento do laço `for`.',
    ],
    checks: [
      {
        id: 'uses-for-dot',
        label: 'Percorreu `modulos` com `for` acessando `.ativo` e `.carga`',
        verify: ({ code }) => {
          const passed =
            /\bfor\s*\(/.test(code) && /\.ativo/.test(code) && /\.carga/.test(code);
          return {
            passed,
            detail: passed
              ? 'Iteração sobre propriedades detectada.'
              : 'Use `for` acessando `modulos[i].ativo` e `modulos[i].carga`.',
          };
        },
      },
      {
        id: 'soma-ativos-70',
        label: 'Soma apenas os módulos ativos (retorna `70` para `[30(true), 50(false), 40(true)]`)',
        verify: ({ callFunction }) => {
          const res = callFunction('somarEnergiaAtivos', [
            { nome: 'Solar', carga: 30, ativo: true },
            { nome: 'Auxiliar', carga: 50, ativo: false },
            { nome: 'Núcleo', carga: 40, ativo: true },
          ]);
          const passed = res.ok && res.returnValue === 70;
          return {
            passed,
            detail: res.error || `Retorno: ${res.formattedReturn}`,
          };
        },
      },
      {
        id: 'soma-nenhum-ativo',
        label: 'Retorna `0` quando todos os módulos estão inativos',
        verify: ({ callFunction }) => {
          const res = callFunction('somarEnergiaAtivos', [
            { nome: 'A', carga: 25, ativo: false },
            { nome: 'B', carga: 60, ativo: false },
          ]);
          const passed = res.ok && res.returnValue === 0;
          return {
            passed,
            detail: res.error || `Retorno: ${res.formattedReturn}`,
          };
        },
      },
    ],
  },
  {
    id: 'obj-4-relatorio-missao',
    phaseId: 'phase-6',
    order: 4,
    title: 'Relatório Estruturado de Missões',
    concept: 'Agregação em Objeto de Resumo',
    prompt:
      'Complete `function gerarRelatorio(missoes) { ... }` que recebe uma lista de objetos `{ titulo, concluida }`. Conte quantas missões têm `concluida === true` e quantas estão pendentes, retornando `{ total, concluidas, pendentes }`.',
    objectiveSummary:
      'Conte `concluidas` e `pendentes` no `for` e retorne o objeto `{ total, concluidas, pendentes }`.',
    starterCode: `function gerarRelatorio(missoes) {
  let concluidas = 0;
  let pendentes = 0;

  for (let i = 0; i < missoes.length; i++) {
    // Conte concluidas e pendentes com if / else:
    
  }

  return {
    total: missoes.length,
    concluidas: concluidas,
    pendentes: pendentes
  };
}`,
    solutionExample: `function gerarRelatorio(missoes) {
  let concluidas = 0;
  let pendentes = 0;

  for (let i = 0; i < missoes.length; i++) {
    if (missoes[i].concluida === true) {
      concluidas += 1;
    } else {
      pendentes += 1;
    }
  }

  return {
    total: missoes.length,
    concluidas: concluidas,
    pendentes: pendentes
  };
}`,
    quickHelpers: [
      {
        label: 'if (missoes[i].concluida === true)',
        snippet:
          'if (missoes[i].concluida === true) {\n  concluidas += 1;\n} else {\n  pendentes += 1;\n}',
      },
    ],
    hints: [
      'Cada elemento `missoes[i]` é um objeto: teste `if (missoes[i].concluida === true)` dentro do `for` e some `1` em `concluidas`.',
      'No ramo `else`, some `1` em `pendentes` (`pendentes += 1;`).',
      'Mantenha o `return { total: missoes.length, concluidas: concluidas, pendentes: pendentes };` após o fechamento do `for` — assim até listas vazias (`[]`) retornam tudo zerado corretamente.',
    ],
    checks: [
      {
        id: 'relatorio-misto',
        label: 'Para 2 concluídas e 1 pendente, retorna `{ total: 3, concluidas: 2, pendentes: 1 }`',
        verify: ({ callFunction }) => {
          const res = callFunction('gerarRelatorio', [
            { titulo: 'M1', concluida: true },
            { titulo: 'M2', concluida: false },
            { titulo: 'M3', concluida: true },
          ]);
          const ret = res.returnValue as Record<string, unknown> | undefined;
          const passed =
            res.ok &&
            Boolean(ret) &&
            ret?.total === 3 &&
            ret?.concluidas === 2 &&
            ret?.pendentes === 1;
          return {
            passed,
            detail: res.error || `Retorno: ${res.formattedReturn}`,
          };
        },
      },
      {
        id: 'relatorio-vazio',
        label: 'Para lista vazia `[]`, retorna `{ total: 0, concluidas: 0, pendentes: 0 }`',
        verify: ({ callFunction }) => {
          const res = callFunction('gerarRelatorio', []);
          const ret = res.returnValue as Record<string, unknown> | undefined;
          const passed =
            res.ok &&
            Boolean(ret) &&
            ret?.total === 0 &&
            ret?.concluidas === 0 &&
            ret?.pendentes === 0;
          return {
            passed,
            detail: res.error || `Retorno: ${res.formattedReturn}`,
          };
        },
      },
      {
        id: 'relatorio-pendentes',
        label: 'Para 2 pendentes, retorna `{ total: 2, concluidas: 0, pendentes: 2 }`',
        verify: ({ callFunction }) => {
          const res = callFunction('gerarRelatorio', [
            { titulo: 'M1', concluida: false },
            { titulo: 'M2', concluida: false },
          ]);
          const ret = res.returnValue as Record<string, unknown> | undefined;
          const passed =
            res.ok &&
            Boolean(ret) &&
            ret?.total === 2 &&
            ret?.concluidas === 0 &&
            ret?.pendentes === 2;
          return {
            passed,
            detail: res.error || `Retorno: ${res.formattedReturn}`,
          };
        },
      },
    ],
  },
];

export const MATRIX_CHALLENGES: CodeChallengeConfig[] = [
  {
    id: 'mat-1-leitura-coordenada',
    phaseId: 'phase-7',
    order: 1,
    title: 'Leitura em Matriz 2D',
    concept: 'Índices [linha][coluna]',
    prompt:
      'Um tabuleiro é representado por uma matriz 2D `grade`. Acesse `grade[0][2]` para guardar em `const cantoSuperior`, `grade[2][2]` para guardar o portal `"P"` em `const destinoPortal` e `grade.length` em `const totalLinhas`.',
    objectiveSummary:
      'Leia `grade[0][2]`, `grade[2][2]` e `grade.length` a partir da matriz 2D.',
    starterCode: `const grade = [
  ["R", ".", "C"],
  [".", "#", "."],
  ["C", ".", "P"]
];

const cantoSuperior = "";
const destinoPortal = "";
const totalLinhas = 0;`,
    solutionExample: `const grade = [
  ["R", ".", "C"],
  [".", "#", "."],
  ["C", ".", "P"]
];

const cantoSuperior = grade[0][2];
const destinoPortal = grade[2][2];
const totalLinhas = grade.length;`,
    quickHelpers: [
      { label: 'grade[0][2]', snippet: 'grade[0][2]' },
      { label: 'grade[2][2]', snippet: 'grade[2][2]' },
      { label: 'grade.length', snippet: 'grade.length' },
    ],
    hints: [
      'Em uma matriz 2D, o primeiro colchete escolhe a linha e o segundo escolhe a coluna: `grade[linha][coluna]`.',
      'A linha `0` é `["R", ".", "C"]`. Logo, a coluna `2` dessa linha deve ser lida com `grade[0][2]` (evite digitar `"C"` direto).',
      'Da mesma forma, leia o portal com `grade[2][2]` em `destinoPortal` e use `grade.length` para obter `3` em `totalLinhas`.',
    ],
    checks: [
      {
        id: 'canto-superior',
        label: '`cantoSuperior` lido via `grade[0][2]` resultando em `"C"`',
        verify: ({ variables, code }) => {
          const v = variables.cantoSuperior;
          const usesIdx = /grade\s*\[\s*0\s*\]\s*\[\s*2\s*\]/.test(code);
          const passed = usesIdx && Boolean(v) && v.value === 'C';
          return {
            passed,
            detail: !usesIdx
              ? 'Use `grade[0][2]` em vez de texto fixo.'
              : `Atual: ${v?.formattedValue}`,
          };
        },
      },
      {
        id: 'destino-portal',
        label: '`destinoPortal` lido via `grade[2][2]` resultando em `"P"`',
        verify: ({ variables, code }) => {
          const v = variables.destinoPortal;
          const usesIdx = /grade\s*\[\s*2\s*\]\s*\[\s*2\s*\]/.test(code);
          const passed = usesIdx && Boolean(v) && v.value === 'P';
          return {
            passed,
            detail: !usesIdx
              ? 'Use `grade[2][2]` em vez de texto fixo.'
              : `Atual: ${v?.formattedValue}`,
          };
        },
      },
      {
        id: 'total-linhas',
        label: '`totalLinhas` obtido via `grade.length` (`3`)',
        verify: ({ variables, code }) => {
          const v = variables.totalLinhas;
          const usesLen = /grade\.length/.test(code);
          const passed = usesLen && Boolean(v) && v.value === 3;
          return {
            passed,
            detail: !usesLen
              ? 'Use `grade.length` para calcular o número de linhas.'
              : `Atual: ${v?.formattedValue}`,
          };
        },
      },
    ],
  },
  {
    id: 'mat-2-contar-chips',
    phaseId: 'phase-7',
    order: 2,
    title: 'Varredura com Laços Aninhados',
    concept: 'for dentro de for (Linhas e Colunas)',
    prompt:
      'Implemente `function contarChips(mapa) { ... }` recebendo uma matriz 2D onde `"C"` representa um chip. Use os dois laços `for` aninhados (`l` e `c`) para contar e retornar quantos `"C"` existem em `mapa`.',
    objectiveSummary:
      'Percorra linhas e colunas contando todas as ocorrências de `"C"`.',
    starterCode: `function contarChips(mapa) {
  let total = 0;
  for (let l = 0; l < mapa.length; l++) {
    for (let c = 0; c < mapa[l].length; c++) {
      // Verifique se mapa[l][c] === "C" e some 1 em total:
      
    }
  }
  return total;
}`,
    solutionExample: `function contarChips(mapa) {
  let total = 0;
  for (let l = 0; l < mapa.length; l++) {
    for (let c = 0; c < mapa[l].length; c++) {
      if (mapa[l][c] === "C") {
        total += 1;
      }
    }
  }
  return total;
}`,
    quickHelpers: [
      {
        label: 'if (mapa[l][c] === "C")',
        snippet: 'if (mapa[l][c] === "C") {\n  total += 1;\n}',
      },
    ],
    hints: [
      'O laço externo (`l`) percorre cada linha, enquanto o laço interno (`c`) percorre cada coluna da linha atual `mapa[l]`.',
      'Dentro do segundo `for`, teste: `if (mapa[l][c] === "C") { total += 1; }`.',
      'Mantenha `return total;` fora dos dois laços `for`.',
    ],
    checks: [
      {
        id: 'nested-for',
        label: 'Utilizou dois laços `for` aninhados para percorrer a matriz',
        verify: ({ code }) => {
          const forMatches = code.match(/\bfor\s*\(/g) || [];
          const passed = forMatches.length >= 2;
          return {
            passed,
            detail: passed
              ? 'Laços aninhados detectados.'
              : 'Use um `for` para linhas e outro `for` interno para colunas.',
          };
        },
      },
      {
        id: 'contar-3-chips',
        label: 'Para matriz 3×3 com 3 `"C"`, `contarChips` retorna `3`',
        verify: ({ callFunction }) => {
          const res = callFunction('contarChips', [
            ['R', '.', 'C'],
            ['.', '#', 'C'],
            ['C', '.', 'P'],
          ]);
          const passed = res.ok && res.returnValue === 3;
          return {
            passed,
            detail: res.error || `Retorno: ${res.formattedReturn}`,
          };
        },
      },
      {
        id: 'contar-0-chips',
        label: 'Para matriz sem chips, `contarChips` retorna `0`',
        verify: ({ callFunction }) => {
          const res = callFunction('contarChips', [
            ['R', '.'],
            ['#', 'P'],
          ]);
          const passed = res.ok && res.returnValue === 0;
          return {
            passed,
            detail: res.error || `Retorno: ${res.formattedReturn}`,
          };
        },
      },
    ],
  },
  {
    id: 'mat-3-movimento-valido',
    phaseId: 'phase-7',
    order: 3,
    title: 'Validação de Limites e Paredes',
    concept: 'Fronteira Espacial em Grade 2D',
    prompt:
      'Implemente `function podeMover(mapa, linha, col) { ... }` retornando `true` apenas se `(linha, col)` estiver dentro dos limites da matriz E a célula `mapa[linha][col]` for diferente de parede (`!== "#"`).',
    objectiveSummary:
      'Valide limites de `linha`/`col` e garanta que `mapa[linha][col] !== "#"`.',
    starterCode: `function podeMover(mapa, linha, col) {
  // 1. Verifique se linha e col estão dentro dos limites de mapa
  // 2. Verifique se mapa[linha][col] !== "#"
  return false;
}`,
    solutionExample: `function podeMover(mapa, linha, col) {
  if (linha < 0 || linha >= mapa.length) {
    return false;
  }
  if (col < 0 || col >= mapa[linha].length) {
    return false;
  }
  return mapa[linha][col] !== "#";
}`,
    quickHelpers: [
      {
        label: 'Validar linha',
        snippet: 'if (linha < 0 || linha >= mapa.length) {\n  return false;\n}',
      },
      {
        label: 'Validar col',
        snippet: 'if (col < 0 || col >= mapa[linha].length) {\n  return false;\n}',
      },
      {
        label: 'return mapa[linha][col] !== "#";',
        snippet: 'return mapa[linha][col] !== "#";',
      },
    ],
    hints: [
      'Sempre valide os limites ANTES de ler `mapa[linha][col]`, evitando erro ao acessar índices negativos ou fora da matriz.',
      'Retorne `false` se `linha < 0 || linha >= mapa.length` ou se `col < 0 || col >= mapa[linha].length`.',
      'Depois de validar as fronteiras, substitua o `return false;` inicial por `return mapa[linha][col] !== "#";`.',
    ],
    checks: [
      {
        id: 'casa-livre',
        label: 'Posição livre dentro da grade retorna `true`',
        verify: ({ callFunction }) => {
          const grid = [
            ['.', '#', '.'],
            ['.', '.', '.'],
          ];
          const res = callFunction('podeMover', grid, 1, 2);
          const passed = res.ok && res.returnValue === true;
          return {
            passed,
            detail: res.error || `Retorno: ${res.formattedReturn}`,
          };
        },
      },
      {
        id: 'parede-bloqueia',
        label: 'Posição com parede `"#"` retorna `false`',
        verify: ({ callFunction }) => {
          const grid = [
            ['.', '#', '.'],
            ['.', '.', '.'],
          ];
          const res = callFunction('podeMover', grid, 0, 1);
          const passed = res.ok && res.returnValue === false;
          return {
            passed,
            detail: res.error || `Retorno: ${res.formattedReturn}`,
          };
        },
      },
      {
        id: 'fora-dos-limites',
        label: 'Posições fora dos limites (`-1` ou além do tamanho) retornam `false`',
        verify: ({ callFunction }) => {
          const grid = [
            ['.', '#'],
            ['.', '.'],
          ];
          const r1 = callFunction('podeMover', grid, -1, 0);
          const r2 = callFunction('podeMover', grid, 2, 0);
          const r3 = callFunction('podeMover', grid, 0, 2);
          const passed =
            r1.ok &&
            r1.returnValue === false &&
            r2.ok &&
            r2.returnValue === false &&
            r3.ok &&
            r3.returnValue === false;
          return {
            passed,
            detail:
              r1.error ||
              r2.error ||
              r3.error ||
              `(-1,0)=${r1.formattedReturn} · (2,0)=${r2.formattedReturn} · (0,2)=${r3.formattedReturn}`,
          };
        },
      },
    ],
  },
  {
    id: 'mat-4-localizar-portal',
    phaseId: 'phase-7',
    order: 4,
    title: 'Localizador Espacial de Portal',
    concept: 'Busca de Coordenada { linha, coluna }',
    prompt:
      'Complete `function localizarPortal(mapa) { ... }` para varrer a matriz `mapa` até encontrar `"P"` e retornar `{ linha: l, coluna: c }`. Caso não exista portal na grade, retorne `null`.',
    objectiveSummary:
      'Encontre `"P"` na matriz e retorne `{ linha: l, coluna: c }` (ou `null`).',
    starterCode: `function localizarPortal(mapa) {
  for (let l = 0; l < mapa.length; l++) {
    for (let c = 0; c < mapa[l].length; c++) {
      // Se mapa[l][c] === "P", retorne { linha: l, coluna: c }:
      
    }
  }
  return null;
}`,
    solutionExample: `function localizarPortal(mapa) {
  for (let l = 0; l < mapa.length; l++) {
    for (let c = 0; c < mapa[l].length; c++) {
      if (mapa[l][c] === "P") {
        return { linha: l, coluna: c };
      }
    }
  }
  return null;
}`,
    quickHelpers: [
      {
        label: 'if (mapa[l][c] === "P")',
        snippet: 'if (mapa[l][c] === "P") {\n  return { linha: l, coluna: c };\n}',
      },
    ],
    hints: [
      'Ao encontrar `mapa[l][c] === "P"`, use `return` dentro do `if` para encerrar a busca imediatamente com a posição achada.',
      'O objeto retornado deve ter exatamente as chaves `linha` e `coluna`: `if (mapa[l][c] === "P") { return { linha: l, coluna: c }; }`.',
      'Mantenha `return null;` fora dos dois laços `for`: ele só roda se a grade inteira for percorrida sem achar `"P"`.',
    ],
    checks: [
      {
        id: 'portal-2-1',
        label: 'Localiza `"P"` em `{ linha: 2, coluna: 1 }`',
        verify: ({ callFunction }) => {
          const res = callFunction('localizarPortal', [
            ['R', '.', '.'],
            ['.', '#', '.'],
            ['.', 'P', '.'],
          ]);
          const ret = res.returnValue as Record<string, unknown> | null;
          const passed =
            res.ok && Boolean(ret) && ret?.linha === 2 && ret?.coluna === 1;
          return {
            passed,
            detail: res.error || `Retorno: ${res.formattedReturn}`,
          };
        },
      },
      {
        id: 'portal-0-2',
        label: 'Localiza `"P"` em `{ linha: 0, coluna: 2 }`',
        verify: ({ callFunction }) => {
          const res = callFunction('localizarPortal', [
            ['.', '.', 'P'],
            ['R', '.', '.'],
          ]);
          const ret = res.returnValue as Record<string, unknown> | null;
          const passed =
            res.ok && Boolean(ret) && ret?.linha === 0 && ret?.coluna === 2;
          return {
            passed,
            detail: res.error || `Retorno: ${res.formattedReturn}`,
          };
        },
      },
      {
        id: 'portal-ausente',
        label: 'Retorna `null` quando não há portal no mapa',
        verify: ({ callFunction }) => {
          const res = callFunction('localizarPortal', [
            ['R', '.'],
            ['.', '#'],
          ]);
          const passed = res.ok && res.returnValue === null;
          return {
            passed,
            detail: res.error || `Retorno: ${res.formattedReturn}`,
          };
        },
      },
    ],
  },
];

export const CURRICULUM_PHASES: CurriculumPhase[] = [
  {
    id: 'phase-1',
    phaseNumber: 1,
    dayLabel: 'Fase 1',
    kind: 'VARIABLES',
    pillar: 'Abstração e Representação de Dados',
    title: 'Variáveis, Tipos e Abstração',
    shortTitle: 'Abstração e Variáveis',
    concept: 'let, const, number, string e boolean',
    description:
      'Aplique a abstração computacional para representar informações reais do robô usando constantes, variáveis mutáveis, tipos de dados e expressões.',
    availability: 'AVAILABLE',
    codeChallenges: VARIABLE_CHALLENGES,
    includesRobotArena: false,
  },
  {
    id: 'phase-2',
    phaseNumber: 2,
    dayLabel: 'Fase 2',
    kind: 'LOOPS',
    pillar: 'Reconhecimento de Padrões e Algoritmos',
    title: 'Laços de Repetição e Arena Lógica',
    shortTitle: 'Padrões e Repetições',
    concept: 'for, while e Arena Visual do Robô',
    description:
      'Identifique padrões repetitivos e automatize tarefas com laços for e while, aplicando o pensamento algorítmico nos 10 mapas da Arena do Robô.',
    availability: 'AVAILABLE',
    codeChallenges: LOOP_CODE_CHALLENGES,
    includesRobotArena: true,
    robotHintNote:
      'Complete os 3 desafios de código for/while e avance pelos 10 mapas visuais do Robô Lógico.',
  },
  {
    id: 'phase-3',
    phaseNumber: 3,
    dayLabel: 'Fase 3',
    kind: 'CONDITIONALS',
    pillar: 'Decomposição e Lógica Condicional',
    title: 'Decisões Lógicas (if / else)',
    shortTitle: 'Lógica Condicional',
    concept: 'if, else if, else, operadores && e ||',
    description:
      'Decomponha problemas complexos em regras de decisão, combinando operadores booleanos para o robô reagir a diferentes cenários de sensores.',
    availability: 'AVAILABLE',
    codeChallenges: CONDITIONAL_CHALLENGES,
    includesRobotArena: false,
  },
  {
    id: 'phase-4',
    phaseNumber: 4,
    dayLabel: 'Fase 4',
    kind: 'FUNCTIONS',
    pillar: 'Modularização e Generalização',
    title: 'Funções, Parâmetros e Retorno',
    shortTitle: 'Modularização e Funções',
    concept: 'function, parâmetros, return e reuso',
    description:
      'Generalize soluções encapsulando regras em sub-rotinas reutilizáveis com parâmetros, retornos booleanos e composição entre funções.',
    availability: 'AVAILABLE',
    codeChallenges: FUNCTION_CHALLENGES,
    includesRobotArena: false,
  },
  {
    id: 'phase-5',
    phaseNumber: 5,
    dayLabel: 'Fase 5',
    kind: 'ARRAYS',
    pillar: 'Organização de Dados e Busca em Listas',
    title: 'Listas, Vetores e Filtragem (Arrays)',
    shortTitle: 'Vetores e Busca',
    concept: 'array, índices, .length, busca e filtragem',
    description:
      'Estruture múltiplos valores em vetores, acesse posições por índice e crie algoritmos de soma, busca do maior elemento e filtragem lógica.',
    availability: 'AVAILABLE',
    codeChallenges: ARRAY_CHALLENGES,
    includesRobotArena: false,
  },
  {
    id: 'phase-6',
    phaseNumber: 6,
    dayLabel: 'Fase 6',
    kind: 'OBJECTS',
    pillar: 'Modelagem de Dados e Estruturas Compostas',
    title: 'Objetos, Registros e Relatórios',
    shortTitle: 'Modelagem com Objetos',
    concept: 'objetos { chave: valor }, notação de ponto e listas de objetos',
    description:
      'Modele entidades reais agrupando atributos em objetos, atualize estados com segurança e combine vetores com registros estruturados para gerar relatórios.',
    availability: 'AVAILABLE',
    codeChallenges: OBJECT_CHALLENGES,
    includesRobotArena: false,
  },
  {
    id: 'phase-7',
    phaseNumber: 7,
    dayLabel: 'Fase 7',
    kind: 'MATRICES',
    pillar: 'Pensamento Espacial e Matrizes 2D',
    title: 'Matrizes 2D, Coordenadas e Grades',
    shortTitle: 'Matrizes e Grades',
    concept: 'matriz[linha][coluna], laços aninhados e limites do tabuleiro',
    description:
      'Entenda como mapas e tabuleiros digitais funcionam por dentro usando matrizes bidimensionais, laços aninhados, validação de fronteiras e busca de coordenadas.',
    availability: 'AVAILABLE',
    codeChallenges: MATRIX_CHALLENGES,
    includesRobotArena: false,
  },
];

export interface PhaseCompletionStats {
  phase: CurriculumPhase;
  completedCode: number;
  totalCode: number;
  completedRobot: number;
  totalRobot: number;
  completedUnits: number;
  totalUnits: number;
  percent: number;
  isCompleted: boolean;
  attempts: number;
  evolutions: number;
  hintsUsed: number;
  score: number;
  starsEarned: number;
  maxStars: number;
}

export function getPhaseStats(
  phase: CurriculumPhase,
  journey: JourneyProgressState
): PhaseCompletionStats {
  const totalCode = phase.codeChallenges.length;
  const completedCode = phase.codeChallenges.filter(
    (c) => journey.challengeProgress[c.id]?.completed
  ).length;

  const totalRobot = phase.includesRobotArena ? LEVELS.length : 0;
  const completedRobot = phase.includesRobotArena
    ? LEVELS.filter((lvl) => journey.robotProgress[lvl.id]?.completed).length
    : 0;

  // For Fase 2, completing the 3 loop code challenges completes the core code track,
  // while robot maps add mastery and total progress!
  const totalUnits = totalCode + totalRobot;
  const completedUnits = completedCode + completedRobot;
  const percent =
    totalUnits > 0 ? Math.round((completedUnits / totalUnits) * 100) : 0;

  const isCompleted =
    phase.availability === 'AVAILABLE' &&
    totalUnits > 0 &&
    (phase.includesRobotArena
      ? completedCode === totalCode && completedRobot === totalRobot
      : completedCode === totalCode);

  const metrics = journey.phaseMetrics[phase.id] || {
    attempts: 0,
    evolutions: 0,
    hintsUsed: 0,
  };

  const codeScore = phase.codeChallenges.reduce(
    (sum, ch) => sum + (journey.challengeProgress[ch.id]?.bestScore || 0),
    0
  );

  const robotScore = phase.includesRobotArena
    ? Object.values(journey.robotProgress).reduce(
        (sum, item) => sum + item.bestScore,
        0
      )
    : 0;

  const robotStars = phase.includesRobotArena
    ? Object.values(journey.robotProgress).reduce(
        (sum, item) => sum + item.stars,
        0
      )
    : 0;

  const codeStars = completedCode * 3;
  const maxStars = (totalCode + totalRobot) * 3;

  return {
    phase,
    completedCode,
    totalCode,
    completedRobot,
    totalRobot,
    completedUnits,
    totalUnits,
    percent,
    isCompleted,
    attempts: metrics.attempts,
    evolutions: metrics.evolutions,
    hintsUsed: metrics.hintsUsed,
    score: codeScore + robotScore,
    starsEarned: codeStars + robotStars,
    maxStars,
  };
}

export function buildPhaseSummaryData(
  phase: CurriculumPhase,
  journey: JourneyProgressState,
  options?: { overrideTrack?: 'CODE_ONLY' | 'ROBOT_ONLY' | 'FULL' }
): PerformanceSummaryData {
  const stats = getPhaseStats(phase, journey);
  const availablePhases = CURRICULUM_PHASES.filter(
    (p) => p.availability === 'AVAILABLE'
  );
  const nextPhase = availablePhases.find(
    (p) => p.phaseNumber > phase.phaseNumber
  );

  let completedUnits = stats.completedUnits;
  let totalUnits = stats.totalUnits;
  let statusLabel = stats.isCompleted
    ? 'Concluída'
    : completedUnits > 0
      ? 'Em andamento'
      : 'Não iniciada';
  let title = phase.title;

  if (options?.overrideTrack === 'CODE_ONLY' && phase.includesRobotArena) {
    completedUnits = stats.completedCode;
    totalUnits = stats.totalCode;
    title = `${phase.title} · Desafios de Código`;
    statusLabel =
      completedUnits >= totalUnits ? 'Trilha de Código Concluída' : 'Em andamento';
  } else if (options?.overrideTrack === 'ROBOT_ONLY' && phase.includesRobotArena) {
    completedUnits = stats.completedRobot;
    totalUnits = stats.totalRobot;
    title = `${phase.title} · Arena do Robô`;
    statusLabel =
      completedUnits >= totalUnits ? 'Arena Completa' : 'Em andamento';
  }

  const progressPercent =
    totalUnits > 0 ? Math.round((completedUnits / totalUnits) * 100) : 0;

  return {
    phaseNumber: phase.phaseNumber,
    phaseTitle: title,
    dayLabel: phase.dayLabel,
    statusLabel,
    completedUnits,
    totalUnits,
    progressPercent,
    evolutionsCount: stats.evolutions,
    attemptsCount: stats.attempts,
    hintsUsed: stats.hintsUsed,
    totalScore: stats.score,
    starsEarned: stats.starsEarned,
    maxStars: stats.maxStars,
    nextPhaseId: nextPhase?.id ?? null,
    nextPhaseLabel: nextPhase
      ? `Avançar para Fase ${nextPhase.phaseNumber}`
      : null,
  };
}

export function buildOverallJourneySummary(
  journey: JourneyProgressState
): PerformanceSummaryData {
  const available = CURRICULUM_PHASES.filter(
    (p) => p.availability === 'AVAILABLE'
  );
  const allStats = available.map((p) => getPhaseStats(p, journey));

  const completedUnits = allStats.reduce((s, x) => s + x.completedUnits, 0);
  const totalUnits = allStats.reduce((s, x) => s + x.totalUnits, 0);
  const evolutionsCount = allStats.reduce((s, x) => s + x.evolutions, 0);
  const attemptsCount = allStats.reduce((s, x) => s + x.attempts, 0);
  const hintsUsed = allStats.reduce((s, x) => s + x.hintsUsed, 0);
  const totalScore = allStats.reduce((s, x) => s + x.score, 0);
  const starsEarned = allStats.reduce((s, x) => s + x.starsEarned, 0);
  const maxStars = allStats.reduce((s, x) => s + x.maxStars, 0);

  const progressPercent =
    totalUnits > 0 ? Math.round((completedUnits / totalUnits) * 100) : 0;

  return {
    phaseNumber: 'FINAL',
    phaseTitle: 'Resumo Geral da Jornada',
    dayLabel: `${available.length} Fases Disponíveis`,
    statusLabel:
      completedUnits === totalUnits && totalUnits > 0
        ? 'Jornada 100% Concluída'
        : completedUnits > 0
          ? 'Jornada em Progresso'
          : 'Jornada Iniciada',
    completedUnits,
    totalUnits,
    progressPercent,
    evolutionsCount,
    attemptsCount,
    hintsUsed,
    totalScore,
    starsEarned,
    maxStars,
    nextPhaseId: null,
    nextPhaseLabel: null,
  };
}
