// O que é cada técnica do currículo, como se faz e como fala.
// O nome é lido em pedaços (base, altura, arma do corpo, técnica, jeito de chutar, deslocamento)
// e a explicação é montada a partir deles. Assim toda técnica do currículo tem explicação,
// inclusive as combinações ("Iõ Sokõ ... + ...").
// duvida: true = pedaço que eu (Claude) não tenho certeza; aparece com "confere" para o professor.
// fala: sílabas do jeito que se escreve no dojang (o "R" do começo soa como em "rato", "gui" como em "guitarra").

const sem = (s) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();

const V = new Map();
function t(chaves, d) {
  for (const k of [].concat(chaves)) V.set(k, d);
}

// ---------- bases ----------
const BASES = {
  apkubi: { pt: 'em base longa', como: 'Base longa (Ap Kubi): joelho da frente dobrado em cima do pé, perna de trás esticada, pé de trás virado uns 30°.' },
  tuitkubi: { pt: 'em base recuada', como: 'Base recuada (Tuit Kubi): pés em L, uns dois pés de distância, quase todo o peso na perna de trás, com o joelho de trás dobrado.' },
  jutchum: { pt: 'em base de cavaleiro', como: 'Base de cavaleiro (Jutchum Sõgui): pés paralelos, bem afastados, joelhos dobrados como montando a cavalo, tronco reto.' },
  moa: { pt: 'com os pés juntos', como: 'Pés juntos (Moa Sõgui), corpo reto.' },
  narani: { pt: 'em base paralela', como: 'Base paralela (Narani Sõgui): pés na largura dos ombros, apontando para a frente.' },
  hakdari: { pt: 'na base da garça', como: 'Base da garça (Hak Dari Sõgui): apoio numa perna dobrada, com a sola do outro pé encostada do lado do joelho de apoio.' },
};
t('ap kubi', { tipo: 'base', id: 'apkubi', fala: 'ap ku-bi', ko: '앞굽이' });
t('tuit kubi', { tipo: 'base', id: 'tuitkubi', fala: 'tuit ku-bi', ko: '뒷굽이' });
t('jutchum sogui', { tipo: 'base', id: 'jutchum', fala: 'ju-tchum só-gui', ko: '주춤서기' });
t('jutchum', { tipo: 'base', id: 'jutchum', fala: 'ju-tchum', ko: '주춤' });
t('moa sogui', { tipo: 'base', id: 'moa', fala: 'mo-a só-gui', ko: '모아서기' });
t('narani', { tipo: 'base', id: 'narani', fala: 'na-ra-ni', ko: '나란히' });
t('hak dari sogui', { tipo: 'base', id: 'hakdari', fala: 'rak da-ri só-gui', ko: '학다리서기' });

// ---------- alturas e direções ----------
t('are', { tipo: 'altura', id: 'are', fala: 'a-rê', ko: '아래' });
t('montong', { tipo: 'altura', id: 'montong', fala: 'mon-tong', ko: '몸통' });
t('olgul', { tipo: 'altura', id: 'olgul', fala: 'ól-gul', ko: '얼굴' });
t('an', { tipo: 'dir', id: 'an', fala: 'an', ko: '안' });
t('bakat', { tipo: 'dir', id: 'bakat', fala: 'ba-kat', ko: '바깥' });
t('iop', { tipo: 'dir', id: 'iop', fala: 'ióp', ko: '옆' });
t('ap', { tipo: 'dir', id: 'ap', fala: 'ap', ko: '앞' });

