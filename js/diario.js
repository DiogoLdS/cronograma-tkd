// Diário da aula: o professor escreve (ou dita pelo microfone do teclado) como foi a aula,
// e o app procura nomes de alunos com dificuldade ou destaque em alguma coisa.

const tirarAcento = (s) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();

// expressões com peso: positivas viram destaque, negativas viram dificuldade
const NEG = [
  ['nao foi bem', 3], ['nao mandou bem', 3], ['nao conseguiu', 3], ['nao consegue', 3], ['nao sabe', 3], ['nao lembra', 3], ['nao lembrou', 3],
  ['dificuldade', 2], ['dificil', 2], ['travou', 2], ['errou', 2], ['erra', 1], ['errando', 2], ['esqueceu', 2], ['esquece', 1],
  ['perdido', 2], ['perdida', 2], ['fraco', 2], ['fraca', 2], ['precisa melhorar', 3], ['precisa treinar', 3], ['precisa de reforco', 3],
  ['ruim', 2], ['confundiu', 2], ['confunde', 2], ['sem folego', 2], ['desequilibr*', 2], ['com medo', 2], ['medo', 1], ['atrapalhou', 2],
  ['disperso', 2], ['dispersa', 2], ['distraido', 2], ['distraida', 2], ['bagunca', 2], ['conversou', 1], ['cansou', 1],
];
const POS = [
  ['mandou bem', 2], ['muito bem', 2], ['foi bem', 2], ['destaque', 3], ['otimo', 2], ['otima', 2], ['excelente', 3], ['arrasou', 3],
  ['acertou', 2], ['evoluiu', 3], ['melhorou', 2], ['dominou', 3], ['domina', 3], ['ja sabe', 3], ['firme', 1], ['perfeito', 3], ['perfeita', 3],
  ['caprichou', 2], ['bonito', 1], ['bonita', 1], ['forte', 1], ['pronto', 2], ['pronta', 2], ['facilidade', 2], ['exemplo', 2], ['lindo', 2], ['linda', 2],
];
const CATS = {
  poomsae: ['poomse', 'poom-se', 'pumse', 'poomsae', 'pumsae', 'forma', 'teguk', 'taeguk', 'tegeuk', 'jang', 'koryo', 'kibon', 'base', 'bases'],
  tecnica: ['chute', 'chutes', 'chutar', 'tchagui', 'tchagi', 'soco', 'socos', 'jirgui', 'defesa', 'defesas', 'maki', 'tecnica', 'tecnicas', 'kiokpa', 'quebramento', 'giro', 'salto', 'combinacao'],
  luta: ['luta', 'lutar', 'lutou', 'kiorugui', 'kyorugui', 'shirap', 'combate', 'contra-ataque', 'contra ataque', 'distancia', 'guarda'],
  condicionamento: ['folego', 'resistencia', 'circuito', 'forca', 'fisico', 'condicionamento', 'cansou', 'cansado', 'cansada'],
  alongamento: ['alongamento', 'flexibilidade', 'abertura', 'alongar', 'elasticidade', 'perna alta', 'espacate'],
  comportamento: ['conversou', 'conversa', 'bagunca', 'atencao', 'foco', 'disperso', 'dispersa', 'distraido', 'distraida', 'comportamento', 'respeito', 'brincou', 'brincando', 'briga', 'brigou'],
};

// palavra inteira; termo terminado em * vale como começo de palavra (desequilibr* → desequilibrou, desequilibrado)
function temTermo(txt, termo) {
  const radical = termo.endsWith('*');
  const corpo = termo.replace('*', '').replace(/[-\s]+/g, '[-\\s]?');
  return new RegExp(`(^|[^a-z])${corpo}${radical ? '' : '(?![a-z])'}`).test(txt);
}
const pontos = (txt, lista) => lista.reduce((s, [t, p]) => s + (temTermo(txt, t) ? p : 0), 0);

function catDe(txt) {
  let melhor = null;
  let pm = 0;
  for (const [cat, termos] of Object.entries(CATS)) {
    const p = termos.filter((t) => temTermo(txt, t)).length;
    if (p > pm) {
      pm = p;
      melhor = cat;
    }
  }
  return melhor;
}

// Devolve [{ alunoId, nome, tipo: 'dif'|'dst', cat, trecho }]
export function lerDiario(texto, alunos, catDaAula = null) {
  const limpo = tirarAcento(texto || '');
  if (limpo.trim().length < 3) return [];
  const pessoas = alunos.map((a) => {
    const nome = tirarAcento(a.nome).trim();
    return { a, nome, primeiro: nome.split(/\s+/)[0] };
  });
  const contagemPrimeiro = {};
  pessoas.forEach((p) => (contagemPrimeiro[p.primeiro] = (contagemPrimeiro[p.primeiro] || 0) + 1));
  const frases = limpo.split(/[.!?;\n]+|,\s*(?:mas|porem|ja)\s+|\s+mas\s+/).map((f) => f.trim()).filter(Boolean);
  const achados = new Map();
  let catAnterior = null;
  for (const f of frases) {
    const cat = catDe(f) || catAnterior;
    if (catDe(f)) catAnterior = catDe(f);
    const quem = pessoas.filter((p) => temTermo(f, p.nome) || (contagemPrimeiro[p.primeiro] === 1 && temTermo(f, p.primeiro)));
    if (!quem.length) continue;
    const neg = pontos(f, NEG);
    const pos = pontos(f, POS);
    if (neg === pos) continue;
    const tipo = neg > pos ? 'dif' : 'dst';
    const catFinal = cat || (['tecnica', 'poomsae', 'luta', 'condicionamento', 'alongamento'].includes(catDaAula) ? catDaAula : 'comportamento');
    for (const p of quem) {
      const k = p.a.id + tipo + catFinal;
      if (!achados.has(k)) achados.set(k, { alunoId: p.a.id, nome: p.a.nome, tipo, cat: catFinal, trecho: f });
    }
  }
  return [...achados.values()];
}
