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
      'O robô começa com `let bateria = 40;`. Atualize o valor de `bateria` somando `60` para atingir `100`, e crie uma variável `let modoTurbo = true;`.',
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
      { label: 'modoTurbo = true;', snippet: 'let modoTurbo = true;' },
    ],
    hints: [
      'Variáveis declaradas com `let` podem receber um novo valor sem repetir a palavra `let`.',
      'Você pode escrever `bateria = bateria + 60;` (ou `bateria += 60;`) na linha abaixo da declaração.',
      'Não se esqueça de alterar `modoTurbo` para `true` (booleano).',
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
      { label: '5 - 2', snippet: 'let chipsRestantes = 5 - 2;' },
    ],
    hints: [
      'Para unir textos (`string`) com um traço no meio, use o operador `+`: `setor + "-" + numero`.',
      'Você também pode usar template string com crases: `` `${setor}-${numero}` ``.',
      'Para `chipsRestantes`, altere a linha final para `let chipsRestantes = 5 - 2;`.',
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
        label: 'capacidadeMax - cargaAtual',
        snippet: 'let restante = capacidadeMax - cargaAtual;',
      },
      { label: 'restante <= 25', snippet: 'let pronto = restante <= 25;' },
    ],
    hints: [
      'Em vez de digitar `25` direto, faça a conta usando as variáveis: `capacidadeMax - cargaAtual`.',
      'Uma comparação como `restante <= 25` produz automaticamente um valor `boolean` (`true` ou `false`).',
      'Confira os nomes exatos: `capacidadeMax`, `cargaAtual`, `restante` e `pronto`.',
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
      'A condição `i < 1` faz o laço rodar apenas 1 vez. Troque `1` pela quantidade de passos desejada.',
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
      'Dentro das chaves `{ ... }`, atualize as duas variáveis: `energiaTotal = energiaTotal + 25;` e `chipsColetados = chipsColetados + 1;`.',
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
      'Não escreva `"pular"` direto fora do `if` — o sistema executará seu código duas vezes: com `obstaculo = true` e com `obstaculo = false`.',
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
      'Dentro do `else if (energia >= 30)`, escreva `status = "atencao";`.',
      'Dentro do `else` final, escreva `status = "critica";` (sem acento, exatamente como pedido).',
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
      'O operador `||` significa "OU": basta que UMA das condições (`bateria < 20` ou `modoSeguro === true`) seja verdadeira para entrar no primeiro `if`.',
      'Use `else if (laserFrente === true)` como segunda prioridade para decidir quando o robô precisa `"pular"`.',
      'Se nenhuma das anteriores for verdadeira, o `else` final define `comando = "avancar";`.',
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
      'Dentro de `pontuacaoTotal(chips, bonus)`, escreva `let base = pontosPorChip(chips);` e depois `return base + bonus;`.',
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