// ---------- armas do corpo ----------
const ARMAS = {
  sonnal1: { pt: 'uma faca da mão', como: 'Mão aberta, dedos juntos e firmes: bate com a borda do lado do dedo mínimo (faca da mão).' },
  sonnal2: { pt: 'as duas facas da mão', como: 'As duas mãos abertas, dedos juntos e firmes.' },
  anpalmok: { pt: 'a parte de dentro do antebraço', como: 'Bate com a parte de dentro do antebraço (lado do polegar).' },
  dungjumok: { pt: 'as costas do punho', como: 'Bate com as costas do punho, num movimento de chicote.' },
  batang: { pt: 'a base da palma', como: 'Mão aberta, dedos puxados para trás: bate com a base da palma.' },
  agui: { pt: 'a mão em V', como: 'Mão aberta em V, entre o polegar e o indicador, como uma pinça.' },
  palkub: { pt: 'o cotovelo', como: 'Braço bem dobrado: bate com a ponta do cotovelo.' },
  murup: { pt: 'o joelho', como: 'Bate com o joelho, subindo com força.' },
};
t('ran sonnal', { tipo: 'arma', id: 'sonnal1', fala: 'ran son-nal', ko: '한손날' });
t('sonnal', { tipo: 'arma', id: 'sonnal2', fala: 'son-nal', ko: '손날' });
t('an palmok', { tipo: 'arma', id: 'anpalmok', fala: 'an pal-mók', ko: '안팔목' });
t('dung jumok', { tipo: 'arma', id: 'dungjumok', fala: 'dung ju-mók', ko: '등주먹' });
t('batang son', { tipo: 'arma', id: 'batang', fala: 'ba-tang son', ko: '바탕손' });
t('agui son', { tipo: 'arma', id: 'agui', fala: 'a-gui son', ko: '아귀손' });
t('palkub', { tipo: 'arma', id: 'palkub', fala: 'pal-kub', ko: '팔굽' });
t('murup', { tipo: 'arma', id: 'murup', fala: 'mu-rup', ko: '무릎' });

// ---------- jeitos das técnicas de mão ----------
t('baro', { tipo: 'mmao', id: 'baro', fala: 'ba-rô', ko: '바로' });
t('dubon', { tipo: 'mmao', id: 'dubon', fala: 'du-bón', ko: '두번' });
t('sebom', { tipo: 'mmao', id: 'sebom', fala: 'se-bóm', ko: '세번' });
t('seuo', { tipo: 'mmao', id: 'seuo', fala: 'se-uó', ko: '세워' });
t('jetchio', { tipo: 'mmao', id: 'jetchio', fala: 'je-tchió', ko: '젖혀' });
t('dolio', { tipo: 'mmao', id: 'dolio', fala: 'do-lió', ko: '돌려' });
t('dung', { tipo: 'mmao', id: 'dung', fala: 'dung', ko: '등' });

// ---------- técnicas de mão ----------
t('jirgui', { tipo: 'mao', id: 'jirgui', fala: 'jir-gui', ko: '지르기' });
t('maki', { tipo: 'mao', id: 'maki', fala: 'ma-ki', ko: '막기' });
t('mako', { tipo: 'mao', id: 'maki', fala: 'ma-kô', ko: '막고', segue: true });
t('tchigui', { tipo: 'mao', id: 'tchigui', fala: 'tchi-gui', ko: '치기' });
t('tchigo', { tipo: 'mao', id: 'tchigui', fala: 'tchi-gô', ko: '치고', segue: true });
t('kaljebi', { tipo: 'mao', id: 'kaljebi', fala: 'kal-je-bi', ko: '칼재비' });
t('kokki', { tipo: 'mao', id: 'kokki', fala: 'kók-ki', ko: '꺾기', duvida: true });
t('kumgang maki', { tipo: 'mao', id: 'kumgang', fala: 'kum-gang ma-ki', ko: '금강막기' });
t('kundol tchigui', { tipo: 'mao', id: 'kundol', fala: 'kun-dol tchi-gui', ko: '큰돌쩌귀', duvida: true });
t('tok tchigui', { tipo: 'mao', id: 'tok', fala: 'tók tchi-gui', ko: '턱치기' });

