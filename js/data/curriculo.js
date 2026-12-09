// Currículo por faixa — transcrito do PDF "curriculo-tecnicas.pdf"
// (Mestre Carlos Pohlmann 5º Dan / Mestre Teilor Lucas), ordem de faixas da CBTKD.
//
// Regra de exame (informada pelo professor):
//  - Branca até Laranja (10º–7º Gub): as técnicas podem ser MOSTRADAS pelo examinador.
//  - Verde claro para cima (6º Gub+): o aluno precisa DECORAR os nomes das técnicas.
//    E não há mais nomes de técnicas de mão no exame: só chutes, poom-se, quebramento e luta.

export const FAIXAS = [
  { nivel: 0, gub: '10º Gub', id: 'branca', nome: 'Branca', cor: '#ffffff', texto: '#222' },
  { nivel: 1, gub: '9º Gub', id: 'cinza', nome: 'Cinza', cor: '#9a9a9a', texto: '#fff' },
  { nivel: 2, gub: '8º Gub', id: 'amarela', nome: 'Amarela', cor: '#f6d80a', texto: '#222' },
  { nivel: 3, gub: '7º Gub', id: 'laranja', nome: 'Laranja', cor: '#f28a1a', texto: '#fff' },
  { nivel: 4, gub: '6º Gub', id: 'verde', nome: 'Verde claro', cor: '#3dc14b', texto: '#fff' },
  { nivel: 5, gub: '5º Gub', id: 'verde_escuro', nome: 'Verde escuro', cor: '#12672a', texto: '#fff' },
  { nivel: 6, gub: '4º Gub', id: 'azul', nome: 'Azul claro', cor: '#1fb3ec', texto: '#fff' },
  { nivel: 7, gub: '3º Gub', id: 'azul_escuro', nome: 'Azul escuro', cor: '#1b2fa8', texto: '#fff' },
  { nivel: 8, gub: '2º Gub', id: 'vermelha', nome: 'Vermelho claro', cor: '#e8202a', texto: '#fff' },
  { nivel: 9, gub: '1º Gub', id: 'vermelha_escuro', nome: 'Vermelho escuro', cor: '#8b1a1a', texto: '#fff' },
  { nivel: 10, gub: 'Dan', id: 'preta', nome: 'Preta', cor: '#111111', texto: '#fff' },
];

export const NIVEL_NOMES_DECORADOS = 4; // a partir da verde claro

export function modoExame(nivel) {
  return nivel >= NIVEL_NOMES_DECORADOS ? 'nomes' : 'demonstrado';
}

// Grupos usados para dividir a turma quando precisa
export const GRUPOS_NIVEL = [
  { id: 'ini', nome: 'Iniciantes (branca a laranja)', de: 0, ate: 3 },
  { id: 'int', nome: 'Intermediários (verde claro a azul escuro)', de: 4, ate: 7 },
  { id: 'avc', nome: 'Avançados (vermelhas e pretas)', de: 8, ate: 10 },
];
export function grupoDoNivel(n) {
  return GRUPOS_NIVEL.find((g) => n >= g.de && n <= g.ate)?.id || 'ini';
}

// Seções e a que categoria de aula cada uma pertence
// exame:false = aparece no currículo como referência, mas não é cobrado por nome no exame
export const SECOES = {
  poomse: { titulo: 'Poom-se', cat: 'poomsae', check: 'poomse' },
  kibon: { titulo: 'Kibon Dong Jak (movimentos básicos)', cat: 'tecnica', check: 'mao' },
  son: { titulo: 'Son Ki Sull (técnicas de mão)', cat: 'tecnica', check: 'mao' },
  jaiu_sull: { titulo: 'Jaiu Sull (combinações)', cat: 'tecnica', check: 'mao' },
  bal: { titulo: 'Bal Ki Sull (chutes)', cat: 'tecnica', check: 'chutes' },
  nolim: { titulo: 'Bal Nolim (deslocamentos)', cat: 'luta', check: 'luta' },
  mit: { titulo: 'Mit Tchagui (raquetes)', cat: 'tecnica', check: 'chutes' },
  kyorugi: { titulo: 'Kiõrugui (luta)', cat: 'luta', check: 'luta' },
  kiokpa: { titulo: 'Kiõkpa (quebramento)', cat: 'tecnica', check: 'kiokpa' },
  hosin: { titulo: 'Hosin Sull (defesa pessoal)', cat: 'tecnica', check: 'hosin' },
};

// Itens do "checklist do exame" por aluno
export const CHECK_ITENS = {
  poomse: 'Poom-se',
  mao: 'Técnicas de mão',
  chutes: 'Chutes',
  nomes: 'Nomes decorados',
  luta: 'Luta',
  kiokpa: 'Quebramento',
  hosin: 'Defesa pessoal',
};

const AVANCANDO = 'Avançando e recuando as técnicas (para o aluno ter noção de avançar, recuar e manter o mesmo tamanho de base).';
const MAO_REF = 'Do verde claro para cima não são cobradas por nome no exame — aparecem dentro dos poom-ses.';

