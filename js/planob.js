// Plano B: quando a aula do dia não pode ser como o planejado.
// Cada situação troca a aula por uma que funcione (ou adapta a mesma), e o cronograma se reorganiza depois.
import { AULAS, AQ_NO_LUGAR } from './data/aulas.js';

export const PLANO_B = {
  sala: {
    nome: 'Espaço pequeno', desc: 'Quadra ocupada, sala apertada', ic: 'escola',
    dica: 'Aquecimento trocado por um no lugar, sem corrida. Deslocamentos viram passos curtos; quem espera a vez faz chute lento.',
  },
  curta: {
    nome: 'Só 30 minutos', desc: 'Começou atrasado ou vai acabar cedo', ic: 'relogio',
    dica: 'Aula encurtada: aquecimento rápido e sem o bloco de físico. O que ficou de fora volta numa próxima aula.',
  },
  poucos: {
    nome: 'Metade faltou', desc: 'Turma pequena hoje', ic: 'turmas',
    dica: 'Turma pequena: dá para corrigir um por um. Aproveite para atualizar o checklist de quem veio.',
  },
  material: {
    nome: 'Sem material', desc: 'Sem raquete ou protetor', ic: 'x',
    dica: 'Aula trocada por uma que não precisa de raquete nem de protetor.',
  },
  agitada: {
    nome: 'Turma agitada', desc: 'Precisa gastar energia', ic: 'fogo',
    dica: 'Aula com mais movimento para gastar energia; a técnica entra dentro do jogo e do circuito.',
  },
  cansada: {
    nome: 'Turma cansada', desc: 'Semana de provas, depois de exame', ic: 'pausa',
    dica: 'Aula leve: mobilidade, respiração e técnica devagar.',
  },
};

// Aulas que cabem numa sala pequena (sem corrida nem deslocamento longo)
const SALA_PEQUENA = new Set([
  't-repeticao', 't-mao-avanca', 't-nomes', 't-kiokpa', 't-hosin',
  'p-blocos', 'p-espelho-duplas', 'p-camera-lenta', 'p-revisao', 'p-sincronizado',
  'a-mobilidade', 'a-duplas', 'a-chute-lento', 'a-completo',
  'c-funcional', 'c-tabata',
  'j-mestre-mandou', 'j-estatua', 'j-balao',
  's-simulado', 's-revisao-final',
]);
const LEVES = ['a-mobilidade', 'p-camera-lenta', 'a-chute-lento'];
const semMaterial = (a) => /nenhum|opcional/i.test(a.material || '');

// Que aula usar com o plano B (ou null para manter a mesma aula, só adaptada)
export function aulaParaPlanoB(motivo, turma, catAtual, aulaAtual) {
  const serve = (a) => !a.publico?.length || turma.publico === 'misto' || a.publico.includes(turma.publico);
  const pegar = (filtro, cats) => {
    for (const cat of cats.filter(Boolean)) {
      let xs = AULAS.filter((a) => a.cat === cat && serve(a) && filtro(a));
      if (xs.length > 1) xs = xs.filter((a) => a.id !== aulaAtual);
      if (xs.length) return { cat, aulaId: xs[Math.floor(Math.random() * xs.length)].id };
    }
    return null;
  };
  switch (motivo) {
    case 'sala':
      return SALA_PEQUENA.has(aulaAtual) ? null : pegar((a) => SALA_PEQUENA.has(a.id), [catAtual, 'poomsae', 'tecnica']);
    case 'material':
      return pegar(semMaterial, [catAtual, 'poomsae', 'alongamento', 'jogos']);
    case 'agitada':
      return pegar(() => true, turma.publico === 'adolescentes' ? ['condicionamento'] : ['jogos', 'condicionamento']);
    case 'cansada':
      return pegar((a) => LEVES.includes(a.id), ['alongamento', 'poomsae']);
    default:
      return null;
  }
}

// Blocos da aula adaptados ao plano B
export function adaptarBlocos(blocos, motivo) {
  if (motivo === 'sala') return blocos.map((b) => (b.tipo === 'aquecimento' ? AQ_NO_LUGAR : b));
  if (motivo === 'curta') {
    return blocos
      .filter((b) => b.tipo !== 'fisico')
      .map((b) => (b.tipo === 'aquecimento' ? { ...b, min: 6 } : b.tipo === 'calma' ? { ...b, min: 4 } : b));
  }
  return blocos;
}

export function duracaoComPlanoB(turma, motivo) {
  const d = turma.duracao || 60;
  return motivo === 'curta' ? Math.min(30, d) : d;
}