// ---------- chutes ----------
const CHUTES = {
  apoligui: { pt: 'Elevação frontal da perna esticada', como: 'A perna esticada sobe na frente o mais alto possível, sem dobrar o joelho, e desce controlada. Tronco reto.' },
  ap: { pt: 'Chute frontal', como: 'Suba o joelho dobrado até a altura do alvo, estique a perna batendo com a planta do pé (dedos puxados para cima) e recolha o joelho antes de descer.' },
  an: { pt: 'Chute de fora para dentro (meia-lua para dentro)', como: 'A perna quase esticada faz um arco de fora para dentro, passando na frente do corpo, e bate com a sola.' },
  bakat: { pt: 'Chute de dentro para fora (meia-lua para fora)', como: 'A perna quase esticada faz um arco de dentro para fora e bate com a borda de fora do pé.' },
  dolio: { pt: 'Chute circular', como: 'Suba o joelho de lado, gire no pé de apoio (calcanhar virado para o alvo) e estique a perna em arco, batendo com o peito do pé. Recolha antes de descer.' },
  bandal: { pt: 'Chute meia-lua (circular curto, no tronco)', como: 'Como o Doliõ, só que mais curto e rápido, com o quadril menos virado; bate com o peito do pé no tronco.' },
  iop: { pt: 'Chute lateral', como: 'Suba o joelho dobrado junto ao peito, vire o quadril de lado e empurre a perna reta, batendo com a faca do pé (borda e calcanhar). O tronco inclina para trás.' },
  nerio: { pt: 'Chute descendente (machado)', como: 'A perna esticada sobe bem alto na frente e desce reta, batendo de cima para baixo com o calcanhar ou a sola.' },
  miro: { pt: 'Chute empurrando', como: 'Suba o joelho e empurre com a sola inteira, levando o quadril para a frente; serve para afastar o adversário.' },
  rurio: { pt: 'Chute gancho', como: 'Estique a perna um pouco ao lado e além do alvo e puxe o calcanhar de volta dobrando o joelho, como um gancho.' },
  tuit: { pt: 'Chute para trás', como: 'Gire de costas para o alvo olhando por cima do ombro, suba o joelho e empurre a perna reta para trás, batendo com o calcanhar.' },
  nare: { pt: 'Dois chutes circulares alternados no ar', como: 'Salte e chute Doliõ com uma perna e logo com a outra, ainda no ar.' },
  pitro: { pt: 'Chute torcido', como: 'O joelho sobe e a perna estica em diagonal para fora, virando o pé para bater no alvo.', duvida: true },
  gaui: { pt: 'Chute tesoura', como: 'No salto, as duas pernas chutam ao mesmo tempo, abrindo como uma tesoura.', duvida: true },
  pyojok: { pt: 'Chute para dentro batendo na própria mão', como: 'Estique a mão na frente como alvo e faça o An Tchagui batendo a sola do pé na palma.' },
  ilja: { pt: 'Voadora lateral com o corpo em linha', como: 'Salte longe e faça o Iõp Tchagui no ar, com o corpo quase deitado, em linha reta com a perna.', duvida: true },
  gongjung: { pt: 'Chutes encadeados no ar', como: 'No mesmo salto, encadeie os chutes antes de cair.', duvida: true },
  chute: { pt: 'Chute', como: 'Qualquer chute do repertório, do jeito indicado no nome.' },
};
t('ap oligui', { tipo: 'chute', id: 'apoligui', fala: 'ap ó-li-gui', ko: '앞올리기' });
t('ap tchagui', { tipo: 'chute', id: 'ap', fala: 'ap tcha-gui', ko: '앞차기' });
t('an tchagui', { tipo: 'chute', id: 'an', fala: 'an tcha-gui', ko: '안차기' });
t('bakat tchagui', { tipo: 'chute', id: 'bakat', fala: 'ba-kat tcha-gui', ko: '바깥차기' });
t('dolio tchagui', { tipo: 'chute', id: 'dolio', fala: 'do-lió tcha-gui', ko: '돌려차기' });
t('bandal tchagui', { tipo: 'chute', id: 'bandal', fala: 'ban-dal tcha-gui', ko: '반달차기' });
t('iop tchagui', { tipo: 'chute', id: 'iop', fala: 'ióp tcha-gui', ko: '옆차기' });
t('nerio tchagui', { tipo: 'chute', id: 'nerio', fala: 'nê-rio tcha-gui', ko: '내려차기' });
t('miro tchagui', { tipo: 'chute', id: 'miro', fala: 'mi-rô tcha-gui', ko: '밀어차기' });
t('rurio tchagui', { tipo: 'chute', id: 'rurio', fala: 'ru-rió tcha-gui', ko: '후려차기' });
t('tuit tchagui', { tipo: 'chute', id: 'tuit', fala: 'tuit tcha-gui', ko: '뒤차기' });
t('nare tchagui', { tipo: 'chute', id: 'nare', fala: 'na-rê tcha-gui', ko: '나래차기' });
t(['pitro tchagui'], { tipo: 'chute', id: 'pitro', fala: 'pi-trô tcha-gui', ko: '비틀어차기' });
t('gaui tchagui', { tipo: 'chute', id: 'gaui', fala: 'ga-ui tcha-gui', ko: '가위차기' });
t('pyojok an tchagui', { tipo: 'chute', id: 'pyojok', fala: 'pio-jók an tcha-gui', ko: '표적안차기' });
t('il ja tchagui', { tipo: 'chute', id: 'ilja', fala: 'il ja tcha-gui', ko: '일자차기' });
t('gong jung io tchagui', { tipo: 'chute', id: 'gongjung', fala: 'gong jung ió tcha-gui', ko: '공중이어차기' });
t('tchagui', { tipo: 'chute', id: 'chute', fala: 'tcha-gui', ko: '차기' });