export const CURRICULO = {
  0: {
    poomse: { itens: ['Jung So Namu'], poomseIds: ['jung_so_namu'] },
    kibon: { itens: ['Narani Montong Jirgui', 'Narani Montong Dubõn Jirgui', 'Jutchum Sõgui Montong Jirgui', 'Jutchum Sõgui Montong Sebõm Jirgui', 'Moa Sõgui Montong Jirgui'] },
    son: { nota: AVANCANDO, itens: ['Ap Kubi Arê Maki', 'Ap Kubi Õlgul Maki', 'Ap Kubi Montong Jirgui', 'Ap Kubi Õlgul Jirgui'] },
    jaiu_sull: { itens: ['Ap Tchagui + Ap Kubi Montong Jirgui', 'Ap Tchagui + Ap Kubi Arê Maki', 'Doliõ Tchagui + Ap Kubi Õlgul Jirgui', 'Doliõ Tchagui + Ap Kubi Õlgul Maki'] },
    bal: { nota: 'Chutes com Tuit Bal (perna de trás) em Jejari (no lugar).', itens: ['Ap Õligui', 'Ap Tchagui', 'An Tchagui', 'Bakat Tchagui', 'Doliõ Tchagui'] },
    nolim: { itens: ['Jejari Bal Bacuõ', 'Crõ Murumiõ', 'Bacuõ Murumiõ'] },
    kyorugi: { itens: ['Jaiu Kiõrugui: Dubõn Tchagui', 'Kiõrugui sem contato 1x1'] },
  },
  1: {
    poomse: { itens: ['T’eguk Il Jang'], poomseIds: ['teguk1'] },
    son: { nota: AVANCANDO, itens: ['Ap Kubi Montong Maki', 'Ap Kubi Montong An Maki', 'Ap Kubi An Palmõk Montong Bakat Maki', 'Ap Kubi Montong Bakat Maki', 'Ap Kubi Montong Barô Jirgui', 'Ap Kubi Arê Makõ + Montong Barô Jirgui'] },
    bal: { nota: 'Chutes com Tuit Bal em Nagamiõ (avançando).', itens: ['Mirô Tchagui', 'Nêrio Tchagui', 'Bandal Tchagui', 'Iõp Tchagui', 'Ruriõ Tchagui'] },
    nolim: { itens: ['Gatchin Nagamiõ / Murmiõ', 'Ran-Gõrum Nagamiõ / Murmiõ', 'Ameaça / Finta', 'Bloquear Arê e Õlgul'] },
    mit: { itens: ['Ran-Gõrun Bandal Tchagui', 'Ran-Gõrun Nêrio Tchagui', 'Gatchin Nagamiõ Doliõ Tchagui', 'Gatchin Nagamiõ Bandal Tchagui + Ran-Gõrun Doliõ Tchagui (com a mesma perna)'] },
    kyorugi: { itens: ['Matchõ Kyõrugui: variações de chutes no lugar (Jejari) com 2 raquetes — “Ação e Reação”', 'Jaiu Kiõrugui sem contato 1x1'] },
  },
  2: {
    poomse: { itens: ['T’eguk I Jang'], poomseIds: ['teguk2'] },
    son: { itens: ['Ap Kubi Õlgul Barô Seuõ Jirgui', 'Ap Kubi Barô Jetchiõ Jirgui', 'Ap Kubi Barô Doliõ Jirgui', 'Ap Kubi Õlgul Ap Tchigui (Dung Jumõk)', 'Ap Tchagui + Ap Kubi Montong Dubõn Jirgui'] },
    bal: { itens: ['Ap Bal Ap Tchagui', 'Ap Bal Bandal Tchagui', 'Ap Bal Iõp Tchagui', 'Ap Bal Nêrio Tchagui', 'Jajun Bal Nêrio Tchagui', 'Jajun Bal Mirô Tchagui', 'Jajun Bal Ruriõ Tchagui', 'Bacuõ Doliõ Tchagui', 'Bacuõ Nêrio Tchagui'] },
    nolim: { itens: ['Micrõ ou Crõ Nagamiõ e Murmiõ', 'Ap Bal Duirõ Crumiõ Tchagui'] },
    mit: { itens: ['Crõ Murmiõ Bandal Tchagui', 'Ran-Gõrun Murmiõ Doliõ Tchagui', 'Gatchin Murmiõ Bandal Tchagui', 'Ap Bal Duirõ Crumiõ Nêrio Tchagui'] },
    kyorugi: { itens: ['Matchõ Kyõrugui: variações de chutes no lugar, de costas para o alvo — “Ação e Reação” (com raquetes)', 'Jaiu Kiõrugui sem contato 1x1'] },
  },
  3: {
    poomse: { itens: ['T’eguk Sam Jang'], extra: ['T’eguk Il Jang', 'T’eguk I Jang'], poomseIds: ['teguk3'], extraIds: ['teguk1', 'teguk2'] },
    son: { itens: ['Tuit Kubi Ran Sonnal Arê Maki', 'Tuit Kubi Ran Sonnal Õlgul Maki', 'Tuit Kubi Ran Sonnal Montong Maki', 'Tuit Kubi Ran Sonnal Montong Iõp Maki', 'Tuit Kubi Ran Sonnal Dung Montong Maki', 'Tuit Kubi Ran Sonnal An Tchigui', 'Tuit Kubi Ran Sonnal Bakat Tchigui', 'Tuit Kubi Sonnal Montong Maki'] },
    bal: { itens: ['Narê Tchagui', 'Banderô Doliõ Tchagui', 'Banderô Nêrio Tchagui', 'Tuit Tchagui', 'Mondoliõ Iõp Tchagui', 'Mondoliõ Nêrio Tchagui', 'Mondoliõ Ruriõ Tchagui', 'Ran-Gõrun Tuit Tchagui', 'Ran-Gõrun Mondoliõ Ruriõ Tchagui'] },
    nolim: { itens: ['Micrõ ou Crõ Nagamiõ e Murmiõ', 'Ap Bal Duirõ Crumiõ Tchagui'] },
    mit: { itens: ['Crõ Murmiõ em diagonal Bandal Tchagui', 'Crõ Murmiõ em diagonal Narê Tuit Tchagui', 'Bacuõ Murmiõ em diagonal (triângulo) Bandal Tchagui + Narê Tchagui', 'Bacuõ Murmiõ em diagonal (triângulo) Bandal Tchagui + Mondoliõ Ruriõ Tchagui (com a mesma perna)'] },
    kyorugi: { itens: ['Matchõ Kyõrugui: variações de chutes e simulação de luta contra um alvo em movimento', 'Jaiu Kiõrugui', 'Shirap Kiõrugui com protetores 1x1'] },
    kiokpa: { itens: ['Nêrio Tchagui'] },
  },
  4: {
    poomse: { itens: ['T’eguk Sa Jang'], extra: ['T’eguk Il Jang a Sam Jang'], poomseIds: ['teguk4'], extraIds: ['teguk1', 'teguk2', 'teguk3'] },
    son: { exame: false, nota: MAO_REF, itens: ['Ap Kubi Jebipoom Mõk Tchigui', 'Ap Tchagui + Ap Kubi Montong Barô Jirgui', 'Ap Tchagui + Ap Kubi Õlgul Ap Tchigui (Dung Jumõk)', 'Ap Sõgui Montong Makõ + Montong Barô Jirgui', 'Ap Kubi Montong Makõ + Montong Dubõn Jirgui', 'Tuit Kubi Sonnal Montong Makõ + Ap Kubi Pyon Son Kut Sêuo Tchirugui', 'Tuit Kubi Montong Bakat Makõ + Ap Tchagui + Tuit Kubi Montong An Maki'] },
    bal: { itens: ['Iõ Sokõ Ap Tchagui + Doliõ Tchagui', 'Iõ Sokõ Doliõ Tchagui + Mondoliõ Ruriõ Tchagui', 'Iõ Sokõ Nêrio Tchagui + Banderô Nêrio Tchagui', 'Iõ Sokõ Doliõ Tchagui + Banderô Doliõ Tchagui', 'Iõ Sokõ Narê Tchagui + Mondoliõ Iõp Tchagui', 'Iõ Sokõ Jajun Bal Nêrio Tchagui + Bacuõ Tuit Tchagui', 'Iõ Sokõ Ap Bal Bandal Tchagui + Bacuõ Mondoliõ Ruriõ Tchagui'] },
    kyorugi: { itens: ['Matchõ Kyõrugui: chutes e simulação contra 2 alvos com 2 pessoas em movimento (troca quando um colega dá kihap)', 'Jaiu Kiõrugui', 'Shirap Kiõrugui com protetores 1x1'] },
    kiokpa: { itens: ['Tuit Tchagui ou Mondoliõ Ruriõ Tchagui'] },
  },
  5: {
    poomse: { itens: ['T’eguk O Jang'], extra: ['T’eguk Il Jang a Sa Jang'], poomseIds: ['teguk5'], extraIds: ['teguk1', 'teguk2', 'teguk3', 'teguk4'] },
    son: { exame: false, nota: MAO_REF, itens: ['Ap Kubi Arê Makõ + Uen Sõgui Me Jumõk Nêrio Tchigui', 'Ap Kubi Montong Makõ + Montong An Maki', 'Tuit Kubi Ran Sonnal Iõp Makõ + Ap Kubi Palkub Doliõ Tchigui', 'Ap Kubi Arê Makõ + Montong An Maki', 'Iõp Tchagui + Ap Kubi Palkub Pyojõk Tchigui', 'Tuit Kõa Sõgui Õlgul Ap Tchigui (Dung Jumõk)'] },
    bal: { itens: ['Tuiõ Bacuõ Ap Tchagui', 'Tuiõ Bacuõ Doliõ Tchagui', 'Tuiõ Bacuõ Mirô Tchagui', 'Tuiõ Bacuõ Nêrio Tchagui', 'Tuiõ Ap Bal Iõp Tchagui', 'Tuiõ Ap Bal Ruriõ Tchagui', 'Tuiõ Tuit Tchagui', 'Tuiõ Mondoliõ Bakat Tchagui', 'Tuiõ Mondoliõ Ruriõ Tchagui'] },
    mit: { itens: ['2 alvos fixos (Montong e Õlgul): variações de chutes por 45 segundos'] },
    kyorugi: { itens: ['Matchõ Kyõrugui: sequência de no máximo 3 chutes, depois esquiva e contra-ataque', 'Jaiu Kiõrugui', 'Shirap Kiõrugui com protetores 1x1'] },
    kiokpa: { itens: ['Chute com salto (Tuiõ Tchagui)'] },
  },
  6: {
    poomse: { nota: 'Jumbi novo: Narani Sõgui Arê Retchiõ Maki Jumbi.', itens: ['T’eguk Iuk Jang'], extra: ['T’eguk Il Jang a O Jang'], poomseIds: ['teguk6'], extraIds: ['teguk1', 'teguk2', 'teguk3', 'teguk4', 'teguk5'] },
    son: { exame: false, nota: MAO_REF, itens: ['Ap Kubi Arê Makõ + Ap Tchagõ + Tuit Kubi Montong Bakat Maki', 'Ap Kubi Ran Sonnal Õlgul Pitrõ Maki', 'Ap Kubi Õlgul Bakat Makõ + Montong Barô Jirgui', 'Ap Kubi Batang Son Montong Makõ + Montong Barô Jirgui', 'Tuit Kubi Kumgang Montong Maki'] },
    bal: { itens: ['Dubal Dang Sang Ap Tchagui', 'Dubal Dang Sang Doliõ Tchagui', 'Dubal Dang Sang Iõp Tchagui', 'Dubal Dang Sang Nêrio Tchagui', 'Dubal Dang Sang Mondoliõ Iõp Tchagui', 'Dubal Dang Sang Mondoliõ Ruriõ Tchagui', 'Banderô Pyojõk An Tchagui', 'Iõ Sokõ Banderô Doliõ Tchagui + Mondoliõ Iõp Tchagui', 'Iõ Sokõ Narê Tchagui + Banderô Doliõ Tchagui + Mondoliõ Ruriõ Tchagui'] },
    mit: { itens: ['Apurô Orun Tassôt-Bom Bal Tchagui — 5 chutes contínuos com a perna direita (espaço limitado, para noção de distância)', 'Apurô Uen Tassôt-Bom Bal Tchagui — 5 chutes contínuos com a perna esquerda', 'Apurô Iol-Bom Bal Tchagui — 10 chutes contínuos livres com as 2 pernas'] },
    kyorugi: { itens: ['Jaiu Kiõrugui', 'Shirap Kiõrugui com protetores 1x2 (troca no comando do professor)'] },
    kiokpa: { itens: ['Dubal Dang Sang Mondoliõ Ruriõ Tchagui'] },
  },
  7: {
    poomse: { nota: 'Jumbi novo: Moa Sõgui Bo Jumõk Jumbi.', itens: ['T’eguk Tchill Jang'], extra: ['T’eguk Il Jang a Iuk Jang'], poomseIds: ['teguk7'], extraIds: ['teguk1', 'teguk2', 'teguk3', 'teguk4', 'teguk5', 'teguk6'] },
    son: { exame: false, nota: MAO_REF, itens: ['Bõm Sõgui Batang Son Montong An Maki', 'Bõm Sõgui Montong Maki', 'Tuit Kubi Sonnal Arê Maki', 'Bõm Sõgui Batang Son Godrõ An Makõ + Godrõ Õlgul Ap Tchigui', 'Ap Kubi Dubõn Gaui Maki', 'Ap Kubi Montong Retchiõ Maki', 'Murup Ap Tchigui + Tuit Koa Sõgui Jetchyõ Jirgõ', 'Ap Kubi Otkorõ Arê Maki', 'Ap Sõgui Õlgul Bakat Tchigõ + Pyojõk An Tchagui + Jutchum Palkub Pyojõk Tchigui', 'Jutchum Sõgui Ran Sonnal Iõp Maki', 'Jutchum Sõgui Iõp Jirgui'] },
    bal: { itens: ['Kõdup Ap Tchagui', 'Kõdup Doliõ Tchagui', 'Kõdup Iõp Tchagui', 'Sokõ Ap Tchagui + Doliõ Tchagui', 'Sokõ Ruriõ Tchagui + Doliõ Tchagui', 'Sokõ Nêrio Tchagui + Iõp Tchagui', 'Sokõ Pitrô Tchagui + Bandal Tchagui', 'Kõdup Mondoliõ Ruriõ Tchagui', 'Mondoliõ Kõdup Iõp Tchagui', 'Mondoliõ Sokõ Ruriõ Tchagui + Doliõ Tchagui'] },
    mit: { itens: ['10 chutes contínuos em Micrõm-Bal com a perna no ar (Orun e Uen)', 'Chutes contínuos em 3 alvos fixos: Montong, Õlgul e Tuit'] },
    kyorugi: { itens: ['Rambõm Kiõrugui (numeração Sambõ Derion 1 a 25, pelos lados direito e esquerdo)', 'Jaiu Kiõrugui', 'Shirap Kiõrugui com protetores 1x3 (troca no comando do professor)'] },
    kiokpa: { itens: ['Kõdup Tchagui ou Sokõ Tchagui'] },
  },
  8: {
    poomse: { itens: ['T’eguk Pal Jang'], extra: ['T’eguk Il Jang a Tchill Jang'], poomseIds: ['teguk8'], extraIds: ['teguk1', 'teguk2', 'teguk3', 'teguk4', 'teguk5', 'teguk6', 'teguk7'] },
    son: { exame: false, nota: 'Todas as técnicas de Son Ki Sull anteriores. ' + MAO_REF, itens: ['Tuit Kubi Godrõ Montong Makõ + Ap Kubi Montong Barô Jirgui', 'Ap Kubi Ue Santul Makõ + Dankiõ Tõk Tchigui', 'Bõm Sõgui Sonnal Montong Makõ + Ap Bal Ap Tchagui + Montong Barô Jirgõ', 'Bõm Sõgui Batang Son Montong Maki', 'Tuit Kubi Godrõ Arê Maki', 'Tuit Kubi Ran Sonnal Iõp Makõ + Ap Kubi Palkub Doliõ Tchigõ + Õlgul Ap Tchigõ + Montong Bandê Jirgui'] },
    bal: { nota: 'Tchagui de demonstração nas raquetes.', itens: ['Modum Bal Ap Tchagui', 'Modum Bal Doliõ Tchagui', 'Modum Bal Iõp Tchagui', 'Gaui Tchagui', 'Tuiõ Sebõm Ap Tchagui', 'Tuiõ Sebõm Ap Tchagui + Nêrio Tchagui', 'Tuiõ Sebõm Iõp Tchagui', 'Gong Jung Iõ Tchagui', 'Il Ja Tchagui', 'Il Ja Tchagui + Doliõ Tchagui'] },
    kyorugi: { itens: ['Sebõm Kiõrugui 1 a 25', 'Shirap Kiõrugui com protetores 1x1 e 2x1'] },
    kiokpa: { itens: ['Quebramentos: Jumõk (mão), Bal (pé), Tuiõ Nolpi ou Nolbi (salto em altura ou distância), Mondoliõ ou Hin (giratório ou força)'] },
  },
  9: {
    poomse: { nota: 'Candidato à faixa preta.', itens: ['T’eguk Il Jang a Pal Jang (todos)'], poomseIds: ['teguk1', 'teguk2', 'teguk3', 'teguk4', 'teguk5', 'teguk6', 'teguk7', 'teguk8'] },
    son: { exame: false, nota: 'Todas as técnicas de Son Ki Sull de 10º a 2º Gub. ' + MAO_REF, itens: [] },
    bal: { nota: 'Todas as técnicas de Bal Ki Sull de 10º a 2º Gub.', itens: ['Revisão de todos os chutes de 10º a 2º Gub', 'Tchagui de demonstração nas raquetes'] },
    hosin: { itens: ['2 contra pegadas nos pulsos', '2 contra pegadas na roupa', '2 contra soco', '2 contra chute', '2 contra defesas no solo'] },
    mit: { itens: ['Chutes contínuos em 4 alvos fixos (2 Montong e 2 Õlgul) nas 4 direções'] },
    kiokpa: { itens: ['Quebramentos: Jumõk, Bal, Tuiõ Nolpi ou Nolbi, Mondoliõ ou Hin'] },
    kyorugi: { itens: ['Shirap Kiõrugui com protetores 1x1 e 2x1'] },
  },
  // Faixa preta: programa para quem vai a 2º Dan (dan 1) e a 3º Dan (dan 2 ou mais)
  10: {
    poomse: { nota: 'Candidato a 2º Dan.', itens: ['Koryo', 'Kumgang'], extra: ['T’eguk Il Jang a Pal Jang'], poomseIds: ['koryo', 'kumgang'], extraIds: ['teguk1', 'teguk2', 'teguk3', 'teguk4', 'teguk5', 'teguk6', 'teguk7', 'teguk8'] },
    son: { exame: false, nota: 'Técnicas de demonstração (aparecem em Koryo e Kumgang).', itens: ['Ap Kubi Arê Makõ Kaljebi', 'Ap Kubi Murup Kokki', 'Ap An Palmõk Montong Retchiõ Maki', 'Jutchum Sõgui Jumõk Pyojõk Jirgui', 'Ap Kubi Pyon Son Kut Arê Jetchyõ Tchirugui', 'Ap Sõgui Nulõ Maki', 'Jutchum Sõgui Palkub Iõp Tchigui', 'Ap Kubi Sonnal An Tchigõ Arê Maki', 'Ap Kubi Sonnal Bakat Tchigõ Arê Maki', 'Ap Kubi Batang Son Tõk Tchigui', 'Hak Dari Sõgui Kumgang Maki', 'Jutchum Sõgui Kundol Tchigui', 'Jutchum Sõgui Santul Maki', 'Jutchum Sõgui An Palmõk Montong Retchiõ Maki'] },
    bal: { nota: 'Todas as técnicas de Bal Ki Sull de 9º a 1º Gub + demonstração nas raquetes.', itens: ['Iõ Sokõ Kõdup Ap Tchagui + Sokõ Doliõ Tchagui + Iõp Tchagui + Ap Kubi Ran Sonnal Arê Makõ + Barô Agui Son Kaljebi', 'Iõ Sokõ Kõdup Iõp Tchagui + Sokõ An Tchagui + Bakat Tchagui + Ap Kubi Murup Kokki', 'Iõ Sokõ Kõdup Doliõ Tchagui + Banderô Sokõ Doliõ Tchagui + Iõp Tchagui + Jutchum Palkub Iõp Tchigui', 'Iõ Sokõ Mondoliõ Kõdup Iõp Tchagui + Sokõ Narê Tchagui + Iõp Tchagui + Ap Kubi Ran Sonnal Bakat Tchigõ Arê Maki', 'Sokõ An Tchagui + Iõp Tchagui + Kõdup Mondoliõ Ruriõ Tchagui + Ap Kubi Barô Agui Son Kaljebi', 'Sokõ Pitrõ Tchagui + Bandal Tchagui + Sokõ Banderô Nêrio Tchagui + Iõp Tchagui + Banderô Nêrio Tchagui + Iõp Tchagui + Jutchum Sõgui Kundol Tchigui', 'Hak Dari Sõgui Kumgang Maki + Sokõ Ruriõ Tchagui + Iõp Tchagui + Dubal Dang Sang Mondoliõ Iõp Tchagui', 'Mondoliõ Sokõ Ruriõ Tchagui + Doliõ Tchagui + Dubal Dang Sang Mondoliõ Ruriõ Tchagui + Ap Kubi Batang Son Tõk Tchigui'] },
    hosin: { itens: ['2 contra pegadas nos pulsos', '2 contra pegadas na roupa', '2 contra soco', '2 contra chute', '2 contra defesas no solo'] },
    mit: { itens: ['Chutes contínuos em Micrõm-Bal com a perna no ar'] },
  },
};

