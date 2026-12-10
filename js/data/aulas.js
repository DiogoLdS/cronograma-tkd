// Categorias de aula e biblioteca de aulas prontas.
// Cada aula é uma aula INTEIRA de quadra, em blocos com tempo (base de 60 min; o app ajusta à duração da turma):
//   aquecimento → parte principal → aplicação → físico → volta à calma.
// Fontes que inspiraram parte das aulas (pesquisa):
//  - World Taekwondo, Olympic Solidarity Coaching Material 2025 (estações de explosão/agilidade)
//  - Taekwondo Nation: footwork drills, dynamic vs static stretching
//  - Turtle Press (Sang H. Kim): step sparring
//  - FETESP / EFDeportes / livro "Taekwondo Kids": ludicidade no taekwondo infantil
//  - Fóruns de instrutores: ensinar poom-se em blocos de 4–6 movimentos
//  - PDF do currículo: dicas de aprimoramento do poom-se (1, 1-2, 1-2-3..., mentalizar, espelho)

export const CATEGORIAS = {
  tecnica: { nome: 'Técnica', nomeLongo: 'Técnica', marca: '기', cor: '#1f4e8c', dica: 'Chutes e técnicas do currículo' },
  poomsae: { nome: 'Poom-se', nomeLongo: 'Poom-se', marca: '품', cor: '#6a3d7a', dica: 'As formas, em blocos' },
  luta: { nome: 'Luta', nomeLongo: 'Luta', marca: '겨', cor: '#c23a2c', dica: 'Distância, tempo e combate' },
  condicionamento: { nome: 'Circuito', nomeLongo: 'Circuito / Condicionamento', marca: '체', cor: '#d4742a', dica: 'Fôlego, força e agilidade' },
  alongamento: { nome: 'Alongamento', nomeLongo: 'Alongamento', marca: '유', cor: '#2f7a63', dica: 'Flexibilidade e chute alto' },
  jogos: { nome: 'Jogos', nomeLongo: 'Jogos', marca: '놀', cor: '#b8457a', dica: 'Brincadeiras com técnica' },
  simulado: { nome: 'Simulado', nomeLongo: 'Simulado de exame', marca: '심', cor: '#8a6a1c', dica: 'Ensaio do exame de faixa' },
};
export const CATS_ROTACAO = ['tecnica', 'poomsae', 'luta', 'condicionamento', 'alongamento', 'jogos'];

export const PUBLICOS = {
  criancas: 'Crianças',
  pre: 'Pré-adolescentes',
  adolescentes: 'Adolescentes e adultos',
  misto: 'Misto (várias idades)',
};

// Tipos de bloco, na ordem da aula
export const TIPOS_BLOCO = {
  aquecimento: { nome: 'Aquecimento', cor: '#e0a32e' },
  principal: { nome: 'Parte principal', cor: '#1f4e8c' },
  aplicacao: { nome: 'Aplicação', cor: '#c8372d' },
  fisico: { nome: 'Físico', cor: '#d4742a' },
  calma: { nome: 'Volta à calma', cor: '#2f7a63' },
};

const B = (tipo, min, nome, itens) => ({ tipo, min, nome, itens });
const SAUDA = 'Formação por faixa, saudação (Tcharyõt, Kyõng-ne) e o objetivo da aula em uma frase.';

// ---------- aquecimentos (10 min) ----------
const AQ = {
  geral: B('aquecimento', 10, 'Aquecimento geral', [
    SAUDA,
    'Corrida em volta do tatame variando a cada volta: de frente, de costas, lateral, skipping alto, calcanhar no glúteo (3 min).',
    'Mobilidade de baixo para cima: tornozelos, joelhos, quadril, tronco, ombros, punhos e pescoço (2 min).',
    'Atravessando o tatame: Ap Õligui, balanço de perna para dentro e para fora, An e Bakat Tchagui soltos (2 travessias cada).',
    'Base de luta saltitando e trocando a base (Bacuõ) no sinal: 3 × 20 s.',
  ]),
  deslocamento: B('aquecimento', 10, 'Aquecimento com deslocamento', [
    SAUDA,
    'Corrida leve com mudança de direção no apito (2 min).',
    'Mobilidade articular rápida, com atenção ao tornozelo e ao quadril (2 min).',
    'Bal Nolim em fila, na ponta dos pés: avançar, recuar, lateral e trocar a base — 2 travessias cada.',
    'Reação: o professor aponta a direção e a turma se desloca em base de luta; quem errar o lado faz 3 polichinelos (1 min).',
  ]),
  ludico: B('aquecimento', 10, 'Aquecimento brincando', [
    SAUDA,
    'Pega-pega das bases: quem é pego congela na base que o professor falar (Ap Kubi, Jutchum Sõgui...) até um colega salvar (4 min).',
    'Bichos atravessando o tatame: sapo, siri, urso e canguru (1 travessia cada).',
    'Mobilidade articular contando em coreano: Hana a Iol em cada articulação.',
    'Chutes soltos e leves no lugar: Ap Õligui e Ap Tchagui, 5 de cada perna.',
  ]),
  poomse: B('aquecimento', 10, 'Aquecimento com bases', [
    SAUDA,
    'Corrida leve e mobilidade articular (4 min).',
    'Bases do poom-se paradas: Ap Sõgui, Ap Kubi, Tuit Kubi, Jutchum Sõgui e Bõm Sõgui — 10 s cada, o professor corrige pé, joelho e quadril.',
    'Kibon no lugar contando em coreano: Arê Maki, Montong Jirgui, Õlgul Maki e Montong An Maki, 10 de cada.',
  ]),
  raquete: B('aquecimento', 10, 'Aquecimento com raquete', [
    SAUDA,
    'Corrida variada e mobilidade articular (4 min).',
    'Chutes soltos atravessando o tatame: Ap Õligui, Ap Tchagui e Doliõ Tchagui leves (1 travessia cada).',
    'Duplas com raquete, só para soltar: 10 Doliõ e 10 Bandal de cada perna, sem força.',
  ]),
  suave: B('aquecimento', 10, 'Aquecimento suave', [
    SAUDA,
    'Caminhada em volta do tatame puxando o ar pelo nariz em 4 tempos e soltando em 4 (2 min).',
    'Mobilidade lenta: círculos de tornozelo, joelho, quadril e ombros (3 min).',
    'No chão: gato-vaca, rotação de tronco deitado e círculos de quadril, 5 de cada.',
    'Chutes muito lentos no lugar, só levantando a perna até onde for confortável.',
  ]),
};

// Plano B “espaço pequeno”: aquecimento sem corrida
export const AQ_NO_LUGAR = B('aquecimento', 10, 'Aquecimento no lugar (sem corrida)', [
  SAUDA,
  'Cada aluno no seu espaço, braços abertos sem encostar no colega.',
  'Skipping, polichinelo e corrida estacionária: 3 × 30 s.',
  'Mobilidade articular de baixo para cima (2 min).',
  'Chutes soltos no lugar: Ap Õligui e Ap Tchagui, 5 de cada perna.',
  'Base de luta saltitando no lugar e trocando a base (Bacuõ) no sinal: 3 × 20 s.',
]);

// ---------- físico (5 min) ----------
const FIS = {
  core: B('fisico', 5, 'Físico: abdômen e tronco', [
    'Prancha 3 × 20 s (crianças pequenas: “siri” 3 × 15 s).',
    'Abdominal remador 2 × 10.',
    'Super-homem (de barriga para baixo, subir braços e pernas) 2 × 10.',
  ]),
  pernas: B('fisico', 5, 'Físico: pernas', [
    'Agachamento 2 × 12, descendo devagar.',
    'Afundo alternado 2 × 8 de cada perna.',
    'Salto grupado 2 × 6, aterrissando macio e na base.',
  ]),
  chute: B('fisico', 5, 'Físico: chute contínuo', [
    'Duplas, raquete: Doliõ alternado sem parar 3 × 20 s, 10 s de pausa (troca quem segura).',
    'Polichinelo 30 s para fechar.',
  ]),
};