// ---------- jeitos de chutar e deslocamentos ----------
// ordem: 1 deslocamento antes, 2 giro, 3 salto, 4 depois do chute (repetir/encadear)
const MODS = {
  cro: { pt: 'dando um passo', como: 'Dê um passo e chute no fim do passo.', ordem: 1 },
  rangorun: { pt: 'com um passo', como: 'Dê um passo (Ran-Gõrun) e chute no fim do passo.', ordem: 1 },
  nagamio: { pt: 'avançando', como: 'Avance na direção do alvo antes de chutar.', ordem: 1 },
  murmio: { pt: 'recuando', como: 'Recue um passo e chute no recuo, sem perder a guarda.', ordem: 1 },
  micro: { pt: 'deslizando', como: 'Deslize o pé no chão (sem pular) para encurtar ou alongar a distância.', ordem: 1 },
  duiro: { pt: 'andando para trás', como: 'Ande para trás e chute no recuo.', ordem: 1 },
  gatchin: { pt: 'com o passo Gatchin', como: 'Deslocamento Gatchin antes do chute.', ordem: 1, duvida: true },
  jajun: { pt: 'com um pulinho rápido antes', como: 'Dê um pulinho rápido trazendo o pé de trás para perto do da frente, e chute com a perna da frente.', ordem: 1 },
  bacuo: { pt: 'trocando a base', como: 'Troque a base com um pulinho (a perna da frente vai para trás) e chute em seguida.', ordem: 1 },
  apbal: { pt: 'com a perna da frente', como: 'Chute com a perna da frente, sem trocar a base.', ordem: 1 },
  jejari: { pt: 'no lugar', como: 'No lugar, sem sair do ponto.', ordem: 1 },
  mondolio: { pt: 'girando o corpo', como: 'Antes do chute, gire o corpo de costas para o alvo, olhando por cima do ombro.', ordem: 2 },
  bandero: { pt: 'com giro reverso', como: 'Gire para o lado contrário (reverso) antes do chute.', ordem: 2, duvida: true },
  tuio: { pt: 'saltando', como: 'Salte e chute no ponto mais alto do salto; caia equilibrado, em guarda.', ordem: 3 },
  modum: { pt: 'saltando com os pés juntos', como: 'Salte com os dois pés juntos e chute no ar.', ordem: 3 },
  dubal: { pt: 'saltando, trocando as pernas no ar', como: 'Salte subindo um joelho (finta) e chute com a outra perna ainda no ar.', ordem: 3 },
  nare: { pt: 'em Narê (no ar)', como: 'Os chutes saem no ar, um logo depois do outro.', ordem: 3, duvida: true },
  kodup: { pt: 'repetido com a mesma perna, sem apoiar', como: 'Repita o chute com a mesma perna, sem apoiar o pé no chão entre um e outro.', ordem: 4 },
  soko: { pt: 'com a mesma perna, sem apoiar', como: 'Emende o próximo chute com a mesma perna, sem apoiar o pé no chão.', ordem: 4 },
  iosoko: { pt: 'encadeado', como: 'Encadeie os chutes sem parar entre eles.', ordem: 4 },
  sebom: { pt: 'três vezes seguidas', como: 'Três chutes seguidos (no mesmo salto, quando for Tuiõ).', ordem: 4 },
};
t('cro', { tipo: 'mod', id: 'cro', fala: 'cró', ko: '걸어' });
t('crumio', { tipo: 'mod', id: 'cro', fala: 'cru-mió', ko: '걸음' });
t(['ran gorun', 'ran gorum'], { tipo: 'mod', id: 'rangorun', fala: 'ran gó-run', ko: '한걸음' });
t('nagamio', { tipo: 'mod', id: 'nagamio', fala: 'na-ga-mió', ko: '나가며' });
t(['murmio', 'murumio'], { tipo: 'mod', id: 'murmio', fala: 'mur-mió', ko: '물러나며' });
t('micro', { tipo: 'mod', id: 'micro', fala: 'mi-cró', ko: '미끄러' });
t('duiro crumio', { tipo: 'mod', id: 'duiro', fala: 'dui-rô cru-mió', ko: '뒤로 걸으며' });
t('gatchin', { tipo: 'mod', id: 'gatchin', fala: 'ga-tchin', ko: '' });
t('jajun bal', { tipo: 'mod', id: 'jajun', fala: 'ja-jun bal', ko: '잦은발' });
t('bacuo', { tipo: 'mod', id: 'bacuo', fala: 'ba-cuó', ko: '바꿔' });
t('ap bal', { tipo: 'mod', id: 'apbal', fala: 'ap bal', ko: '앞발' });
t('jejari', { tipo: 'mod', id: 'jejari', fala: 'je-ja-ri', ko: '제자리' });
t('bal', { tipo: 'nada', fala: 'bal', ko: '발' });
t('mondolio', { tipo: 'mod', id: 'mondolio', fala: 'mon-do-lió', ko: '몸돌려' });
t('bandero', { tipo: 'mod', id: 'bandero', fala: 'ban-de-rô', ko: '반대' });
t('tuio', { tipo: 'mod', id: 'tuio', fala: 'tui-ó', ko: '뛰어' });
t('modum bal', { tipo: 'mod', id: 'modum', fala: 'mo-dum bal', ko: '모둠발' });
t('dubal dang sang', { tipo: 'mod', id: 'dubal', fala: 'du-bal dang sang', ko: '두발당성' });
t('nare', { tipo: 'mod', id: 'nare', fala: 'na-rê', ko: '나래' });
t('kodup', { tipo: 'mod', id: 'kodup', fala: 'kó-dup', ko: '거듭' });
t('soko', { tipo: 'mod', id: 'soko', fala: 'só-kó', ko: '섞어' });
t('io soko', { tipo: 'mod', id: 'iosoko', fala: 'ió só-kó', ko: '이어 섞어' });