// Programa para faixa preta indo a 3º Dan
export const CURRICULO_3DAN = {
  poomse: { nota: 'Candidato a 3º Dan.', itens: ['Taebaek', 'Pyongwon'], extra: ['T’eguk Il Jang a Kumgang'], poomseIds: ['taebaek', 'pyongwon'], extraIds: ['teguk1', 'teguk2', 'teguk3', 'teguk4', 'teguk5', 'teguk6', 'teguk7', 'teguk8', 'koryo', 'kumgang'] },
  son: { exame: false, nota: 'Técnicas de demonstração (aparecem em Taebaek e Pyongwon).', itens: ['Bõm Sõgui Sonnal Arê Retchiõ Maki', 'Anurõ Jetchyõturõ + Ap Kubi Montong Barô Jirgui', 'Tuit Kubi Kumgang Makõ + Dankiõ Tõk Jirgõ + Montong Iõp Jirgui', 'Ap Kubi Palkub Oliõ Tchigui', 'Jutchum Godrõ Õlgul Iõp Maki', 'Ap Sõgui Nulõ Maki', 'Jutchum Sõgui Palkub Iõp Tchigui', 'Jutchum Sõgui Dubõn Dung Jumõk Dankiõ Tõk Tchigui', 'Ap Kõa Sõgui Mogue Tchigui', 'Jutchum Sõgui Retchiõ Santul Maki'] },
  bal: { nota: 'Todas as técnicas de Bal Ki Sull de 9º a 1º Gub + demonstração nas raquetes.', itens: ['Iõ Sokõ Sebõm Ap Tchagui + Banderô Sokõ Doliõ Tchagui + Iõp Tchagui', 'Iõ Sokõ Sebõm Iõp Tchagui + Banderô Sokõ Ap Tchagui + Doliõ Tchagui', 'Iõ Sokõ Sebõm Doliõ Tchagui + Banderô Sokõ Doliõ Tchagui + Ruriõ Tchagui', 'Iõ Sokõ Mondoliõ Kõdup Iõp Tchagui + Sokõ An Tchagui + Bakat Tchagui + Iõp Tchagui', 'Sokõ Nêrio Tchagui + Iõp Tchagui + Ruriõ Tchagui + Sokõ Mondoliõ Ruriõ Tchagui + Doliõ Tchagui', 'Banderô Sokõ Nêrio Tchagui + Pitrõ Tchagui + Bandal Tchagui + Mondoliõ Sokõ Iõp Tchagui + Ruriõ Tchagui + Doliõ Tchagui', 'Dubal Dang Sang Kõdup Ap Tchagui', 'Dubal Dang Sang Mondoliõ Kõdup Iõp Tchagui', 'Dubal Dang Sang Sokõ Nêrio Tchagui + Iõp Tchagui + Dubal Dang Sang Mondoliõ Ruriõ Tchagui + Doliõ Tchagui'] },
  hosin: { itens: ['4 contra estrangulamento', '2 contra gravata', '2 contra bastão', '2 contra faca', '2 contra armas de fogo'] },
  mit: { itens: ['Chutes contínuos em Micrõm-Bal com a perna no ar'] },
};