// ---------- volta à calma (5 min) ----------
const CALMA = {
  geral: B('calma', 5, 'Volta à calma', [
    'Alongamento estático: posterior de coxa, adutores (borboleta), quadríceps e flexores do quadril — 30 s cada, sem balançar.',
    'Três respirações longas, sentados.',
    'Cada faixa fala uma coisa que melhorou hoje; o professor dá o recado da próxima aula.',
    'Saudação final (Tcharyõt, Kyõng-ne).',
  ]),
  roda: B('calma', 5, 'Volta à calma em roda', [
    'Alongamento em roda: posterior, borboleta e quadríceps (20 s cada).',
    'Pergunta-relâmpago: o professor pergunta o nome de 1 técnica para cada aluno (vale ajuda dos colegas).',
    'Saudação final (Tcharyõt, Kyõng-ne).',
  ]),
};

export const AULAS = [
  // ---------------- TÉCNICA ----------------
  {
    id: 't-linha-chutes', cat: 'tecnica', titulo: 'Linha de chutes do currículo',
    resumo: 'Cada faixa atravessa o tatame com os chutes do próprio currículo, depois leva para a raquete.',
    objetivo: 'Limpar a execução dos chutes da faixa: base, giro do pé de apoio e recolher a perna.',
    material: 'Raquetes', publico: [], niveis: [],
    blocos: [
      AQ.geral,
      B('principal', 22, 'Chutes atravessando o tatame', [
        'Filas por faixa, cada uma com os chutes da sua faixa (ver “Conteúdo por faixa”).',
        'Cada chute: ida com a direita, volta com a esquerda — 4 travessias por chute.',
        '1ª travessia em 3 tempos (levanta o joelho / estende / recolhe), sem pressa.',
        '2ª e 3ª no ritmo normal, com kihap no último chute.',
        '4ª o mais rápido possível sem perder a forma.',
        'O professor corrige um detalhe por travessia e fala para a turma toda.',
      ]),
      B('aplicacao', 15, 'Na raquete', [
        'Duplas da mesma faixa: 10 chutes de cada perna por técnica, trocando quem segura.',
        'Série final: 3 × 10 do chute que a dupla achou mais difícil.',
        'Mini-apresentação: cada faixa mostra o melhor chute para a turma.',
      ]),
      FIS.pernas,
      CALMA.geral,
    ],
    corrigir: [
      'Pé de apoio parado: girar o calcanhar na direção do alvo nos chutes circulares.',
      'Perna caindo depois do chute: recolher antes de apoiar.',
      'Guarda baixa: mãos na altura do queixo do começo ao fim.',
    ],
    dicas: ['Branca a laranja: mostre o chute e peça para repetirem (no exame o examinador demonstra).', 'Verde claro para cima: fale só o NOME do chute e espere o aluno executar.'],
  },
  {
    id: 't-repeticao', cat: 'tecnica', titulo: 'Repetição para gravar o chute (memória do corpo)',
    resumo: 'Muitas repetições bem feitas do mesmo chute, em séries curtas, até o corpo fazer sozinho.',
    objetivo: 'Automatizar 1 ou 2 chutes da faixa com volume alto e qualidade.',
    material: 'Raquetes (opcional)', publico: [], niveis: [],
    blocos: [
      AQ.geral,
      B('principal', 25, 'Séries de repetição', [
        'Escolha 1 chute por faixa (o mais fraco no checklist) e, se der, um segundo.',
        'Série 1 — devagar em 3 tempos: 10 de cada perna, segurando 1 s na extensão.',
        'Série 2 — ritmo normal parado: 20 de cada perna, contando em coreano.',
        'Série 3 — com deslocamento: 2 travessias de ida e volta.',
        'Série 4 — de olhos fechados no lugar: 5 de cada perna (sente o equilíbrio).',
        'Série 5 — velocidade máxima: 3 × 10 de cada perna, 20 s de pausa.',
        'Entre as séries, 1 correção para a turma toda.',
      ]),
      B('aplicacao', 12, 'Teste da memória', [
        'Duplas com raquete: quem segura mostra a raquete sem avisar; o outro faz o chute treinado assim que vê (10 vezes, troca).',
        'Desafio: quantos chutes bem feitos em 30 s? Anotar para bater na próxima aula.',
      ]),
      FIS.core,
      B('calma', 8, 'Volta à calma', [...CALMA.geral.itens.slice(0, 2), 'Pergunta para a turma: qual detalhe do chute ficou mais fácil depois das repetições?', 'Saudação final (Tcharyõt, Kyõng-ne).']),
    ],
    corrigir: [
      'Quantidade sem qualidade: se a forma cair, volte para o ritmo lento.',
      'Kihap fraco no fim das séries: cobrar kihap no último chute de cada série.',
    ],
    dicas: ['Repita o mesmo chute por 2 ou 3 aulas seguidas: é assim que ele “grava”.'],
  },
  {
    id: 't-mao-avanca', cat: 'tecnica', titulo: 'Técnicas de mão avançando e recuando',
    resumo: 'Bases, defesas e socos em deslocamento, mantendo o tamanho da base (como pede o currículo).',
    objetivo: 'Andar nas bases sem mudar o tamanho e encaixar a técnica de mão no tempo do passo.',
    material: 'Fita crepe para marcar o chão', publico: [], niveis: ['ini'],
    blocos: [
      AQ.poomse,
      B('principal', 23, 'Técnicas de mão em deslocamento', [
        'Kibon no lugar: Narani Montong Jirgui contando em coreano, 3 × 10.',
        'Cada técnica de mão da faixa (ver “Conteúdo por faixa”): avançar 4 passos e recuar 4 passos.',
        'Contagem dividida: “Hana” = passo, “Dul” = técnica. Depois tudo junto em 1 tempo.',
        'Desafio do tamanho da base: fita no chão; o aluno tem que pisar sempre na mesma marca.',
        'Defesa + soco (Arê Maki + Montong Barô Jirgui) avançando: 3 travessias.',
      ]),
      B('aplicacao', 14, 'Combinações com chute (Jaiu Sull)', [
        'Chute + técnica de mão da faixa: Ap Tchagui + Montong Jirgui, Doliõ Tchagui + Õlgul Maki.',
        '5 de cada lado no lugar, depois atravessando o tatame.',
        'Duplas: um faz a combinação, o outro conta os erros de base (0, 1 ou 2).',
      ]),
      FIS.core,
      CALMA.roda,
    ],
    corrigir: [
      'Base encolhendo ao recuar: o pé de trás vai longe, como no avanço.',
      'Soco sem puxar a outra mão: a mão que volta vai para a cintura.',
      'Ombro subindo no soco: soltar o ombro, girar o quadril.',
    ],
    dicas: ['Corrija uma coisa por vez: primeiro a base, depois a altura da técnica, depois o kihap.'],
  },
  {
    id: 't-acao-reacao', cat: 'tecnica', titulo: 'Raquetes: ação e reação',
    resumo: 'O parceiro mostra a raquete em posições diferentes e o aluno reage com o chute certo.',
    objetivo: 'Tempo de reação e escolha do chute certo para cada alvo.',
    material: 'Raquetes (1 ou 2 por dupla)', publico: [], niveis: [],
    blocos: [
      AQ.raquete,
      B('principal', 22, 'Reação na raquete', [
        'Combinar os sinais: raquete de lado na altura do tronco = Doliõ; de frente = Ap Tchagui ou Mirô; alta = Bandal Õlgul.',
        'Duplas: quem segura mostra a raquete e esconde; o outro chuta o mais rápido possível (10 vezes, troca).',
        'Com 2 raquetes: o parceiro mostra uma de cada vez, em lados diferentes (10 vezes).',
        'De costas para o alvo (amarela para cima): vira no sinal e chuta (Mondoliõ para verdes e azuis).',
        'Cada faixa inclui os chutes do próprio currículo.',
      ]),
      B('aplicacao', 15, 'Rounds de reação', [
        'Rounds de 40 s: quem segura se movimenta e mostra a raquete quando quiser.',
        '3 rounds cada, trocando de dupla a cada round.',
        'Último round: valem só chutes que a faixa ainda erra.',
      ]),
      FIS.chute,
      CALMA.geral,
    ],
    corrigir: [
      'Chutar de longe e “esticar”: dar o passo de ajuste (Jajun Bal) antes.',
      'Quem segura com braço mole: cotovelo firme e raquete longe do rosto.',
    ],
    dicas: ['Quem segura a raquete também aprende: é treino de olho e de distância.'],
  },
  {
    id: 't-combinacoes', cat: 'tecnica', titulo: 'Combinações de chutes (Iõ Sokõ)',
    resumo: 'Estações com as combinações do currículo para verde claro em diante.',
    objetivo: 'Encadear os chutes sem apoiar o pé entre eles e saber o NOME de cada combinação.',
    material: 'Raquetes, cones', publico: [], niveis: ['int', 'avc'],
    blocos: [
      AQ.raquete,
      B('principal', 24, 'Estações (6 min cada)', [
        'Estação 1 — devagar, sem raquete: cada combinação 5 vezes de cada lado, foco em não apoiar o pé quando for Kõdup ou Sokõ.',
        'Estação 2 — na raquete, velocidade de luta: 3 × 5 de cada lado.',
        'Estação 3 — “o professor fala o nome, o aluno executa”: sorteio de combinações pelo nome.',
        'Estação 4 — a combinação mais difícil da faixa com 2 raquetes, uma para cada chute.',
      ]),
      B('aplicacao', 13, 'Combinação em movimento', [
        'Duplas: quem segura recua e o outro persegue com a combinação (5 vezes, troca).',
        'Desafio final: cada aluno executa 2 combinações sorteadas pelo nome, sozinho, para a turma.',
      ]),
      FIS.pernas,
      CALMA.geral,
    ],
    corrigir: [
      'Apoiar o pé entre os chutes do Kõdup: diminuir a altura primeiro, depois subir.',
      'Segundo chute fraco: o primeiro não é força total, é preparação.',
    ],
    dicas: ['Do verde claro para cima o aluno precisa saber o NOME: fale sempre a combinação em coreano antes de executar.'],
  },
  {
    id: 't-giros-saltos', cat: 'tecnica', titulo: 'Chutes giratórios e com salto (progressão segura)',
    resumo: 'Mondoliõ, Tuiõ e Dubal Dang Sang ensinados por etapas: parado, com giro, com salto baixo, completo.',
    objetivo: 'Girar e saltar com equilíbrio, aterrissando na base, antes de buscar altura.',
    material: 'Raquetes, colchonete se tiver', publico: [], niveis: ['int', 'avc'],
    blocos: [
      B('aquecimento', 10, 'Aquecimento com saltos', [...AQ.geral.itens.slice(0, 3), 'Saltos no lugar: 10 normais, 10 trocando as pernas no ar, 10 com joelhos no peito.']),
      B('principal', 24, 'Progressão em 4 etapas', [
        'Etapa 1 — giro sem chute: girar e parar na base certa, olhando o alvo por cima do ombro (10 de cada lado).',
        'Etapa 2 — giro + chute baixo na raquete (Mondoliõ Iõp ou Ruriõ na altura do tronco), 3 × 5.',
        'Etapa 3 — salto baixo + chute (Tuiõ / Dubal Dang Sang), foco em aterrissar equilibrado, 3 × 5.',
        'Etapa 4 — chute completo do currículo, 5 de cada lado, valendo nota de 1 a 3 da dupla.',
      ]),
      B('aplicacao', 13, 'Alvo alto', [
        'Raquete alta segurada pelo parceiro: 5 chutes completos de cada lado.',
        'Quem acertar 4 de 5 sobe a raquete um palmo.',
        'Preparação do quebramento: cada faixa faz o chute que vai quebrar no exame.',
      ]),
      FIS.core,
      CALMA.geral,
    ],
    corrigir: [
      'Girar de olhos fechados: a cabeça gira primeiro e acha o alvo.',
      'Cair para trás no Mondoliõ Ruriõ: o tronco inclina, mas o quadril fica em cima do pé.',
      'Aterrissar com a perna esticada: joelho macio, direto na base de luta.',
    ],
    dicas: ['Primeiro o equilíbrio na aterrissagem, depois a altura.', 'Bom para preparar o quebramento (cobrado a partir da laranja).'],
  },
  {
    id: 't-nomes', cat: 'tecnica', titulo: 'Fala o nome, executa (memorização)',
    resumo: 'Aula para decorar nomes — obrigatório do verde claro para cima — com execução de verdade.',
    objetivo: 'Ligar o nome em coreano à técnica sem o professor mostrar.',
    material: 'Nenhum (opcional: cartões com os nomes)', publico: [], niveis: ['int', 'avc'],
    blocos: [
      AQ.geral,
      B('principal', 22, 'Nome → execução', [
        'O professor fala o nome de um chute do currículo; a turma executa sem o professor mostrar (20 chutes diferentes).',
        'Quem errar o chute não sai: faz de novo olhando um colega que acertou.',
        'Invertido: o professor executa; quem souber o nome levanta a mão.',
        'Combinações: o professor fala o nome de uma combinação (Iõ Sokõ...) e a faixa executa 3 vezes.',
      ]),
      B('aplicacao', 15, 'Duplas e telefone sem fio', [
        'Duplas: um fala o nome, o outro executa na raquete; errou, os dois fazem 5 polichinelos (5 min cada).',
        'Telefone sem fio de combinações: cada aluno repete a sequência e acrescenta um chute pelo nome.',
      ]),
      FIS.core,
      CALMA.roda,
    ],
    corrigir: ['Aluno que copia o colega: espalhe a turma virada para lados diferentes.'],
    dicas: ['Branca a laranja participam só executando, sem cobrança de nome.'],
  },
  {
    id: 't-kiokpa', cat: 'tecnica', titulo: 'Quebramento: precisão e distância',
    resumo: 'Preparação para o Kiõkpa com raquete e alvo, sem pressa para a tábua.',
    objetivo: 'Achar a distância e acertar com a parte certa do pé, sempre do mesmo jeito.',
    material: 'Raquetes; tábuas de treino (se tiver)', publico: [], niveis: ['int', 'avc'],
    blocos: [
      AQ.raquete,
      B('principal', 22, 'Distância, precisão e potência', [
        'Achar a distância: o aluno marca no chão (fita) de onde o chute acerta a raquete com a parte certa do pé.',
        'Precisão: raquete parada, 10 chutes acertando o centro; a dupla conta quantos pegaram em cheio.',
        'Potência: 5 chutes com força máxima e kihap, 30 s de pausa, 3 séries.',
        'Ritual do exame: respira, mede a distância, saúda, chuta — treinar o ritual inteiro 5 vezes.',
      ]),
      B('aplicacao', 15, 'Tentativa', [
        'Quem acertou 8 de 10 no centro faz uma tentativa na tábua de treino.',
        'Os outros continuam na raquete com o professor ajustando a distância.',
      ]),
      FIS.pernas,
      CALMA.geral,
    ],
    corrigir: [
      'Bater com o peito do pé no Nêrio: é o calcanhar que desce.',
      'Hesitar no meio do chute: o alvo é atrás da tábua, não na tábua.',
    ],
    dicas: ['Laranja: Nêrio Tchagui. Verde claro: Tuit ou Mondoliõ Ruriõ. Verde escuro: chute com salto. Azul claro: Dubal Dang Sang Mondoliõ Ruriõ. Azul escuro: Kõdup ou Sokõ.'],
  },
  {
    id: 't-hosin', cat: 'tecnica', titulo: 'Hosin Sull — defesa pessoal',
    resumo: 'Defesas contra pegadas, soco, chute e no solo (vermelho escuro e preta).',
    objetivo: 'Deixar prontas as defesas que o aluno vai apresentar no exame.',
    material: 'Colchonete para a parte de solo', publico: ['pre', 'adolescentes', 'misto'], niveis: ['avc'],
    blocos: [
      AQ.geral,
      B('principal', 25, 'Técnicas, devagar e depois no ritmo', [
        'Contra pegada no pulso (2 técnicas): girar o pulso para o lado do polegar do agressor e sair.',
        'Contra pegada na roupa (2): controlar a mão, desequilibrar, contra-atacar.',
        'Contra soco e contra chute (2 de cada): esquiva + defesa + contra-ataque.',
        'Defesa no solo (2): sair por baixo e levantar com guarda.',
        'Cada técnica 5 vezes de cada lado devagar, depois 5 na velocidade do exame.',
      ]),
      B('aplicacao', 12, 'Sequência de apresentação', [
        'Cada aluno monta a sequência que vai apresentar e mostra para a turma.',
        'O parceiro ataca de verdade (com controle) na segunda vez.',
      ]),
      FIS.core,
      CALMA.geral,
    ],
    corrigir: ['Técnica sem finalização: sempre terminar com guarda e distância.'],
    dicas: ['Escolha com o aluno as técnicas que ele vai apresentar no exame e treine sempre as mesmas.'],
  },
  // ---------------- POOM-SE ----------------
  {
    id: 'p-blocos', cat: 'poomsae', titulo: 'Poom-se em blocos de 4 a 6 movimentos',
    resumo: 'Cada faixa aprende ou limpa o próprio poom-se em pedaços, somando um bloco por vez.',
    objetivo: 'Avançar um bloco do poom-se da faixa com bases e alturas certas.',
    material: 'Nenhum', publico: [], niveis: [],
    blocos: [
      AQ.poomse,
      B('principal', 25, 'Blocos somados', [
        'Separar por faixa: cada grupo com o seu poom-se (ver “Conteúdo por faixa” e o desenho do poom-se no app).',
        'Bloco 1 (movimentos 1 a 4–6): o professor mostra, a turma faz junto 3 vezes, depois sozinha 3 vezes.',
        'Somar: 1, depois 1-2, depois 1-2-3 (dica do próprio currículo).',
        'Enquanto um grupo aprende com o professor, os outros repetem o próprio poom-se em fila com um monitor (aluno mais graduado).',
        'A cada 6 minutos o professor troca de grupo.',
      ]),
      B('aplicacao', 12, 'Apresentação', [
        'Cada grupo apresenta até onde chegou, contando em coreano.',
        'A turma aponta 1 coisa boa e 1 coisa para melhorar.',
      ]),
      FIS.pernas,
      CALMA.geral,
    ],
    corrigir: [
      'Ap Kubi curto: o joelho da frente cobre o pé, a perna de trás esticada.',
      'Técnica antes da base: a base chega junto com a técnica, não depois.',
      'Olhar para o chão: o olhar vai antes, para o lado do próximo movimento.',
    ],
    dicas: ['Abra o poom-se no app (Currículo → faixa) para ver a ordem e o desenho no chão.'],
  },
  {
    id: 'p-espelho-duplas', cat: 'poomsae', titulo: 'Poom-se em duplas: um faz, o outro corrige',
    resumo: 'O colega vira “juiz” com 3 critérios: base, altura da técnica e kihap.',
    objetivo: 'Aprender a ver o próprio erro olhando o colega.',
    material: 'Nenhum', publico: [], niveis: [],
    blocos: [
      AQ.poomse,
      B('principal', 23, 'Juiz e atleta', [
        'Explique os 3 critérios: base certa, altura certa (Arê, Montong, Õlgul), kihap no lugar certo.',
        'Duplas da mesma faixa (ou próximas): um executa, o outro observa e dá 1 dica.',
        'Trocar. 3 rodadas cada; a dica tem que ser diferente a cada rodada.',
        'Se tiver espelho ou vidro, a última rodada é de frente para ele.',
      ]),
      B('aplicacao', 14, 'Mini-campeonato', [
        'Duas duplas se juntam: cada aluno apresenta e os outros 3 dão nota de 1 a 5.',
        'O professor passa nos grupos e confere as notas.',
      ]),
      FIS.core,
      CALMA.geral,
    ],
    corrigir: ['Dica genérica (“faz melhor”): a dica tem que dizer qual movimento e o quê.'],
    dicas: ['Ensinar a observar também ensina o poom-se.'],
  },
  {
    id: 'p-camera-lenta', cat: 'poomsae', titulo: 'Poom-se em câmera lenta, mentalizado e em lados diferentes',
    resumo: 'Dicas de aprimoramento do próprio currículo: mentalizar, mudar o lado de início, controlar o tempo.',
    objetivo: 'Saber o poom-se “de cabeça” e não depender da parede da sala para se orientar.',
    material: 'Nenhum', publico: [], niveis: [],
    blocos: [
      AQ.suave,
      B('principal', 24, 'Quatro jeitos de fazer', [
        'De olhos fechados, cada aluno “faz” o poom-se na cabeça e mexe só os dedos a cada movimento.',
        'Câmera lenta: 4 tempos por movimento, 2 vezes.',
        'Começando virado para outra parede da sala (orientação), 2 vezes.',
        'No ritmo certo, marcando os kihaps, 2 vezes.',
      ]),
      B('aplicacao', 14, 'Teste do lugar', [
        'Cada aluno termina o poom-se e confere se voltou para o ponto de partida.',
        'Quem não voltou refaz devagar com o professor olhando o tamanho dos passos.',
      ]),
      FIS.core,
      CALMA.geral,
    ],
    corrigir: ['Terminar fora do ponto de partida: passos de tamanhos diferentes nos dois lados.'],
    dicas: ['Ótima aula para semana de cansaço ou véspera de exame.'],
  },
  {
    id: 'p-revisao', cat: 'poomsae', titulo: 'Revisão de todos os poom-ses anteriores (Poom-se Extra)',
    resumo: 'Cada faixa passa pelos poom-ses das faixas anteriores.',
    objetivo: 'Ninguém esquecer os poom-ses antigos que o exame pode pedir.',
    material: 'Nenhum', publico: [], niveis: ['int', 'avc'],
    blocos: [
      AQ.poomse,
      B('principal', 24, 'Escada dos poom-ses', [
        'Todos juntos: Jung So Namu e T’eguk Il Jang (a turma inteira sabe).',
        'Vai “saindo” quem ainda não aprendeu o próximo; os demais continuam (I Jang, Sam Jang...).',
        'Quem saiu revisa o próprio poom-se com um monitor.',
        'O professor anota quem tropeçou em qual poom-se (marque no checklist do aluno).',
      ]),
      B('aplicacao', 13, 'Sorteio', [
        'Sortear um poom-se anterior para cada aluno executar sozinho.',
        'Quem errou faz de novo no fim da aula com a turma ajudando a contar.',
      ]),
      FIS.pernas,
      CALMA.geral,
    ],
    corrigir: ['Misturar poom-ses parecidos (Sa Jang e O Jang): treine os dois em seguida, comparando.'],
    dicas: ['Do laranja para cima o exame pode pedir os poom-ses anteriores (Poom-se Extra).'],
  },
  {
    id: 'p-sincronizado', cat: 'poomsae', titulo: 'Poom-se sincronizado em equipe',
    resumo: 'Trios executam juntos, como na competição por equipe.',
    objetivo: 'Ritmo e precisão: fazer junto obriga a fazer igual.',
    material: 'Nenhum', publico: [], niveis: [],
    blocos: [
      AQ.poomse,
      B('principal', 22, 'Ensaiar em trio', [
        'Trios da mesma faixa ou com o mesmo poom-se.',
        'Escolher quem “puxa” o ritmo (o do meio) e combinar os kihaps.',
        '5 minutos de ensaio contando em coreano, depois 5 sem contar em voz alta.',
        'O professor passa em cada trio e acerta 1 detalhe de sincronia.',
      ]),
      B('aplicacao', 15, 'Apresentação', [
        'Cada trio apresenta; a turma vota no mais sincronizado (não vale votar no próprio).',
        'O trio vencedor mostra de novo e a turma copia junto.',
      ]),
      FIS.core,
      CALMA.geral,
    ],
    corrigir: ['Trio que acelera no fim: manter a pausa curta entre os blocos.'],
    dicas: ['Motiva adolescentes que acham poom-se chato.'],
  },
  // ---------------- LUTA ----------------
  {
    id: 'l-distancia', cat: 'luta', titulo: 'Distância e deslocamento (Bal Nolim)',
    resumo: 'Base de luta, avançar, recuar, trocar a base e o “jogo do espelho”.',
    objetivo: 'Controlar a distância: entrar para chutar e sair antes do contra.',
    material: 'Cones ou fita no chão', publico: [], niveis: [],
    blocos: [
      AQ.deslocamento,
      B('principal', 22, 'Deslocamentos com objetivo', [
        'Deslocamentos do currículo (ver “Conteúdo por faixa”): 3 travessias cada.',
        'Entrar e sair: passo à frente e volta no apito, 3 × 10.',
        'Entrar + chute + sair: Doliõ Tchagui na raquete e recuar 2 passos (3 × 8).',
        'Escada de fita no chão: atravessar sem pisar nas linhas, em base de luta.',
      ]),
      B('aplicacao', 15, 'Jogos de distância', [
        'Jogo do espelho em duplas: um se movimenta, o outro mantém a mesma distância (3 × 30 s).',
        'Toque no ombro com a mão (sem chute): quem tocar mais em 30 s ganha; trocar de dupla.',
        'Fechar com 2 rounds de 45 s de luta leve sem contato aplicando o “entrar e sair”.',
      ]),
      FIS.chute,
      CALMA.geral,
    ],
    corrigir: ['Pés cruzando no deslocamento lateral: o pé do lado para onde vai sai primeiro.'],
    dicas: ['Chute bom é chute na distância certa: perto demais perde força, longe demais não alcança.'],
  },
  {
    id: 'l-sem-contato', cat: 'luta', titulo: 'Luta sem contato 1x1 (Jaiu Kiõrugui)',
    resumo: 'Rounds curtos para branca a amarela, com controle total do chute.',
    objetivo: 'Perder o medo da luta com segurança: chutar, voltar para a guarda e respeitar o colega.',
    material: 'Nenhum (cones para marcar a área)', publico: [], niveis: ['ini'],
    blocos: [
      AQ.ludico,
      B('principal', 18, 'Preparação para a luta', [
        'Guarda e base de luta: o professor passa corrigindo um por um.',
        'Chute e volta para a guarda: Ap e Doliõ no ar, 10 de cada perna.',
        'Duplas: um chuta parando a 1 palmo do colega; o outro só se defende com a guarda (5 vezes, troca).',
        'Regras explicadas: o chute para antes de tocar; vale ponto se ficar “na frente” do alvo.',
      ]),
      B('aplicacao', 20, 'Rounds', [
        'Rounds de 45 s, trocando de par a cada round (use o cronômetro do app).',
        'Entre os rounds, o professor dá uma dica (guarda, distância, chutar e voltar).',
        'Quem está fora faz chutes na raquete.',
        'Faixas com Shirap (laranja para cima) podem fazer rounds com protetor em outro espaço.',
      ]),
      FIS.core,
      CALMA.roda,
    ],
    corrigir: ['Chutar de olhos fechados ou virando de costas: chute menor e olhando sempre o colega.'],
    dicas: ['Crianças pequenas: “pegue a raquete presa na cintura do colega” em vez de luta.'],
  },
  {
    id: 'l-matcho', cat: 'luta', titulo: 'Luta combinada (Matchõ Kyõrugui)',
    resumo: 'Sequências combinadas: até 3 chutes, esquiva e contra-ataque.',
    objetivo: 'Ler o ataque do colega e responder no tempo certo.',
    material: 'Raquetes', publico: [], niveis: [],
    blocos: [
      AQ.deslocamento,
      B('principal', 23, 'Combinados por faixa', [
        'Cada faixa faz o Matchõ Kyõrugui do seu currículo (ver “Conteúdo por faixa”).',
        'Ataque de 1 chute → o parceiro esquiva e contra-ataca. 5 vezes, troca.',
        'Aumentar para 2 e 3 chutes (verde escuro: máximo 3 chutes + esquiva + contra).',
        'Verde claro: 2 alvos e 2 pessoas em movimento, trocando quando um dá kihap.',
      ]),
      B('aplicacao', 14, 'Ação e reação', [
        'O parceiro mostra a raquete e o aluno decide o chute (3 × 40 s).',
        'Round final “combinado livre”: o atacante escolhe, o defensor responde.',
      ]),
      FIS.chute,
      CALMA.geral,
    ],
    corrigir: ['Contra-ataque atrasado: o contra começa quando o pé do atacante apoia no chão.'],
    dicas: [],
  },
  {
    id: 'l-shirap', cat: 'luta', titulo: 'Luta com protetores (Shirap Kiõrugui)',
    resumo: 'Rounds com contato e protetores; 1x1, 1x2 e 1x3 conforme a faixa.',
    objetivo: 'Aplicar na luta o que foi treinado, com contato controlado.',
    material: 'Protetores (colete, capacete, caneleira, bucal)', publico: ['pre', 'adolescentes', 'misto'], niveis: ['int', 'avc'],
    blocos: [
      B('aquecimento', 10, 'Aquecimento de luta', [...AQ.deslocamento.itens.slice(0, 3), 'Shadow (luta imaginária): 2 rounds de 1 min.']),
      B('principal', 15, 'Tema do dia (com protetor)', [
        'Escolha 1 tema: chute de entrada, contra-ataque ou troca de base.',
        'Duplas com colete: 3 × 1 min só valendo o tema.',
        'O professor para e mostra o melhor exemplo da turma.',
      ]),
      B('aplicacao', 23, 'Rounds', [
        'Rounds de 1 min a 1 min 30 s, 30 s de descanso (use o cronômetro do app).',
        'Laranja a verde escuro: 1x1. Azul claro: 1x2 (troca no comando). Azul escuro: 1x3. Vermelhas: 1x1 e 2x1.',
        'Quem está fora faz chutes na raquete.',
      ]),
      FIS.core,
      CALMA.geral,
    ],
    corrigir: ['Guarda que cai depois do chute: voltar para a guarda é parte do chute.'],
    dicas: ['Separe por tamanho e graduação (use “Duplas justas” no app); branca a amarela não fazem contato.'],
  },
  {
    id: 'l-contra-ataque', cat: 'luta', titulo: 'Contra-ataque',
    resumo: 'Treinar a resposta: o parceiro ataca com Doliõ e o aluno responde.',
    objetivo: 'Ter 3 respostas prontas para o ataque mais comum da luta.',
    material: 'Raquetes ou protetores', publico: [], niveis: ['int', 'avc'],
    blocos: [
      AQ.deslocamento,
      B('principal', 23, 'Três respostas', [
        'Contra com Tuit Tchagui no ataque de Doliõ Tchagui: 10 de cada lado.',
        'Contra com Bacuõ Doliõ Tchagui (troca de base): 10 de cada lado.',
        'Contra com recuo + Doliõ (Murmiõ Doliõ Tchagui): 10 de cada lado.',
        'Atacante varia a velocidade; quem contra-ataca escolhe a resposta.',
      ]),
      B('aplicacao', 14, 'Round do contra', [
        'Rounds de 1 min só valendo ponto de contra-ataque.',
        'Trocar de dupla a cada round (3 rounds).',
      ]),
      FIS.pernas,
      CALMA.geral,
    ],
    corrigir: ['Contra-atacar parado: o contra vem com deslocamento (sair da linha).'],
    dicas: [],
  },
  // ---------------- CONDICIONAMENTO ----------------
  {
    id: 'c-circuito', cat: 'condicionamento', titulo: 'Circuito de 5 estações',
    resumo: '1 min por estação, 15 s para trocar, 3 voltas — com técnica dentro do circuito.',
    objetivo: 'Fôlego e força sem largar a técnica.',
    material: 'Raquetes, cones, corda (se tiver)', publico: [], niveis: [],
    blocos: [
      AQ.geral,
      B('principal', 10, 'Técnica antes do cansaço', [
        'Chutes da faixa no ar, 2 travessias (ver “Conteúdo por faixa”).',
        'Explicar e demonstrar cada estação do circuito.',
      ]),
      B('aplicacao', 25, 'Circuito', [
        'Estação 1: chutes do currículo na raquete, sem parar.',
        'Estação 2: polichinelo ou corda.',
        'Estação 3: prancha (crianças: “siri”).',
        'Estação 4: agachamento com salto.',
        'Estação 5: troca de base rápida (Bacuõ) entre dois cones.',
        '1 min por estação, 15 s para trocar, 3 voltas, 1 min de água entre as voltas. Cronômetro do app no modo “Circuito”.',
      ]),
      CALMA.geral,
    ],
    corrigir: ['Chute “de qualquer jeito” no cansaço: melhor 10 bons que 30 ruins.'],
    dicas: ['Crianças: dê nome de bicho para cada estação (sapo, siri, canguru).'],
  },
  {
    id: 'c-tabata', cat: 'condicionamento', titulo: 'Tabata de chutes',
    resumo: '20 s de chute forte, 10 s de descanso, 8 rodadas por bloco.',
    objetivo: 'Resistência para manter o chute forte no fim do round.',
    material: 'Raquetes', publico: ['pre', 'adolescentes', 'misto'], niveis: [],
    blocos: [
      AQ.raquete,
      B('principal', 10, 'Técnica do chute rápido', [
        'Doliõ e Bandal na raquete: 3 × 10 de cada perna, foco em recolher rápido.',
        'Explicar o tabata e combinar o revezamento de quem segura.',
      ]),
      B('aplicacao', 25, 'Três tabatas', [
        'Bloco 1: Doliõ Tchagui alternando pernas (8 × 20/10).',
        'Bloco 2: Ap Tchagui ou Bandal Tchagui (8 × 20/10).',
        'Bloco 3: burpee + chute (8 × 20/10).',
        '2 min de descanso e água entre os blocos. Cronômetro do app → “Tabata”.',
      ]),
      CALMA.geral,
    ],
    corrigir: ['Tronco caindo para trás nos últimos tiros: guarda alta e quadril para frente.'],
    dicas: [],
  },
  {
    id: 'c-explosao', cat: 'condicionamento', titulo: 'Explosão e agilidade',
    resumo: 'Tiros curtos, saltos e mudança de direção (ideias do material da World Taekwondo).',
    objetivo: 'Sair rápido e mudar de direção — o que decide a luta.',
    material: 'Cones', publico: [], niveis: [],
    blocos: [
      AQ.deslocamento,
      B('principal', 22, 'Explosão (turma descansada)', [
        'Tiros de 10 m saindo da base de luta: 5 vezes, voltando andando.',
        'Saltos em uma perna só: 3 × 5 de cada lado.',
        'Corrida em zigue-zague entre cones terminando com um Doliõ na raquete (4 vezes).',
        'Reação ao apito: sentado, deitado ou de costas → levanta e corre 5 m (6 vezes).',
      ]),
      B('aplicacao', 15, 'Explosão com chute', [
        'Duplas: entrar rápido + Doliõ + sair, 3 × 8.',
        'Desafio da turma: revezamento de tiros com chute no fim.',
      ]),
      FIS.core,
      CALMA.geral,
    ],
    corrigir: ['Primeiro passo lento: sair empurrando o chão com o pé de trás.'],
    dicas: ['Explosão rende mais no começo da aula, com a turma descansada.'],
  },
  {
    id: 'c-rounds-chute', cat: 'condicionamento', titulo: 'Resistência de chutes (rounds)',
    resumo: 'Chutes contínuos em rounds, como o Mit Tchagui das faixas azuis.',
    objetivo: 'Chutar muito sem perder a forma — e bater o próprio recorde.',
    material: 'Raquetes', publico: [], niveis: ['int', 'avc'],
    blocos: [
      AQ.raquete,
      B('principal', 20, 'Rounds de chute', [
        '3 rounds de 1 min chutando sem parar (Doliõ alternado), 1 min de pausa.',
        '5 chutes seguidos com a mesma perna sem apoiar (Tassôt-Bom), depois com a outra — 3 séries.',
        '10 chutes contínuos livres (Iol-Bom) — 3 séries.',
      ]),
      B('aplicacao', 17, 'Recorde', [
        'Quantos chutes em 30 s? Cada um anota o seu.',
        'Mit Tchagui do currículo de cada faixa (ver “Conteúdo por faixa”).',
        'Repetir o teste dos 30 s no fim e comparar.',
      ]),
      FIS.core,
      CALMA.geral,
    ],
    corrigir: ['Perna de apoio esticada: joelho levemente flexionado para aguentar.'],
    dicas: [],
  },
  {
    id: 'c-funcional', cat: 'condicionamento', titulo: 'Força funcional sem material',
    resumo: 'Flexões, abdominais, agachamentos e pranchas em formato de jogo, com chutes no meio.',
    objetivo: 'Força geral para chutar alto e forte.',
    material: 'Nenhum', publico: [], niveis: [],
    blocos: [
      AQ.geral,
      B('principal', 12, 'Técnica dos exercícios', [
        'Ensinar a forma certa: agachamento, flexão (ou flexão com joelho), prancha e afundo.',
        'Chutes da faixa no ar, 1 travessia.',
      ]),
      B('aplicacao', 25, 'Dado da força', [
        'Dado (ou sorteio): 1 flexão, 2 abdominal, 3 agachamento, 4 prancha, 5 polichinelo, 6 chute da faixa.',
        'Cada jogada vale 30 s do exercício; 15 jogadas com 15 s de pausa.',
        'Fechar com 1 min de prancha da turma toda.',
      ]),
      CALMA.geral,
    ],
    corrigir: ['Joelho para dentro no agachamento: joelho aponta para o pé.'],
    dicas: ['Crianças pequenas: troque flexão por “urso andando”.'],
  },
  // ---------------- ALONGAMENTO ----------------
  {
    id: 'a-completo', cat: 'alongamento', titulo: 'Alongamento completo para chutes altos',
    resumo: 'Dinâmico no começo, chutes no meio, estático e mais longo no fim.',
    objetivo: 'Ganhar altura no chute com segurança.',
    material: 'Nenhum', publico: [], niveis: [],
    blocos: [
      B('aquecimento', 10, 'Aquecimento dinâmico', [SAUDA, 'Corrida leve (3 min).', 'Alongamento dinâmico: Ap Õligui, balanço lateral de perna, chutes soltos (5 min).']),
      B('principal', 20, 'Chutes com flexibilidade', [
        'Chutes lentos segurando 3 s no alto: Ap, Iõp e Doliõ, 5 de cada perna.',
        'Medir a altura do chute de cada aluno (marca na parede) para comparar no fim do mês.',
        'Chutes na raquete alta: 3 × 5 de cada perna.',
      ]),
      B('aplicacao', 20, 'Alongamento estático progressivo', [
        'Abertura lateral e frontal progressiva, sem dor (2 × 40 s).',
        'Posterior de coxa, adutores e flexores do quadril: 30 s cada, 2 séries.',
        'Medir de novo a altura do chute.',
      ]),
      CALMA.geral,
    ],
    corrigir: ['Balançar no alongamento estático: parar e respirar no ponto de tensão.'],
    dicas: ['Alongamento estático longo fica melhor no fim da aula, não antes de chutar forte.'],
  },
  {
    id: 'a-mobilidade', cat: 'alongamento', titulo: 'Mobilidade e respiração (aula leve)',
    resumo: 'Boa para depois de exame, semana de provas na escola ou turma cansada.',
    objetivo: 'Recuperar o corpo sem parar de treinar.',
    material: 'Nenhum', publico: [], niveis: [],
    blocos: [
      AQ.suave,
      B('principal', 20, 'Mobilidade', [
        'Mobilidade de quadril: círculos, “porta de garagem”, 90-90 sentado (2 min cada).',
        'Respiração e kihap: puxar o ar pelo nariz, soltar com kihap curto (10 vezes).',
        'Poom-se bem lento, prestando atenção na respiração.',
      ]),
      B('aplicacao', 20, 'Alongamento e conversa', [
        'Alongamento estático completo, 40 s cada posição.',
        'Conversa: o Espírito do Taekwondo (Cortesia, Integridade, Perseverança, Autocontrole, Espírito indomável) — cada um dá um exemplo da semana.',
      ]),
      CALMA.roda,
    ],
    corrigir: [],
    dicas: [],
  },
  {
    id: 'a-duplas', cat: 'alongamento', titulo: 'Flexibilidade em duplas',
    resumo: 'Alongamento assistido com cuidado, para pré-adolescentes em diante.',
    objetivo: 'Ganhar amplitude com a técnica contrai-relaxa.',
    material: 'Nenhum', publico: ['pre', 'adolescentes', 'misto'], niveis: [],
    blocos: [
      AQ.geral,
      B('principal', 20, 'Contrai-relaxa em duplas', [
        'Regra: quem ajuda nunca empurra com força; quem alonga avisa quando sentir (nunca dor).',
        'O parceiro sobe a perna devagar; contrai 5 s, relaxa, sobe um pouco mais (3 vezes).',
        'Posterior, lateral e abertura — cada perna.',
      ]),
      B('aplicacao', 20, 'Chute depois de alongar', [
        'Chutes lentos segurando no alto (Ap, Iõp, Doliõ), 5 de cada.',
        'Chutes na raquete alta, 3 × 5.',
      ]),
      CALMA.geral,
    ],
    corrigir: ['Parceiro que empurra rápido: subir em 3 segundos, não de uma vez.'],
    dicas: ['Explique a regra antes: quem ajuda nunca empurra com força.'],
  },
  {
    id: 'a-chute-lento', cat: 'alongamento', titulo: 'Chutes lentos com controle (flexibilidade ativa)',
    resumo: 'Chutes em câmera lenta segurando a perna no alto: força + flexibilidade.',
    objetivo: 'Força para segurar a perna alta — o que dá controle no chute.',
    material: 'Parede ou barra para apoio', publico: [], niveis: [],
    blocos: [
      AQ.geral,
      B('principal', 22, 'Com apoio', [
        'Iõp Tchagui lento com a mão na parede, segurar 5 s no alto (5 × cada lado).',
        'Doliõ Tchagui lento (5 × cada lado).',
        'Ap Tchagui lento segurando a extensão (5 × cada lado).',
      ]),
      B('aplicacao', 15, 'Sem apoio', [
        'O mesmo sem apoio, contando em coreano.',
        'Desafio: quem segura o Iõp Tchagui no alto por mais tempo?',
      ]),
      FIS.core,
      CALMA.geral,
    ],
    corrigir: ['Tronco caindo para trás no Iõp: o quadril empurra, a perna sobe.'],
    dicas: [],
  },
  // ---------------- JOGOS ----------------
  {
    id: 'j-mestre-mandou', cat: 'jogos', titulo: 'Mestre mandou em coreano',
    resumo: 'Comandos e nomes de técnicas em coreano, com uma parte técnica de verdade antes.',
    objetivo: 'Vocabulário em coreano e atenção ao comando.',
    material: 'Nenhum', publico: ['criancas', 'pre', 'misto'], niveis: [],
    blocos: [
      AQ.ludico,
      B('principal', 15, 'Técnica que vai cair no jogo', [
        'Revisar os comandos: Tcharyõt, Kyõng-ne, Jumbi, Sijak, Barô, Kuman, Dorá.',
        'Revisar 4 técnicas da faixa pelo nome, 5 vezes cada.',
      ]),
      B('aplicacao', 22, 'Mestre mandou', [
        'Comandos: “Mestre mandou Ap Tchagui!”, “Mestre mandou Arê Maki!”.',
        'Pegadinha: comando sem “Mestre mandou” não vale; quem errar faz 3 polichinelos e volta.',
        'Contagem em coreano: o professor fala um número (Hana...Iol) e todos fazem aquela quantidade de chutes.',
        'Final: um aluno vira o “mestre” e dá os comandos.',
      ]),
      FIS.core,
      CALMA.roda,
    ],
    corrigir: [],
    dicas: ['Ensina o vocabulário que as faixas verdes em diante vão precisar decorar.'],
  },
  {
    id: 'j-pega-pega', cat: 'jogos', titulo: 'Pega-pega do Taekwondo',
    resumo: 'Quem é pego fica em Jutchum Sõgui até um colega salvar — com técnica no meio.',
    objetivo: 'Fôlego e bases brincando.',
    material: 'Nenhum', publico: ['criancas', 'pre', 'misto'], niveis: [],
    blocos: [
      B('aquecimento', 8, 'Aquecimento', [SAUDA, 'Mobilidade articular contando em coreano.', 'Bases paradas: Jutchum Sõgui e Ap Kubi, 10 s cada.']),
      B('principal', 15, 'Técnica', [
        'Chutes da faixa atravessando o tatame (2 travessias).',
        'Socos em Jutchum Sõgui: 3 × 10 com kihap.',
      ]),
      B('aplicacao', 25, 'Pega-pega', [
        'Pegador com uma raquete (ou colete de cor).',
        'Quem é pego fica em Jutchum Sõgui dando socos até alguém passar por baixo das pernas e salvar.',
        'Variações: o pego faz 5 Ap Tchagui; o pegador só anda em Ap Kubi; 2 pegadores.',
      ]),
      FIS.core,
      CALMA.roda,
    ],
    corrigir: [],
    dicas: [],
  },
  {
    id: 'j-cores', cat: 'jogos', titulo: 'Corrida das cores das faixas',
    resumo: 'O professor grita uma cor; todos correm até o cone daquela cor e fazem a técnica pedida.',
    objetivo: 'Ordem das faixas da CBTKD e reação.',
    material: 'Cones ou papéis coloridos (cores das faixas)', publico: ['criancas', 'misto'], niveis: [],
    blocos: [
      AQ.ludico,
      B('principal', 15, 'Técnica', [
        'Chutes da faixa no lugar: 10 de cada perna.',
        'Bases: o professor fala, a turma faz (Ap Kubi, Tuit Kubi, Jutchum Sõgui).',
      ]),
      B('aplicacao', 23, 'Corrida das cores', [
        'Espalhe cones com as cores das faixas.',
        'O professor grita a cor; o último a chegar faz 3 saltos altos ou 3 Ap Tchagui.',
        'Variação: grite o Gub (“8º Gub!”) em vez da cor — eles aprendem a ordem das faixas.',
        'Variação 2: chegou no cone, faz a base que o professor falar.',
      ]),
      FIS.pernas,
      CALMA.roda,
    ],
    corrigir: [],
    dicas: ['Ensina a ordem das faixas da CBTKD brincando.'],
  },
  {
    id: 'j-revezamento', cat: 'jogos', titulo: 'Revezamento de chutes',
    resumo: 'Equipes correm até a raquete, chutam certo e voltam para tocar o próximo.',
    objetivo: 'Chute certo mesmo com pressa.',
    material: 'Raquetes, cones', publico: ['criancas', 'pre', 'misto'], niveis: [],
    blocos: [
      AQ.raquete,
      B('principal', 15, 'Chutes que vão valer', [
        'Os 3 chutes do revezamento na raquete: 5 de cada perna, com correção.',
        'Regra combinada: chute errado = volta e faz de novo.',
      ]),
      B('aplicacao', 23, 'Revezamento', [
        'Equipes em fila; na frente de cada fila alguém segura a raquete.',
        'Corre, faz o chute pedido, volta e toca na mão do próximo.',
        'A cada rodada muda o chute (pode ser o chute de cada faixa).',
        'Rodada final: 2 chutes seguidos (combinação).',
      ]),
      FIS.core,
      CALMA.roda,
    ],
    corrigir: [],
    dicas: [],
  },
  {
    id: 'j-pilha', cat: 'jogos', titulo: 'Pular a pilha de raquetes',
    resumo: 'Saltar uma pilha que vai crescendo; quem derrubar ajuda a julgar. Com técnica de salto antes.',
    objetivo: 'Impulsão para os chutes com salto.',
    material: 'Raquetes ou espumas', publico: ['criancas', 'pre', 'misto'], niveis: [],
    blocos: [
      B('aquecimento', 10, 'Aquecimento com saltos', [...AQ.ludico.itens.slice(0, 2), 'Saltos leves no lugar: pés juntos, um pé, trocando.']),
      B('principal', 15, 'Técnica do salto', [
        'Saltar com os dois pés e aterrissar na base de luta (10 vezes).',
        'Salto + Ap Tchagui no ar (Tuiõ Ap Tchagui) devagar, 5 vezes.',
      ]),
      B('aplicacao', 23, 'A pilha', [
        'Começa com 1 raquete no chão; a cada rodada mais uma.',
        'Quem derrubar vira juiz da próxima rodada.',
        'Variação: saltar e dar um chute na raquete que o professor segura do outro lado.',
      ]),
      FIS.core,
      CALMA.roda,
    ],
    corrigir: ['Aterrissar duro: joelho macio, como gato.'],
    dicas: ['Só espuma na pilha (nada duro).'],
  },
  {
    id: 'j-balao', cat: 'jogos', titulo: 'Balão no ar só com chutes',
    resumo: 'A equipe mantém o balão no ar usando só os chutes pedidos — coordenação e controle.',
    objetivo: 'Controle fino do chute e trabalho em equipe.',
    material: 'Balões', publico: ['criancas', 'pre', 'misto'], niveis: [],
    blocos: [
      AQ.ludico,
      B('principal', 15, 'Controle do chute', [
        'Chutes lentos no ar, parando a perna no alto (Ap, An, Bakat), 5 de cada.',
        'Cada um com um balão: tocar com o pé e pegar com a mão (10 vezes).',
      ]),
      B('aplicacao', 23, 'Balão em equipe', [
        'Grupos de 4: contar quantos chutes seguidos sem cair.',
        'Só valem os chutes que o professor falar (só Ap Tchagui, só An Tchagui...).',
        'Desafio final: a turma toda com um balão só.',
      ]),
      FIS.core,
      CALMA.roda,
    ],
    corrigir: [],
    dicas: [],
  },
  {
    id: 'j-estatua', cat: 'jogos', titulo: 'Estátua das bases',
    resumo: 'Palmas ou música; quando parar, todos congelam na base que o professor falar.',
    objetivo: 'Bases certas (as dos poom-ses) sem pensar.',
    material: 'Música (opcional)', publico: ['criancas', 'misto'], niveis: [],
    blocos: [
      AQ.ludico,
      B('principal', 15, 'Bases e técnicas', [
        'Revisar as bases da faixa com correção (Ap Kubi, Tuit Kubi, Jutchum Sõgui, Bõm Sõgui).',
        'Base + técnica de mão: Ap Kubi Arê Maki, Jutchum Sõgui Montong Jirgui (10 de cada).',
      ]),
      B('aplicacao', 23, 'Estátua', [
        'Todos andam ou correm livremente.',
        'O professor para e fala uma base em coreano; quem fizer errado ou demorar ajuda a julgar a próxima.',
        'Nível 2: base + técnica (“Ap Kubi Õlgul Maki!”).',
      ]),
      FIS.pernas,
      CALMA.roda,
    ],
    corrigir: [],
    dicas: ['Treina as bases que aparecem nos poom-ses.'],
  },
  // ---------------- SIMULADO ----------------
  {
    id: 's-simulado', cat: 'simulado', titulo: 'Simulado de exame',
    resumo: 'Banca de mentira, na ordem do exame, para o aluno sentir a pressão antes do dia.',
    objetivo: 'Ver quem está pronto e o que falta, com tempo para corrigir.',
    material: 'Mesa e o checklist do app', publico: [], niveis: [],
    blocos: [
      B('aquecimento', 8, 'Aquecimento como no exame', [SAUDA, 'Aquecimento curto e sério, como no dia: corrida, mobilidade, chutes soltos.']),
      B('principal', 35, 'Simulado na ordem do exame', [
        'Chamar por faixa, como no exame; o aluno se apresenta e saúda a banca.',
        'Poom-se da faixa (e os anteriores, se a faixa pedir).',
        'Técnicas: branca a laranja → o professor mostra e o aluno repete; verde claro para cima → o professor só fala o NOME.',
        'Chutes do currículo, luta (todas as faixas) e quebramento (laranja para cima).',
      ]),
      B('aplicacao', 10, 'Devolutiva', [
        'Cada aluno ouve 1 elogio e 1 coisa para corrigir.',
        'Atualize o checklist de cada aluno no app (aba Alunos) — o cronograma reforça o que faltou.',
      ]),
      CALMA.geral,
    ],
    corrigir: [],
    dicas: ['Faça 1–2 semanas antes do exame para dar tempo de corrigir.'],
  },
  {
    id: 's-revisao-final', cat: 'simulado', titulo: 'Revisão final pré-exame',
    resumo: 'Aula leve, só o que falta, sem cansar a turma antes do exame.',
    objetivo: 'Chegar no exame confiante e descansado.',
    material: 'Nenhum', publico: [], niveis: [],
    blocos: [
      B('aquecimento', 8, 'Aquecimento leve', [SAUDA, 'Mobilidade e chutes soltos, sem cansar.']),
      B('principal', 30, 'Só o que falta', [
        'Cada faixa executa o próprio poom-se 3 vezes.',
        'Revisão rápida dos nomes (verde claro para cima).',
        'Cada aluno faz o chute do quebramento 3 vezes no ar.',
      ]),
      B('aplicacao', 12, 'Combinados do dia', [
        'Horário, dobok limpo, faixa, documento, chegar cedo, comer antes.',
        'Palavra de confiança: Perseverança e Autocontrole.',
      ]),
      CALMA.geral,
    ],
    corrigir: [],
    dicas: [],
  },
];

// Lição antiga (escrita pelo professor) ou nova (em blocos): devolve sempre blocos
export function blocosDaAula(a) {
  if (a.blocos?.length) return a.blocos;
  const out = [];
  if (a.aquecimento?.length) out.push(B('aquecimento', 10, 'Aquecimento', a.aquecimento));
  if (a.principal?.length) out.push(B('principal', 35, 'Parte principal', a.principal));
  if (a.calma?.length) out.push(B('calma', 10, 'Volta à calma', a.calma));
  return out;
}

// Texto de tudo, para a busca
export function textoDaAula(a) {
  return [a.titulo, a.resumo, a.objetivo, ...blocosDaAula(a).flatMap((b) => b.itens), ...(a.corrigir || []), ...(a.dicas || [])].join(' ');
}

export function aulaPorId(id, extras = []) {
  return AULAS.find((a) => a.id === id) || extras.find((a) => a.id === id) || null;
}