// ---------- textos das técnicas de mão ----------
function textoMao(p) {
  const m = p.mmao;
  const a = p.altura;
  const d = p.dir;
  const arma = p.arma ? ARMAS[p.arma] : null;
  let pt = '';
  const como = [];
  if (p.id === 'jirgui') {
    pt = 'Soco' + (m.has('dolio') ? ' circular (gancho)' : '') + (m.has('jetchio') ? ' de baixo para cima' : '')
      + (m.has('dubon') ? ' duplo' : m.has('sebom') ? ' triplo' : '') + (a === 'montong' ? ' no tronco' : a === 'olgul' ? ' no rosto' : '')
      + (m.has('seuo') ? ', com o punho em pé' : '');
    if (m.has('baro')) pt += ', com a mão contrária à perna da frente';
    if (m.has('dolio')) como.push('O punho faz um arco de fora para dentro, com o cotovelo dobrado (gancho), e acerta a lateral do alvo.');
    else if (m.has('jetchio')) como.push('O punho sobe de baixo para cima com a palma virada para cima e acerta o queixo ou o tronco.');
    else como.push(`O punho sai da cintura em linha reta e gira no final (palma para baixo), batendo com os dois primeiros nós dos dedos ${a === 'olgul' ? 'na altura do rosto' : 'na altura do plexo (boca do estômago)'}.`);
    if (m.has('seuo')) como.push('Na chegada o punho fica em pé (polegar para cima), sem girar.');
    if (m.has('dubon')) como.push('Dois socos seguidos, alternando as mãos sem parar.');
    if (m.has('sebom')) como.push('Três socos seguidos, alternando as mãos sem parar.');
    if (m.has('baro')) como.push('Use a mão do lado contrário à perna da frente (o quadril gira junto).');
    como.push('A outra mão volta para a cintura ao mesmo tempo.');
  } else if (p.id === 'maki') {
    pt = 'Defesa' + (a === 'are' ? ' baixa' : a === 'olgul' ? ' alta (do rosto)' : a === 'montong' ? ' na altura do tronco' : '')
      + (d === 'an' ? ', de fora para dentro' : d === 'bakat' ? ', de dentro para fora' : d === 'iop' ? ', para o lado' : '');
    if (arma) pt += `, com ${arma.pt}`;
    if (m.has('dung')) pt += ' (lado do polegar)';
    if (p.arma === 'sonnal2') como.push('As duas mãos saem de trás juntas: a da frente defende na altura do ombro, a de trás para na frente do plexo, com a palma para cima.');
    else if (a === 'are') como.push('O braço de defesa sai do ombro do lado oposto e desce até ficar uns dois punhos acima do joelho da frente.');
    else if (a === 'olgul') como.push('O antebraço sobe cruzando a frente do corpo e para inclinado, um punho acima da testa.');
    else if (d === 'bakat' || d === 'iop') como.push('O antebraço sai da frente do quadril do lado oposto e abre para fora, parando do lado do corpo na altura do ombro.');
    else como.push('O braço sai de trás, perto da orelha, e vem para a frente do corpo na altura do ombro, com o cotovelo dobrado.');
    if (m.has('dung')) como.push('Bate com a borda do lado do polegar (costas da faca da mão).');
    if (p.arma !== 'sonnal2') como.push('A outra mão volta para a cintura ao mesmo tempo.');
  } else if (p.id === 'tchigui') {
    pt = 'Golpe' + (arma ? ` com ${arma.pt}` : '') + (d === 'an' ? ', de fora para dentro' : d === 'bakat' ? ', de dentro para fora' : d === 'ap' ? ', para a frente' : d === 'iop' ? ', para o lado' : '')
      + (a === 'olgul' ? ', no rosto' : a === 'montong' ? ', no tronco' : '');
    if (p.arma === 'palkub') como.push('O cotovelo vai para o lado na altura do peito; a outra mão empurra o punho para dar força.');
    else if (p.arma === 'dungjumok') como.push('O punho sobe do peito e golpeia o rosto com as costas do punho, em arco para a frente.');
    else if (d === 'an') como.push('A mão sai de trás da orelha e golpeia de fora para dentro na altura do pescoço, com a palma para cima.');
    else if (d === 'bakat') como.push('A mão sai do ombro do lado oposto e golpeia de dentro para fora na altura do pescoço, com a palma para baixo.');
    else como.push('Golpe curto e firme, com o corpo inteiro girando junto.');
    if (p.arma !== 'palkub') como.push('A outra mão volta para a cintura ao mesmo tempo.');
  } else if (p.id === 'kaljebi') {
    pt = 'Golpe na garganta com a mão em V';
    como.push('A mão em V (entre o polegar e o indicador) vai reta à frente na altura do pescoço, braço quase esticado.');
    if (m.has('baro')) como.push('Use a mão do lado contrário à perna da frente.');
  } else if (p.id === 'kokki') {
    pt = 'Quebra com o joelho';
    como.push('As duas mãos seguram e puxam para baixo enquanto o joelho de trás sobe com força ao encontro.');
  } else if (p.id === 'kumgang') {
    pt = 'Defesa diamante (alta e baixa ao mesmo tempo)';
    como.push('Ao mesmo tempo, um braço faz a defesa alta (Õlgul Maki) e o outro a defesa baixa (Arê Maki).');
  } else if (p.id === 'kundol') {
    pt = '“Grande dobradiça”: os dois braços abrem de uma vez';
    como.push('Os dois punhos saem juntos do peito e abrem para os lados de uma vez, na altura dos ombros.');
  } else if (p.id === 'tok') {
    pt = 'Golpe no queixo' + (arma ? ` com ${arma.pt}` : '');
    como.push('A mão sobe de baixo para cima e acerta o queixo com a base da palma.');
  }
  const principal = como[0];
  if (arma && !['sonnal2', 'palkub', 'dungjumok'].includes(p.arma) && p.id !== 'kaljebi') como.unshift(arma.como);
  if (p.base) {
    pt += ', ' + BASES[p.base].pt;
    como.unshift(BASES[p.base].como);
  }
  return { pt, como, principal };
}