export function curriculoDe(nivel, dan = 1) {
  if (nivel === 10 && dan >= 2) return CURRICULO_3DAN;
  return CURRICULO[nivel] || {};
}

// Quais itens do checklist valem para cada faixa
export function checkItensDe(nivel, dan = 1) {
  const c = curriculoDe(nivel, dan);
  const itens = new Set(['poomse']);
  for (const [sec, dados] of Object.entries(c)) {
    if (dados.exame === false) continue;
    const ck = SECOES[sec]?.check;
    if (!ck) continue;
    if (ck === 'mao' && nivel >= NIVEL_NOMES_DECORADOS) continue;
    itens.add(ck);
  }
  if (nivel >= NIVEL_NOMES_DECORADOS) itens.add('nomes');
  const ordem = Object.keys(CHECK_ITENS);
  return ordem.filter((k) => itens.has(k));
}

// ------- Dicionário (coreano abrasileirado do PDF -> romanização oficial -> significado) -------
// ok:false = termo que eu (Claude) não tenho certeza; aparece marcado para o professor conferir.
export const GLOSSARIO = [
  // Bases
  { t: 'Sõgui', r: 'seogi', s: 'Base / postura', g: 'Bases' },
  { t: 'Narani Sõgui', r: 'naranhi seogi', s: 'Base paralela, pés na largura dos ombros', g: 'Bases' },
  { t: 'Moa Sõgui', r: 'moa seogi', s: 'Pés juntos', g: 'Bases' },
  { t: 'Jutchum Sõgui', r: 'juchum seogi', s: 'Base de cavaleiro (montaria)', g: 'Bases' },
  { t: 'Ap Sõgui', r: 'ap seogi', s: 'Base curta, como um passo normal de caminhada', g: 'Bases' },
  { t: 'Ap Kubi', r: 'ap kubi', s: 'Base longa à frente, joelho da frente flexionado', g: 'Bases' },
  { t: 'Tuit Kubi', r: 'dwit kubi', s: 'Base recuada, peso na perna de trás', g: 'Bases' },
  { t: 'Bõm Sõgui', r: 'beom seogi', s: 'Base do tigre', g: 'Bases' },
  { t: 'Uen Sõgui', r: 'oen seogi', s: 'Base “esquerda” (pés em L, usada no T’eguk O Jang)', g: 'Bases' },
  { t: 'Tuit Kõa Sõgui', r: 'dwi kkoa seogi', s: 'Base cruzada atrás', g: 'Bases' },
  { t: 'Ap Kõa Sõgui', r: 'ap kkoa seogi', s: 'Base cruzada à frente', g: 'Bases' },
  { t: 'Hak Dari Sõgui', r: 'hakdari seogi', s: 'Base da garça (apoio numa perna)', g: 'Bases' },
  { t: 'Jumbi / Kibon Jumbi', r: 'junbi / gibon junbi', s: 'Posição de preparação / preparação básica', g: 'Bases' },
  { t: 'Bo Jumõk Jumbi', r: 'bojumeok junbi', s: 'Preparação com o punho coberto pela outra mão', g: 'Bases' },
  { t: 'T’ong-milgui Jumbi', r: 'tongmilgi junbi', s: 'Preparação “empurrando a rocha” (Koryo)', g: 'Bases' },
  { t: 'Arê Retchiõ Maki Jumbi', r: 'arae hecheo makgi junbi', s: 'Preparação com defesa baixa em cunha (T’eguk Iuk Jang)', g: 'Bases' },
  // Alturas e lados
  { t: 'Arê', r: 'arae', s: 'Baixo (abaixo da cintura)', g: 'Alturas e direções' },
  { t: 'Montong', r: 'momtong', s: 'Tronco (altura do plexo)', g: 'Alturas e direções' },
  { t: 'Õlgul', r: 'eolgul', s: 'Rosto (altura da cabeça)', g: 'Alturas e direções' },
  { t: 'Orun', r: 'oreun', s: 'Direita', g: 'Alturas e direções' },
  { t: 'Uen', r: 'oen', s: 'Esquerda', g: 'Alturas e direções' },
  { t: 'Ap / Tuit / Iõp', r: 'ap / dwi / yeop', s: 'Frente / trás / lado', g: 'Alturas e direções' },
  { t: 'An / Bakat', r: 'an / bakkat', s: 'De fora para dentro / de dentro para fora', g: 'Alturas e direções' },
  { t: 'Apurô', r: 'apeuro', s: 'Para a frente', g: 'Alturas e direções' },
  { t: 'Duirõ', r: 'dwiro', s: 'Para trás', g: 'Alturas e direções' },
  // Partes do corpo
  { t: 'Jumõk', r: 'jumeok', s: 'Punho', g: 'Armas do corpo' },
  { t: 'Dung Jumõk', r: 'deung jumeok', s: 'Costas do punho', g: 'Armas do corpo' },
  { t: 'Me Jumõk', r: 'me jumeok', s: 'Punho-martelo (lateral do punho)', g: 'Armas do corpo' },
  { t: 'Sonnal / Ran Sonnal', r: 'sonnal / han sonnal', s: 'Faca da mão / uma faca da mão', g: 'Armas do corpo' },
  { t: 'Sonnal Dung', r: 'sonnal deung', s: 'Costas da faca da mão (lado do polegar)', g: 'Armas do corpo' },
  { t: 'Batang Son', r: 'batangson', s: 'Palma da mão (base)', g: 'Armas do corpo' },
  { t: 'Pyon Son Kut', r: 'pyeonsonkkeut', s: 'Ponta dos dedos com a mão estendida', g: 'Armas do corpo' },
  { t: 'Palkub', r: 'palkup', s: 'Cotovelo', g: 'Armas do corpo' },
  { t: 'Murup', r: 'mureup', s: 'Joelho', g: 'Armas do corpo' },
  { t: 'Palmõk / An Palmõk', r: 'palmok / an palmok', s: 'Antebraço / parte interna do antebraço', g: 'Armas do corpo' },
  { t: 'Bal / Ap Bal / Tuit Bal', r: 'bal / ap bal / dwit bal', s: 'Pé / perna da frente / perna de trás', g: 'Armas do corpo' },
  // Defesas
  { t: 'Maki / Makõ', r: 'makgi', s: 'Defesa (Makõ = defendendo, seguida de outra técnica)', g: 'Defesas' },
  { t: 'Arê Maki', r: 'arae makgi', s: 'Defesa baixa', g: 'Defesas' },
  { t: 'Õlgul Maki', r: 'eolgul makgi', s: 'Defesa alta (do rosto)', g: 'Defesas' },
  { t: 'Montong An Maki', r: 'momtong an makgi', s: 'Defesa de tronco de fora para dentro', g: 'Defesas' },
  { t: 'Montong Bakat Maki', r: 'momtong bakkat makgi', s: 'Defesa de tronco de dentro para fora', g: 'Defesas' },
  { t: 'Iõp Maki', r: 'yeop makgi', s: 'Defesa lateral', g: 'Defesas' },
  { t: 'Godrõ', r: 'geodeureo', s: 'Defesa reforçada (com a outra mão apoiando)', g: 'Defesas' },
  { t: 'Gaui Maki', r: 'gawi makgi', s: 'Defesa em tesoura', g: 'Defesas' },
  { t: 'Retchiõ Maki', r: 'hecheo makgi', s: 'Defesa em cunha (abrindo os braços)', g: 'Defesas' },
  { t: 'Otkorõ Arê Maki', r: 'eotgeoreo arae makgi', s: 'Defesa baixa com os punhos cruzados', g: 'Defesas' },
  { t: 'Kumgang Maki', r: 'geumgang makgi', s: 'Defesa diamante (alta e baixa juntas)', g: 'Defesas' },
  { t: 'Santul / Ue Santul Maki', r: 'santeul / oesanteul makgi', s: 'Defesa montanha / meia montanha', g: 'Defesas' },
  { t: 'Nulõ Maki', r: 'nulleo makgi', s: 'Defesa pressionando para baixo', g: 'Defesas' },
  { t: 'Pitrõ Maki', r: 'biteureo makgi', s: 'Defesa torcida', g: 'Defesas' },
  // Ataques de mão
  { t: 'Jirgui / Jirugui', r: 'jireugi', s: 'Soco', g: 'Ataques de mão' },
  { t: 'Barô Jirgui', r: 'baro jireugi', s: 'Soco com a mão contrária à perna da frente', g: 'Ataques de mão' },
  { t: 'Bandê Jirgui', r: 'bandae jireugi', s: 'Soco com a mão do mesmo lado da perna da frente', g: 'Ataques de mão' },
  { t: 'Dubõn / Sebõm Jirgui', r: 'dubeon / sebeon jireugi', s: 'Soco duplo / triplo', g: 'Ataques de mão' },
  { t: 'Seuõ Jirgui', r: 'sewo jireugi', s: 'Soco vertical', g: 'Ataques de mão' },
  { t: 'Jetchiõ Jirgui', r: 'jecheo jireugi', s: 'Soco de baixo para cima (punho virado)', g: 'Ataques de mão' },
  { t: 'Doliõ Jirgui', r: 'dollyeo jireugi', s: 'Soco circular (gancho)', g: 'Ataques de mão' },
  { t: 'Pyojõk Jirgui / Tchigui', r: 'pyojeok', s: 'Golpe no alvo (na própria mão)', g: 'Ataques de mão' },
  { t: 'Dankiõ Tõk Jirgui', r: 'danggyeo teok jireugi', s: 'Soco no queixo puxando o adversário', g: 'Ataques de mão' },
  { t: 'Tchigui / Tchigõ', r: 'chigi', s: 'Golpe / batida', g: 'Ataques de mão' },
  { t: 'Nêrio Tchigui', r: 'naeryeo chigi', s: 'Golpe de cima para baixo', g: 'Ataques de mão' },
  { t: 'Jebipoom Mõk Tchigui', r: 'jebipum mok chigi', s: '“Andorinha”: defende e golpeia o pescoço ao mesmo tempo', g: 'Ataques de mão' },
  { t: 'Sêuo Tchirugui', r: 'sewo jjireugi', s: 'Estocada com a ponta dos dedos (mão vertical)', g: 'Ataques de mão' },
  { t: 'Palkub Oliõ Tchigui', r: 'palkup ollyeo chigi', s: 'Cotovelada de baixo para cima', g: 'Ataques de mão' },
  { t: 'Kaljebi', r: 'kaljaebi', s: 'Golpe na garganta com a mão em “V” (polegar e indicador)', g: 'Ataques de mão' },
  { t: 'Murup Kokki', r: 'mureup kkeokki', s: 'Quebra com o joelho', g: 'Ataques de mão' },
  { t: 'Kundol Tchigui', r: 'keun dolcheogi', s: '“Grande dobradiça” (Kumgang)', g: 'Ataques de mão' },
  { t: 'Jagun Dol Tchigui', r: 'jageun dolcheogi', s: '“Pequena dobradiça” (Taebaek, Pyongwon)', g: 'Ataques de mão' },
  { t: 'Mogue Tchigui', r: 'meonggae chigi', s: 'Golpe “canga”: cotovelos para os lados (Pyongwon) — confere', g: 'Ataques de mão', ok: false },
  { t: 'Miturõ Pegui', r: '?', s: 'Soltar a mão agarrada (Taebaek) — confere', g: 'Ataques de mão', ok: false },
  // Chutes
  { t: 'Tchagui', r: 'chagi', s: 'Chute', g: 'Chutes' },
  { t: 'Ap Õligui', r: 'ap olligi', s: 'Elevação frontal da perna estendida (aquecimento/flexibilidade)', g: 'Chutes' },
  { t: 'Ap Tchagui', r: 'ap chagi', s: 'Chute frontal', g: 'Chutes' },
  { t: 'An Tchagui', r: 'an chagi', s: 'Chute de fora para dentro (meia-lua para dentro)', g: 'Chutes' },
  { t: 'Bakat Tchagui', r: 'bakkat chagi', s: 'Chute de dentro para fora', g: 'Chutes' },
  { t: 'Doliõ Tchagui', r: 'dollyeo chagi', s: 'Chute circular', g: 'Chutes' },
  { t: 'Bandal Tchagui', r: 'bandal chagi', s: 'Chute meia-lua (circular curto, peito do pé)', g: 'Chutes' },
  { t: 'Iõp Tchagui', r: 'yeop chagi', s: 'Chute lateral', g: 'Chutes' },
  { t: 'Nêrio Tchagui', r: 'naeryeo chagi', s: 'Chute descendente (machado)', g: 'Chutes' },
  { t: 'Mirô Tchagui', r: 'mireo chagi', s: 'Chute empurrando', g: 'Chutes' },
  { t: 'Ruriõ Tchagui', r: 'huryeo chagi', s: 'Chute gancho', g: 'Chutes' },
  { t: 'Tuit Tchagui', r: 'dwit chagi', s: 'Chute para trás', g: 'Chutes' },
  { t: 'Narê Tchagui', r: 'narae chagi', s: 'Chute duplo alternado no ar', g: 'Chutes' },
  { t: 'Pitrô Tchagui', r: 'biteureo chagi', s: 'Chute torcido', g: 'Chutes' },
  { t: 'Gaui Tchagui', r: 'gawi chagi', s: 'Chute tesoura', g: 'Chutes' },
  { t: 'Pyojõk An Tchagui', r: 'pyojeok an chagi', s: 'Chute para dentro batendo na própria mão (alvo)', g: 'Chutes' },
  { t: 'Il Ja Tchagui', r: 'ilja chagi', s: 'Voadora lateral com o corpo reto — confere', g: 'Chutes', ok: false },
  { t: 'Gong Jung Iõ Tchagui', r: 'gongjung ...', s: 'Chute aéreo (“gongjung” = no ar) — confere qual é', g: 'Chutes', ok: false },
  // Modificadores de chute
  { t: 'Mondoliõ', r: 'momdollyeo', s: 'Girando o corpo (giratório)', g: 'Jeito de chutar' },
  { t: 'Banderô', r: 'bandae dollyeo', s: 'Giro para o lado contrário (reverso)', g: 'Jeito de chutar' },
  { t: 'Tuiõ', r: 'twimyeo', s: 'Saltando', g: 'Jeito de chutar' },
  { t: 'Dubal Dang Sang', r: 'dubal dangseong', s: 'Salto trocando as pernas no ar (finta com uma, chuta com a outra)', g: 'Jeito de chutar' },
  { t: 'Modum Bal', r: 'modumbal', s: 'Saltando com os pés juntos', g: 'Jeito de chutar' },
  { t: 'Tuiõ Sebõm', r: 'twimyeo sebeon', s: 'Três chutes no mesmo salto', g: 'Jeito de chutar' },
  { t: 'Kõdup', r: 'geodeup', s: 'Repetido com a mesma perna, sem apoiar', g: 'Jeito de chutar' },
  { t: 'Sokõ', r: 'seokkeo', s: 'Misturado: chutes diferentes com a mesma perna, sem apoiar', g: 'Jeito de chutar' },
  { t: 'Iõ Sokõ', r: 'ieo', s: 'Chutes encadeados (combinação)', g: 'Jeito de chutar' },
  { t: 'Jajun Bal', r: 'jajeun bal', s: 'Passo rápido de ajuste (pulinho) antes do chute', g: 'Jeito de chutar' },
  { t: 'Bacuõ', r: 'bakkwo', s: 'Trocando a base', g: 'Jeito de chutar' },
  { t: 'Jejari', r: 'jejari', s: 'No lugar', g: 'Jeito de chutar' },
  { t: 'Tassôt-Bom / Iol-Bom', r: 'daseot beon / yeol beon', s: 'Cinco vezes / dez vezes', g: 'Jeito de chutar' },
  { t: 'Micrõm-Bal', r: 'mikkeureum bal', s: 'Passo deslizado', g: 'Jeito de chutar' },
  // Deslocamentos
  { t: 'Bal Nolim', r: 'bal nollim', s: 'Trabalho de pés / deslocamentos', g: 'Deslocamentos' },
  { t: 'Nagamiõ', r: 'nagamyeo', s: 'Avançando', g: 'Deslocamentos' },
  { t: 'Murmiõ / Murumiõ', r: 'mulleonamyeo', s: 'Recuando', g: 'Deslocamentos' },
  { t: 'Crõ / Crumiõ', r: 'georeo / georeumyeo', s: 'Dando um passo / andando', g: 'Deslocamentos' },
  { t: 'Ran-Gõrum', r: 'han georeum', s: 'Um passo', g: 'Deslocamentos' },
  { t: 'Micrõ', r: 'mikkeureo', s: 'Deslizando', g: 'Deslocamentos' },
  { t: 'Gatchin', r: '?', s: 'Tipo de passo (provavelmente passo curto/encadeado) — confere', g: 'Deslocamentos', ok: false },
  { t: 'Anurõ Jetchyõturõ', r: '?', s: 'Torção de pulso para soltar/agarrar (Taebaek) — confere', g: 'Deslocamentos', ok: false },
  // Luta e outros
  { t: 'Kiõrugui', r: 'gyeorugi', s: 'Luta', g: 'Luta e treino' },
  { t: 'Jaiu Kiõrugui', r: 'jayu gyeorugi', s: 'Luta livre', g: 'Luta e treino' },
  { t: 'Matchõ Kyõrugui', r: 'matchwo gyeorugi', s: 'Luta combinada (ensaiada)', g: 'Luta e treino' },
  { t: 'Shirap Kiõrugui', r: 'sihap gyeorugi', s: 'Luta de competição, com contato e protetores', g: 'Luta e treino' },
  { t: 'Rambõm Kiõrugui', r: 'hanbeon gyeorugi', s: 'Luta de um passo (sequências numeradas)', g: 'Luta e treino' },
  { t: 'Sebõm Kiõrugui', r: 'sebeon gyeorugi', s: 'Luta de três passos', g: 'Luta e treino' },
  { t: 'Sambõ Derion', r: '?', s: 'Numeração das sequências de luta de passos (1 a 25) — confere', g: 'Luta e treino', ok: false },
  { t: 'Mit Tchagui', r: 'mit chagi', s: 'Chutes na raquete', g: 'Luta e treino' },
  { t: 'Kiõkpa', r: 'gyeokpa', s: 'Quebramento', g: 'Luta e treino' },
  { t: 'Nolpi / Nolbi / Hin', r: 'nopi / neolbi / him', s: 'Quebramento de altura / de distância / de força', g: 'Luta e treino' },
  { t: 'Hosin Sull', r: 'hosinsul', s: 'Defesa pessoal', g: 'Luta e treino' },
  { t: 'Son Ki Sull / Bal Ki Sull', r: 'son gisul / bal gisul', s: 'Técnicas de mão / técnicas de pé', g: 'Luta e treino' },
  { t: 'Kibon Dong Jak', r: 'gibon dongjak', s: 'Movimentos básicos', g: 'Luta e treino' },
  { t: 'Jaiu Sull', r: 'jayu sul', s: 'Combinações livres de técnicas', g: 'Luta e treino' },
  { t: 'Poom-se', r: 'poomsae', s: 'Forma: luta imaginária com sequência fixa', g: 'Luta e treino' },
  { t: 'Kihap', r: 'gihap', s: 'Grito que une energia (KI) e harmonia (HAP)', g: 'Luta e treino' },
  // Comandos
  { t: 'Tcharyõt', r: 'charyeot', s: 'Sentido / atenção', g: 'Comandos' },
  { t: 'Kyõng-ne', r: 'gyeongnye', s: 'Saudação (cumprimento)', g: 'Comandos' },
  { t: 'Jumbi', r: 'junbi', s: 'Preparar', g: 'Comandos' },
  { t: 'Sijak', r: 'sijak', s: 'Começar', g: 'Comandos' },
  { t: 'Kalyõ', r: 'gallyeo', s: 'Separar / parar (na luta)', g: 'Comandos' },
  { t: 'Kyesok', r: 'gyesok', s: 'Continuar', g: 'Comandos' },
  { t: 'Kuman', r: 'geuman', s: 'Terminar / parar', g: 'Comandos' },
  { t: 'Barô', r: 'baro', s: 'Voltar à posição', g: 'Comandos' },
  { t: 'Shió', r: 'swieo', s: 'Descansar', g: 'Comandos' },
  { t: 'Dorá', r: 'dora', s: 'Virar', g: 'Comandos' },
  // Graduação e lugares
  { t: 'Gub / Dan / Poom', r: 'geup / dan / pum', s: 'Graus coloridos / faixa preta / faixa preta para menores de 15 anos', g: 'Dojang' },
  { t: 'Dojang', r: 'dojang', s: 'Local de treino (“lugar de buscar o caminho”)', g: 'Dojang' },
  { t: 'Dobok', r: 'dobok', s: 'Uniforme: calça (terra), blusa (céu) e faixa (o homem)', g: 'Dojang' },
  { t: 'Kiosannim / Sabõmnim / Kwanjanim', r: 'gyosanim / sabeomnim / gwanjangnim', s: 'Professor (1º–3º Dan) / Mestre (4º–6º) / Grão-mestre (7º+)', g: 'Dojang' },
];

export const CONTAGEM = [
  ['1', 'Hana', 'Il'], ['2', 'Dul', 'I'], ['3', 'Set', 'Sam'], ['4', 'Net', 'Sa'], ['5', 'Dasõt', 'O'],
  ['6', 'Iosõt', 'Iuk'], ['7', 'Ilgop', 'Tchill'], ['8', 'Iodol', 'Pal'], ['9', 'Arop', 'Gu'], ['10', 'Iol', 'Ship'],
];

export const ESPIRITO = ['Cortesia', 'Integridade', 'Perseverança', 'Autocontrole', 'Espírito indomável'];
export const JURAMENTO = ['Observar as regras do Taekwondo', 'Respeitar o instrutor e meus superiores', 'Nunca fazer mau uso do Taekwondo', 'Construir um mundo mais pacífico', 'Ser campeão da liberdade e da justiça'];
