// Classificador de aulas: lê a descrição que o professor escreveu e diz qual categoria combina mais.
// Funciona sem internet, por palavras-chave. Quando o professor corrige, o app aprende as palavras dele.

import { CATEGORIAS } from './data/aulas.js';

export function normalizar(txt) {
  return (txt || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[’'`´]/g, '')
    .replace(/[^a-z0-9\s-]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

// [termo, peso]. Termos com espaço são expressões.
const LEXICO = {
  tecnica: [
    ['tecnica', 2], ['tecnicas', 2], ['chute', 2], ['chutes', 2], ['tchagui', 2], ['chagi', 2], ['soco', 2], ['socos', 2],
    ['jirgui', 2], ['jirugui', 2], ['jireugi', 2], ['defesa', 1.5], ['defesas', 1.5], ['maki', 2], ['makgi', 2], ['bases', 1.5],
    ['base', 1], ['sogui', 1.5], ['seogi', 1.5], ['kubi', 1.5], ['son ki sull', 3], ['bal ki sull', 3], ['kibon', 2],
    ['dolio', 1.5], ['ap tchagui', 1.5], ['bandal', 1.5], ['iop', 1.5], ['nerio', 1.5], ['rurio', 1.5], ['mondolio', 1.5],
    ['raquete', 1], ['raquetes', 1], ['combinacao', 1.5], ['combinacoes', 1.5], ['sequencia de chutes', 2],
    ['quebramento', 2.5], ['kiokpa', 2.5], ['tabua', 2], ['hosin', 2.5], ['defesa pessoal', 3], ['golpe', 1.5], ['golpes', 1.5],
    ['tchigui', 2], ['cotovelo', 1], ['palkub', 1.5], ['giratorio', 1.5], ['salto', 0.5], ['mit tchagui', 2], ['nomes', 1],
    ['decorar', 1], ['fundamentos', 2], ['correcao', 1], ['postura', 1],
  ],
  poomsae: [
    ['poomsae', 4], ['poom-se', 4], ['poom se', 4], ['poomse', 4], ['pumse', 4], ['pumsae', 4], ['teguk', 4], ['taeguk', 4],
    ['jang', 2], ['il jang', 3], ['koryo', 4], ['kumgang', 4], ['taebaek', 4], ['pyongwon', 4], ['jung so namu', 4],
    ['forma', 2], ['formas', 2], ['kata', 3], ['sequencia', 1], ['movimentos', 1], ['sincronizado', 2], ['tul', 3],
  ],
  luta: [
    ['luta', 4], ['lutas', 4], ['lutar', 3], ['kiorugui', 4], ['kyorugi', 4], ['kyorugui', 4], ['gyeorugi', 4], ['combate', 3],
    ['sparring', 4], ['shirap', 3], ['jaiu', 2], ['matcho', 3], ['protetor', 2.5], ['protetores', 2.5], ['colete', 2], ['hogu', 2.5],
    ['capacete', 1.5], ['ponto', 1], ['pontos', 1], ['round', 1.5], ['rounds', 1.5], ['adversario', 2], ['contra-ataque', 2.5],
    ['contra ataque', 2.5], ['esquiva', 2], ['distancia', 1.5], ['deslocamento', 1.5], ['deslocamentos', 1.5], ['bal nolim', 3],
    ['footwork', 3], ['1x1', 2], ['1x2', 2], ['competicao', 1.5], ['campeonato', 2], ['finta', 2], ['guarda', 1.5],
  ],
  condicionamento: [
    ['circuito', 4], ['estacao', 3], ['estacoes', 3], ['condicionamento', 4], ['preparacao fisica', 4], ['burpee', 3], ['burpees', 3],
    ['polichinelo', 2.5], ['flexao', 2.5], ['flexoes', 2.5], ['abdominal', 2.5], ['abdominais', 2.5], ['prancha', 2.5],
    ['agachamento', 2.5], ['agachamentos', 2.5], ['corrida', 1.5], ['correr', 1], ['tiro', 1.5], ['tiros', 1.5], ['sprint', 2],
    ['resistencia', 2.5], ['cardio', 3], ['funcional', 3], ['corda', 2], ['pular corda', 3], ['escada de agilidade', 3],
    ['agilidade', 2], ['explosao', 2.5], ['pliometria', 3], ['tabata', 4], ['hiit', 4], ['forca', 1.5], ['cones', 1],
    ['folego', 2.5], ['suar', 1.5], ['treino fisico', 4],
  ],
  alongamento: [
    ['alongamento', 4], ['alongar', 4], ['alongamentos', 4], ['flexibilidade', 4], ['abertura', 3], ['espacate', 3.5],
    ['mobilidade', 3], ['relaxamento', 3], ['relaxar', 2.5], ['respiracao', 2.5], ['yoga', 3.5], ['volta a calma', 2],
    ['elasticidade', 3], ['soltar o corpo', 2.5], ['aula leve', 2], ['recuperacao', 2], ['posterior', 1.5], ['adutores', 2],
  ],
  jogos: [
    ['jogo', 3], ['jogos', 3], ['brincadeira', 4], ['brincadeiras', 4], ['brincar', 3], ['pega-pega', 4], ['pega pega', 4],
    ['gincana', 4], ['desafio', 1.5], ['estafeta', 3], ['revezamento', 3], ['mestre mandou', 4], ['ludico', 3.5], ['ludica', 3.5],
    ['diversao', 3], ['divertido', 2.5], ['bola', 2], ['balao', 2.5], ['baloes', 2.5], ['estatua', 3], ['caca', 2],
    ['equipe', 1], ['equipes', 1.5], ['competicao entre', 1], ['recreacao', 4], ['recreativa', 4], ['vivo morto', 4], ['corrida das cores', 4],
  ],
  simulado: [
    ['simulado', 5], ['exame', 3], ['banca', 3], ['avaliacao', 2.5], ['graduacao', 2.5], ['teste de faixa', 4], ['prova', 2],
    ['revisao final', 4], ['pre-exame', 4], ['pre exame', 4],
  ],
};

const STOP = new Set('a o e de da do das dos em no na nos nas um uma uns umas para pra com sem por que se ao aos as os eu ele eles ela elas cada todo toda todos todas mais menos muito pouco bem depois antes entre sobre ate como foi vai vamos aula aulas hoje turma alunos aluno fazer fiz feito ser ter tem teve faz fazem minutos min vez vezes'.split(' '));

export function palavrasDe(txt) {
  return normalizar(txt).split(' ').filter((w) => w.length > 2 && !STOP.has(w));
}

// aprendido: { cat: { palavra: peso } }
export function classificar(texto, aprendido = {}) {
  const t = ' ' + normalizar(texto) + ' ';
  const pontos = {};
  const achados = {};
  for (const cat of Object.keys(LEXICO)) {
    pontos[cat] = 0;
    achados[cat] = [];
    for (const [termo, peso] of LEXICO[cat]) {
      const n = normalizar(termo);
      if (t.includes(' ' + n + ' ') || (n.length > 5 && t.includes(n))) {
        pontos[cat] += peso;
        achados[cat].push(termo);
      }
    }
    const ap = aprendido[cat] || {};
    for (const w of palavrasDe(texto)) {
      if (ap[w]) {
        pontos[cat] += Math.min(3, ap[w]);
        achados[cat].push(w);
      }
    }
  }
  const ranking = Object.entries(pontos).sort((a, b) => b[1] - a[1]);
  const total = ranking.reduce((s, [, p]) => s + p, 0);
  const [melhor, pm] = ranking[0];
  if (pm <= 0) return { cat: null, confianca: 0, ranking, achados, mista: false };
  const segundo = ranking[1];
  const confianca = Math.round((pm / total) * 100);
  // Aula mista: duas categorias fortes (ex.: técnica para uns e luta para outros)
  const mista = segundo[1] >= 3 && segundo[1] >= pm * 0.6;
  return { cat: melhor, confianca, ranking, achados, mista, segunda: mista ? segundo[0] : null };
}

export function aprender(aprendido, texto, cat) {
  const novo = structuredClone(aprendido || {});
  novo[cat] = novo[cat] || {};
  for (const w of palavrasDe(texto)) {
    novo[cat][w] = Math.min(5, (novo[cat][w] || 0) + 1);
    // desaprende um pouco das outras categorias
    for (const c of Object.keys(novo)) {
      if (c !== cat && novo[c][w]) novo[c][w] = Math.max(0, novo[c][w] - 0.5);
    }
  }
  return novo;
}

export function descreverResultado(r) {
  if (!r.cat) return 'Não consegui identificar. Escolhe a categoria abaixo que eu aprendo.';
  const c = CATEGORIAS[r.cat];
  let s = `Entendi como ${c.nomeLongo} (${r.confianca}% de certeza)`;
  if (r.mista && r.segunda) s += `, com um pouco de ${CATEGORIAS[r.segunda].nomeLongo}`;
  return s + '.';
}