const lista = (xs) => (xs.length === 1 ? xs[0] : xs.slice(0, -1).join(', ') + ' e ' + xs[xs.length - 1]);
const ORDEM_FRASE = { 2: 0, 1: 1, 4: 2 };
function textoChute(p, { semSoko = false } = {}) {
  const c = CHUTES[p.id];
  const mods = [...p.mods].map((id) => ({ id, ...MODS[id] })).filter((x) => x.pt).sort((a, b) => a.ordem - b.ordem);
  const salto = mods.filter((m) => m.ordem === 3).map((m) => m.pt);
  const outros = mods.filter((m) => m.ordem !== 3 && m.id !== 'iosoko' && !(semSoko && m.id === 'soko'))
    .sort((a, b) => ORDEM_FRASE[a.ordem] - ORDEM_FRASE[b.ordem]).map((m) => m.pt);
  let pt = c.pt + (salto.length ? ' ' + salto.join(', ') : '');
  if (outros.length) pt += ', ' + lista(outros);
  const ord = (n) => mods.filter((m) => m.ordem === n).map((m) => m.como);
  const como = [...ord(1), ...ord(2), ...ord(3), c.como, ...ord(4)];
  return { pt, como, principal: c.como, duvida: !!c.duvida || mods.some((m) => m.duvida) };
}

function textoPasso(p) {
  const mods = [...p.mods].map((id) => ({ id, ...MODS[id] })).filter((x) => x.pt);
  const frases = mods.map((m) => m.pt);
  const pt = 'Deslocamento' + (frases.length ? ': ' + lista(frases) : '');
  const guarda = 'Em guarda o tempo todo: passos curtos, sem cruzar as pernas, mantendo o tamanho da base.';
  const como = [...mods.map((m) => m.como), guarda];
  const principal = mods.find((m) => !['jejari', 'gatchin'].includes(m.id))?.como || guarda;
  return { pt, como, principal, duvida: mods.some((m) => m.duvida) };
}

// ---------- leitura do nome ----------
const MAXP = 4;
function pedacos(texto) {
  const palavras = texto.replace(/[/:,]/g, ' ').replace(/-/g, ' ').split(/\s+/).filter(Boolean);
  const out = [];
  for (let i = 0; i < palavras.length;) {
    let achou = null;
    for (let n = Math.min(MAXP, palavras.length - i); n >= 1; n--) {
      const k = sem(palavras.slice(i, i + n).join(' '));
      if (V.has(k)) { achou = { ...V.get(k), n }; break; }
    }
    if (achou) { out.push(achou); i += achou.n; } else { out.push({ tipo: 'texto', palavra: palavras[i] }); i++; }
  }
  return out;
}

function lerParte(txt) {
  const notas = [];
  // o que vem entre parênteses: se for coreano conhecido, entra na leitura; se for português, vira nota
  const limpo = txt.replace(/\(([^)]*)\)/g, (m, dentro) => {
    const ps = pedacos(dentro);
    if (ps.length && ps.every((p) => p.tipo !== 'texto')) return ' ' + dentro + ' ';
    notas.push(dentro.trim());
    return ' ';
  });
  const ps = pedacos(limpo);
  const fala = ps.filter((p) => p.fala).map((p) => p.fala).join(' · ');
  const ko = ps.filter((p) => p.ko).map((p) => p.ko).join(' ');
  const resto = ps.filter((p) => p.tipo === 'texto' && !['e', 'ou', '/'].includes(p.palavra)).map((p) => p.palavra).join(' ');
  if (resto) notas.unshift(resto);
  const duvidaTermo = ps.some((p) => p.duvida);

  // pode haver duas técnicas de mão na mesma parte ("... Bakat Tchigõ Arê Maki")
  const grupos = [];
  let atual = [];
  for (const p of ps) {
    atual.push(p);
    if (p.tipo === 'mao' && p.segue) { grupos.push(atual); atual = []; }
  }
  if (atual.length) grupos.push(atual);

  const tecnicas = [];
  let baseComum = null;
  let armaComum = null;
  for (const g of grupos) {
    const chute = g.find((p) => p.tipo === 'chute');
    const mao = g.find((p) => p.tipo === 'mao');
    const base = g.find((p) => p.tipo === 'base')?.id || baseComum;
    baseComum = base;
    if (chute) {
      const mods = new Set(g.filter((p) => p.tipo === 'mod' || (p.tipo === 'mmao' && p.id === 'sebom')).map((p) => p.id));
      tecnicas.push({ tipo: 'chute', id: chute.id, mods });
    } else if (mao) {
      const arma = g.find((p) => p.tipo === 'arma')?.id || armaComum;
      armaComum = arma;
      tecnicas.push({
        tipo: 'mao', id: mao.id, base,
        altura: g.find((p) => p.tipo === 'altura')?.id || null,
        dir: g.find((p) => p.tipo === 'dir')?.id || null,
        arma, mmao: new Set(g.filter((p) => p.tipo === 'mmao').map((p) => p.id)),
      });
    } else {
      const mods = new Set(g.filter((p) => p.tipo === 'mod').map((p) => p.id));
      if (mods.size) tecnicas.push({ tipo: 'passo', mods });
    }
  }
  return { tecnicas, fala, ko, notas, duvidaTermo };
}

const NAO_E_TECNICA = /^(\d|Chute|Chutes|Quebramentos|Revis|Tchagui de|Ameaça|Bloquear)|—/;
const cache = new Map();

// Devolve { pt, como[], fala, ko, duvida, anim[] } ou null quando o item não é uma técnica (exercício, descrição).
export function explicar(nome) {
  if (cache.has(nome)) return cache.get(nome);
  let r = null;
  if (!NAO_E_TECNICA.test(nome)) {
    // "A ou B": duas opções que são técnicas
    const opcoes = nome.split(' ou ');
    const separar = opcoes.length > 1 && opcoes.every((o) => lerParte(o).tecnicas.some((tc) => tc.tipo !== 'passo'));
    const blocos = separar ? opcoes : [nome];
    const partes = [];
    for (const b of blocos) for (const p of b.split(' + ')) partes.push({ ...lerParte(p), ou: separar });
    const tecnicas = partes.flatMap((p) => p.tecnicas);
    if (tecnicas.length) {
      const misturado = !separar && tecnicas.length > 1 && tecnicas[0].tipo === 'chute' && tecnicas[0].mods.has('soko') && !tecnicas[0].mods.has('iosoko');
      const textos = tecnicas.map((tc) => (tc.tipo === 'chute' ? textoChute(tc, { semSoko: misturado }) : tc.tipo === 'mao' ? { ...textoMao(tc), duvida: false } : textoPasso(tc)));
      const liga = separar ? ' ou ' : tecnicas.length > 2 ? '; depois ' : ' e depois ';
      const min = (x) => x.charAt(0).toLowerCase() + x.slice(1);
      let pt = textos.map((x, i) => (i ? min(x.pt) : x.pt)).join(liga);
      const encadeado = tecnicas[0].tipo === 'chute' && tecnicas[0].mods.has('iosoko');
      if (encadeado) pt = 'Sequência encadeada: ' + min(pt);
      else if (misturado) pt = 'Com a mesma perna, sem apoiar: ' + min(pt);
      const notas = partes.flatMap((p) => p.notas);
      if (notas.length) pt += ` (${notas.join('; ')})`;
      const como = tecnicas.length > 1
        ? textos.map((x, i) => `${separar ? 'Opção' : 'Parte'} ${i + 1}, ${x.pt.charAt(0).toLowerCase() + x.pt.slice(1)}: ${x.como.filter((c) => !/^Base|^Pés|^Mão aberta|^As duas mãos abertas/.test(c) || i === 0).join(' ')}`)
        : textos[0].como;
      r = {
        pt,
        resumo: textos[0].principal,
        como,
        fala: partes.map((p) => p.fala).join(separar ? ' / ' : '  +  '),
        ko: partes.map((p) => p.ko).join(separar ? ' / ' : ' + '),
        duvida: textos.some((x) => x.duvida) || partes.some((p) => p.duvidaTermo),
        anim: separar ? tecnicas.slice(0, 1) : tecnicas,
      };
    }
  }
  cache.set(nome, r);
  return r;
}
