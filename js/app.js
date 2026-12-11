import * as store from './store.js';
import * as P from './planejador.js';
import { $, esc, icon, selo, faixaChip, faixaPonto, faixaSvg, catChip, barraFaixas, legendaFaixas, toast, abrirModal, fecharModal, confirmar, dadosDoForm, vazio, rosto } from './ui.js';
import { FAIXAS, SECOES, CHECK_ITENS, checkItensDe, curriculoDe, modoExame, GLOSSARIO, CONTAGEM, ESPIRITO, JURAMENTO, NIVEL_NOMES_DECORADOS, DANS, DAN_MAX } from './data/curriculo.js';
import { POOMSE } from './data/poomse.js';
import { CATEGORIAS, CATS_ROTACAO, PUBLICOS, aulaPorId, AULAS, TIPOS_BLOCO, blocosDaAula, textoDaAula } from './data/aulas.js';
import { classificar, aprender, descreverResultado } from './classificador.js';
import { hoje, formatar, formatarCurto, diffDias, somarDias, diaSemana, DIAS_SEMANA, DIAS_SEMANA_LONGO, MESES, feriadosDoAno, paraData } from './datas.js';
import * as timer from './timer.js';
import * as atualizacao from './atualizacao.js';
import * as perguntas from './perguntas.js';
import * as recados from './recados.js';
import { PLANO_B, aulaParaPlanoB, adaptarBlocos, duracaoComPlanoB } from './planob.js';
import { montarDuplas, paresRecentes, PORTES } from './duplas.js';
import { lerDiario } from './diario.js';
import * as embusen from './embusen.js';
import { resumoDaTurma, NOMES_SEMANA } from './semana.js';
import { explicar } from './data/tecnicas.js';
import * as boneco from './boneco.js';
import * as rel from './relatorio.js';

const TODAS_CATS = [...CATS_ROTACAO, 'simulado'];
const ui = { passadas: {}, ciclo: {}, filtroBib: 'todas', buscaBib: '', buscaDic: '', timerCfg: null };
let instalar = null;
const reduzMovimento = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

// ======================= ESTRUTURA FIXA =======================

const ABAS = [
  ['inicio', '/', 'inicio', 'Início'],
  ['turmas', '/turmas', 'turmas', 'Turmas'],
  ['biblioteca', '/biblioteca', 'aulas', 'Aulas'],
  ['curriculo', '/curriculo', 'curriculo', 'Currículo'],
  ['timer', '/timer', 'relogio', 'Cronômetro'],
  ['mais', '/mais', 'mais', 'Mais'],
];
// Leque (부채): cada tela é uma dobra do leque, com uma das cinco cores tradicionais
const COR_DOBRA = ['#c8372d', '#1f4e8c', '#e0a32e', '#2f7a63', '#6a3d7a', '#c8372d'];
const ABERTURA = 150; // graus do leque aberto
const anguloDobra = (i) => -ABERTURA / 2 + (ABERTURA / ABAS.length) * (i + 0.5);
const estiloDobra = (i) => `--a:${anguloDobra(i).toFixed(1)}deg;--k:${Math.abs(i - (ABAS.length - 1) / 2)};--cor:${COR_DOBRA[i]}`;
const TAEGUK = `<svg class="taeguk" viewBox="0 0 100 100" aria-hidden="true"><path d="M0 50a50 50 0 0 1 100 0 25 25 0 0 1-50 0 25 25 0 0 0-50 0z" fill="var(--verm)"/><path d="M100 50a50 50 0 0 1-100 0 25 25 0 0 1 50 0 25 25 0 0 0 50 0z" fill="var(--azul)"/></svg>`;

const app = document.getElementById('app');
app.innerHTML = `
  <header class="topo" id="topo"></header>
  <main class="conteudo" id="conteudo"></main>
  <div class="leque" id="leque">
    <div class="leque-fundo" data-act="leque-fechar"></div>
    <div class="leque-agora" id="leque-agora"></div>
    <nav class="leque-dobras" aria-label="Telas do app">
      ${ABAS.map(([id, h, , nome], i) => `<a class="dobra" href="#${h}" data-aba="${id}" aria-label="${nome}" style="${estiloDobra(i)}"><span class="papel"></span><i class="vareta"></i></a>`).join('')}
      ${ABAS.map(([id, , ic, nome], i) => `<span class="dobra rotulo" data-aba="${id}" aria-hidden="true" style="${estiloDobra(i)}"><span class="dobra-ic">${icon(ic)}<small>${nome}</small></span></span>`).join('')}
    </nav>
    <button class="leque-btn" data-act="leque" aria-label="Telas do app" aria-expanded="false"><span class="leque-miolo">${TAEGUK}</span></button>
    <div class="leque-dica" hidden>Toque no taegeuk para ir às outras telas</div>
  </div>`;
const elTopo = $('#topo');
const elConteudo = $('#conteudo');
const elLeque = $('#leque');

// ======================= LEQUE =======================

function abrirLeque() {
  $('#leque-agora').innerHTML = agoraHtml();
  elLeque.classList.add('aberto');
  elLeque.querySelector('.leque-btn').setAttribute('aria-expanded', 'true');
  document.body.classList.add('leque-aberto');
  if (!localStorage.getItem('tkd-dica-leque')) {
    localStorage.setItem('tkd-dica-leque', '1');
    elLeque.querySelector('.leque-dica').hidden = true;
  }
}
function fecharLeque() {
  if (!elLeque.classList.contains('aberto')) return;
  elLeque.classList.remove('aberto');
  elLeque.querySelector('.leque-btn').setAttribute('aria-expanded', 'false');
  document.body.classList.remove('leque-aberto');
}
elLeque.addEventListener('click', (e) => {
  if (e.target.closest('a.dobra, .leque-agora a, .leque-agora [data-act]')) setTimeout(fecharLeque, 10);
});
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') fecharLeque();
});
// ao rolar para baixo o botão se recolhe; ao subir, volta
let yLeque = 0;
addEventListener('scroll', () => {
  const y = scrollY;
  if (Math.abs(y - yLeque) < 12) return;
  elLeque.classList.toggle('recolhido', y > yLeque && y > 140);
  yLeque = y;
}, { passive: true });

// Hora de início e fim de uma turma num dia (em minutos), ou null se não tiver horário
function janelaDaTurma(t) {
  const [h, m] = String(t.horario || '').split(':').map(Number);
  if (!Number.isFinite(h)) return null;
  const ini = h * 60 + (m || 0);
  return { ini, fim: ini + (t.duracao || 60) };
}

// O que importa agora: a aula que está acontecendo ou a próxima, e o que ficou pendente hoje
function agoraHtml() {
  const s = store.get();
  const hj = hoje();
  const d = new Date();
  const agoraMin = d.getHours() * 60 + d.getMinutes();
  const futuras = [];
  const pendentes = [];
  for (const t of s.turmas) {
    for (let i = 0; i < 8; i++) {
      const dia = somarDias(hj, i);
      const ses = P.sessaoEm(t, dia);
      if (!ses || ses.registro?.status === 'nao_teve') continue;
      const j = janelaDaTurma(t);
      if (i === 0 && j && agoraMin >= j.fim) {
        if (!ses.registro && !Array.isArray(t.registros?.[dia]?.presentes)) pendentes.push({ t, dia, ses, j });
        continue;
      }
      futuras.push({ t, dia, ses, j, agora: i === 0 && j && agoraMin >= j.ini });
      break;
    }
  }
  futuras.sort((a, b) => a.dia.localeCompare(b.dia) || (a.j?.ini ?? 9999) - (b.j?.ini ?? 9999));
  const quando = (x) => {
    const hora = x.j ? `${x.t.horario}` : '';
    if (x.agora) return `Acontecendo agora · até ${String(Math.floor(x.j.fim / 60) % 24).padStart(2, '0')}:${String(x.j.fim % 60).padStart(2, '0')}`;
    const dd = diffDias(hj, x.dia);
    const dia = dd === 0 ? 'Hoje' : dd === 1 ? 'Amanhã' : DIAS_SEMANA_LONGO[paraData(x.dia).getDay()].replace(/^./, (c) => c.toUpperCase());
    return hora ? `${dia} às ${hora}` : dia;
  };
  const cartao = (x, rotulo, pendente) => {
    const cat = x.ses.partes[0]?.cat || 'tecnica';
    const cats = [...new Set(x.ses.partes.map((p) => CATEGORIAS[p.cat]?.nome))].join(' + ');
    const hojeOuAntes = x.dia <= hj;
    const fezChamada = Array.isArray(x.t.registros?.[x.dia]?.presentes);
    return `<div class="agora-card ${x.agora ? 'ao-vivo' : ''}" style="--cc:${CATEGORIAS[cat].cor}">
      ${selo(cat, 'selo-m')}
      <div class="ag-txt"><small>${rotulo}</small><b>${esc(x.t.nome)}</b><span>${esc(store.escola(x.t.escolaId)?.nome || '')} · ${esc(cats)}</span></div>
      <div class="ag-bts">
        <a class="ag-bt" href="#/aula/${x.t.id}/${x.dia}">${icon('seta')}<span>Abrir aula</span></a>
        ${hojeOuAntes && !fezChamada ? `<button class="ag-bt" data-act="chamada" data-turma="${x.t.id}" data-data="${x.dia}">${icon('chamada')}<span>Chamada</span></button>` : ''}
        ${pendente ? `<button class="ag-bt" data-act="registrar" data-turma="${x.t.id}" data-data="${x.dia}">${icon('caneta')}<span>Como foi</span></button>` : ''}
      </div>
    </div>`;
  };
  let h = '';
  if (futuras[0]) h += cartao(futuras[0], quando(futuras[0]));
  for (const x of pendentes.slice(-1)) h += cartao(x, `Hoje às ${x.t.horario} · ficou sem registro`, true);
  const nRec = recados.naoLidos().length;
  const nPerg = perguntas.todasPerguntas().length;
  const linhas = [];
  if (nRec) linhas.push(`<a class="ag-linha" href="#/recados">${icon('recado')}<span>${nRec === 1 ? '1 recado novo' : nRec + ' recados novos'}</span></a>`);
  if (nPerg) linhas.push(`<a class="ag-linha" href="#/">${icon('info')}<span>${nPerg === 1 ? '1 pergunta sobre os alunos' : nPerg + ' perguntas sobre os alunos'}</span></a>`);
  if (linhas.length) h += `<div class="ag-linhas">${linhas.join('')}</div>`;
  if (!h && !s.turmas.length) h = `<a class="agora-card vazio" href="#/turmas"><div class="ag-txt"><small>Primeiro passo</small><b>Cadastre uma escola e as turmas</b></div></a>`;
  return h;
}

// ======================= VERSÃO NOVA DO APK =======================

function mostrarAvisoVersao(v) {
  let el = $('#aviso-versao');
  if (!v?.nova || atualizacao.adiada() >= v.remota) {
    el?.classList.remove('show');
    return;
  }
  if (!el) {
    el = document.createElement('aside');
    el.id = 'aviso-versao';
    el.setAttribute('role', 'status');
    document.body.appendChild(el);
  }
  el.innerHTML = `<span class="selo selo-m" style="--cc:var(--verm)" aria-hidden="true"><b>새</b></span>
    <div class="av-texto"><b>Versão nova do app (1.${v.remota})</b><small>${v.novidade ? esc(v.novidade) : 'Baixe e instale por cima. Seus dados continuam.'}</small></div>
    <div class="av-botoes">
      <a class="btn btn-acento" href="${atualizacao.LINK_APK}" data-baixar-versao="${v.remota}">${icon('baixar')}<span>Baixar</span></a>
      <button class="btn btn-link" data-act="versao-depois" data-build="${v.remota}">Depois</button>
    </div>`;
  requestAnimationFrame(() => el.classList.add('show'));
}

let versaoApp = 0;
if (atualizacao.noApk()) atualizacao.versaoLocal().then((n) => (versaoApp = n));

async function procurarVersao() {
  try {
    mostrarAvisoVersao(await atualizacao.verificar());
  } catch (err) {
    console.warn('versão', err);
  }
}

// ======================= ROTEADOR =======================

const pilha = [];
let rotaAnterior = null;

// de onde a tinta se espalha na troca de tela: do último toque, ou do botão do leque
let ultimoToque = null;
document.addEventListener('pointerdown', (e) => { ultimoToque = { x: e.clientX, y: e.clientY, t: performance.now() }; }, { capture: true, passive: true });
function origemDaTinta() {
  if (ultimoToque && performance.now() - ultimoToque.t < 1500) return ultimoToque;
  const b = document.querySelector('.leque-btn')?.getBoundingClientRect();
  return b ? { x: b.left + b.width / 2, y: b.top + b.height / 2 } : { x: innerWidth / 2, y: innerHeight };
}

function rota() {
  return location.hash.slice(1) || '/';
}

function direcao(nova, antiga) {
  const pn = nova.split('?')[0];
  const pa = antiga.split('?')[0];
  const ia = ABAS.findIndex((a) => a[1] === pn);
  const ib = ABAS.findIndex((a) => a[1] === pa);
  if (ia >= 0 && ib >= 0) return 'leque';
  if (pn === pa) return 'fade';
  if (pilha.length >= 1 && pilha[pilha.length - 1] === nova && pilha.voltou) return 'tras';
  const prof = (x) => x.split('/').filter(Boolean).length;
  return prof(pn) >= prof(pa) ? 'frente' : 'tras';
}

function montarPagina(r) {
  const [caminho, qs] = r.split('?');
  const params = new URLSearchParams(qs || '');
  const p = caminho.split('/').filter(Boolean).map(decodeURIComponent);
  try {
    switch (p[0]) {
      case undefined: return paginaInicio();
      case 'turmas': return paginaTurmas();
      case 'turma': return paginaTurma(p[1], params.get('aba') || 'cronograma');
      case 'aula': return paginaSessao(p[1], p[2]);
      case 'biblioteca': return p[1] ? paginaAula(p[1]) : paginaBiblioteca();
      case 'nova-aula': return paginaNovaAula(params.get('id'));
      case 'curriculo': return p[1] !== undefined ? paginaFaixa(Number(p[1]), Number(params.get('dan') || 1)) : paginaCurriculo();
      case 'poomse': return paginaPoomse(p[1]);
      case 'dicionario': return paginaDicionario();
      case 'mais': return paginaMais();
      case 'painel': return paginaPainel();
      case 'exames': return paginaExames();
      case 'folgas': return paginaFolgas();
      case 'timer': return paginaTimer();
      case 'backup': return paginaBackup();
      case 'sobre': return paginaSobre();
      case 'recados': return paginaRecados();
      case 'semana': return paginaSemana();
      case 'relatorio': return paginaRelatorio(params.get('m'));
      case 'ajudantes': return paginaAjudantes();
      default: return { titulo: 'Ops', voltar: true, html: vazio('info', 'Página não encontrada', 'Volte para o início.') };
    }
  } catch (err) {
    console.error(err);
    return { titulo: 'Erro', voltar: true, html: vazio('info', 'Algo deu errado nesta tela', String(err.message || err)) };
  }
}

function render() {
  const r = rota();
  const mudou = r !== rotaAnterior;
  if (mudou && rotaAnterior?.startsWith('/timer') && !r.startsWith('/timer')) timer.timerSaiu();
  const pag = montarPagina(r);
  const y = window.scrollY;

  const atualizar = () => {
    elTopo.className = `topo ${pag.voltar ? 'com-voltar' : ''}`;
    elTopo.innerHTML = `
      ${pag.voltar ? `<button class="topo-voltar" data-act="voltar" aria-label="Voltar">${icon('voltar')}</button>` : `<span class="topo-logo">${TAEGUK}</span>`}
      <h1>${esc(pag.titulo)}${pag.hangul ? `<small class="topo-hangul" lang="ko">${pag.hangul}</small>` : ''}</h1>
      ${pag.topo || ''}`;
    elConteudo.innerHTML = pag.html;
    elLeque.querySelectorAll('.dobra').forEach((a) => a.classList.toggle('on', a.dataset.aba === pag.aba));
    const temRecado = recados.naoLidos().length > 0;
    elLeque.querySelector('.leque-btn').classList.toggle('tem-recado', temRecado);
    elLeque.querySelector('.rotulo[data-aba="mais"]')?.classList.toggle('tem-recado', temRecado);
    if (mudou) {
      fecharLeque();
      elLeque.classList.remove('recolhido');
    }
    if (!localStorage.getItem('tkd-dica-leque') && store.get().turmas.length) elLeque.querySelector('.leque-dica').hidden = false;
    elConteudo.classList.toggle('animar', mudou);
    if (mudou) {
      window.scrollTo(0, 0);
      elConteudo.querySelectorAll('.stagger').forEach((l) => [...l.children].forEach((c, i) => c.style.setProperty('--i', Math.min(i, 14))));
      if (!reduzMovimento()) elConteudo.querySelectorAll('[data-conta]').forEach(contar);
    } else window.scrollTo(0, y);
    pag.depois?.();
  };

  if (mudou && rotaAnterior !== null && document.startViewTransition && !reduzMovimento() && !document.hidden) {
    const dir = direcao(r, rotaAnterior);
    const raizDoc = document.documentElement;
    raizDoc.dataset.dir = dir;
    if (dir === 'leque') {
      const o = origemDaTinta();
      raizDoc.style.setProperty('--vt-x', Math.round(o.x) + 'px');
      raizDoc.style.setProperty('--vt-y', Math.round(o.y) + 'px');
    }
    const vt = document.startViewTransition(atualizar);
    // se a animação for interrompida (tela girou, app foi para o fundo), a troca de tela acontece igual
    vt.ready.catch(() => {});
    vt.finished.catch(() => {});
    vt.updateCallbackDone.catch((err) => console.error(err));
  } else atualizar();
  rotaAnterior = r;
}

// número que conta de 0 até o valor
function contar(el) {
  const alvo = Number(el.dataset.conta);
  if (!alvo) return;
  const t0 = performance.now();
  const dur = Math.min(1100, 500 + alvo * 8);
  const passo = (t) => {
    const k = Math.min(1, (t - t0) / dur);
    el.textContent = Math.round(alvo * (1 - Math.pow(1 - k, 3)));
    if (k < 1) requestAnimationFrame(passo);
  };
  el.textContent = '0';
  requestAnimationFrame(passo);
}

// ======================= PEDAÇOS COMUNS =======================

function titulo(texto, sub = '') {
  return `<h2 class="sec"><span>${esc(texto)}</span>${sub ? `<small>${esc(sub)}</small>` : ''}</h2>`;
}

function plural(n, um, varios) {
  return `${n} ${n === 1 ? um : varios}`;
}

function classifHtml(r, vazioTxt = 'Escreva acima que eu identifico o tipo de aula.') {
  if (r === null) return `${icon('info')}<span>${esc(vazioTxt)}</span>`;
  return `${r.cat ? selo(r.cat) : icon('info')}<span>${esc(descreverResultado(r))}</span>`;
}

// redesenha a caixa "Entendi como..." sem repetir a animação do carimbo enquanto a categoria não muda
function pintarClassif(box, r, vazioTxt) {
  const antes = box.dataset.cat || '';
  box.innerHTML = classifHtml(r, vazioTxt);
  const agora = r?.cat || '';
  box.dataset.cat = agora;
  if (agora && agora === antes) box.querySelector('.selo')?.style.setProperty('animation', 'none');
}

function saudacao() {
  const h = new Date().getHours();
  return h < 12 ? 'Bom dia' : h < 18 ? 'Boa tarde' : 'Boa noite';
}

function proximoExame() {
  return store.examesOrdenados().find((e) => e.data >= hoje());
}

// ======================= INÍCIO =======================

function paginaInicio() {
  const s = store.get();
  const h = hoje();
  let html = '';
  const ex = proximoExame();

  let aulasAteExame = 0;
  if (ex) {
    for (const t of s.turmas) {
      const c = P.ciclos(t).find((x) => x.exame.id === ex.id);
      if (c) aulasAteExame += P.planejarCiclo(t, c).filter((x) => x.data >= h && x.registro?.status !== 'nao_teve').length;
    }
  }

  html += `<section class="hero">
    <div class="hero-deco">${TAEGUK}</div>
    <p class="hero-sauda">${saudacao()}, professor</p>
    ${ex ? (() => {
      const d = diffDias(h, ex.data);
      return `<a class="hero-conta" href="#/exames">
        <span class="enso">
          <svg viewBox="0 0 120 120" aria-hidden="true"><path class="enso-a" pathLength="100" d="M61 13c26 0 46 20 46 46 0 27-21 48-48 47-26-1-46-21-45-48 1-20 13-36 31-42"/><path class="enso-b" pathLength="100" d="M57 18c24-1 43 17 44 41"/></svg>
          <b ${d > 0 ? `data-conta="${d}"` : ''}>${d === 0 ? 'Hoje' : d}</b>
        </span>
        <span class="hero-txt">
          <small>${d === 0 ? 'é dia de' : d === 1 ? 'dia para o' : 'dias para o'}</small>
          <b>${esc(ex.nome)}</b>
          <span>${formatar(ex.data, { ano: true })}</span>
          ${ex.provisoria ? '<em class="tag-aviso">data provisória</em>' : ''}
        </span>
      </a>`;
    })() : `<a class="hero-conta" href="#/exames"><span class="hero-txt"><b>Nenhum exame marcado</b><span>Toque para cadastrar a data</span></span></a>`}
    ${s.turmas.length ? `<div class="hero-numeros">
      <span><b data-conta="${s.turmas.length}">${s.turmas.length}</b>${s.turmas.length === 1 ? 'turma' : 'turmas'}</span>
      <span><b data-conta="${s.alunos.filter(store.ativo).length}">${s.alunos.filter(store.ativo).length}</b>${s.alunos.filter(store.ativo).length === 1 ? 'aluno' : 'alunos'}</span>
      <span><b data-conta="${aulasAteExame}">${aulasAteExame}</b>aulas até lá</span>
    </div>` : ''}
  </section>`;

  html += recados.naoLidos().slice(0, 2).map((r) => cartaoRecado(r, { novo: true })).join('');

  if (instalar) html += `<button class="card instalar" data-act="instalar">${icon('instalar')}<span><b>Instalar o app no celular</b><small>Fica com ícone na tela inicial e funciona sem internet.</small></span>${icon('seta')}</button>`;

  if (!s.escolas.length) {
    html += `<section class="boas-vindas">
      ${titulo('Vamos começar')}
      <ol class="passos-inicio stagger">
        <li><span class="num-kr">하나</span><div><b>Cadastre a escola</b><small>Pode ter várias escolas no mesmo perfil.</small></div></li>
        <li><span class="num-kr">둘</span><div><b>Crie as turmas</b><small>Dias da semana, horário e público.</small></div></li>
        <li><span class="num-kr">셋</span><div><b>Adicione os alunos</b><small>Com a faixa de cada um.</small></div></li>
      </ol>
      <p class="leve">O app monta sozinho as aulas até o exame, equilibrando técnica, poom-se, luta, circuito, alongamento e jogos.</p>
      <button class="btn btn-acento btn-g" data-act="nova-escola">${icon('add')}<span>Cadastrar a primeira escola</span></button>
    </section>`;
    return { titulo: 'Jumbi', hangul: '준비', html, aba: 'inicio' };
  }
  if (!s.turmas.length) {
    html += `<div class="card destaque">${icon('turmas')}<div><b>Agora crie a primeira turma</b><p class="leve">Escolha os dias de aula e o app monta o cronograma.</p><button class="btn btn-acento" data-act="nova-turma" data-escola="${s.escolas[0].id}">${icon('add')}<span>Nova turma</span></button></div></div>`;
  }

  const deHoje = [];
  for (const t of s.turmas) {
    const ses = P.sessaoEm(t, h);
    if (ses) deHoje.push({ t, ses });
  }
  deHoje.sort((a, b) => (a.t.horario || '').localeCompare(b.t.horario || ''));
  html += titulo('Hoje', formatar(h));
  if (deHoje.length) html += `<div class="linha-tempo stagger">${deHoje.map(({ t, ses }) => sessaoCard(t, ses, true) + atalhosDaAula(t, ses)).join('')}</div>`;
  else {
    const folga = P.ehFolga(h, null);
    html += `<div class="card nada">${icon(folga ? 'sol' : 'calendario')}<span>${folga ? `${esc(folga)}: sem aula.` : 'Nenhuma turma tem aula hoje.'}</span></div>`;
  }
  html += semanaNoInicio();

  html += blocoPerguntas(perguntas.todasPerguntas().slice(0, 4), { mostrarTurma: s.turmas.length > 1 });
  html += blocoSumindo();

  const prox = [];
  for (let i = 1; i <= 10 && prox.length < 8; i++) {
    const d = somarDias(h, i);
    for (const t of s.turmas) {
      const ses = P.sessaoEm(t, d);
      if (ses && ses.registro?.status !== 'nao_teve') prox.push({ t, ses });
    }
  }
  if (prox.length) html += titulo('Próximas aulas') + `<div class="linha-tempo stagger">${prox.slice(0, 8).map(({ t, ses }) => sessaoCard(t, ses, true)).join('')}</div>`;

  const niveis = s.alunos.filter(store.ativo).map((a) => a.nivel);
  html += titulo('Alunos') + `<a class="card card-link" href="#/painel">
      <div class="linha-entre"><b class="serif grande">${plural(s.alunos.filter(store.ativo).length, 'aluno', 'alunos')}</b><span class="link">Ver painel ${icon('seta')}</span></div>
      ${barraFaixas(niveis)}
      ${legendaFaixas(niveis)}
    </a>`;
  return { titulo: 'Jumbi', hangul: '준비', html, aba: 'inicio' };
}

function statusIcone(ses) {
  const r = ses.registro;
  if (r?.status === 'feita') return `<span class="st st-ok" title="Feita">${icon('check')}</span>`;
  if (r?.status === 'nao_teve') return `<span class="st st-no" title="Não teve">${icon('x')}</span>`;
  if (r?.status === 'prevista') return '<span class="st st-prev" title="Passou (não confirmada)">passou</span>';
  if (ses.hoje) return '<span class="st st-hoje">hoje</span>';
  if (ses.fixada) return `<span class="st st-fix" title="Escolhida por você">${icon('pino')}</span>`;
  return '';
}

// Botões rápidos da aula de hoje, direto da lista (sem precisar abrir a aula)
function atalhosDaAula(t, ses) {
  if (ses.registro?.status === 'nao_teve') return '';
  const fez = Array.isArray(t.registros?.[ses.data]?.presentes);
  const b = (act, ic, rot, cls = '') => `<button class="mini-acao ${cls}" data-act="${act}" data-turma="${t.id}" data-data="${ses.data}">${icon(ic)}<span>${rot}</span></button>`;
  return `<div class="mini-acoes">${b('chamada', fez ? 'check' : 'chamada', fez ? 'Chamada feita' : 'Chamada', fez ? 'ok' : 'pri')}${!ses.registro ? b('plano-b', 'raio', 'Plano B') : b('registrar', 'caneta', 'Como foi')}${b('duplas', 'dividir', 'Duplas')}</div>`;
}

function sessaoCard(t, ses, mostrarTurma = false) {
  const esc_ = store.escola(t.escolaId);
  const dow = diaSemana(ses.data);
  const partes = ses.partes || [];
  const cancelada = ses.registro?.status === 'nao_teve';
  const titulos = partes.map((p) => aulaPorId(p.aulaId, store.get().aulasCustom)?.titulo || (p.texto ? '“' + p.texto.slice(0, 60) + '”' : '')).filter(Boolean).join(' · ');
  const cls = cancelada ? 'cancelada' : ses.passado ? 'passada' : ses.hoje ? 'hoje' : '';
  const cats = cancelada
    ? '<span class="s-cat" style="--cc:#8a8378">Não teve aula</span>'
    : partes.map((p) => `<span class="s-cat" style="--cc:${CATEGORIAS[p.cat].cor}">${esc(CATEGORIAS[p.cat].nome)}${partes.length > 1 ? `<span class="pontos">${p.niveis.map(faixaPonto).join('')}</span>` : ''}</span>`).join('<i class="s-mais">+</i>');
  return `<a class="sessao ${cls}" href="#/aula/${t.id}/${ses.data}">
    <span class="s-data"><b>${ses.data.slice(8)}</b><small>${DIAS_SEMANA[dow]}</small></span>
    <span class="s-selos">${cancelada ? `<span class="selo selo-vazio">${icon('x')}</span>` : partes.map((p) => selo(p.cat)).join('')}</span>
    <span class="s-corpo">
      ${mostrarTurma ? `<span class="s-turma">${esc(t.nome)} · ${esc(esc_?.nome || '')}${t.horario ? ' · ' + esc(t.horario) : ''}</span>` : ''}
      <span class="s-cats">${cats}</span>
      ${titulos && !cancelada ? `<span class="s-aula">${esc(titulos)}</span>` : ''}
    </span>
    ${statusIcone(ses)}
  </a>`;
}

// ======================= TURMAS =======================

function paginaTurmas() {
  const s = store.get();
  if (!s.escolas.length) {
    return { titulo: 'Escolas e turmas', aba: 'turmas', html: vazio('escola', 'Nenhuma escola ainda', 'Cadastre a primeira escola onde você dá aula.', `<button class="btn btn-acento" data-act="nova-escola">${icon('add')}<span>Nova escola</span></button>`) };
  }
  let html = '';
  for (const e of s.escolas) {
    const turmas = store.turmasDaEscola(e.id);
    const qtd = s.alunos.filter((a) => turmas.some((t) => t.id === a.turmaId)).length;
    html += `<section class="escola">
      <div class="escola-cab">
        <span class="escola-ic">${icon('escola')}</span>
        <div><h2>${esc(e.nome)}</h2><small>${plural(turmas.length, 'turma', 'turmas')} · ${plural(qtd, 'aluno', 'alunos')}</small></div>
        <button class="btn-ic" data-act="editar-escola" data-id="${e.id}" aria-label="Editar escola">${icon('editar')}</button>
      </div>
      <div class="stagger">${turmas.map((t) => turmaCard(t)).join('')}</div>
      ${turmas.length ? '' : '<p class="leve">Nenhuma turma nesta escola.</p>'}
      <button class="btn btn-tracejado" data-act="nova-turma" data-escola="${e.id}">${icon('add')}<span>Nova turma em ${esc(e.nome)}</span></button>
    </section>`;
  }
  html += `<button class="btn btn-g" data-act="nova-escola">${icon('escola')}<span>Nova escola</span></button>`;
  return { titulo: 'Escolas e turmas', html, aba: 'turmas' };
}

function turmaCard(t) {
  const als = store.alunosAtivos(t.id);
  const prox = P.proximaSessao(t);
  return `<a class="card turma" href="#/turma/${t.id}">
    <div class="linha-entre"><b class="serif">${esc(t.nome)}</b><span class="contador">${als.length}<small>${als.length === 1 ? 'aluno' : 'alunos'}</small></span></div>
    <div class="meta">${icon('calendario')}<span>${diasTxt(t.dias)}</span>${t.horario ? `${icon('relogio')}<span>${esc(t.horario)}</span>` : ''}<span class="meta-pub">${esc(PUBLICOS[t.publico] || '')}</span></div>
    ${barraFaixas(als.map((a) => a.nivel))}
    ${prox ? `<div class="prox"><small>Próxima · ${formatar(prox.data)}</small>${prox.partes.map((p) => catChip(p.cat)).join('')}</div>` : ''}
  </a>`;
}

function diasTxt(dias = []) {
  if (!dias.length) return 'sem dias definidos';
  if (dias.length === 5 && [1, 2, 3, 4, 5].every((d) => dias.includes(d))) return 'Seg a Sex';
  return [...dias].sort().map((d) => DIAS_SEMANA[d]).join(', ');
}

function paginaTurma(id, aba) {
  const t = store.turma(id);
  if (!t) return { titulo: 'Turma', voltar: true, html: vazio('turmas', 'Turma não encontrada', '') };
  const e = store.escola(t.escolaId);
  const abas = [['cronograma', 'calendario', 'Cronograma'], ['alunos', 'turmas', 'Alunos'], ['mapa', 'grafico', 'Mapa'], ['foco', 'alvo', 'Foco'], ['ajustes', 'ajustes', 'Ajustes']];
  let corpo = '';
  if (aba === 'alunos') corpo = abaAlunos(t);
  else if (aba === 'mapa') corpo = abaMapa(t);
  else if (aba === 'foco') corpo = abaFoco(t);
  else if (aba === 'ajustes') corpo = abaAjustes(t);
  else corpo = abaCronograma(t);
  const html = `
    <div class="turma-cab"><span>${icon('escola')}${esc(e?.nome || '')}</span><span>${icon('calendario')}${diasTxt(t.dias)}${t.horario ? ' · ' + esc(t.horario) : ''}${t.duracao ? ' · ' + t.duracao + ' min' : ''}</span></div>
    ${blocoPerguntas(perguntas.perguntasDaTurma(t).slice(0, 3), { titulo: 'Sobre esta turma' })}
    <nav class="segmentos">${abas.map(([k, ic, n]) => `<a href="#/turma/${t.id}?aba=${k}" class="${aba === k ? 'on' : ''}">${icon(ic)}<span>${n}</span></a>`).join('')}</nav>
    <div class="aba-corpo">${corpo}</div>`;
  return { titulo: t.nome, voltar: true, aba: 'turmas', html };
}

function distribuicao(cont) {
  const total = Object.values(cont).reduce((s, v) => s + v, 0) || 1;
  const ks = TODAS_CATS.filter((k) => cont[k]);
  return `<div class="dist-barra">${ks.map((k) => `<span style="flex:${cont[k]};--cc:${CATEGORIAS[k].cor}" title="${esc(CATEGORIAS[k].nome)}: ${cont[k]}"></span>`).join('')}</div>
    <div class="dist-legenda">${ks.map((k) => `<span>${selo(k)}${esc(CATEGORIAS[k].nome)} <b>${cont[k]}</b><small>${Math.round((cont[k] / total) * 100)}%</small></span>`).join('')}</div>`;
}

function abaCronograma(t) {
  if (!t.dias?.length) return vazio('calendario', 'Escolha os dias de aula', 'Diga em quais dias da semana essa turma tem aula.', `<a class="btn btn-acento" href="#/turma/${t.id}?aba=ajustes">Definir dias</a>`);
  const cs = P.ciclos(t).filter((c) => c.fim >= c.inicio);
  if (!cs.length) return vazio('medalha', 'Nenhum exame depois do início', 'Cadastre a data do próximo exame em Mais › Exames.', `<a class="btn btn-acento" href="#/exames">Ver exames</a>`);
  const atual = Math.max(0, cs.findIndex((c) => c.fim >= hoje()));
  let idx = ui.ciclo[t.id] ?? atual;
  idx = Math.min(Math.max(0, idx), cs.length - 1);
  const c = cs[idx];
  const sess = P.planejarCiclo(t, c);
  const h = hoje();

  const cont = {};
  sess.filter((s) => s.registro?.status !== 'nao_teve').forEach((s) => s.partes.forEach((p) => (cont[p.cat] = (cont[p.cat] || 0) + 1)));
  const faseAtual = sess.find((s) => s.data >= h)?.fase;
  const prox = sess.find((s) => s.data >= h && !s.registro);

  let html = `<section class="card ciclo">
    <div class="ciclo-nav">
      <button class="btn-ic" data-act="ciclo" data-turma="${t.id}" data-i="${idx - 1}" ${idx <= 0 ? 'disabled' : ''} aria-label="Ciclo anterior">${icon('voltar')}</button>
      <div class="ciclo-tit"><small>Rumo ao</small><b>${esc(c.exame.nome)}</b><small>${formatar(c.exame.data, { ano: true })}${c.exame.provisoria ? ' · provisória' : ''}</small></div>
      <button class="btn-ic" data-act="ciclo" data-turma="${t.id}" data-i="${idx + 1}" ${idx >= cs.length - 1 ? 'disabled' : ''} aria-label="Próximo ciclo">${icon('seta')}</button>
    </div>
    <div class="ciclo-info"><span><b>${sess.length}</b> ${sess.length === 1 ? 'aula' : 'aulas'}</span>${faseAtual ? `<span class="fase-chip fase-${faseAtual}">${P.FASES[faseAtual].nome}</span>` : ''}</div>
    ${sess.length ? distribuicao(cont) : ''}
  </section>`;
  if (prox) html += `<button class="btn btn-acento btn-g" data-act="trocar-cat" data-turma="${t.id}" data-data="${prox.data}">${icon('raio')}<span>Escolher a próxima aula <small>${formatar(prox.data)}</small></span></button>`;
  if (!sess.length) return html + vazio('sol', 'Nenhuma aula neste ciclo', 'Pode ser férias, feriados ou o ciclo já passou. Confira em Mais › Feriados e férias.');

  const passadas = sess.filter((s) => s.data < h);
  const futuras = sess.filter((s) => s.data >= h);
  if (passadas.length) {
    const aberto = ui.passadas[t.id];
    html += `<button class="btn btn-link" data-act="passadas" data-turma="${t.id}">${icon(aberto ? 'olhoFechado' : 'olho')}<span>${aberto ? 'Esconder' : 'Mostrar'} ${plural(passadas.length, 'aula anterior', 'aulas anteriores')}</span></button>`;
    if (aberto) html += listaSessoes(t, passadas);
  }
  html += listaSessoes(t, futuras);
  return html;
}

function listaSessoes(t, sess) {
  let html = '';
  let mes = '';
  let fase = '';
  let aberto = false;
  for (const s of sess) {
    const m = s.data.slice(0, 7);
    if (m !== mes) {
      if (aberto) html += '</div>';
      mes = m;
      const d = paraData(s.data);
      html += `<h3 class="mes"><span>${MESES[d.getMonth()]}</span><small>${d.getFullYear()}</small></h3><div class="linha-tempo stagger">`;
      aberto = true;
    }
    if (s.fase !== fase) {
      fase = s.fase;
      html += `<div class="fase fase-${fase}"><b>${P.FASES[fase].nome}</b><span>${esc(P.FASES[fase].desc)}</span></div>`;
    }
    html += sessaoCard(t, s) + (s.hoje ? atalhosDaAula(t, s) : '');
  }
  if (aberto) html += '</div>';
  return html;
}

// Aviso cedo de quem está sumindo (antes das 3 faltas seguidas)
function blocoSumindo() {
  const s = store.get();
  const lista = perguntas.alunosSumindo();
  if (!lista.length) return '';
  return titulo('Sumindo', plural(lista.length, 'aluno', 'alunos')) + `<div class="card sumindo-card">${lista.slice(0, 6).map(({ a, x }) => {
    const t = store.turma(a.turmaId);
    return `<div class="sum-linha">${faixaSvg(a.nivel, { dan: a.dan })}<button class="sum-txt" data-act="editar-aluno" data-id="${a.id}"><b>${esc(a.nome)}</b><small>${esc(x.texto)}${s.turmas.length > 1 && t ? ` · ${esc(t.nome)}` : ''}</small></button><button class="btn btn-link" data-act="sumindo-ok" data-id="${a.id}">Já sei</button></div>`;
  }).join('')}
    ${lista.length > 6 ? `<p class="leve">E mais ${lista.length - 6}.</p>` : ''}
    <p class="dica">Ainda não são 3 faltas seguidas, mas o jeito de vir mudou. Na próxima aula, um “senti sua falta” na chegada ajuda; se tem amigo na turma, pergunte por ele.</p>
  </div>`;
}

function prontidao(a) {
  const itens = checkItensDe(a.nivel, a.dan || 1);
  const avaliados = itens.filter((k) => a.check?.[k] !== undefined);
  if (!avaliados.length) return null;
  return Math.round((itens.reduce((s, k) => s + (a.check?.[k] || 0), 0) / (itens.length * 2)) * 100);
}

function frequencia(t, a) {
  let chamadas = 0;
  let pres = 0;
  for (const r of Object.values(t.registros || {})) {
    if (!Array.isArray(r.presentes)) continue;
    chamadas++;
    if (r.presentes.includes(a.id)) pres++;
  }
  return chamadas ? Math.round((pres / chamadas) * 100) : null;
}

function abaAlunos(t) {
  const als = store.alunosDaTurma(t.id);
  const ativos = als.filter(store.ativo);
  let html = '';
  if (ativos.length) {
    const media = Math.round(ativos.reduce((s, a) => s + a.nivel, 0) / ativos.length);
    html += `<div class="card">
      <div class="linha-entre"><b class="serif grande">${plural(ativos.length, 'aluno', 'alunos')}</b><span class="media">média ${faixaChip(media, { curto: true })}</span></div>
      ${barraFaixas(ativos.map((a) => a.nivel))}
      ${legendaFaixas(ativos.map((a) => a.nivel))}
    </div>`;
  }
  html += `<div class="linha-botoes"><button class="btn btn-acento" data-act="novo-aluno" data-turma="${t.id}">${icon('add')}<span>Aluno</span></button>${als.length ? `<button class="btn" data-act="varios-alunos" data-turma="${t.id}">${icon('lista')}<span>Vários</span></button><button class="btn" data-act="promover" data-turma="${t.id}">${icon('promover')}<span>Pós-exame</span></button>` : ''}</div>`;
  if (!als.length) return html + vazio('pessoa', 'Nenhum aluno', 'Adicione os alunos com a faixa de cada um. O cronograma usa isso para dividir o conteúdo por faixa.');
  html += `<p class="dica">Toque no aluno para ver a presença, o checklist do exame e a lista "De olho" (reforço). Isso ajuda o app a ajustar as aulas.</p>`;
  const ordem = (a) => (a.status === 'saiu' ? 2 : a.status === 'afastado' ? 1 : 0);
  html += `<div class="lista-alunos stagger">${[...als].sort((x, y) => ordem(x) - ordem(y))
    .map((a) => {
      const pr = prontidao(a);
      const fr = frequencia(t, a);
      return `<button class="aluno ${a.status && a.status !== 'ativo' ? 'inativo' : ''}" data-act="editar-aluno" data-id="${a.id}">
        ${faixaSvg(a.nivel, { dan: a.dan })}
        <span class="aluno-nome"><b>${esc(a.nome)}</b><small>${esc(FAIXAS[a.nivel].nome)}${a.nivel === 10 && a.dan ? ` · ${a.dan}º Dan` : ''}${a.status === 'afastado' ? ' · afastado' : a.status === 'saiu' ? ' · parou' : ''}${a.atencao?.length ? ` · <em class="de-olho">de olho: ${a.atencao.map((f) => esc(perguntas.MARCAS[f.cat]?.nome || f.cat).toLowerCase()).join(', ')}</em>` : ''}${(() => { const x = perguntas.sinalSumindo(a); return x ? ` · <em class="sumindo">${x.nivel === 'sumiu' ? 'sumiu' : 'sumindo'}</em>` : ''; })()}${(() => { const r = perguntas.restricaoAtiva(a); return r ? ` · <em class="cuidado">cuidado${r.texto ? ': ' + esc(r.texto) : ''}</em>` : ''; })()}</small></span>
        <span class="aluno-info">
          ${pr !== null ? `<span class="pront" title="Pronto para o exame"><span style="--p:${pr}%"></span><small>${pr}%</small></span>` : ''}
          ${fr !== null ? `<small class="freq">${icon('chamada')}${fr}%</small>` : ''}
        </span>
      </button>`;
    })
    .join('')}</div>`;
  return html;
}

// Mapa do currículo: cada aluno × cada item do exame da faixa dele. Toque no quadrado para mudar.
function abaMapa(t) {
  const alunos = store.alunosAtivos(t.id);
  if (!alunos.length) return vazio('turmas', 'Sem alunos', 'Adicione os alunos para ver o mapa.');
  const itensDe = new Map(alunos.map((a) => [a.id, checkItensDe(a.nivel, a.dan || 1)]));
  const cols = Object.keys(CHECK_ITENS).filter((k) => alunos.some((a) => itensDe.get(a.id).includes(k)));
  const ex = proximoExame();
  const linhas = alunos.map((a) => {
    const pr = prontidao(a);
    const meus = itensDe.get(a.id);
    const fraco = meus.find((k) => a.check?.[k] === 0) || meus.find((k) => a.check?.[k] === 1);
    return `<div class="mp-linha">
      <button class="mp-nome" data-act="editar-aluno" data-id="${a.id}">${faixaSvg(a.nivel, { dan: a.dan })}<span><b>${esc(a.nome)}</b><small>${pr == null ? 'sem avaliação' : pr + '% pronto'}${fraco ? ' · foco: ' + esc(CHECK_ITENS[fraco]) : ''}</small></span></button>
      ${cols.map((k) => (meus.includes(k) ? `<button class="mp-cel" data-act="mapa-ck" data-id="${a.id}" data-k="${k}" aria-label="${esc(CHECK_ITENS[k])}"><i class="ck ck-${a.check?.[k] ?? 'x'}"></i></button>` : '<span class="mp-na">·</span>')).join('')}
    </div>`;
  });
  const resumo = cols.map((k) => {
    const com = alunos.filter((a) => itensDe.get(a.id).includes(k));
    const dom = com.filter((a) => a.check?.[k] === 2).length;
    return `<span class="mp-pct" style="--p:${com.length ? (dom / com.length) * 100 : 0}%"><b>${com.length ? Math.round((dom / com.length) * 100) : 0}%</b></span>`;
  });
  return `<p class="leve">Cada linha é um aluno; cada coluna, uma parte do exame da faixa dele${ex ? ` (${esc(ex.nome)})` : ''}. Toque no quadrado para mudar: ainda não → quase → domina. O cronograma e as perguntas usam isso.</p>
    <div class="card mapa" style="--n:${cols.length}">
      <div class="mp-linha mp-cab"><span></span>${cols.map((k) => `<small>${esc(CHECK_ITENS[k])}</small>`).join('')}</div>
      ${linhas.join('')}
      <div class="mp-linha mp-rodape"><small>Domina</small>${resumo.join('')}</div>
    </div>
    <p class="leve lf-leg"><i class="ck ck-2"></i> domina <i class="ck ck-1"></i> quase <i class="ck ck-0"></i> ainda não <i class="ck ck-x"></i> sem avaliação · <span class="mp-na">·</span> não cai no exame dessa faixa</p>`;
}

function abaFoco(t) {
  const niveis = [...new Set(store.alunosAtivos(t.id).map((a) => a.nivel))].sort((a, b) => a - b);
  let html = `<div class="card explica">${icon('alvo')}<p>Use o foco quando algumas faixas precisam de reforço. Ex.: <i>amarelas e laranjas estão fracas em técnica</i>. Essas faixas ganham mais aulas daquilo até o exame e as outras seguem o plano. Quando as duas coisas caem no mesmo dia, a turma é dividida.</p></div>`;
  html += `<button class="btn btn-acento btn-g" data-act="novo-foco" data-turma="${t.id}" ${niveis.length ? '' : 'disabled'}>${icon('add')}<span>Novo foco</span></button>`;
  if (!niveis.length) html += `<p class="leve">Cadastre os alunos primeiro.</p>`;
  const focos = t.focos || [];
  if (focos.length) {
    html += titulo('Focos ativos') + `<div class="stagger">${focos
      .map((f) => `<div class="card foco" style="--cc:${CATEGORIAS[f.cat].cor}">
        <div class="linha-entre">${catChip(f.cat, { grande: true })}<button class="btn-ic" data-act="remover-foco" data-turma="${t.id}" data-id="${f.id}" aria-label="Remover">${icon('lixo')}</button></div>
        <div class="faixas-linha">${f.niveis.map((n) => faixaChip(n, { curto: true })).join('')}</div>
        <small class="leve">Intensidade ${f.intensidade === 'forte' ? '<b>forte</b> (quase toda aula)' : '<b>leve</b> (mais vezes que o normal)'} · até ${f.ate ? formatar(f.ate) : 'o próximo exame'}</small>
      </div>`)
      .join('')}</div>`;
  }
  const sug = P.sugestoesDeFoco(t);
  if (sug.length) {
    html += titulo('Sugestões do app') + `<div class="stagger">${sug
      .map((s) => `<div class="card sugestao">
        <div>${faixaChip(s.nivel, { curto: true })} ${s.porNotas ? `foi mal nas últimas aulas de ${catChip(s.cat)}` : s.porAtencao ? `${s.fracos} de ${s.total} estão no reforço de ${catChip(s.cat)}` : `${s.fracos} de ${s.total} ainda não dominam <b>${esc(CHECK_ITENS[s.item])}</b>`}</div>
        <button class="btn" data-act="criar-foco-sug" data-turma="${t.id}" data-nivel="${s.nivel}" data-cat="${s.cat}">${icon('alvo')}<span>Criar foco em ${esc(CATEGORIAS[s.cat].nome)}</span></button>
      </div>`)
      .join('')}</div>`;
  }
  return html;
}

function abaAjustes(t) {
  return `<form class="form card" data-form="turma" data-id="${t.id}">
    ${camposTurma(t)}
    <button class="btn btn-pri btn-g">${icon('check')}<span>Salvar</span></button>
  </form>
  <button class="btn btn-perigo btn-g" data-act="excluir-turma" data-id="${t.id}">${icon('lixo')}<span>Excluir turma</span></button>`;
}

function camposTurma(t = {}, s = store.get()) {
  const dias = t.dias || [1, 2, 3, 4, 5];
  return `
    <label>Nome da turma<input name="nome" required value="${esc(t.nome || '')}" placeholder="Ex.: Infantil manhã"></label>
    <label>Escola<select name="escolaId">${s.escolas.map((e) => `<option value="${e.id}" ${e.id === t.escolaId ? 'selected' : ''}>${esc(e.nome)}</option>`).join('')}</select></label>
    <fieldset><legend>Dias de aula</legend><div class="dias">${DIAS_SEMANA.map((d, i) => `<label class="dia"><input type="checkbox" name="dias[]" value="${i}" ${dias.includes(i) ? 'checked' : ''}><span>${d}</span></label>`).join('')}</div></fieldset>
    <div class="duas">
      <label>Horário<input type="time" name="horario" value="${esc(t.horario || '')}"></label>
      <label>Duração (min)<input type="number" name="duracao" min="20" max="180" value="${t.duracao || 60}"></label>
    </div>
    <label>Público<select name="publico">${Object.entries(PUBLICOS).map(([k, n]) => `<option value="${k}" ${k === (t.publico || 'misto') ? 'selected' : ''}>${esc(n)}</option>`).join('')}</select></label>
    <label>Início das aulas desta turma<input type="date" name="inicio" value="${esc(t.inicio || hoje())}"><small>O cronograma começa a partir desta data.</small></label>`;
}

// ======================= SESSÃO (uma aula) =======================

function paginaSessao(turmaId, data) {
  const t = store.turma(turmaId);
  if (!t) return { titulo: 'Aula', voltar: true, html: vazio('turmas', 'Turma não encontrada', '') };
  const ses = P.sessaoEm(t, data);
  if (!ses) return { titulo: 'Aula', voltar: true, html: vazio('calendario', 'Sem aula nesta data', P.ehFolga(data, t) || 'Esse dia não está no cronograma desta turma.') };
  const s = store.get();
  const reg = ses.registro;
  const cancelada = reg?.status === 'nao_teve';
  const d = paraData(data);
  let html = `<section class="sessao-cab">
    <div class="sc-data"><b>${data.slice(8)}</b><span>${MESES[d.getMonth()].slice(0, 3)}</span></div>
    <div class="sc-info">
      <b>${DIAS_SEMANA_LONGO[d.getDay()].replace(/^./, (c) => c.toUpperCase())}${d.getDay() > 0 && d.getDay() < 6 ? '-feira' : ''}</b>
      <small>${esc(t.nome)} · ${esc(store.escola(t.escolaId)?.nome || '')}${t.horario ? ' · ' + esc(t.horario) : ''}</small>
      <div class="sc-prog"><span class="fase-chip fase-${ses.fase}">${P.FASES[ses.fase].nome}</span><small>aula ${ses.idx + 1} de ${ses.total}</small></div>
      <div class="sc-barra"><span style="--p:${((ses.idx + 1) / ses.total) * 100}%"></span></div>
    </div>
  </section>`;

  if (reg) {
    const txt = { feita: ['check', 'Aula registrada como feita'], prevista: ['relogio', 'Já passou: considerada feita como planejado'], nao_teve: ['x', 'Não teve aula'] }[reg.status];
    html += `<div class="aviso-linha reg-${reg.status}">${icon(txt[0])}<span>${txt[1]}${reg.texto ? `<small>“${esc(reg.texto)}”</small>` : ''}</span></div>`;
    if (reg.diario) html += `<blockquote class="diario-cit" data-act="diario" data-turma="${t.id}" data-data="${data}"><small>Diário</small>${esc(reg.diario)}</blockquote>`;
  } else if (planoBDe(t, data)) {
    const pb = PLANO_B[planoBDe(t, data)];
    html += `<div class="aviso-linha plano-b">${icon('raio')}<span><b>Plano B: ${esc(pb.nome)}</b><small>${esc(pb.dica)}${planoBDe(t, data) === 'poucos' ? ` <a href="#/turma/${t.id}?aba=alunos">Abrir o checklist</a>` : ''}</small></span><button class="btn-link" data-act="plano-b-desfazer" data-turma="${t.id}" data-data="${data}">Desfazer</button></div>`;
  } else if (ses.fixada) {
    html += `<div class="aviso-linha fixada">${icon('pino')}<span>Você escolheu esta aula.</span><button class="btn-link" data-act="auto" data-turma="${t.id}" data-data="${data}">Voltar ao automático</button></div>`;
  }

  html += barraAcoesAula(t, ses, data);
  if (!cancelada) {
    html += blocoAjudante(t, ses, data);
    html += blocoCuidado(t, ses);
    html += blocoVolta(t, ses, data);
    html += blocoDeOlho(t, ses);
    html += aulaEmBlocos(t, ses, data);
  } else {
    html += vazio('cancelar', 'Não teve aula neste dia', 'O resto do cronograma já se ajustou.');
  }
  return { titulo: 'Aula', voltar: true, aba: 'turmas', html };
}

const planoBDe = (t, data) => t.registros?.[data]?.planoB || t.overrides?.[data]?.planoB || null;

function modalPlanoB(t, data) {
  const atual = planoBDe(t, data);
  abrirModal(`<h3>Plano B · ${formatar(data)}</h3>
    <p class="leve">O que mudou hoje? O app adapta a aula e o resto do cronograma se reorganiza sozinho.</p>
    <div class="grade-pb">${Object.entries(PLANO_B).map(([k, m], i) => `<button class="pb-btn ${atual === k ? 'atual' : ''}" style="--i:${i}" data-act="plano-b-ok" data-m="${k}" data-turma="${t.id}" data-data="${data}">${icon(m.ic)}<b>${esc(m.nome)}</b><small>${esc(m.desc)}</small></button>`).join('')}</div>
    ${atual ? `<button class="btn btn-g" data-act="plano-b-desfazer" data-turma="${t.id}" data-data="${data}">${icon('zerar')}<span>Voltar à aula original</span></button>` : ''}`);
}

// Duplas justas para a luta
function quemEstaNaAula(t, data) {
  const pres = t.registros?.[data]?.presentes;
  const ativos = store.alunosAtivos(t.id);
  return Array.isArray(pres) ? ativos.filter((a) => pres.includes(a.id)) : ativos;
}

function modalDuplas(t, data) {
  ui.duplas = { turmaId: t.id, data, fora: new Set(), semente: Date.now() % 100000, rodada: 1, usadas: [] };
  abrirModal(`<h3>Duplas para a luta</h3>
    <p class="leve">Parecidos em faixa, porte e idade, sem repetir quem lutou junto nas últimas aulas. Cadastre o porte e o nascimento no aluno para acertar mais.</p>
    <div class="duplas-corpo"></div>`, () => desenharDuplas());
}

function desenharDuplas() {
  const d = ui.duplas;
  const el = $('.duplas-corpo');
  if (!d || !el) return;
  const t = store.turma(d.turmaId);
  const todos = quemEstaNaAula(t, d.data);
  const dentro = todos.filter((a) => !d.fora.has(a.id));
  const recentes = paresRecentes(t, somarDias(d.data, -1));
  for (const par of d.usadas) for (let x = 0; x < par.length; x++) for (let y = x + 1; y < par.length; y++) {
    const k = par[x] < par[y] ? par[x] + '|' + par[y] : par[y] + '|' + par[x];
    recentes.set(k, 4);
  }
  const res = montarDuplas(dentro, { recentes, hojeStr: d.data, semente: d.semente + d.rodada * 7919 });
  d.atual = res.pares.map((p) => p.alunos.map((a) => a.id));
  guardarDuplas();
  el.innerHTML = `
    <details class="quem-luta"><summary>${icon('turmas')}<span>${dentro.length} na luta${d.fora.size ? ` · ${d.fora.size} de fora` : ''}</span>${icon('baixo', 'abre')}</summary>
      <div class="chips">${todos.map((a) => `<button class="chip-quem ${d.fora.has(a.id) ? 'fora' : ''}" data-act="duplas-tirar" data-id="${a.id}">${faixaPonto(a.nivel)}${esc(a.nome)}</button>`).join('')}</div>
    </details>
    <div class="rodada-cab"><b>Rodada ${d.rodada}</b>${d.rodada > 1 ? '<small>trocando os parceiros da rodada anterior</small>' : ''}</div>
    ${res.pares.length ? `<ol class="duplas reanimar">${res.pares.map((p, i) => `<li class="dupla" style="--i:${i}">
      <span class="dp-n">${i + 1}</span>
      <div class="dp-quem">${p.alunos.map((a) => `<span>${faixaSvg(a.nivel, { dan: a.dan })}<b>${esc(a.nome)}</b></span>`).join('<i class="dp-x">×</i>')}</div>
      <small class="dp-pq">${esc(p.motivos.join(' · '))}${p.semContato ? ' · <b>sem contato</b>' : ''}</small>
    </li>`).join('')}</ol>` : '<p class="leve">Precisa de pelo menos 2 alunos.</p>'}
    <div class="linha-botoes">
      <button class="btn" data-act="duplas-de-novo">${icon('trocar')}<span>Sortear de novo</span></button>
      <button class="btn btn-acento" data-act="duplas-rodada">${icon('seta')}<span>Próxima rodada</span></button>
    </div>
    <p class="leve dp-nota">Branca a amarela lutam sem contato. As duplas ficam guardadas para não repetir na próxima aula.</p>`;
}

// guarda as rodadas desta aula (as anteriores + a que está na tela) para não repetir na próxima
function guardarDuplas() {
  const d = ui.duplas;
  if (!d?.atual?.length) return;
  store.mudar(() => {
    const t = store.turma(d.turmaId);
    t.duplas ||= {};
    t.duplas[d.data] = [...d.usadas, ...d.atual];
    const datas = Object.keys(t.duplas).sort();
    for (const x of datas.slice(0, Math.max(0, datas.length - 8))) delete t.duplas[x];
  });
}

// ---------- diário da aula ----------
function modalDiario(t, data) {
  const reg = t.registros?.[data];
  const ses = P.sessaoEm(t, data);
  ui.diario = { turmaId: t.id, data, cat: ses?.partes?.[0]?.cat, ultimo: '' };
  abrirModal(`<h3>Diário · ${formatar(data)}</h3>
    <p class="leve">Conte como foi a aula do seu jeito. Para falar em vez de digitar, toque no microfone do teclado do celular. O app procura os nomes dos alunos e pergunta o que anotar.</p>
    <form class="form" data-form="diario" data-turma="${t.id}" data-data="${data}">
      <textarea name="texto" rows="6" data-diario placeholder="Ex.: A Ana travou no T’eguk Sam Jang de novo. O Bruno mandou muito bem na luta. Caio ficou disperso." autofocus>${esc(reg?.diario || '')}</textarea>
      <div class="diario-sug"></div>
      <button class="btn btn-acento btn-g">${icon('check')}<span>Salvar diário</span></button>
    </form>`, () => atualizarDiario(true));
}

function atualizarDiario(forcar = false) {
  const d = ui.diario;
  const campo = $('textarea[data-diario]');
  const caixa = $('.diario-sug');
  if (!d || !campo || !caixa) return;
  const t = store.turma(d.turmaId);
  const achados = lerDiario(campo.value, store.alunosDaTurma(t.id), d.cat);
  const chave = JSON.stringify(achados.map((x) => [x.alunoId, x.tipo, x.cat]));
  if (!forcar && chave === d.ultimo) return;
  d.ultimo = chave;
  caixa.innerHTML = achados.length
    ? `<h4>O app entendeu</h4><p class="leve">Desmarque o que não for para anotar ou corrija o assunto.</p>${achados.map((x, i) => `<label class="sug">
        <input type="checkbox" name="usar[]" value="${i}" checked>
        <input type="hidden" name="al_${i}" value="${x.alunoId}"><input type="hidden" name="tp_${i}" value="${x.tipo}">
        <span class="sug-txt"><b>${esc(x.nome)}</b> <span class="sug-tipo ${x.tipo}">${x.tipo === 'dif' ? 'dificuldade' : 'destaque'}</span> em
          <select name="cat_${i}">${Object.entries(perguntas.MARCAS).map(([k, m]) => `<option value="${k}" ${k === x.cat ? 'selected' : ''}>${esc(m.nome)}</option>`).join('')}</select>
          <small>“${esc(x.trecho)}”</small></span>
      </label>`).join('')}`
    : '';
}
let tDiario = 0;
document.addEventListener('input', (e) => {
  if (!e.target.matches('textarea[data-diario]')) return;
  clearTimeout(tDiario);
  tDiario = setTimeout(atualizarDiario, 350);
});

// Botões da aula: ficam no topo, presos embaixo do cabeçalho
function barraAcoesAula(t, ses, data) {
  const reg = ses.registro;
  const cancelada = reg?.status === 'nao_teve';
  const passadoOuHoje = data <= hoje();
  const fezChamada = Array.isArray(reg?.presentes);
  const b = (act, ic, rot, extra = '') => `<button class="ba ${extra}" data-act="${act}" data-turma="${t.id}" data-data="${data}">${icon(ic)}<span>${rot}</span></button>`;
  let h = '';
  if (cancelada) h += b('reg-limpar', 'zerar', 'Vai ter aula sim', 'pri');
  else {
    if (passadoOuHoje) {
      h += b('chamada', 'chamada', fezChamada ? 'Chamada ✓' : 'Chamada', fezChamada ? '' : 'pri');
      h += b('registrar', 'caneta', 'Como foi');
      h += b('diario', 'dicionario', reg?.diario ? 'Diário ✓' : 'Diário');
    }
    if (!reg && data >= hoje()) h += b('plano-b', 'raio', 'Plano B', passadoOuHoje ? '' : 'pri');
    h += b('duplas', 'dividir', 'Duplas');
    if (!reg) h += b('trocar-cat', 'trocar', 'Trocar');
    if (passadoOuHoje) h += b('avaliar', 'sorriso', 'Faixas');
    if (!passadoOuHoje && !reg) h += b('cancelar-aula', 'cancelar', 'Não vai ter');
  }
  h += `<a class="ba" href="#/timer">${icon('relogio')}<span>Cronômetro</span></a>`;
  return `<nav class="barra-aula" aria-label="Ações da aula">${h}</nav>`;
}

// ---------- ajudantes ----------
const TAREFA_AJUDANTE = {
  tecnica: 'puxar a contagem em coreano e segurar a raquete',
  poomsae: 'fazer o poom-se na frente da turma e puxar a contagem',
  luta: 'marcar o tempo dos rounds e ajudar a formar as duplas',
  condicionamento: 'marcar o tempo das estações do circuito',
  alongamento: 'puxar a contagem do alongamento',
  jogos: 'ajudar a montar as equipes e organizar o jogo',
  simulado: 'chamar os nomes, como assistente do examinador',
};
const DICA_COM_AJUDANTE = {
  poomsae: 'Dá para dividir: o ajudante revisa o poom-se com um grupo enquanto você corrige o outro.',
  luta: 'O ajudante pode lutar com quem está sem par ou de juiz numa das duplas.',
  simulado: 'O ajudante pode fazer de examinador numa fila enquanto você faz a outra.',
};
// Aluno para ajudar quando não tem ajudante: entre os mais graduados, um por aula, em rodízio
function sugestaoAjudante(t, ses, data) {
  const todos = store.alunosAtivos(t.id);
  if (todos.length < 4) return null;
  const als = todos.filter((a) => !perguntas.restricaoAtiva(a, data) && !perguntas.sinalSumindo(a));
  if (!als.length) return null;
  const top = [...als].sort((x, y) => y.nivel - x.nivel || (y.dan || 0) - (x.dan || 0) || x.nome.localeCompare(y.nome)).slice(0, Math.min(6, Math.max(2, Math.ceil(todos.length / 3))));
  return { a: top[(ses.idx + (t.ajudanteDia?.[data] || 0)) % top.length], varios: top.length > 1 };
}
function blocoAjudante(t, ses, data) {
  const s = store.get();
  const cat = ses.partes?.[0]?.cat;
  const marcados = (t.ajudantesEm?.[data] || []).map((id) => s.ajudantes.find((x) => x.id === id)).filter(Boolean);
  const btMarcar = (rot) => `<button class="btn-link" data-act="aj-marcar" data-turma="${t.id}" data-data="${data}">${rot}</button>`;
  if (marcados.length) {
    return `<div class="aviso-linha ajud">${icon('pessoa')}<span><b>Com ajudante: ${esc(marcados.map((x) => x.nome).join(', '))}</b><small>${esc(DICA_COM_AJUDANTE[cat] || 'No bloco principal, o ajudante pode ficar com as faixas mais novas enquanto você corrige as outras.')}</small></span>${btMarcar('Mudar')}</div>`;
  }
  if (data < hoje()) return '';
  const { a, varios } = sugestaoAjudante(t, ses, data) || {};
  if (!a) return s.ajudantes.length ? `<div class="aviso-linha ajud">${icon('pessoa')}<span><b>Vai ter ajudante nesta aula?</b></span>${btMarcar('Marcar')}</div>` : '';
  return `<div class="aviso-linha ajud">${faixaSvg(a.nivel, { dan: a.dan })}<span><b>Se não tiver ajudante: ${esc(a.nome)}</b><small>Pode ${esc(TAREFA_AJUDANTE[cat] || 'puxar o aquecimento')}.</small></span>
    <span class="aj-bts">${varios ? `<button class="btn-link" data-act="aj-outro" data-turma="${t.id}" data-data="${data}">Outro aluno</button>` : ''}${s.ajudantes.length ? btMarcar('Tenho ajudante') : ''}</span></div>`;
}
function camposAjudantes(t, data) {
  const s = store.get();
  if (!s.ajudantes.length) return '';
  const marcados = t.ajudantesEm?.[data] || [];
  return `<fieldset class="aj-campos"><legend>Ajudantes nesta aula</legend><div class="chips">${s.ajudantes.map((x) => `<label class="chip-marca dst" style="--cc:var(--jade)"><input type="checkbox" name="aj[]" value="${x.id}" ${marcados.includes(x.id) ? 'checked' : ''}><span>${esc(x.nome)}</span></label>`).join('')}</div></fieldset>`;
}
function modalAjudantesDaAula(t, data) {
  abrirModal(`<h3>Ajudantes · ${formatarCurto(data)}</h3>
    <p class="leve">Quem vai ajudar na ${esc(t.nome)}? Com ajudante marcado, o app não sugere aluno ajudante.</p>
    <form class="form" data-form="aj-aula" data-turma="${t.id}" data-data="${data}">${camposAjudantes(t, data)}
      <button class="btn btn-acento btn-g">${icon('check')}<span>Salvar</span></button>
    </form>`);
}
function salvarAjudantesDaAula(t, data, ids) {
  t.ajudantesEm ||= {};
  if (ids?.length) t.ajudantesEm[data] = ids;
  else delete t.ajudantesEm[data];
}

// Quem está com lesão ou restrição: o que do plano de hoje bate com isso e o que fazer no lugar
function blocoCuidado(t, ses) {
  const linhas = store.alunosAtivos(t.id).map((a) => ({ a, x: perguntas.riscosDaAula(a, ses, t) })).filter(({ x }) => x);
  if (!linhas.length) return '';
  const R = perguntas.RESTRICOES;
  return titulo('Cuidado nesta aula', plural(linhas.length, 'aluno com restrição', 'alunos com restrição')) + `<div class="card cuidado-card">${linhas.map(({ a, x }) => `<div class="cuid-linha">
    ${faixaSvg(a.nivel, { dan: a.dan })}<div><b>${esc(a.nome)}</b>${x.r.texto ? ` <span class="tag tag-rest">${esc(x.r.texto)}</span>` : ''}
    ${x.conflitos.length
      ? `<ul class="cuid-trocas">${x.conflitos.map((k) => `<li><b>${esc(R[k].nome)}:</b> ${esc(R[k].troca)}</li>`).join('')}</ul>`
      : `<small>${x.r.evitar?.length ? `Evitar: ${x.r.evitar.map((k) => R[k]?.nome.toLowerCase()).filter(Boolean).join(', ')}. Não achei isso no plano de hoje.` : 'Fique de olho no que ele sente durante a aula.'}</small>`}
    ${x.r.ate ? `<small>Restrição até ${formatarCurto(x.r.ate)}.</small>` : ''}
  </div></div>`).join('')}</div>`;
}

// Plano de volta: quem voltou (ou pode voltar) depois de faltar
function blocoVolta(t, ses, data) {
  const reg = ses.registro;
  const fez = Array.isArray(reg?.presentes);
  if (!fez && data < hoje()) return '';
  const cand = fez ? reg.presentes.map(store.aluno).filter((a) => a && a.turmaId === t.id) : store.alunosDaTurma(t.id).filter((a) => a.status !== 'saiu');
  const lista = cand.map((a) => ({ a, p: perguntas.planoDeVolta(a, data) })).filter(({ p }) => p);
  if (!lista.length) return '';
  const tit = fez ? 'Voltou depois de faltar' : data === hoje() ? 'Se aparecer hoje' : 'Se aparecer nesta aula';
  return titulo(tit, 'plano de volta') + `<div class="card volta-card">${lista.slice(0, 6).map(({ a, p }) => `<details class="volta-item" ${lista.length === 1 ? 'open' : ''}>
    <summary>${faixaSvg(a.nivel, { dan: a.dan })}<span><b>${esc(a.nome)}</b><small>${esc(p.resumo)}</small></span>${icon('baixo', 'abre')}</summary>
    <ul>${p.itens.map((i) => `<li>${esc(i)}</li>`).join('')}</ul>
  </details>`).join('')}${lista.length > 6 ? `<p class="leve">E mais ${lista.length - 6}.</p>` : ''}</div>`;
}

function blocoDeOlho(t, ses) {
  const cats = new Set(ses.partes.map((p) => p.cat));
  const olho = store.alunosAtivos(t.id).flatMap((a) => (a.atencao || []).map((f) => ({ a, f })));
  if (!olho.length) return '';
  olho.sort((x, y) => Number(cats.has(y.f.cat)) - Number(cats.has(x.f.cat)));
  return titulo('De olho nesta aula') + `<div class="card olho">${olho.map(({ a, f }) => `<div class="olho-linha ${cats.has(f.cat) || f.cat === 'comportamento' ? 'hoje' : ''}">
    ${faixaSvg(a.nivel, { dan: a.dan })}<div><b>${esc(a.nome)}</b> <span class="tag" style="color:${perguntas.MARCAS[f.cat]?.cor}">${esc(perguntas.MARCAS[f.cat]?.nome || f.cat)}</span><small>${esc(perguntas.DICA_ATENCAO[f.cat] || '')}</small></div>
  </div>`).join('')}</div>`;
}

// ---------- aula em blocos, com o horário de verdade ----------

const minutosDe = (h) => {
  const [a, b] = String(h || '').split(':').map(Number);
  return Number.isFinite(a) ? a * 60 + (b || 0) : null;
};
const hhmm = (m) => {
  const x = Math.round(m);
  return `${String(Math.floor(x / 60) % 24).padStart(2, '0')}:${String(x % 60).padStart(2, '0')}`;
};
function escalar(blocos, inicio, duracao) {
  const total = blocos.reduce((s, b) => s + b.min, 0) || 1;
  let acc = 0;
  return blocos.map((b) => {
    const de = inicio + (acc * duracao) / total;
    acc += b.min;
    return { b, de, ate: inicio + (acc * duracao) / total };
  });
}

function itemBloco({ b, de, ate }, { relogio, hojeAula, extra = '' }) {
  const tb = TIPOS_BLOCO[b.tipo] || TIPOS_BLOCO.principal;
  const dur = Math.round(ate - de);
  return `<li class="bl bl-${b.tipo}" style="--bc:${tb.cor}" ${relogio && hojeAula ? `data-de="${Math.round(de)}" data-ate="${Math.round(ate)}"` : ''}>
    <div class="bl-hora">${relogio ? `<b>${hhmm(de)}</b>` : ''}<small>${dur} min</small></div>
    <div class="bl-corpo"><span class="bl-tipo">${esc(tb.nome)}</span><h4>${esc(b.nome)}</h4>
      <ul>${b.itens.map((i) => `<li>${esc(i)}</li>`).join('')}</ul>${extra}</div>
  </li>`;
}

function rodapeAula(aula) {
  return `${aula.corrigir?.length ? `<details class="corrigir"><summary>${icon('olho')}<span>O que corrigir</span>${icon('baixo', 'abre')}</summary><ul>${aula.corrigir.map((i) => `<li>${esc(i)}</li>`).join('')}</ul></details>` : ''}
    ${aula.dicas?.length ? `<div class="dicas"><h4>${icon('estrela')}Dicas</h4><ul>${aula.dicas.map((i) => `<li>${esc(i)}</li>`).join('')}</ul></div>` : ''}`;
}

function cabecaAula(aula, t, data, parte) {
  const podeTrocar = !store.turma(t.id).registros?.[data];
  return `<div class="aula-tit"><h3>${esc(aula.titulo)}</h3>${podeTrocar ? `<button class="btn-ic" data-act="outra-aula" data-turma="${t.id}" data-data="${data}" data-cat="${parte.cat}" aria-label="Escolher outra aula">${icon('trocar')}</button>` : ''}</div>
    ${aula.objetivo ? `<p class="objetivo"><b>Objetivo</b> ${esc(aula.objetivo)}</p>` : `<p class="leve">${esc(aula.resumo || '')}</p>`}
    ${aula.material && aula.material !== 'Nenhum' ? `<p class="meta">${icon('aulas')}<span>${esc(aula.material)}</span></p>` : ''}`;
}

function conteudoFaixasHtml(p, t) {
  const cont = P.conteudoDaParte(p, t);
  return cont.some((x) => x.linhas.length) ? `<div class="conteudo-faixas"><h4>Conteúdo por faixa</h4>${cont.map(blocoConteudoFaixa).join('')}</div>` : '';
}

function aulaEmBlocos(t, ses, data) {
  const s = store.get();
  const inicio = minutosDe(t.horario);
  const relogio = inicio !== null;
  const pb = planoBDe(t, data);
  const dur = duracaoComPlanoB(t, pb);
  const blocosDe = (aula) => adaptarBlocos(blocosDaAula(aula), pb);
  const opts = { relogio, hojeAula: data === hoje() };
  const partes = ses.partes.map((p) => ({ p, aula: aulaPorId(p.aulaId, s.aulasCustom) }));
  const base = relogio ? inicio : 0;
  let html = '';

  if (partes.length === 1) {
    const { p, aula } = partes[0];
    const c = CATEGORIAS[p.cat];
    html += `<section class="parte" style="--cc:${c.cor}">
      <div class="parte-cab">${selo(p.cat, 'selo-g')}<div><small>Turma toda</small><b>${esc(c.nomeLongo)}</b></div></div>`;
    if (aula) {
      html += cabecaAula(aula, t, data, p);
      html += `<ol class="linha-aula">${escalar(blocosDe(aula), base, dur).map((x) => itemBloco(x, { ...opts, extra: x.b.tipo === 'principal' ? conteudoFaixasHtml(p, t) : '' })).join('')}</ol>`;
      html += rodapeAula(aula);
    } else {
      html += (p.texto ? `<p>${esc(p.texto)}</p>` : '') + conteudoFaixasHtml(p, t);
    }
    return html + '</section>';
  }

  // Turma dividida: aquecimento e volta à calma juntos, o meio em grupos ao mesmo tempo
  const ref = partes.find((x) => x.aula)?.aula;
  const blRef = ref ? blocosDe(ref) : [];
  const total = blRef.reduce((a, b) => a + b.min, 0) || 60;
  const aq = blRef.find((b) => b.tipo === 'aquecimento');
  const ca = blRef.find((b) => b.tipo === 'calma');
  const aqMin = aq ? (aq.min * dur) / total : 0;
  const caMin = ca ? (ca.min * dur) / total : 0;
  html += `<p class="dica">${icon('dividir')} Turma dividida: aquecimento e volta à calma juntos; no meio, cada grupo faz uma coisa ao mesmo tempo.</p>`;
  if (aq) html += `<section class="parte junto"><div class="parte-cab"><span class="selo selo-g" style="--cc:var(--ocre)"><b>함</b></span><div><small>Todos juntos</small><b>Começo da aula</b></div></div><ol class="linha-aula">${itemBloco({ b: aq, de: base, ate: base + aqMin }, opts)}</ol></section>`;
  html += '<div class="grupos">';
  for (const { p, aula } of partes) {
    const c = CATEGORIAS[p.cat];
    html += `<section class="parte" style="--cc:${c.cor}">
      <div class="parte-cab">${selo(p.cat, 'selo-g')}<div><small>Grupo</small><b>${esc(c.nomeLongo)}</b></div></div>
      <div class="faixas-linha">${p.niveis.map((n) => faixaChip(n, { curto: true })).join('')}</div>`;
    if (aula) {
      const meio = blocosDe(aula).filter((b) => b.tipo !== 'aquecimento' && b.tipo !== 'calma');
      html += cabecaAula(aula, t, data, p);
      html += `<ol class="linha-aula">${escalar(meio, base + aqMin, dur - aqMin - caMin).map((x) => itemBloco(x, { ...opts, extra: x.b.tipo === 'principal' ? conteudoFaixasHtml(p, t) : '' })).join('')}</ol>`;
      html += rodapeAula(aula);
    } else html += (p.texto ? `<p>${esc(p.texto)}</p>` : '') + conteudoFaixasHtml(p, t);
    html += '</section>';
  }
  html += '</div>';
  if (ca) html += `<section class="parte junto"><div class="parte-cab"><span class="selo selo-g" style="--cc:var(--jade)"><b>함</b></span><div><small>Todos juntos</small><b>Fim da aula</b></div></div><ol class="linha-aula">${itemBloco({ b: ca, de: base + dur - caMin, ate: base + dur }, opts)}</ol></section>`;
  return html;
}

// Biblioteca: a mesma linha do tempo, sem relógio
function passos(aula) {
  return `${aula.objetivo ? `<p class="objetivo"><b>Objetivo</b> ${esc(aula.objetivo)}</p>` : ''}
    <ol class="linha-aula">${escalar(blocosDaAula(aula), 0, blocosDaAula(aula).reduce((a, b) => a + b.min, 0)).map((x) => itemBloco(x, { relogio: false })).join('')}</ol>
    ${rodapeAula(aula)}`;
}

function blocoConteudoFaixa(c) {
  if (!c.linhas.length) return '';
  const modo = c.nivel >= NIVEL_NOMES_DECORADOS ? '<small class="modo nomes">nomes decorados</small>' : '<small class="modo demo">técnica mostrada</small>';
  return `<div class="cf">
    <div class="cf-cab">${faixaChip(c.nivel)} ${modo}</div>
    ${c.linhas
      .map((l) => `<div class="cf-linha"><b>${esc(l.rot)}</b><span>${l.itens
        .map((it, k) => (l.poomse?.[k] && l.poomse.length === l.itens.length ? `<a href="#/poomse/${l.poomse[k]}">${esc(it)}</a>` : esc(it)))
        .join('<i>·</i>')}${l.poomse?.length && l.poomse.length !== l.itens.length ? ` ${l.poomse.map((id) => `<a href="#/poomse/${id}">${esc(POOMSE[id]?.nome || id)}</a>`).join(' ')}` : ''}</span></div>`)
      .join('')}
  </div>`;
}

// ======================= BIBLIOTECA =======================

function paginaBiblioteca() {
  const filtros = [['todas', null, 'Todas'], ...TODAS_CATS.map((c) => [c, c, CATEGORIAS[c].nome]), ['minhas', null, 'Minhas']];
  const html = `
    <a class="btn btn-acento btn-g" href="#/nova-aula">${icon('caneta')}<span>Escrever uma aula minha</span></a>
    <label class="busca">${icon('busca')}<input type="search" placeholder="Buscar aula..." value="${esc(ui.buscaBib)}" data-busca="bib"></label>
    <div class="filtros">${filtros.map(([k, c, n]) => `<button class="filtro ${ui.filtroBib === k ? 'on' : ''}" ${c ? `style="--cc:${CATEGORIAS[c].cor}"` : ''} data-act="filtro-bib" data-k="${k}">${c ? selo(c) : k === 'minhas' ? icon('estrela') : icon('aulas')}<span>${esc(n)}</span></button>`).join('')}</div>
    <div id="lista-bib" class="stagger">${listaBiblioteca()}</div>`;
  return { titulo: 'Biblioteca de aulas', html, aba: 'biblioteca' };
}

function listaBiblioteca() {
  const s = store.get();
  const ocultas = s.config.aulasOcultas || [];
  const busca = ui.buscaBib.toLowerCase();
  let lista = [...(s.aulasCustom || []), ...AULAS];
  if (ui.filtroBib === 'minhas') lista = s.aulasCustom || [];
  else if (ui.filtroBib !== 'todas') lista = lista.filter((a) => a.cat === ui.filtroBib);
  if (busca) lista = lista.filter((a) => textoDaAula(a).toLowerCase().includes(busca));
  if (!lista.length) return vazio('aulas', 'Nada por aqui', ui.filtroBib === 'minhas' ? 'Escreva uma aula sua: o app identifica sozinho a categoria.' : 'Tente outro filtro.');
  return lista
    .map((a) => `<a class="card aula-card ${ocultas.includes(a.id) ? 'oculta' : ''}" style="--cc:${CATEGORIAS[a.cat].cor}" href="#/biblioteca/${encodeURIComponent(a.id)}">
      ${selo(a.cat, 'selo-m')}
      <span class="ac-corpo">
        <b>${esc(a.titulo)}</b>
        <small>${esc(a.resumo || '')}</small>
        <span class="tags"><span class="tag" style="color:${CATEGORIAS[a.cat].cor}">${esc(CATEGORIAS[a.cat].nome)}</span>${a.custom ? '<span class="tag">minha</span>' : ''}${ocultas.includes(a.id) ? '<span class="tag">fora do sorteio</span>' : ''}</span>
      </span>
    </a>`)
    .join('');
}

function paginaAula(id) {
  const s = store.get();
  const a = aulaPorId(id, s.aulasCustom);
  if (!a) return { titulo: 'Aula', voltar: true, html: vazio('aulas', 'Aula não encontrada', '') };
  const ocultas = s.config.aulasOcultas || [];
  const c = CATEGORIAS[a.cat];
  const html = `<section class="parte" style="--cc:${c.cor}">
      <div class="parte-cab">${selo(a.cat, 'selo-g')}<div><small>${esc(c.nomeLongo)}</small><b class="serif">${esc(a.titulo)}</b></div></div>
      <p class="leve">${esc(a.resumo || '')}</p>
      ${a.descricao ? `<p>${esc(a.descricao)}</p>` : ''}
      <div class="meta-col">
        <span>${icon('aulas')}${esc(a.material || 'Nenhum material')}</span>
        <span>${icon('turmas')}${a.publico?.length ? a.publico.map((p) => PUBLICOS[p]).join(', ') : 'Todas as idades'}</span>
        <span>${icon('curriculo')}${a.niveis?.length ? a.niveis.map((n) => ({ ini: 'iniciantes', int: 'intermediários', avc: 'avançados' })[n]).join(', ') : 'Todas as faixas'}</span>
      </div>
      ${passos(a)}
    </section>
    <div class="acoes">
      ${a.custom ? `<a class="acao" href="#/nova-aula?id=${encodeURIComponent(a.id)}">${icon('editar')}<span>Editar</span></a><button class="acao acao-perigo" data-act="excluir-aula" data-id="${a.id}">${icon('lixo')}<span>Excluir</span></button>` : ''}
      <button class="acao" data-act="ocultar-aula" data-id="${a.id}">${icon(ocultas.includes(a.id) ? 'olho' : 'olhoFechado')}<span>${ocultas.includes(a.id) ? 'Voltar a usar no cronograma' : 'Não usar no cronograma'}</span></button>
    </div>`;
  return { titulo: 'Aula', voltar: true, aba: 'biblioteca', html };
}

function catRadios(nome = 'cat', marcada = null, required = false) {
  return `<div class="cats-escolha">${TODAS_CATS.map((c) => `<label class="cat-radio" style="--cc:${CATEGORIAS[c].cor}"><input type="radio" name="${nome}" value="${c}" ${marcada === c ? 'checked' : ''} ${required ? 'required' : ''}><span>${selo(c)}${esc(CATEGORIAS[c].nome)}</span></label>`).join('')}</div>`;
}

function paginaNovaAula(id) {
  const s = store.get();
  const a = id ? (s.aulasCustom || []).find((x) => x.id === id) : null;
  const html = `<form class="form card" data-form="aula" ${a ? `data-id="${a.id}"` : ''}>
    <label>Nome da aula<input name="titulo" required value="${esc(a?.titulo || '')}" placeholder="Ex.: Circuito com raquetes e escada"></label>
    <label>Descreva a aula do teu jeito<textarea name="descricao" rows="6" data-classificar placeholder="Ex.: aquecimento com pega-pega, depois chutes Doliõ Tchagui na raquete em duplas, e no final luta sem contato...">${esc(a?.descricao || '')}</textarea></label>
    <div class="classif" id="classif">${a ? classifHtml(classificar(a.descricao || a.titulo, s.aprendido)) : classifHtml(null)}</div>
    <fieldset><legend>Categoria (o app escolhe, você pode corrigir)</legend>${catRadios('cat', a?.cat)}</fieldset>
    <label>Passo a passo <small>um por linha, opcional</small><textarea name="principal" rows="4" placeholder="Um exercício por linha">${esc((a?.principal || []).join('\n'))}</textarea></label>
    <label>Material<input name="material" value="${esc(a?.material || '')}" placeholder="Raquetes, cones..."></label>
    <fieldset><legend>Para quem (vazio = todos)</legend><div class="dias">${Object.entries(PUBLICOS).filter(([k]) => k !== 'misto').map(([k, n]) => `<label class="dia larga"><input type="checkbox" name="publico[]" value="${k}" ${a?.publico?.includes(k) ? 'checked' : ''}><span>${esc(n)}</span></label>`).join('')}</div></fieldset>
    <button class="btn btn-acento btn-g">${icon('check')}<span>Salvar aula</span></button>
  </form>`;
  return {
    titulo: a ? 'Editar aula' : 'Nova aula', voltar: true, aba: 'biblioteca', html,
    depois: () => {
      const ta = document.querySelector('[data-classificar]');
      if (ta && !a) atualizarClassificacao(ta, true);
    },
  };
}

function atualizarClassificacao(ta, primeira = false) {
  const form = ta.closest('form');
  const tit = form.elements.titulo?.value || '';
  const box = document.getElementById('classif');
  if (!box) return;
  if (!(tit + ta.value).trim()) {
    pintarClassif(box, null);
    return;
  }
  const r = classificar(tit + ' ' + ta.value, store.get().aprendido);
  pintarClassif(box, r);
  if (r.cat && (!form.dataset.catManual || primeira)) {
    const radio = form.querySelector(`input[name="cat"][value="${r.cat}"]`);
    if (radio) radio.checked = true;
  }
}

// ======================= CURRÍCULO =======================

function paginaCurriculo() {
  const html = `
    <section class="regra-exame">
      <div><span class="modo demo">técnica mostrada</span><b>Branca a laranja</b><small>10º ao 7º gub: o examinador pode mostrar a técnica.</small></div>
      <div><span class="modo nomes">nomes decorados</span><b>Verde claro em diante</b><small>6º gub para cima: decorar os nomes. Exame de chutes, poom-se, quebramento e luta, sem técnicas de mão.</small></div>
      <p class="regra-rodape">Luta em todas as faixas, desde a branca. Quebramento a partir da laranja.</p>
    </section>
    <a class="card card-link linha-ic" href="#/dicionario">${icon('dicionario')}<span><b>Dicionário coreano</b><small>Termos, contagem, juramento</small></span>${icon('seta')}</a>
    <div class="lista-faixas stagger">${FAIXAS.map((f) => `<a class="faixa-linha" href="#/curriculo/${f.nivel}">
      ${faixaSvg(f.nivel, { cls: 'fl-svg' })}
      <span class="fl-nome"><b>${esc(f.nome)}</b><small>${f.nivel === 10 ? '1º ao 10º Dan' : esc(f.gub)}</small></span>
      <span class="modo ${modoExame(f.nivel) === 'nomes' ? 'nomes' : 'demo'}">${modoExame(f.nivel) === 'nomes' ? 'nomes' : 'mostrada'}</span>
      ${icon('seta')}
    </a>`).join('')}</div>
    <p class="dica">Currículo do PDF do Mestre Carlos Pohlmann / Mestre Teilor Lucas, na ordem de faixas da CBTKD.</p>`;
  return { titulo: 'Currículo', html, aba: 'curriculo' };
}

function paginaFaixa(nivel, dan) {
  const f = FAIXAS[nivel];
  if (!f) return { titulo: 'Faixa', voltar: true, html: '' };
  const c = curriculoDe(nivel, dan);
  if (nivel === 10) dan = Math.max(1, Math.min(DAN_MAX, dan || 1));
  const d = nivel === 10 ? DANS[dan] : null;
  let html = `<div class="faixa-banner ${nivel === 0 ? 'branca' : ''}" style="--fc:${f.cor};--ft:${f.texto}">
      <div><b>${esc(f.nome)}${d ? ` · ${dan}º Dan` : ''}</b><span>${d ? `${esc(d.titulo)} (${esc(d.tituloPt)}) · ${esc(d.rumo)}` : esc(f.gub)}</span></div>
      ${faixaSvg(nivel, { cls: 'fb-no', dan: d ? dan : null })}
    </div>`;
  if (nivel === 10) html += `<nav class="dans" aria-label="Dans da faixa preta">${DANS.slice(1).map((x) => `<a href="#/curriculo/10?dan=${x.dan}" class="${x.dan === dan ? 'on' : ''}" ${x.dan === dan ? 'aria-current="page"' : ''}><b>${x.dan}º</b><small>Dan</small></a>`).join('')}</nav>
    <p class="dica">${icon('info')}<span>1º a 3º Dan: Kiosannim (professor). 4º a 6º: Sabominim (mestre). 7º para cima: Kwanjanim (grão-mestre). Cada página mostra o que estudar para o próximo dan.</span></p>`;
  if (!(nivel === 10 && dan >= 3)) html += `<div class="aviso-linha ${modoExame(nivel) === 'nomes' ? 'modo-nomes' : 'modo-demo'}">${icon(modoExame(nivel) === 'nomes' ? 'dicionario' : 'olho')}<span>${modoExame(nivel) === 'nomes'
    ? '<b>Nomes decorados.</b> O examinador fala o nome e o aluno executa. Cobra chutes, poom-se, quebramento e luta, sem técnicas de mão.'
    : '<b>Técnica mostrada.</b> No exame o examinador pode demonstrar a técnica e o aluno repete.'}</span></div>`;
  html += '<div class="stagger">';
  for (const [sec, dados] of Object.entries(c)) {
    const meta = SECOES[sec];
    if (!meta) continue;
    const ref = dados.exame === false;
    const cor = CATEGORIAS[meta.cat]?.cor || 'var(--tinta)';
    html += `<section class="card secao ${ref ? 'ref' : ''}" style="--cc:${cor}">
      <h3>${esc(meta.titulo)} ${ref ? '<span class="tag">referência</span>' : ''}</h3>
      ${dados.nota ? `<p class="leve">${esc(dados.nota)}</p>` : ''}
      <ul class="${SECOES_COM_BONECO.has(sec) ? 'tecs' : ''}">${dados.itens.map((it, k) => SECOES_COM_BONECO.has(sec) && explicar(it) ? linhaTecnica(it, f.cor) : `<li>${sec === 'poomse' && dados.poomseIds?.[k] && dados.poomseIds.length === dados.itens.length ? `<a href="#/poomse/${dados.poomseIds[k]}">${esc(it)} ${icon('seta')}</a>` : esc(it)}</li>`).join('')}</ul>
      ${sec === 'poomse' && dados.poomseIds?.length && dados.poomseIds.length !== dados.itens.length ? `<div class="links-poomse">${dados.poomseIds.map((id) => `<a class="link-poomse" href="#/poomse/${id}">${esc(POOMSE[id]?.nome)}</a>`).join('')}</div>` : ''}
      ${sec === 'poomse' && dados.extra?.length ? `<p><b>Poom-se extra:</b> ${dados.extra.map(esc).join(', ')}</p>${dados.extraIds?.length ? `<div class="links-poomse">${dados.extraIds.map((id) => `<a class="link-poomse" href="#/poomse/${id}">${esc(POOMSE[id]?.nome)}</a>`).join('')}</div>` : ''}` : ''}
    </section>`;
  }
  html += '</div>';
  if (html.includes('class="tec"')) html += `<p class="dica">${icon('info')}<span><b>Como ler a fala:</b> leia como em português, uma sílaba de cada vez. “R” no começo soa como em “rato”, “gui” como em “guitarra”, “ó” e “ê” abertos. Toque numa técnica para ver o passo a passo.</span></p>`;
  html += alunosNaFaixa(nivel, dan);
  return { titulo: d ? `Preta · ${dan}º Dan` : f.nome, voltar: true, aba: 'curriculo', html, depois: () => { boneco.montar(document); $('.dans .on')?.scrollIntoView({ block: 'nearest', inline: 'center' }); } };
}

// ---------- técnica com o bonequinho ----------
const SECOES_COM_BONECO = new Set(['kibon', 'son', 'jaiu_sull', 'bal', 'nolim', 'mit', 'kiokpa']);

function linhaTecnica(nome, cor) {
  const e = explicar(nome);
  return `<li><button class="tec" data-act="tec" data-nome="${esc(nome)}" data-cor="${esc(cor)}">
    <span class="tec-fig" data-tec="${esc(nome)}" data-cor="${esc(cor)}"></span>
    <span class="tec-txt">
      <b>${esc(nome)}${e.duvida ? ' <span class="tag aviso">confere</span>' : ''}</b>
      <span class="tec-pt">${esc(e.pt)}</span>
      <small class="tec-como">${esc(e.resumo)}</small>
      <small class="tec-fala"><i>fala</i> ${esc(e.fala)}</small>
    </span>
  </button></li>`;
}

function abrirTecnica(nome, cor) {
  const e = explicar(nome);
  if (!e) return;
  abrirModal(`<div class="tec-modal">
    <div class="tec-palco" data-tec="${esc(nome)}" data-cor="${esc(cor)}"></div>
    <p class="tec-girar">Arraste o boneco para o lado para ver de outro ângulo</p>
    <div class="tec-botoes">
      <button class="tec-vel" data-act="tec-vel" aria-pressed="false">${icon('relogio')}<span>Ver devagar</span></button>
      <button class="tec-vel" data-act="tec-lado" aria-pressed="false">${icon('espelho')}<span>Outro lado</span></button>
    </div>
    <h2>${esc(nome)}</h2>
    <p class="tec-ko" lang="ko">${esc(e.ko)}</p>
    <p class="tec-fala-g"><small>Como fala</small><b>${esc(e.fala)}</b></p>
    <p class="tec-oque"><small>O que é</small>${esc(e.pt)}</p>
    <h4 class="tec-h">Como se faz</h4>
    <ol class="tec-passos">${e.como.map((c) => `<li>${esc(c)}</li>`).join('')}</ol>
    ${e.erros?.length ? `<h4 class="tec-h">Erro comum</h4><ul class="tec-erros">${e.erros.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>` : ''}
    ${e.duvida ? `<p class="dica">${icon('info')}<span>O nome desta técnica muda um pouco de escola para escola. O desenho e o texto seguem o jeito mais comum: <b>confere com o jeito da sua escola</b>.</span></p>` : ''}
  </div>`, (m) => boneco.montar(m, { girar: true }));
}

function alunosNaFaixa(nivel, dan) {
  const lista = store.get().alunos.filter((a) => store.ativo(a) && a.nivel === nivel && (nivel !== 10 || (a.dan || 1) === dan));
  if (!lista.length) return '';
  const itens = checkItensDe(nivel, dan);
  const ponto = (v) => `<i class="ck ck-${v ?? 'x'}"></i>`;
  return titulo('Seus alunos nesta faixa', `${lista.length}`) + `<div class="card lista-faixa" style="--n:${itens.length}">
    <div class="lf-cab"><span></span>${itens.map((k) => `<small>${esc(CHECK_ITENS[k])}</small>`).join('')}</div>
    ${lista.sort((a, b) => (prontidao(a) ?? -1) - (prontidao(b) ?? -1) || a.nome.localeCompare(b.nome)).map((a) => `<button class="lf-linha" data-act="editar-aluno" data-id="${a.id}">
      <span class="lf-nome"><b>${esc(a.nome)}</b><small>${esc(store.turma(a.turmaId)?.nome || '')}</small></span>
      ${itens.map((k) => ponto(a.check?.[k])).join('')}
    </button>`).join('')}
    <p class="leve lf-leg">${ponto(2)} domina ${ponto(1)} quase ${ponto(0)} ainda não ${ponto()} sem avaliação · toque no aluno para marcar</p>
  </div>`;
}

function paginaPoomse(id) {
  const p = POOMSE[id];
  if (!p) return { titulo: 'Poom-se', voltar: true, html: vazio('curriculo', 'Poom-se não encontrado', '') };
  const blocos = [];
  for (let i = 0; i < p.mov.length; i += 5) blocos.push(p.mov.slice(i, i + 5));
  const desenho = embusen.temDesenho(id, p.mov);
  let idx = 0;
  const html = `<blockquote class="citacao">${esc(p.significado)}</blockquote>
    ${desenho ? `<section class="card embusen">
      <div class="em-palco">${embusen.desenhoSvg(id)}</div>
      <div class="em-mov" aria-live="polite"><span class="em-n"></span><div><b class="em-t"></b><small class="em-lado"></small></div></div>
      <div class="em-ctrl">
        <button class="btn-ic" data-act="em-volta" aria-label="Movimento anterior">${icon('voltar')}</button>
        <button class="btn btn-acento em-play" data-act="em-play">${icon('play')}<span>Ver o poom-se</span></button>
        <button class="btn-ic em-vai" data-act="em-vai" aria-label="Próximo movimento">${icon('voltar')}</button>
      </div>
    </section>` : ''}
${p.desenho ? `<div class="poom-desenho"><span class="pd-letra" lang="ko">${p.desenho.letra}</span><span><b>Caminho no chão: ${esc(p.desenho.nome)}</b><small>O poom-se anda no formato do ideograma ${p.desenho.letra} (${esc(p.desenho.pt)}).</small></span></div>` : ''}
    <div class="aviso-linha">${icon('pessoa')}<span><b>Jumbi</b>${esc(p.jumbi)}</span></div>
    <div class="stagger">${blocos
      .map((b, k) => `<section class="card bloco">
        <h3>Bloco ${k + 1} <small>movimentos ${esc(b[0].n)} a ${esc(b[b.length - 1].n)}</small></h3>
        <ol class="movs">${b.map((m) => `<li ${desenho ? `data-act="em-ir" data-i="${idx++}"` : ''}><span class="mov-n"><span>${esc(m.n)}</span></span><span class="mov-t">${esc(m.t)}</span>${m.k ? '<span class="kihap" title="Kihap">기합</span>' : ''}</li>`).join('')}</ol>
      </section>`)
      .join('')}</div>
    <div class="aviso-linha">${icon('check')}<span><b>Final</b>${esc(p.fim)}</span></div>
    ${p.dicas?.length ? `<section class="dicas"><h4>${icon('olho')}Cuidados na execução</h4><ul>${p.dicas.map((d) => `<li>${esc(d)}</li>`).join('')}</ul></section>` : ''}
    <p class="dica">Ensine em blocos: 1, depois 1-2, depois 1-2-3 (dica do próprio currículo). “Orun” = direita, “Uen” = esquerda.</p>`;
  return { titulo: p.nome, voltar: true, aba: 'curriculo', html, depois: desenho ? () => emComecar(id) : null };
}

// ---------- poom-se desenhado ----------
function emComecar(id) {
  clearInterval(ui.em?.timer);
  ui.em = { id, i: -1, timer: null };
  emIr(-1);
}
function emIr(i) {
  const e = ui.em;
  const svg = $('.em-svg');
  if (!e || !svg) return emParar();
  const movs = POOMSE[e.id].mov;
  e.i = Math.max(-1, Math.min(movs.length - 1, i));
  embusen.atualizar(svg, e.id, e.i, movs);
  const m = movs[e.i];
  $('.em-n').textContent = m ? m.n : '준비';
  $('.em-t').textContent = m ? m.t : 'Jumbi · ' + POOMSE[e.id].jumbi;
  const f = e.i >= 0 ? embusen.EMBUSEN[e.id].pos[e.i].f : 'N';
  $('.em-lado').textContent = m ? `Virado ${embusen.LADO[f]}${m.k ? ' · KIHAP' : ''}` : 'Virado para a frente, na marca de início';
  $('.em-mov').classList.toggle('kihap-on', !!m?.k);
  document.querySelectorAll('.movs li[data-i]').forEach((li) => li.classList.toggle('on', Number(li.dataset.i) === e.i));
}
function emParar() {
  if (ui.em) {
    clearInterval(ui.em.timer);
    ui.em.timer = null;
  }
  const b = $('.em-play');
  if (!b || !ui.em) return;
  const fim = ui.em.i >= POOMSE[ui.em.id].mov.length - 1;
  b.innerHTML = fim ? `${icon('zerar')}<span>Ver de novo</span>` : `${icon('play')}<span>${ui.em.i >= 0 ? 'Continuar' : 'Ver o poom-se'}</span>`;
}
function emTocar() {
  const e = ui.em;
  if (!e) return;
  if (e.timer) return emParar();
  const total = POOMSE[e.id].mov.length;
  if (e.i >= total - 1) emIr(-1);
  $('.em-play').innerHTML = `${icon('pausa')}<span>Pausar</span>`;
  e.timer = setInterval(() => {
    if (!$('.em-svg')) return emParar();
    if (e.i >= total - 1) return emParar();
    emIr(e.i + 1);
  }, 1500);
  emIr(e.i + 1);
}

function paginaDicionario() {
  const html = `
    <label class="busca">${icon('busca')}<input type="search" placeholder="Buscar termo (ex.: doliõ, base, chute)..." value="${esc(ui.buscaDic)}" data-busca="dic"></label>
    <div id="lista-dic">${listaDicionario()}</div>
    <section class="card"><h3>Contagem</h3><table class="tabela"><tr><th></th><th>Contar</th><th>Poom-se</th></tr>${CONTAGEM.map(([n, a, b]) => `<tr><td class="serif">${n}</td><td>${a}</td><td>${b}</td></tr>`).join('')}</table></section>
    <section class="card"><h3>Espírito do Taekwondo</h3><ol class="lista-num">${ESPIRITO.map((e) => `<li>${e}</li>`).join('')}</ol>
    <h3>Juramento</h3><ol class="lista-num">${JURAMENTO.map((e) => `<li>${e}</li>`).join('')}</ol></section>`;
  return { titulo: 'Dicionário', voltar: true, aba: 'curriculo', html };
}

function listaDicionario() {
  const norm = (x) => x.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
  const q = norm(ui.buscaDic);
  const itens = GLOSSARIO.filter((g) => !q || norm(g.t + ' ' + g.r + ' ' + g.s).includes(q));
  if (!itens.length) return vazio('busca', 'Nada encontrado', 'Tente escrever de outro jeito.');
  const grupos = {};
  itens.forEach((g) => (grupos[g.g] ||= []).push(g));
  return Object.entries(grupos)
    .map(([nome, lista]) => `<section class="card"><h3>${esc(nome)}</h3><dl class="dic">${lista
      .map((g) => `<div><dt>${esc(g.t)} ${g.ok === false ? '<span class="tag aviso">confere</span>' : ''}</dt><dd><i>${esc(g.r)}</i>${esc(g.s)}</dd></div>`)
      .join('')}</dl></section>`)
    .join('');
}

// ======================= MAIS =======================

function paginaMais() {
  const itens = [
    ['#/recados', 'recado', 'Recados', recados.naoLidos().length ? `${recados.naoLidos().length === 1 ? '1 novo' : recados.naoLidos().length + ' novos'}` : 'Avisos do administrador', '#c8372d'],
    ['#/semana', 'calendario', 'Resumo da semana', 'O que aconteceu e o que muda', '#2f7a63'],
    ['#/painel', 'grafico', 'Painel de alunos', 'Faixas por escola e turma', '#1f4e8c'],
    ['#/relatorio', 'lista', 'Relatório do mês', 'Aulas, presença e alunos', '#b8457a'],
    ['#/ajudantes', 'pessoa', 'Ajudantes', 'Quem ajuda nas aulas', '#2f7a63'],
    ['#/exames', 'medalha', 'Exames de faixa', 'Datas de julho e dezembro', '#c23a2c'],
    ['#/folgas', 'sol', 'Feriados e férias', 'Dias sem aula', '#d4742a'],
    ['#/timer', 'relogio', 'Cronômetro', 'Rounds, circuito, tabata', '#2f7a63'],
    ['#/backup', 'backup', 'Backup', 'Salvar e restaurar', '#6a3d7a'],
    ['#/sobre', 'info', 'Sobre e fontes', 'De onde vieram as aulas', '#8a6a1c'],
  ];
  const html = `${instalar ? `<button class="card instalar" data-act="instalar">${icon('instalar')}<span><b>Instalar o app no celular</b><small>Ícone na tela inicial, funciona sem internet.</small></span>${icon('seta')}</button>` : ''}
    <div class="menu stagger">${itens.map(([h, ic, t, d, cor]) => `<a href="${h}" class="menu-item" style="--cc:${cor}"><span class="mi-ic">${icon(ic)}</span><b>${t}</b><small>${d}</small></a>`).join('')}</div>`;
  return { titulo: 'Mais', html, aba: 'mais' };
}

// ======================= RESUMO DA SEMANA =======================

const ICONE_SINAL = { mais: 'subir', menos: 'baixar', repete: 'zerar' };
function frasesDoApp(sinais) {
  const vistos = new Set();
  return sinais.motivos.filter((m) => !vistos.has(m.cat + m.tipo) && vistos.add(m.cat + m.tipo)).map((m) => {
    const nome = NOMES_SEMANA[m.cat];
    const acao = m.tipo === 'menos' ? `um pouco menos de ${nome}` : m.tipo === 'repete' ? `${nome} volta antes` : `mais ${nome}`;
    return `<li class="sinal ${m.tipo}">${icon(ICONE_SINAL[m.tipo])}<span><b>${esc(acao)}</b><small>${esc(m.texto)}</small></span></li>`;
  }).join('');
}

function semanaNoInicio() {
  const turmas = store.get().turmas.map((t) => ({ t, r: resumoDaTurma(t) })).filter((x) => x.r.feitas || x.r.canceladas || x.r.sinais.motivos.length);
  if (!turmas.length) return '';
  return titulo('Sua semana', 'últimos 7 dias') + `<a class="card semana-mini" href="#/semana">${turmas.slice(0, 4).map(({ t, r }) => `<div class="sm-linha">
      <b>${esc(t.nome)}</b>
      <span>${plural(r.feitas, 'aula', 'aulas')}${r.presenca != null ? ` · ${r.presenca}% de presença` : ''}</span>
      ${r.sinais.motivos.length ? `<small>${icon('raio')}O app ajustou: ${esc([...new Set(r.sinais.motivos.map((m) => (m.tipo === 'menos' ? '−' : '+') + NOMES_SEMANA[m.cat]))].join(', '))}</small>` : ''}
    </div>`).join('')}<span class="sm-ver">Ver o resumo ${icon('seta')}</span></a>`;
}

function paginaSemana() {
  const s = store.get();
  if (!s.turmas.length) return { titulo: 'Resumo da semana', voltar: true, aba: 'mais', html: vazio('calendario', 'Nada por aqui ainda', 'Cadastre as turmas e registre as aulas.') };
  const r0 = resumoDaTurma(s.turmas[0]);
  let html = `<p class="leve">De ${formatar(r0.de)} a ${formatar(r0.ate)}. O que você anotou na chamada, no diário e no “como foi” muda as próximas aulas: aqui está o que mudou e por quê.</p><div class="stagger">`;
  for (const t of s.turmas) {
    const r = resumoDaTurma(t);
    const prox = [];
    for (let i = 1; i <= 14 && prox.length < 3; i++) {
      const d = somarDias(hoje(), i);
      const ses = P.sessaoEm(t, d);
      if (ses && ses.registro?.status !== 'nao_teve') prox.push(ses);
    }
    const catsFeitas = Object.entries(r.cats);
    html += `<section class="card semana-turma">
      <div class="st-cab"><div><b>${esc(t.nome)}</b><small>${esc(store.escola(t.escolaId)?.nome || '')}</small></div><a class="btn-link" href="#/turma/${t.id}">Abrir</a></div>
      <div class="st-numeros">
        <span><b>${r.feitas}</b><small>${r.feitas === 1 ? 'aula feita' : 'aulas feitas'}</small></span>
        <span><b>${r.canceladas}</b><small>sem aula</small></span>
        <span><b>${r.presenca != null ? r.presenca + '%' : '—'}</b><small>presença</small></span>
      </div>
      ${catsFeitas.length ? `<div class="st-cats">${catsFeitas.map(([c, n]) => `<span class="s-cat" style="--cc:${CATEGORIAS[c]?.cor}">${esc(CATEGORIAS[c]?.nome || c)}${n > 1 ? ' ×' + n : ''}</span>`).join('')}</div>` : '<p class="leve">Nenhuma aula registrada nesses dias.</p>'}
      ${r.dificuldades.length ? `<h4>Com dificuldade</h4><div class="st-alunos">${r.dificuldades.map((x) => `<button class="st-aluno dif" data-act="editar-aluno" data-id="${x.id}"><b>${esc(x.nome)}</b><small>${esc(x.cats.map((c) => perguntas.MARCAS[c]?.nome || c).join(', '))}</small></button>`).join('')}</div>` : ''}
      ${r.destaques.length ? `<h4>Destaques</h4><div class="st-alunos">${r.destaques.map((x) => `<button class="st-aluno dst" data-act="editar-aluno" data-id="${x.id}"><b>${esc(x.nome)}</b><small>${esc(x.cats.map((c) => perguntas.MARCAS[c]?.nome || c).join(', '))}</small></button>`).join('')}</div>` : ''}
      ${r.diarios.length ? `<h4>Do diário</h4>${r.diarios.map((d) => `<blockquote class="diario-cit" data-act="diario" data-turma="${t.id}" data-data="${d.data}"><small>${formatar(d.data)}</small>${esc(d.texto.length > 240 ? d.texto.slice(0, 240) + '…' : d.texto)}</blockquote>`).join('')}` : ''}
      <h4>O que o app vai fazer</h4>
      ${r.sinais.motivos.length ? `<ul class="sinais">${frasesDoApp(r.sinais)}</ul>` : '<p class="leve">Seguir o plano normal: nada fora do comum nos últimos dias. Anote dificuldades na chamada ou no diário e o app ajusta.</p>'}
      ${prox.length ? `<div class="st-prox"><small>Próximas aulas</small>${prox.map((ses) => `<a href="#/aula/${t.id}/${ses.data}"><span>${formatarCurto(ses.data)}</span>${ses.partes.map((p) => selo(p.cat, 'selo-p')).join('')}<b>${esc(ses.partes.map((p) => CATEGORIAS[p.cat].nome).join(' + '))}</b></a>`).join('')}</div>` : ''}
    </section>`;
  }
  html += '</div>';
  return { titulo: 'Resumo da semana', voltar: true, aba: 'mais', html };
}

// ======================= RELATÓRIO DO MÊS =======================

function paginaRelatorio(m) {
  const s = store.get();
  const atual = rel.mesAtual();
  m = /^\d{4}-\d{2}$/.test(m || '') && m <= atual ? m : atual;
  const r = rel.relatorio(m);
  const prox = rel.mesVizinho(m, 1);
  let html = `<div class="rel-mes"><a class="btn-ic" href="#/relatorio?m=${rel.mesVizinho(m, -1)}" aria-label="Mês anterior">${icon('voltar')}</a><b>${esc(rel.nomeMes(m))}</b>${prox <= atual ? `<a class="btn-ic" href="#/relatorio?m=${prox}" aria-label="Próximo mês">${icon('seta')}</a>` : '<span class="btn-ic"></span>'}</div>
    <p class="leve">Para você e a coordenação, não é para os pais.${r.atual ? ' O mês ainda está andando: conta as aulas até hoje.' : ''}</p>`;
  if (!s.turmas.length) return { titulo: 'Relatório do mês', voltar: true, aba: 'mais', html: html + vazio('lista', 'Nada por aqui ainda', 'Cadastre as turmas e faça a chamada nas aulas.') };
  html += `<section class="card rel-numeros">
    <span><b>${r.aulas}</b><small>${r.aulas === 1 ? 'aula dada' : 'aulas dadas'}</small></span>
    <span><b>${r.presenca !== null ? r.presenca + '%' : '—'}</b><small>presença média</small></span>
    <span><b>${r.promovidos.length}</b><small>${r.promovidos.length === 1 ? 'passou de faixa' : 'passaram de faixa'}</small></span>
  </section>`;
  if (r.presenca === null && r.aulas) html += `<p class="dica">Sem chamada neste mês. Faça a chamada nas aulas e a presença aparece aqui.</p>`;

  const comAula = r.turmas.filter((x) => x.aulas || x.canceladas);
  if (comAula.length) {
    html += titulo('Por turma') + `<div class="card rel-lista">${comAula.map((x) => `<a class="rel-turma" href="#/turma/${x.t.id}"><span><b>${esc(x.t.nome)}</b><small>${esc(store.escola(x.t.escolaId)?.nome || '')}</small></span><span class="rel-dir">${plural(x.aulas, 'aula', 'aulas')}${x.canceladas ? ` · ${x.canceladas} sem aula` : ''}<small>${x.presenca !== null ? `presença ${x.presenca}%` : 'sem chamada'}</small></span></a>`).join('')}</div>`;
  }
  const cats = Object.entries(r.cats).sort((a, b) => b[1] - a[1]);
  if (cats.length) {
    const max = cats[0][1];
    html += titulo('O que foi treinado', 'partes de aula') + `<div class="card">${cats.map(([k, n]) => `<div class="hbar"><span class="hb-nome">${selo(k, 'selo-p')}${esc(CATEGORIAS[k]?.nome || k)}</span><span class="hb-barra"><span style="--w:${(n / max) * 100}%;--fc:${CATEGORIAS[k]?.cor}"></span></span><b>${n}</b></div>`).join('')}</div>`;
  }
  const grupo = (rot, itens) => (itens.length ? `<div class="rel-grupo"><h4>${rot} <small>${itens.length}</small></h4><div class="st-alunos">${itens.join('')}</div></div>` : '');
  const bt = (a, sub = '') => `<button class="st-aluno" data-act="editar-aluno" data-id="${a.id}"><b>${esc(a.nome)}</b>${sub ? `<small>${esc(sub)}</small>` : ''}</button>`;
  const blocoAlunos = grupo('Passaram de faixa', r.promovidos.map(({ a, h }) => bt(a, rel.nomeFaixa(h))))
    + grupo('Entraram', r.novos.map((a) => bt(a, FAIXAS[a.nivel]?.nome)))
    + grupo('Pararam', r.sairam.map((a) => bt(a)))
    + grupo('Afastados', r.afastados.map((a) => bt(a)));
  html += titulo('Alunos') + `<div class="card">${blocoAlunos || '<p class="leve">Ninguém entrou, saiu ou passou de faixa neste mês.</p>'}</div>`;
  if (r.atencao) {
    const at = grupo('Sumindo', r.atencao.sumindo.map((a) => bt(a)))
      + grupo('Com restrição', r.atencao.restricao.map((a) => bt(a, a.restricao.texto)))
      + grupo('Em reforço (de olho)', r.atencao.deOlho.map((a) => bt(a, a.atencao.map((f) => perguntas.MARCAS[f.cat]?.nome || f.cat).join(', '))));
    if (at) html += titulo('Atenção agora') + `<div class="card">${at}</div>`;
  }
  if (r.ajudas.length) html += titulo('Ajudantes') + `<div class="card rel-lista">${r.ajudas.map(({ x, n }) => `<div class="rel-turma"><span><b>${esc(x.nome)}</b><small>${esc(rel.PAPEIS[x.papel] || '')}</small></span><span class="rel-dir">${plural(n, 'aula', 'aulas')}</span></div>`).join('')}</div>`;
  html += `<button class="btn btn-acento btn-g rel-copiar" data-act="copiar-relatorio" data-m="${m}">${icon('lista')}<span>Copiar o resumo em texto</span></button>`;
  return { titulo: 'Relatório do mês', voltar: true, aba: 'mais', html };
}

async function copiarTexto(texto) {
  try {
    await navigator.clipboard.writeText(texto);
    return true;
  } catch {
    const ta = document.createElement('textarea');
    ta.value = texto;
    ta.style.cssText = 'position:fixed;opacity:0';
    document.body.appendChild(ta);
    ta.select();
    const ok = document.execCommand('copy');
    ta.remove();
    return ok;
  }
}

// ======================= AJUDANTES =======================

function paginaAjudantes() {
  const s = store.get();
  const conta = rel.ajudasNoMes(rel.mesAtual());
  let html = `<p class="leve">Quem circula entre as turmas para ajudar: quem está se preparando para a faixa preta ou já é faixa preta e quer dar aula. Marque na chamada quem ajudou. Quando a aula tem ajudante, o app não sugere aluno ajudante.</p>
    <div class="linha-botoes"><button class="btn btn-acento" data-act="editar-ajudante">${icon('add')}<span>Ajudante</span></button></div>`;
  if (!s.ajudantes.length) return { titulo: 'Ajudantes', voltar: true, aba: 'mais', html: html + vazio('pessoa', 'Nenhum ajudante cadastrado', 'Cadastre quem costuma ajudar nas aulas, com a faixa.') };
  html += `<div class="lista-alunos stagger">${[...s.ajudantes].sort((a, b) => b.nivel - a.nivel || a.nome.localeCompare(b.nome)).map((x) => `<button class="aluno" data-act="editar-ajudante" data-id="${x.id}">
    ${faixaSvg(x.nivel, { dan: x.dan })}
    <span class="aluno-nome"><b>${esc(x.nome)}</b><small>${esc(rel.PAPEIS[x.papel] || '')}${x.obs ? ' · ' + esc(x.obs) : ''}</small></span>
    <span class="aluno-info"><small class="freq">${conta[x.id] ? plural(conta[x.id], 'aula', 'aulas') + ' no mês' : 'nenhuma aula no mês'}</small></span>
  </button>`).join('')}</div>`;
  return { titulo: 'Ajudantes', voltar: true, aba: 'mais', html };
}

function modalAjudante(x) {
  const nivel = x?.nivel ?? 10;
  abrirModal(`<div class="modal-cab">${faixaSvg(nivel, { dan: x?.dan, cls: 'mc-faixa' })}<h3>${x ? esc(x.nome) : 'Novo ajudante'}</h3></div>
    <form class="form" data-form="ajudante" ${x ? `data-id="${x.id}"` : ''}>
      <label>Nome<input name="nome" required ${x ? '' : 'autofocus'} value="${esc(x?.nome || '')}"></label>
      <div class="duas">
        <label>Faixa<select name="nivel" data-act-change="nivel-aluno">${FAIXAS.map((f) => `<option value="${f.nivel}" ${f.nivel === nivel ? 'selected' : ''}>${esc(f.nome)}</option>`).join('')}</select></label>
        <label class="campo-dan" ${nivel === 10 ? '' : 'hidden'}>Dan<input type="number" name="dan" min="1" max="${DAN_MAX}" value="${x?.dan || 1}"></label>
      </div>
      <label>Situação<select name="papel">${Object.entries(rel.PAPEIS).map(([v, n]) => `<option value="${v}" ${(x?.papel || 'professor') === v ? 'selected' : ''}>${esc(n)}</option>`).join('')}</select></label>
      <label>Observação <small>opcional</small><input name="obs" placeholder="ex.: só nas terças" value="${esc(x?.obs || '')}"></label>
      <button class="btn btn-acento btn-g">${icon('check')}<span>Salvar</span></button>
    </form>
    ${x ? `<button class="btn btn-perigo btn-g" data-act="excluir-ajudante" data-id="${x.id}">${icon('lixo')}<span>Excluir</span></button>` : ''}`);
}

// ======================= RECADOS DO ADMINISTRADOR =======================

function cartaoRecado(r, { novo = false } = {}) {
  const s = store.get();
  const exames = (r.exames || []).map((e) => {
    const ja = s.exames.some((x) => x.data === e.data && !x.provisoria);
    return `<div class="rec-exame">${icon('medalha')}<span><b>${esc(e.nome || 'Exame de faixa')}</b><small>${formatar(e.data, { ano: true })}</small></span>
      ${ja ? '<em>já está no app</em>' : `<button class="btn btn-acento" data-act="recado-exame" data-data="${e.data}" data-nome="${esc(e.nome)}">Colocar no app</button>`}</div>`;
  }).join('');
  return `<article class="recado ${novo ? 'novo' : ''}">
    <div class="rec-cab"><span class="selo selo-m" style="--cc:var(--verm)" aria-hidden="true"><b>알</b></span><div><small>Recado do administrador · ${formatarCurto(r.data)}</small><h3>${esc(r.titulo)}</h3></div></div>
    ${r.texto ? `<div class="rec-texto">${recados.textoHtml(r.texto)}</div>` : ''}
    ${exames}
    ${novo ? `<button class="btn btn-link" data-act="recado-lido" data-n="${r.n}">${icon('check')}<span>Entendi</span></button>` : ''}
  </article>`;
}

function paginaRecados() {
  const todos = recados.lista();
  const novos = new Set(recados.naoLidos().map((r) => r.n));
  let html = `<div class="card explica">${icon('recado')}<p>Avisos que o administrador do app manda para todo mundo que usa: datas de exame, novidades, lembretes. Chegam quando o app abre com internet.</p></div>`;
  html += todos.length
    ? `<div class="stagger">${todos.map((r) => cartaoRecado(r, { novo: novos.has(r.n) })).join('')}</div>`
    : vazio('recado', 'Nenhum recado por enquanto', 'Quando o administrador mandar um aviso, ele aparece aqui e no início.');
  html += `<button class="btn btn-g" data-act="procurar-recados">${icon('zerar')}<span>Procurar recados agora</span></button>`;
  return { titulo: 'Recados', voltar: true, aba: 'mais', html };
}

async function buscarRecados(forcar = false) {
  try {
    if (await recados.atualizar({ forcar })) render();
    return true;
  } catch (err) {
    console.warn('recados', err);
    return false;
  }
}

function paginaPainel() {
  const s = store.get();
  const todos = s.alunos.filter(store.ativo).map((a) => a.nivel);
  let html = `<section class="card total">
    <div class="total-num"><b data-conta="${s.alunos.filter(store.ativo).length}">${s.alunos.filter(store.ativo).length}</b><span>${s.alunos.filter(store.ativo).length === 1 ? 'aluno' : 'alunos'}<small>${plural(s.escolas.length, 'escola', 'escolas')} · ${plural(s.turmas.length, 'turma', 'turmas')}</small></span></div>
    ${barraFaixas(todos)}${legendaFaixas(todos)}
  </section>`;
  const porFaixa = FAIXAS.map((f) => ({ f, n: todos.filter((x) => x === f.nivel).length })).filter((x) => x.n);
  if (porFaixa.length) {
    const max = Math.max(...porFaixa.map((x) => x.n));
    html += titulo('Por faixa') + `<div class="card stagger">${porFaixa.map(({ f, n }) => `<div class="hbar"><span class="hb-nome">${faixaSvg(f.nivel)}${esc(f.nome)}</span><span class="hb-barra"><span class="${f.nivel === 0 ? 'seg-branca' : ''}" style="--w:${(n / max) * 100}%;--fc:${f.cor}"></span></span><b>${n}</b></div>`).join('')}</div>`;
  }
  html += titulo('Por escola');
  for (const e of s.escolas) {
    const turmas = store.turmasDaEscola(e.id);
    const als = s.alunos.filter((a) => store.ativo(a) && turmas.some((t) => t.id === a.turmaId));
    html += `<section class="card"><h3 class="linha-entre"><span>${esc(e.nome)}</span><small>${plural(als.length, 'aluno', 'alunos')}</small></h3>${barraFaixas(als.map((a) => a.nivel))}
      ${turmas.map((t) => {
        const ta = store.alunosAtivos(t.id);
        const media = ta.length ? Math.round(ta.reduce((x, a) => x + a.nivel, 0) / ta.length) : null;
        return `<a class="painel-turma" href="#/turma/${t.id}?aba=alunos"><span class="linha-entre"><b>${esc(t.nome)}</b><small>${plural(ta.length, 'aluno', 'alunos')}${media !== null ? ` · média ${esc(FAIXAS[media].nome)}` : ''}</small></span>${barraFaixas(ta.map((a) => a.nivel))}</a>`;
      }).join('')}</section>`;
  }
  return { titulo: 'Painel de alunos', voltar: true, aba: 'mais', html };
}

function paginaExames() {
  const lista = store.examesOrdenados();
  const h = hoje();
  const html = `<p class="dica">O cronograma de cada turma vai até o próximo exame. Ajuste as datas provisórias quando souber o dia certo.</p>
    <div class="stagger">${lista.map((e) => {
      const d = paraData(e.data);
      return `<div class="card exame ${e.data < h ? 'passado' : ''}">
      <span class="ex-data"><b>${e.data.slice(8)}</b><small>${MESES[d.getMonth()].slice(0, 3)} ${d.getFullYear()}</small></span>
      <span class="ex-info"><b>${esc(e.nome)}</b><small>${e.data >= h ? `faltam ${diffDias(h, e.data)} dias` : 'já passou'}${e.provisoria ? ' · <em class="tag-aviso">provisória</em>' : ''}</small></span>
      <button class="btn-ic" data-act="editar-exame" data-id="${e.id}" aria-label="Editar">${icon('editar')}</button>
    </div>`;
    }).join('')}</div>
    <button class="btn btn-acento btn-g" data-act="editar-exame">${icon('add')}<span>Novo exame</span></button>`;
  return { titulo: 'Exames de faixa', voltar: true, aba: 'mais', html };
}

function paginaFolgas() {
  const s = store.get();
  const ano = Number(hoje().slice(0, 4));
  const cfg = { nacionais: s.config.feriadosNacionais, rs: s.config.feriadosRS };
  const fer = [...feriadosDoAno(ano, cfg), ...feriadosDoAno(ano + 1, cfg)].filter((f) => f.data >= hoje());
  const html = `
    <div class="card">
      <label class="switch"><input type="checkbox" data-act="cfg-toggle" data-k="feriadosNacionais" ${s.config.feriadosNacionais ? 'checked' : ''}><span class="sw"></span><span>Pular feriados nacionais</span></label>
      <label class="switch"><input type="checkbox" data-act="cfg-toggle" data-k="feriadosRS" ${s.config.feriadosRS ? 'checked' : ''}><span class="sw"></span><span>Pular 20 de setembro (RS)</span></label>
    </div>
    ${titulo('Férias e dias sem aula')}
    <div class="stagger">${s.folgas.length ? [...s.folgas].sort((a, b) => a.de.localeCompare(b.de)).map((f) => `<div class="card exame">
      <span class="ex-ic">${icon('sol')}</span>
      <span class="ex-info"><b>${esc(f.motivo || 'Sem aula')}</b><small>${f.ate && f.ate !== f.de ? `${formatar(f.de)} até ${formatar(f.ate, { ano: true })}` : formatar(f.de, { ano: true })} · ${f.escolaId ? 'só ' + esc(store.escola(f.escolaId)?.nome || '') : 'todas as escolas'}${f.provisoria ? ' · <em class="tag-aviso">provisória</em>' : ''}</small></span>
      <button class="btn-ic" data-act="editar-folga" data-id="${f.id}" aria-label="Editar">${icon('editar')}</button>
    </div>`).join('') : '<p class="leve">Nenhuma.</p>'}</div>
    <button class="btn btn-acento btn-g" data-act="editar-folga">${icon('add')}<span>Dia ou período sem aula</span></button>
    <details class="card"><summary>Próximos feriados (${fer.length}) ${icon('baixo', 'abre')}</summary><ul class="feriados">${fer.map((f) => `<li><b>${formatarCurto(f.data)}</b><span>${esc(f.nome)}</span></li>`).join('')}</ul></details>`;
  return { titulo: 'Feriados e férias', voltar: true, aba: 'mais', html };
}

function paginaTimer() {
  return { titulo: 'Cronômetro', voltar: true, aba: 'timer', html: timer.telaTimer(ui.timerCfg) };
}

function paginaBackup() {
  const s = store.get();
  const html = `<div class="card explica">${icon('info')}<p>Os dados ficam guardados <b>só neste celular</b>. Faça um backup de vez em quando e antes de trocar de celular. O arquivo pode ir para o teu e-mail ou Drive.</p></div>
    <div class="acoes">
      <button class="acao acao-pri" data-act="exportar">${icon('baixar')}<span>Salvar backup<small>gera um arquivo .json</small></span></button>
      <label class="acao">${icon('subir')}<span>Restaurar de um backup<small>escolher o arquivo</small></span><input type="file" accept=".json,application/json" id="arquivo-import" hidden></label>
    </div>
    <p class="leve">Última alteração: ${s.atualizadoEm ? new Date(s.atualizadoEm).toLocaleString('pt-BR') : '—'}</p>
    <button class="btn btn-perigo btn-g" data-act="apagar-tudo">${icon('lixo')}<span>Apagar todos os dados</span></button>`;
  return { titulo: 'Backup', voltar: true, aba: 'mais', html };
}

function paginaSobre() {
  const fontes = [
    ['World Taekwondo: Olympic Solidarity Coaching Material 2025', 'https://www.worldtaekwondo.org/att_file_up/development/2025/2025%20Olympic%20Solidarity%20Training%20Programme%20(Coaching%20Material).pdf'],
    ['Taekwondo Nation: footwork drills', 'https://www.taekwondonation.com/taekwondo-footwork-drills-move-faster-in-sparring/'],
    ['Taekwondo Nation: alongamento dinâmico x estático', 'https://www.taekwondonation.com/taekwondo-flexibility-dynamic-vs-static-stretching/'],
    ['Turtle Press: step sparring (Sang H. Kim)', 'https://turtlepress.com/training/what-is-taekwondo-step-sparring'],
    ['FETESP: recreação e ludicidade no Taekwondo infantil', 'https://fetesp.com.br/wp-content/uploads/2024/03/ANA-PAULA-DE-OLIVEIRA.-Recreacao-e-ludicidade-aplicadas-nas-aulas-de-Taekwondo-Infantil.-241202.pdf'],
    ['EFDeportes: o taekwondo na educação infantil', 'https://efdeportes.com/efd167/o-taekwondo-na-educacao-infantil.htm'],
    ['Livro “Taekwondo Kids” (EDUCS)', 'https://www.ucs.br/educs/arquivo/ebook/taekwondo-kids-taekwondo-ludico-e-atrativo-para-criancas-6606/'],
    ['MartialTalk: ensinar poom-se para grupos de crianças', 'https://www.martialtalk.com/threads/teaching-poomsae-to-groups-of-children.103914/'],
  ];
  const html = `<section class="hero hero-mini"><div class="hero-deco">${TAEGUK}</div><p class="hero-sauda">Jumbi <span lang="ko">준비</span></p><p class="hero-linha">“Preparar”: a voz de comando que abre toda aula e todo poom-se. Aqui é onde a aula fica pronta, por escola e turma, até os exames de faixa.</p></section>
    <div class="card"><p>Currículo: PDF do Mestre Carlos Pohlmann (5º Dan) / Mestre Teilor Lucas. Faixas na ordem da CBTKD.</p><p class="leve">Funciona sem internet. Nada sai do teu celular.</p></div>
    ${atualizacao.noApk()
      ? `<section class="card versao-card"><h3>Versão do app</h3><p>Este é o app para Android${versaoApp ? `, versão 1.${versaoApp}` : ''}. Quando sair uma versão nova, aparece um aviso embaixo da tela.</p>
        <button class="btn btn-g" data-act="procurar-versao">${icon('baixar')}<span>Procurar atualização</span></button></section>`
      : '<section class="card versao-card"><h3>Versão do app</h3><p class="leve">Esta é a versão do site: ela se atualiza sozinha quando abre com internet.</p></section>'}
    <section class="card"><h3>Pesquisa usada nas aulas prontas</h3><ul class="fontes">${fontes.map(([t, u]) => `<li><a href="${u}" target="_blank" rel="noopener">${esc(t)}</a></li>`).join('')}</ul></section>`;
  return { titulo: 'Sobre', voltar: true, aba: 'mais', html };
}

// ======================= FOLHAS (modais) =======================

function modalEscola(e) {
  return abrirModal(`<h3>${e ? 'Editar escola' : 'Nova escola'}</h3>
    <form class="form" data-form="escola" ${e ? `data-id="${e.id}"` : ''}>
      <label>Nome da escola<input name="nome" required autofocus value="${esc(e?.nome || '')}" placeholder="Ex.: Escola Estadual X"></label>
      <button class="btn btn-acento btn-g">${icon('check')}<span>Salvar</span></button>
    </form>
    ${e ? `<button class="btn btn-perigo btn-g" data-act="excluir-escola" data-id="${e.id}">${icon('lixo')}<span>Excluir escola</span></button>` : ''}`);
}

function modalTurma(escolaId) {
  abrirModal(`<h3>Nova turma</h3><form class="form" data-form="turma">${camposTurma({ escolaId })}<button class="btn btn-acento btn-g">${icon('check')}<span>Criar turma</span></button></form>`);
}

function modalAluno(a, turmaId) {
  const s = store.get();
  const nivel = a?.nivel ?? 0;
  const itens = checkItensDe(nivel, a?.dan || 1);
  abrirModal(`<div class="modal-cab">${faixaSvg(nivel, { dan: a?.dan, cls: 'mc-faixa' })}<h3>${a ? esc(a.nome) : 'Novo aluno'}</h3></div>
    ${a ? atalhosDoAluno(a) : ''}
    <form class="form" data-form="aluno" ${a ? `data-id="${a.id}"` : ''} data-turma="${turmaId || a?.turmaId}">
      <label>Nome<input name="nome" required ${a ? '' : 'autofocus'} value="${esc(a?.nome || '')}"></label>
      <div class="duas">
        <label>Faixa<select name="nivel" data-act-change="nivel-aluno">${FAIXAS.map((f) => `<option value="${f.nivel}" ${f.nivel === nivel ? 'selected' : ''}>${esc(f.nome)} (${f.gub})</option>`).join('')}</select></label>
        <label class="campo-dan" ${nivel === 10 ? '' : 'hidden'}>Dan<input type="number" name="dan" min="1" max="${DAN_MAX}" value="${a?.dan || 1}"></label>
      </div>
      <label>Turma<select name="turmaId">${s.turmas.map((t) => `<option value="${t.id}" ${t.id === (a?.turmaId || turmaId) ? 'selected' : ''}>${esc(store.escola(t.escolaId)?.nome || '')} · ${esc(t.nome)}</option>`).join('')}</select></label>
      <div class="duas">
        <label>Nascimento <small>opcional</small><input type="date" name="nascimento" value="${esc(a?.nascimento || '')}"></label>
        <label>Porte <small>para as duplas</small><select name="porte"><option value="">—</option>${Object.entries(PORTES).map(([v, n]) => `<option value="${v}" ${String(a?.porte || '') === v ? 'selected' : ''}>${n}</option>`).join('')}</select></label>
      </div>
      ${a ? `<label>Situação<select name="status">${[['ativo', 'Treinando'], ['afastado', 'Afastado (lesão, viagem...)'], ['saiu', 'Parou de treinar']].map(([v, n]) => `<option value="${v}" ${(a.status || 'ativo') === v ? 'selected' : ''}>${n}</option>`).join('')}</select><small>Afastados e quem parou saem das contas do cronograma.</small></label>` : ''}
      ${a ? `<fieldset><legend>Checklist do exame · ${esc(FAIXAS[nivel].nome)}</legend>
        ${itens.map((k) => `<div class="tri"><span>${esc(CHECK_ITENS[k])}</span><span class="tri-op">
          ${[['0', 'Ainda não'], ['1', 'Quase'], ['2', 'Domina']].map(([v, t]) => `<label><input type="radio" name="ck_${k}" value="${v}" ${String(a.check?.[k] ?? '') === v ? 'checked' : ''}><span>${t}</span></label>`).join('')}
        </span></div>`).join('')}
      </fieldset>` : ''}
      ${a ? `<fieldset class="rest-campos"><legend>Lesão ou restrição <small>opcional</small></legend>
        <label>O que tem<input name="rest_texto" placeholder="ex.: torceu o tornozelo" value="${esc(a.restricao?.texto || '')}"></label>
        <small class="rest-rot">O que evitar</small>
        <div class="chips">${Object.entries(perguntas.RESTRICOES).map(([k, r]) => `<label class="chip-marca dif" style="--cc:#c8372d"><input type="checkbox" name="rest_evitar[]" value="${k}" ${a.restricao?.evitar?.includes(k) ? 'checked' : ''}><span>${esc(r.nome)}</span></label>`).join('')}</div>
        <label>Até quando <small>opcional</small><input type="date" name="rest_ate" value="${esc(a.restricao?.ate || '')}"></label>
        <small>Aparece na aula, com o que fazer no lugar. Para tirar, apague o texto e desmarque tudo.</small>
      </fieldset>` : ''}
      <label>Observações<textarea name="obs" rows="2">${esc(a?.obs || '')}</textarea></label>
      <button class="btn btn-acento btn-g">${icon('check')}<span>Salvar</span></button>
    </form>
    ${a ? fichaAcompanhamento(a) : ''}
    ${a ? `<div class="linha-botoes">${a.nivel < 10 || (a.dan || 1) < DAN_MAX ? `<button class="btn" data-act="promover-um" data-id="${a.id}">${icon('promover')}<span>${a.nivel === 10 ? `Passou para o ${(a.dan || 1) + 1}º Dan` : a.nivel === 9 ? 'Passou para a preta' : 'Passou de faixa'}</span></button>` : ''}<button class="btn btn-perigo" data-act="excluir-aluno" data-id="${a.id}">${icon('lixo')}<span>Excluir</span></button></div>
    ${a.historico?.length ? `<p class="leve">Histórico: ${a.historico.map((h) => `${formatarCurto(h.data)}/${h.data.slice(2, 4)} ${FAIXAS[h.para].nome}${h.dan ? ` ${h.dan}º Dan` : ''}`).join(' · ')}</p>` : ''}` : ''}`);
}

function atalhosDoAluno(a) {
  const c = curriculoDe(a.nivel, a.dan || 1);
  const pid = c.poomse?.poomseIds?.[c.poomse.poomseIds.length - 1];
  const t = store.turma(a.turmaId);
  return `<div class="atalhos-aluno">
    <a href="#/curriculo/${a.nivel}${a.nivel === 10 ? '?dan=' + (a.dan || 1) : ''}">${icon('curriculo')}<span>O que cai no exame</span></a>
    ${pid ? `<a href="#/poomse/${pid}">${icon('pessoa')}<span>${esc(POOMSE[pid]?.nome || 'Poom-se')}</span></a>` : ''}
    ${t ? `<a href="#/turma/${t.id}?aba=alunos">${icon('turmas')}<span>${esc(t.nome)}</span></a>` : ''}
  </div>`;
}

function fichaAcompanhamento(a) {
  const res = perguntas.resumoAluno(a);
  const marcas = (obj) => Object.entries(obj).map(([k, n]) => `${esc(perguntas.MARCAS[k]?.nome || k)}${n > 1 ? ` ${n}×` : ''}`).join(', ');
  const ex = proximoExame();
  const sum = perguntas.sinalSumindo(a);
  const volta = perguntas.planoDeVolta(a);
  return `<section class="ficha">
    <h4>Acompanhamento</h4>
    ${sum ? `<p class="alerta-sumindo"><b>${sum.nivel === 'sumiu' ? 'Sumiu' : 'Sumindo'}:</b> ${esc(sum.texto)}.</p>` : ''}
    ${res?.chamadas ? `<p><b>Presença:</b> veio em ${res.veio} de ${res.chamadas} aulas com chamada (${Math.round((res.veio / res.chamadas) * 100)}%)${res.ultima ? `, a última em ${formatarCurto(res.ultima)}` : ''}.</p>` : '<p class="leve">Ainda sem chamada. Quando você fizer a chamada nas aulas, a presença aparece aqui.</p>'}
    ${res && Object.keys(res.dif).length ? `<p><b>Dificuldade</b> (últimos 2 meses): ${marcas(res.dif)}</p>` : ''}
    ${res && Object.keys(res.dst).length ? `<p><b>Destaque</b> (últimos 2 meses): ${marcas(res.dst)}</p>` : ''}
    ${ex && a.naoVaiExame === ex.id ? `<p class="leve">Não vai fazer o ${esc(ex.nome)}.</p>` : ''}
    ${volta ? `<h4>Plano de volta</h4><p class="leve">${esc(volta.resumo)}</p><ul class="volta-lista">${volta.itens.map((i) => `<li>${esc(i)}</li>`).join('')}</ul>` : ''}
    <h4>De olho</h4>
    ${a.atencao?.length ? `<div class="olho-fichas">${a.atencao.map((f) => `<span class="olho-ficha" style="--cc:${perguntas.MARCAS[f.cat]?.cor}"><b>${esc(perguntas.MARCAS[f.cat]?.nome || f.cat)}</b><small>desde ${formatarCurto(f.desde)}</small><button class="btn-ic" data-act="tirar-atencao" data-id="${a.id}" data-cat="${f.cat}" aria-label="Tirar da lista">${icon('x')}</button></span>`).join('')}</div>` : '<p class="leve">Nada marcado. Se precisa de reforço em alguma coisa, marque abaixo: aparece nas aulas e o cronograma puxa um pouco mais disso.</p>'}
    <div class="chips">${Object.entries(perguntas.MARCAS).filter(([k]) => !a.atencao?.some((f) => f.cat === k)).map(([k, m]) => `<button class="chip-add" style="--cc:${m.cor}" data-act="por-atencao" data-id="${a.id}" data-cat="${k}">+ ${esc(m.nome)}</button>`).join('')}</div>
  </section>`;
}

function modalTrocarCat(t, data) {
  const ses = P.sessaoEm(t, data);
  const niveis = [...new Set(store.alunosAtivos(t.id).map((a) => a.nivel))].sort((a, b) => a - b);
  const catSel = (nome, vazio_) => `<select name="${nome}">${vazio_ ? `<option value="">${vazio_}</option>` : ''}${TODAS_CATS.map((c) => `<option value="${c}">${esc(CATEGORIAS[c].nomeLongo)}</option>`).join('')}</select>`;
  abrirModal(`<h3>Aula de ${formatar(data)}</h3>
    <p class="leve">Que tipo de aula você quer? O resto do cronograma se reorganiza sozinho para continuar equilibrado.</p>
    <div class="grade-cats">${TODAS_CATS.map((c, i) => `<button class="cat-btn ${ses?.partes?.length === 1 && ses.partes[0].cat === c ? 'atual' : ''}" style="--cc:${CATEGORIAS[c].cor};--i:${i}" data-act="set-cat" data-turma="${t.id}" data-data="${data}" data-cat="${c}">${selo(c, 'selo-g')}<b>${esc(CATEGORIAS[c].nome)}</b><small>${esc(CATEGORIAS[c].dica)}</small></button>`).join('')}</div>
    ${niveis.length > 1 ? `<details class="dividir"><summary>${icon('dividir')}<span>Dividir a turma nesta aula</span>${icon('baixo', 'abre')}</summary>
      <form class="form" data-form="dividir" data-turma="${t.id}" data-data="${data}">
        <p class="leve">Escolha as faixas que vão fazer outra coisa. As outras seguem o plano.</p>
        <div class="dias">${niveis.map((n) => `<label class="dia larga"><input type="checkbox" name="niveis[]" value="${n}"><span>${faixaPonto(n)}${esc(FAIXAS[n].nome)}</span></label>`).join('')}</div>
        <label>Essas faixas fazem${catSel('cat')}</label>
        <label>E o resto da turma faz${catSel('catResto', 'o que o app escolher')}</label>
        <button class="btn btn-acento btn-g">${icon('dividir')}<span>Dividir</span></button>
      </form></details>` : ''}
    ${t.overrides?.[data] ? `<button class="btn btn-link" data-act="auto" data-turma="${t.id}" data-data="${data}">${icon('zerar')}<span>Voltar ao automático</span></button>` : ''}`);
}

function modalOutraAula(t, data, cat) {
  const ses = P.sessaoEm(t, data);
  const atual = ses?.partes?.find((p) => p.cat === cat)?.aulaId;
  const lista = P.aulasDisponiveis().filter((a) => a.cat === cat);
  abrirModal(`<h3>Outra aula de ${esc(CATEGORIAS[cat].nomeLongo)}</h3>
    <div class="lista-aulas">${lista.map((a) => `<button class="card aula-card ${a.id === atual ? 'atual' : ''}" style="--cc:${CATEGORIAS[cat].cor}" data-act="set-aula" data-turma="${t.id}" data-data="${data}" data-cat="${cat}" data-id="${a.id}">${selo(cat, 'selo-m')}<span class="ac-corpo"><b>${esc(a.titulo)}</b><small>${esc(a.resumo || '')}</small></span>${a.id === atual ? icon('check') : ''}</button>`).join('')}</div>`);
}

function garantirRegistro(t, data, status = 'feita') {
  if (t.registros[data]) return t.registros[data];
  const ses = P.sessaoEm(t, data);
  t.registros[data] = { status, partes: (ses?.partes || []).map(({ niveis, cat, aulaId }) => ({ niveis, cat, aulaId })) };
  if (t.overrides[data]?.planoB) t.registros[data].planoB = t.overrides[data].planoB;
  delete t.overrides[data];
  return t.registros[data];
}

function modalRegistrar(t, data) {
  abrirModal(`<h3>Como foi a aula de ${formatar(data)}?</h3>
    <div class="acoes">
      <button class="acao acao-ok" data-act="reg-status" data-turma="${t.id}" data-data="${data}" data-v="feita">${icon('check')}<span>Foi como planejado</span></button>
      <button class="acao" data-act="reg-outra" data-turma="${t.id}" data-data="${data}">${icon('caneta')}<span>Fiz outra coisa<small>escreve do teu jeito</small></span></button>
      <button class="acao" data-act="reg-status" data-turma="${t.id}" data-data="${data}" data-v="nao_teve">${icon('x')}<span>Não teve aula</span></button>
    </div>
    ${t.registros[data] ? `<button class="btn btn-link" data-act="reg-limpar" data-turma="${t.id}" data-data="${data}">${icon('zerar')}<span>Apagar registro (voltar ao plano)</span></button>` : ''}`);
}

function modalOutraCoisa(t, data) {
  const reg = t.registros[data];
  abrirModal(`<h3>O que você fez?</h3>
    <form class="form" data-form="reg-outra" data-turma="${t.id}" data-data="${data}">
      <textarea name="texto" rows="4" required autofocus data-classificar-reg placeholder="Ex.: fizemos circuito com cones e depois alongamento">${esc(reg?.texto || '')}</textarea>
      <div class="classif" id="classif-reg">${classifHtml(null, 'Escreva que eu identifico a categoria.')}</div>
      ${catRadios('cat', null, true)}
      <button class="btn btn-acento btn-g">${icon('check')}<span>Salvar</span></button>
    </form>`);
}

function modalChamada(t, data) {
  const als = store.alunosDaTurma(t.id).filter((a) => a.status !== 'saiu');
  if (!als.length) return toast('Cadastre os alunos da turma primeiro.');
  const reg = t.registros[data];
  const pres = Array.isArray(reg?.presentes) ? reg.presentes : null;
  const notas = reg?.notas || {};
  const chips = (a, tipo) => Object.entries(perguntas.MARCAS).map(([k, m]) => `<label class="chip-marca ${tipo}" style="--cc:${m.cor}"><input type="checkbox" name="${tipo}_${a.id}[]" value="${k}" ${notas[a.id]?.[tipo]?.includes(k) ? 'checked' : ''}><span>${esc(m.nome)}</span></label>`).join('');
  abrirModal(`<h3>Chamada · ${formatarCurto(data)}</h3>
    <p class="leve">Toque em <b>…</b> ao lado do aluno para marcar dificuldade ou destaque. Com o tempo eu te pergunto sobre quem precisa de atenção.</p>
    <form class="form" data-form="chamada" data-turma="${t.id}" data-data="${data}">
      <div class="linha-botoes"><button type="button" class="btn btn-link" data-act="marcar-todos" data-v="1">${icon('check')}<span>Todos</span></button><button type="button" class="btn btn-link" data-act="marcar-todos" data-v="0">${icon('x')}<span>Ninguém</span></button></div>
      <div class="lista-check">${als.map((a) => {
        const marcado = (notas[a.id]?.dif?.length || 0) + (notas[a.id]?.dst?.length || 0);
        const afastado = a.status === 'afastado';
        return `<div class="ch-linha">
          <label class="check-aluno"><input type="checkbox" name="p[]" value="${a.id}" ${pres ? (pres.includes(a.id) ? 'checked' : '') : afastado ? '' : 'checked'}><span class="caixa">${icon('check')}</span>${faixaSvg(a.nivel)}<span>${esc(a.nome)}${afastado ? '<small class="tag">afastado</small>' : ''}${a.atencao?.length ? '<small class="tag tag-olho">de olho</small>' : ''}${perguntas.restricaoAtiva(a, data) ? '<small class="tag tag-rest">cuidado</small>' : ''}</span></label>
          <button type="button" class="ch-mais ${marcado ? 'tem' : ''}" data-act="ch-mais" aria-label="Marcar dificuldade ou destaque de ${esc(a.nome)}" aria-expanded="false"><i></i><i></i><i></i></button>
          <div class="ch-marcas" hidden>
            <small>Teve dificuldade em</small><div class="chips">${chips(a, 'dif')}</div>
            <small>Se destacou em</small><div class="chips">${chips(a, 'dst')}</div>
          </div>
        </div>`;
      }).join('')}</div>
      ${camposAjudantes(t, data)}
      <button class="btn btn-acento btn-g">${icon('check')}<span>Salvar chamada</span></button>
    </form>`);
}

// ---------- perguntas do app sobre os alunos ----------

function cartaoPergunta(q, { mostrarTurma = false } = {}) {
  const a = q.alunoId ? store.aluno(q.alunoId) : null;
  const t = store.turma(q.turmaId);
  return `<div class="pergunta" data-chave="${esc(q.chave)}">
    <div class="pg-cab">${a ? faixaSvg(a.nivel, { dan: a.dan }) : `<span class="pg-ic">${icon('turmas')}</span>`}<div><b>${esc(q.texto)}</b>${q.sub ? `<small>${esc(q.sub)}</small>` : ''}${mostrarTurma && t ? `<small class="pg-turma">${esc(store.escola(t.escolaId)?.nome || '')} · ${esc(t.nome)}</small>` : ''}</div></div>
    <div class="pg-op">${q.opcoes.map(([id, rot], i) => `<button class="btn ${i === 0 ? 'btn-pri' : ''}" data-act="responder" data-chave="${esc(q.chave)}" data-op="${id}">${esc(rot)}</button>`).join('')}</div>
  </div>`;
}

function blocoPerguntas(lista, opcoes) {
  if (!lista.length) return '';
  return `<section class="perguntas">
    ${titulo(opcoes?.titulo || 'O app quer saber', lista.length === 1 ? '1 pergunta' : lista.length + ' perguntas')}
    <div class="stagger">${lista.map((q) => cartaoPergunta(q, opcoes)).join('')}</div>
  </section>`;
}

function modalPerguntas(lista, cabecalho) {
  abrirModal(`<h3>${esc(cabecalho)}</h3>
    <p class="leve">Responder ajuda o app a ajustar as próximas aulas. Pode pular também.</p>
    <div class="pg-modal">${lista.map((q) => cartaoPergunta(q)).join('')}</div>
    <button class="btn btn-link btn-g" data-act="fechar-modal">Responder depois</button>`);
}

function modalAvaliar(t, data) {
  const ses = P.sessaoEm(t, data);
  const niveis = [...new Set((ses?.partes || []).flatMap((p) => p.niveis))].sort((a, b) => a - b);
  if (!niveis.length) return toast('Cadastre os alunos da turma primeiro.');
  const av = t.registros[data]?.avaliacao || {};
  abrirModal(`<h3>Como as faixas foram?</h3>
    <p class="leve">Opcional. Se algumas faixas forem mal, o app reforça aquilo nas próximas aulas.</p>
    <form class="form" data-form="avaliar" data-turma="${t.id}" data-data="${data}">
      ${niveis.map((n) => {
        const parte = ses.partes.find((p) => p.niveis.includes(n));
        return `<div class="tri"><span>${faixaChip(n, { curto: true })}${selo(parte.cat)}</span><span class="tri-op rostos">
          ${[['1', 'Fraco'], ['2', 'Ok'], ['3', 'Bem']].map(([v, e]) => `<label class="r${v}"><input type="radio" name="n_${n}" value="${v}" ${String(av[n] || '') === v ? 'checked' : ''}><span>${rosto(Number(v))}<small>${e}</small></span></label>`).join('')}
        </span></div>`;
      }).join('')}
      <button class="btn btn-acento btn-g">${icon('check')}<span>Salvar</span></button>
    </form>`);
}

function modalFoco(t, preset = {}) {
  const niveis = [...new Set(store.alunosAtivos(t.id).map((a) => a.nivel))].sort((a, b) => a - b);
  abrirModal(`<h3>Novo foco</h3>
    <form class="form" data-form="foco" data-turma="${t.id}">
      <fieldset><legend>Quais faixas precisam de reforço?</legend>
        <div class="dias">${niveis.map((n) => `<label class="dia larga"><input type="checkbox" name="niveis[]" value="${n}" ${preset.nivel === n ? 'checked' : ''}><span>${faixaPonto(n)}${esc(FAIXAS[n].nome)}</span></label>`).join('')}</div>
      </fieldset>
      <fieldset><legend>Em quê?</legend><div class="cats-escolha">${CATS_ROTACAO.map((c) => `<label class="cat-radio" style="--cc:${CATEGORIAS[c].cor}"><input type="radio" name="cat" value="${c}" ${(preset.cat || 'tecnica') === c ? 'checked' : ''}><span>${selo(c)}${esc(CATEGORIAS[c].nome)}</span></label>`).join('')}</div></fieldset>
      <label>Intensidade<select name="intensidade"><option value="leve">Leve: mais vezes que o normal</option><option value="forte">Forte: praticamente uma aula sim, outra não</option></select></label>
      <label>Até quando<input type="date" name="ate" value=""><small>Vazio = até o próximo exame.</small></label>
      <button class="btn btn-acento btn-g">${icon('alvo')}<span>Criar foco</span></button>
    </form>`);
}

function modalExame(e) {
  abrirModal(`<h3>${e ? 'Editar exame' : 'Novo exame'}</h3>
    <form class="form" data-form="exame" ${e ? `data-id="${e.id}"` : ''}>
      <label>Nome<input name="nome" required value="${esc(e?.nome || 'Exame de faixa')}"></label>
      <label>Data<input type="date" name="data" required value="${esc(e?.data || '')}"></label>
      <label class="switch"><input type="checkbox" name="provisoria" ${e?.provisoria ? 'checked' : ''}><span class="sw"></span><span>Data ainda provisória</span></label>
      <button class="btn btn-acento btn-g">${icon('check')}<span>Salvar</span></button>
    </form>
    ${e ? `<button class="btn btn-perigo btn-g" data-act="excluir-exame" data-id="${e.id}">${icon('lixo')}<span>Excluir exame</span></button>` : ''}`);
}

function modalFolga(f) {
  const s = store.get();
  abrirModal(`<h3>${f ? 'Editar' : 'Novo'} período sem aula</h3>
    <form class="form" data-form="folga" ${f ? `data-id="${f.id}"` : ''}>
      <label>Motivo<input name="motivo" required value="${esc(f?.motivo || '')}" placeholder="Ex.: Conselho de classe, férias, evento"></label>
      <div class="duas"><label>De<input type="date" name="de" required value="${esc(f?.de || '')}"></label><label>Até <small>opcional</small><input type="date" name="ate" value="${esc(f?.ate || '')}"></label></div>
      <label>Escola<select name="escolaId"><option value="">Todas as escolas</option>${s.escolas.map((e) => `<option value="${e.id}" ${f?.escolaId === e.id ? 'selected' : ''}>${esc(e.nome)}</option>`).join('')}</select></label>
      <label class="switch"><input type="checkbox" name="provisoria" ${f?.provisoria ? 'checked' : ''}><span class="sw"></span><span>Datas provisórias</span></label>
      <button class="btn btn-acento btn-g">${icon('check')}<span>Salvar</span></button>
    </form>
    ${f ? `<button class="btn btn-perigo btn-g" data-act="excluir-folga" data-id="${f.id}">${icon('lixo')}<span>Excluir</span></button>` : ''}`);
}

// Sobe uma graduação: faixa colorida → próxima faixa; vermelho escuro → preta 1º Dan; preta → próximo dan
function subirGraduacao(a) {
  if (a.nivel === 10) {
    const de = a.dan || 1;
    if (de >= DAN_MAX) return false;
    a.dan = de + 1;
    (a.historico ||= []).push({ data: hoje(), de: 10, para: 10, dan: a.dan });
  } else {
    const para = a.nivel + 1;
    (a.historico ||= []).push({ data: hoje(), de: a.nivel, para, ...(para === 10 ? { dan: 1 } : {}) });
    a.nivel = para;
    if (para === 10) a.dan = 1;
  }
  a.check = {};
  return true;
}

function modalPromover(t) {
  const als = store.alunosAtivos(t.id).filter((a) => a.nivel < 10 || (a.dan || 1) < DAN_MAX);
  abrirModal(`<h3>Pós-exame</h3><p class="leve">Marque quem passou. Cada um sobe uma faixa (a preta sobe um dan) e o checklist zera.</p>
    <form class="form" data-form="promover" data-turma="${t.id}">
      <div class="lista-check">${als.map((a) => `<label class="check-aluno"><input type="checkbox" name="p[]" value="${a.id}"><span class="caixa">${icon('check')}</span><span class="promo">${a.nivel === 10 ? `${faixaSvg(10, { dan: a.dan || 1 })}${icon('seta')}${faixaSvg(10, { dan: (a.dan || 1) + 1 })}<small>${(a.dan || 1) + 1}º Dan</small>` : `${faixaSvg(a.nivel)}${icon('seta')}${faixaSvg(a.nivel + 1, { dan: a.nivel === 9 ? 1 : null })}`}</span><span>${esc(a.nome)}</span></label>`).join('')}</div>
      <button class="btn btn-acento btn-g">${icon('promover')}<span>Promover selecionados</span></button>
    </form>`);
}

function modalVariosAlunos(t) {
  abrirModal(`<h3>Adicionar vários alunos</h3>
    <form class="form" data-form="varios" data-turma="${t.id}">
      <label>Faixa de todos<select name="nivel">${FAIXAS.map((f) => `<option value="${f.nivel}">${esc(f.nome)}</option>`).join('')}</select></label>
      <label>Um nome por linha<textarea name="nomes" rows="8" required autofocus placeholder="Ana\nBruno\nCarla"></textarea></label>
      <button class="btn btn-acento btn-g">${icon('add')}<span>Adicionar</span></button>
    </form>`);
}

// ======================= AÇÕES (toques) =======================

const ACOES = {
  tec: (el) => abrirTecnica(el.dataset.nome, el.dataset.cor),
  'tec-vel': (el) => {
    const devagar = el.getAttribute('aria-pressed') !== 'true';
    el.setAttribute('aria-pressed', devagar);
    el.querySelector('span').textContent = devagar ? 'Velocidade normal' : 'Ver devagar';
    boneco.velocidade(el.closest('.modal')?.querySelector('.tec-palco'), devagar ? 0.35 : 1);
  },
  'tec-lado': (el) => {
    const outro = el.getAttribute('aria-pressed') !== 'true';
    el.setAttribute('aria-pressed', outro);
    el.querySelector('span').textContent = outro ? 'Voltar ao lado de antes' : 'Outro lado';
    boneco.espelhar(el.closest('.modal')?.querySelector('.tec-palco'), outro);
  },
  'mapa-ck': (el) => {
    store.mudar(() => {
      const a = store.aluno(el.dataset.id);
      a.check ||= {};
      const v = a.check[el.dataset.k];
      const prox = v === undefined ? 0 : v === 0 ? 1 : v === 1 ? 2 : undefined;
      if (prox === undefined) delete a.check[el.dataset.k];
      else a.check[el.dataset.k] = prox;
    });
  },
  'em-play': () => emTocar(),
  'em-vai': () => {
    emParar();
    emIr(ui.em.i + 1);
  },
  'em-volta': () => {
    emParar();
    emIr(ui.em.i - 1);
  },
  'em-ir': (el) => {
    emParar();
    emIr(Number(el.dataset.i));
    $('.embusen')?.scrollIntoView({ behavior: reduzMovimento() ? 'auto' : 'smooth', block: 'start' });
  },
  duplas: (el) => modalDuplas(store.turma(el.dataset.turma), el.dataset.data),
  'duplas-tirar': (el) => {
    const f = ui.duplas.fora;
    f.has(el.dataset.id) ? f.delete(el.dataset.id) : f.add(el.dataset.id);
    desenharDuplas();
    $('.quem-luta')?.setAttribute('open', '');
  },
  'duplas-de-novo': () => {
    ui.duplas.semente += 1;
    desenharDuplas();
  },
  'duplas-rodada': () => {
    ui.duplas.usadas.push(...ui.duplas.atual);
    ui.duplas.rodada += 1;
    desenharDuplas();
  },
  diario: (el) => modalDiario(store.turma(el.dataset.turma), el.dataset.data),
  'plano-b': (el) => modalPlanoB(store.turma(el.dataset.turma), el.dataset.data),
  'plano-b-ok': (el) => {
    const m = el.dataset.m;
    let escolha = null;
    store.mudar(() => {
      const t = store.turma(el.dataset.turma);
      const data = el.dataset.data;
      const ses = P.sessaoEm(t, data);
      const ov = (t.overrides[data] ||= {});
      if (!ov.planoB) ov.antes = { cat: ov.cat, aulaId: ov.aulaId, divisao: ov.divisao, pular: ov.pular };
      else Object.assign(ov, { cat: ov.antes?.cat, aulaId: ov.antes?.aulaId, divisao: ov.antes?.divisao });
      ov.planoB = m;
      escolha = aulaParaPlanoB(m, t, ses?.partes?.[0]?.cat, ses?.partes?.length === 1 ? ses.partes[0].aulaId : null);
      if (escolha) {
        ov.cat = escolha.cat;
        ov.aulaId = escolha.aulaId;
        delete ov.divisao;
      }
      for (const k of ['cat', 'aulaId', 'divisao', 'pular']) if (ov[k] === undefined) delete ov[k];
    });
    fecharModal();
    toast(escolha ? `Plano B: ${aulaPorId(escolha.aulaId)?.titulo}` : `Plano B: ${PLANO_B[m].nome.toLowerCase()}, aula adaptada`);
  },
  'plano-b-desfazer': (el) => {
    store.mudar(() => {
      const t = store.turma(el.dataset.turma);
      const ov = t.overrides[el.dataset.data];
      if (!ov) return;
      const antes = ov.antes || {};
      delete ov.planoB;
      delete ov.antes;
      for (const k of ['cat', 'aulaId', 'divisao', 'pular']) {
        if (antes[k] === undefined) delete ov[k];
        else ov[k] = antes[k];
      }
      if (!Object.keys(ov).length) delete t.overrides[el.dataset.data];
    });
    fecharModal();
    toast('De volta à aula original');
  },
  leque: () => (elLeque.classList.contains('aberto') ? fecharLeque() : abrirLeque()),
  'leque-fechar': () => fecharLeque(),
  voltar: () => (pilha.length > 1 ? history.back() : (location.hash = '#/')),
  ir: (el) => (location.hash = el.dataset.h),
  'fechar-modal': () => fecharModal(),
  'recado-lido': (el) => {
    recados.marcarLido(Number(el.dataset.n));
    render();
  },
  'procurar-recados': async (el) => {
    el.disabled = true;
    const ok = await buscarRecados(true);
    el.disabled = false;
    toast(ok ? (recados.lista().length ? 'Recados em dia.' : 'Nenhum recado por enquanto.') : 'Sem internet agora. Tente mais tarde.');
  },
  'recado-exame': (el) => {
    const { data, nome } = el.dataset;
    let msg = '';
    store.mudar((s) => {
      const mesmo = s.exames.find((x) => x.data === data);
      const prov = s.exames.find((x) => x.provisoria && x.data.slice(0, 7) === data.slice(0, 7));
      if (mesmo) {
        mesmo.provisoria = false;
        if (nome) mesmo.nome = nome;
        msg = 'Essa data já estava no app. Agora está confirmada.';
      } else if (prov) {
        prov.data = data;
        prov.provisoria = false;
        if (nome) prov.nome = nome;
        msg = 'Exame atualizado. O cronograma se reorganizou.';
      } else {
        s.exames.push({ id: store.uid(), data, nome: nome || `Exame de ${MESES[Number(data.slice(5, 7)) - 1]} ${data.slice(0, 4)}`, provisoria: false });
        msg = 'Exame adicionado. O cronograma se reorganizou.';
      }
    });
    toast(msg);
  },
  'ch-mais': (el) => {
    const box = el.nextElementSibling;
    box.hidden = !box.hidden;
    el.setAttribute('aria-expanded', String(!box.hidden));
    el.classList.toggle('aberto', !box.hidden);
  },
  responder: (el) => {
    const { msg, ir } = perguntas.responder(el.dataset.chave, el.dataset.op);
    const modal = el.closest('.pg-modal');
    if (modal) {
      el.closest('.pergunta')?.remove();
      if (!modal.querySelector('.pergunta')) fecharModal();
    }
    toast(msg);
    if (ir) location.hash = ir;
  },
  'editar-ajudante': (el) => modalAjudante(el.dataset.id ? store.get().ajudantes.find((x) => x.id === el.dataset.id) : null),
  'excluir-ajudante': async (el) => {
    if (!(await confirmar('Excluir este ajudante? As aulas em que ele ajudou deixam de contar no relatório.', 'Excluir', true))) return;
    store.mudar((s) => {
      s.ajudantes = s.ajudantes.filter((x) => x.id !== el.dataset.id);
      for (const t of s.turmas) for (const [d, ids] of Object.entries(t.ajudantesEm || {})) salvarAjudantesDaAula(t, d, ids.filter((id) => id !== el.dataset.id));
    });
    fecharModal();
  },
  'aj-marcar': (el) => {
    if (!store.get().ajudantes.length) {
      location.hash = '#/ajudantes';
      return toast('Cadastre primeiro quem costuma ajudar.');
    }
    modalAjudantesDaAula(store.turma(el.dataset.turma), el.dataset.data);
  },
  'aj-outro': (el) => {
    store.mudar(() => {
      const t = store.turma(el.dataset.turma);
      t.ajudanteDia ||= {};
      t.ajudanteDia[el.dataset.data] = (t.ajudanteDia[el.dataset.data] || 0) + 1;
    });
  },
  'copiar-relatorio': async (el) => {
    const ok = await copiarTexto(rel.emTexto(rel.relatorio(el.dataset.m)));
    toast(ok ? 'Resumo copiado. É só colar onde quiser.' : 'Não consegui copiar neste aparelho.');
  },
  'sumindo-ok': (el) => {
    const { msg } = perguntas.responder(`sumindo:${el.dataset.id}`, 'visto');
    toast(msg);
  },
  'tirar-atencao': (el) => {
    store.mudar(() => {
      const a = store.aluno(el.dataset.id);
      a.atencao = (a.atencao || []).filter((f) => f.cat !== el.dataset.cat);
    });
    modalAluno(store.aluno(el.dataset.id));
    toast('Saiu da lista "De olho".');
  },
  'por-atencao': (el) => {
    store.mudar(() => {
      const a = store.aluno(el.dataset.id);
      a.atencao ||= [];
      if (!a.atencao.some((f) => f.cat === el.dataset.cat)) a.atencao.push({ cat: el.dataset.cat, desde: hoje() });
    });
    modalAluno(store.aluno(el.dataset.id));
    toast('Entrou na lista "De olho". O cronograma puxa um pouco mais disso.');
  },
  'versao-depois': (el) => {
    atualizacao.adiar(Number(el.dataset.build));
    $('#aviso-versao')?.classList.remove('show');
    toast('Tudo bem. O aviso volta quando sair a próxima versão; em Mais → Sobre dá para baixar quando quiser.');
  },
  'procurar-versao': async (el) => {
    el.disabled = true;
    el.classList.add('carregando');
    try {
      const v = await atualizacao.verificar({ forcar: true });
      if (!v) toast('Não consegui saber a versão deste app.');
      else if (v.nova) {
        atualizacao.adiar(0);
        mostrarAvisoVersao(v);
      } else toast('Você já está com a versão mais nova (1.' + v.local + ').');
    } catch {
      toast('Sem internet agora. Tente de novo mais tarde.');
    } finally {
      el.disabled = false;
      el.classList.remove('carregando');
    }
  },
  instalar: async () => {
    if (!instalar) return;
    instalar.prompt();
    await instalar.userChoice.catch(() => {});
    instalar = null;
    render();
  },
  'nova-escola': () => modalEscola(),
  'editar-escola': (el) => modalEscola(store.escola(el.dataset.id)),
  'excluir-escola': async (el) => {
    const e = store.escola(el.dataset.id);
    const turmas = store.turmasDaEscola(e.id);
    if (!(await confirmar(`Excluir "${e.nome}"${turmas.length ? ` e as ${turmas.length} turmas e alunos dela` : ''}? Não dá para desfazer.`, 'Excluir', true))) return;
    store.mudar((s) => {
      const ids = turmas.map((t) => t.id);
      s.alunos = s.alunos.filter((a) => !ids.includes(a.turmaId));
      s.turmas = s.turmas.filter((t) => t.escolaId !== e.id);
      s.escolas = s.escolas.filter((x) => x.id !== e.id);
    });
    fecharModal();
    toast('Escola excluída');
  },
  'nova-turma': (el) => modalTurma(el.dataset.escola),
  'excluir-turma': async (el) => {
    const t = store.turma(el.dataset.id);
    if (!(await confirmar(`Excluir a turma "${t.nome}" e os alunos dela?`, 'Excluir', true))) return;
    store.mudar((s) => {
      s.alunos = s.alunos.filter((a) => a.turmaId !== t.id);
      s.turmas = s.turmas.filter((x) => x.id !== t.id);
    });
    location.hash = '#/turmas';
    toast('Turma excluída');
  },
  ciclo: (el) => {
    ui.ciclo[el.dataset.turma] = Number(el.dataset.i);
    render();
  },
  passadas: (el) => {
    ui.passadas[el.dataset.turma] = !ui.passadas[el.dataset.turma];
    render();
  },
  'novo-aluno': (el) => modalAluno(null, el.dataset.turma),
  'varios-alunos': (el) => modalVariosAlunos(store.turma(el.dataset.turma)),
  'editar-aluno': (el) => modalAluno(store.aluno(el.dataset.id)),
  'excluir-aluno': async (el) => {
    const a = store.aluno(el.dataset.id);
    if (!(await confirmar(`Excluir ${a.nome}?`, 'Excluir', true))) return;
    store.mudar((s) => (s.alunos = s.alunos.filter((x) => x.id !== a.id)));
  },
  'promover-um': (el) => {
    let novo = '';
    store.mudar(() => {
      const a = store.aluno(el.dataset.id);
      subirGraduacao(a);
      novo = a.nivel === 10 ? `${a.dan}º Dan` : 'Faixa atualizada';
    });
    fecharModal();
    toast(`Parabéns! ${novo}`);
  },
  promover: (el) => modalPromover(store.turma(el.dataset.turma)),
  'novo-foco': (el) => modalFoco(store.turma(el.dataset.turma)),
  'criar-foco-sug': (el) => modalFoco(store.turma(el.dataset.turma), { nivel: Number(el.dataset.nivel), cat: el.dataset.cat }),
  'remover-foco': (el) => {
    store.mudar(() => {
      const t = store.turma(el.dataset.turma);
      t.focos = t.focos.filter((f) => f.id !== el.dataset.id);
    });
    toast('Foco removido. Cronograma reorganizado.');
  },
  'trocar-cat': (el) => modalTrocarCat(store.turma(el.dataset.turma), el.dataset.data),
  'set-cat': (el) => {
    store.mudar(() => {
      store.turma(el.dataset.turma).overrides[el.dataset.data] = { cat: el.dataset.cat };
    });
    fecharModal();
    toast(`Fechado: ${CATEGORIAS[el.dataset.cat].nomeLongo}. O resto se reorganizou.`);
  },
  auto: (el) => {
    store.mudar(() => delete store.turma(el.dataset.turma).overrides[el.dataset.data]);
    fecharModal();
    toast('Voltou ao automático');
  },
  'outra-aula': (el) => modalOutraAula(store.turma(el.dataset.turma), el.dataset.data, el.dataset.cat),
  'set-aula': (el) => {
    store.mudar(() => {
      const t = store.turma(el.dataset.turma);
      const ov = (t.overrides[el.dataset.data] ||= {});
      ov.aulaId = el.dataset.id;
      const ses = P.sessaoEm(t, el.dataset.data);
      if (!ov.cat && !ov.divisao && ses?.partes?.length === 1) ov.cat = el.dataset.cat;
    });
    fecharModal();
    toast('Aula trocada');
  },
  registrar: (el) => modalRegistrar(store.turma(el.dataset.turma), el.dataset.data),
  'reg-status': (el) => {
    store.mudar(() => {
      const t = store.turma(el.dataset.turma);
      garantirRegistro(t, el.dataset.data, el.dataset.v).status = el.dataset.v;
    });
    fecharModal();
    toast(el.dataset.v === 'nao_teve' ? 'Marcado: não teve aula. O cronograma se ajustou.' : 'Aula registrada');
  },
  'cancelar-aula': (el) => {
    store.mudar(() => {
      const t = store.turma(el.dataset.turma);
      t.registros[el.dataset.data] = { status: 'nao_teve', partes: [] };
      delete t.overrides[el.dataset.data];
    });
    toast('Aula cancelada. O cronograma se ajustou.');
  },
  'reg-outra': (el) => modalOutraCoisa(store.turma(el.dataset.turma), el.dataset.data),
  'reg-limpar': (el) => {
    store.mudar(() => delete store.turma(el.dataset.turma).registros[el.dataset.data]);
    fecharModal();
    toast('Registro apagado');
  },
  chamada: (el) => modalChamada(store.turma(el.dataset.turma), el.dataset.data),
  'marcar-todos': (el) => {
    el.closest('form').querySelectorAll('input[name="p[]"]').forEach((c) => (c.checked = el.dataset.v === '1'));
  },
  avaliar: (el) => modalAvaliar(store.turma(el.dataset.turma), el.dataset.data),
  'filtro-bib': (el) => {
    ui.filtroBib = el.dataset.k;
    document.querySelectorAll('.filtro').forEach((b) => b.classList.toggle('on', b === el));
    const l = document.getElementById('lista-bib');
    l.innerHTML = listaBiblioteca();
    [...l.children].forEach((c, i) => c.style.setProperty('--i', Math.min(i, 14)));
    l.classList.remove('reanimar');
    void l.offsetWidth;
    l.classList.add('reanimar');
  },
  'excluir-aula': async (el) => {
    if (!(await confirmar('Excluir esta aula?', 'Excluir', true))) return;
    store.mudar((s) => (s.aulasCustom = s.aulasCustom.filter((a) => a.id !== el.dataset.id)));
    location.hash = '#/biblioteca';
  },
  'ocultar-aula': (el) => {
    store.mudar((s) => {
      const l = (s.config.aulasOcultas ||= []);
      const i = l.indexOf(el.dataset.id);
      if (i >= 0) l.splice(i, 1);
      else l.push(el.dataset.id);
    });
  },
  'editar-exame': (el) => modalExame(el.dataset.id ? store.get().exames.find((e) => e.id === el.dataset.id) : null),
  'excluir-exame': async (el) => {
    if (!(await confirmar('Excluir este exame? Os cronogramas vão se reorganizar.', 'Excluir', true))) return;
    store.mudar((s) => (s.exames = s.exames.filter((e) => e.id !== el.dataset.id)));
  },
  'editar-folga': (el) => modalFolga(el.dataset.id ? store.get().folgas.find((f) => f.id === el.dataset.id) : null),
  'excluir-folga': (el) => {
    store.mudar((s) => (s.folgas = s.folgas.filter((f) => f.id !== el.dataset.id)));
    fecharModal();
  },
  'timer-preset': (el) => {
    ui.timerCfg = timer.PRESETS.find((p) => p.id === el.dataset.id);
    timer.timerSaiu();
    render();
  },
  'timer-play': () => timer.timerPlay(),
  'timer-reset': () => timer.timerReset(),
  exportar: async () => {
    const nome = `backup-jumbi-${hoje()}.json`;
    const cap = window.Capacitor;
    if (cap?.isNativePlatform?.()) {
      // No APK o WebView não baixa arquivos: grava no app e abre o "compartilhar" do Android (Drive, WhatsApp, e-mail...)
      try {
        const { uri } = await cap.nativePromise('Filesystem', 'writeFile', { path: nome, data: store.exportar(), directory: 'CACHE', encoding: 'utf8' });
        await cap.nativePromise('Share', 'share', { title: 'Backup do Jumbi', files: [uri], dialogTitle: 'Guardar o backup em...' });
      } catch (err) {
        if (!/cancel/i.test(String(err?.message || err))) toast('Não consegui gerar o backup: ' + (err?.message || err));
      }
      return;
    }
    const blob = new Blob([store.exportar()], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = nome;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 2000);
    toast('Backup salvo na pasta de downloads');
  },
  'apagar-tudo': async () => {
    if (!(await confirmar('Apagar TODOS os dados deste celular (escolas, turmas, alunos, registros)? Faça um backup antes.', 'Apagar tudo', true))) return;
    store.apagarTudo();
    location.hash = '#/';
  },
};

// ======================= FORMULÁRIOS =======================

const FORMS = {
  diario: (f, d) => {
    const usar = (d.usar || []).map(Number);
    const marcas = usar.map((i) => ({ id: d['al_' + i], tipo: d['tp_' + i], cat: d['cat_' + i] })).filter((x) => x.id && x.cat);
    store.mudar(() => {
      const t = store.turma(f.dataset.turma);
      const reg = garantirRegistro(t, f.dataset.data);
      reg.diario = (d.texto || '').trim();
      reg.notas ||= {};
      for (const m of marcas) {
        const n = (reg.notas[m.id] ||= { dif: [], dst: [] });
        n[m.tipo] ||= [];
        if (!n[m.tipo].includes(m.cat)) n[m.tipo].push(m.cat);
      }
    });
    fecharModal();
    toast(marcas.length ? `Diário salvo · ${plural(marcas.length, 'anotação', 'anotações')} nos alunos` : 'Diário salvo');
  },
  escola: (f, d) => {
    store.mudar((s) => {
      if (f.dataset.id) store.escola(f.dataset.id).nome = d.nome.trim();
      else s.escolas.push({ id: store.uid(), nome: d.nome.trim() });
    });
    fecharModal();
    if (!f.dataset.id) {
      const s = store.get();
      toast('Escola criada! Agora crie uma turma.');
      modalTurma(s.escolas[s.escolas.length - 1].id);
    }
  },
  turma: (f, d) => {
    const dados = {
      nome: d.nome.trim(),
      escolaId: d.escolaId,
      dias: (d.dias || []).map(Number),
      horario: d.horario || '',
      duracao: Number(d.duracao) || 60,
      publico: d.publico || 'misto',
      inicio: d.inicio || hoje(),
    };
    let id = f.dataset.id;
    store.mudar((s) => {
      if (id) Object.assign(store.turma(id), dados);
      else {
        id = store.uid();
        s.turmas.push({ id, ...dados, overrides: {}, registros: {}, focos: [], criadoEm: new Date().toISOString(), consolidadoAte: hoje() });
      }
    });
    fecharModal();
    toast(f.dataset.id ? 'Turma salva. Cronograma atualizado.' : 'Turma criada! Agora adicione os alunos.');
    location.hash = `#/turma/${id}?aba=${f.dataset.id ? 'cronograma' : 'alunos'}`;
  },
  ajudante: (f, d) => {
    const nivel = Number(d.nivel);
    store.mudar((s) => {
      let x = f.dataset.id ? s.ajudantes.find((y) => y.id === f.dataset.id) : null;
      if (!x) {
        x = { id: store.uid(), criadoEm: hoje() };
        s.ajudantes.push(x);
      }
      x.nome = d.nome.trim();
      x.nivel = nivel;
      x.dan = nivel === 10 ? Math.max(1, Math.min(DAN_MAX, Number(d.dan) || 1)) : undefined;
      x.papel = d.papel || 'outro';
      x.obs = (d.obs || '').trim();
    });
    fecharModal();
    toast('Ajudante salvo');
  },
  'aj-aula': (f, d) => {
    store.mudar(() => salvarAjudantesDaAula(store.turma(f.dataset.turma), f.dataset.data, d.aj));
    fecharModal();
    toast(d.aj?.length ? 'Ajudantes marcados nesta aula.' : 'Aula sem ajudante.');
  },
  aluno: (f, d) => {
    const nivel = Number(d.nivel);
    store.mudar((s) => {
      let a = f.dataset.id ? store.aluno(f.dataset.id) : null;
      if (!a) {
        a = { id: store.uid(), check: {}, historico: [], atencao: [], criadoEm: hoje() };
        s.alunos.push(a);
      }
      const trocouFaixa = a.nivel !== undefined && a.nivel !== nivel;
      if (trocouFaixa) a.check = {};
      a.nome = d.nome.trim();
      a.nivel = nivel;
      a.dan = nivel === 10 ? Math.max(1, Math.min(DAN_MAX, Number(d.dan) || 1)) : undefined;
      a.turmaId = d.turmaId || f.dataset.turma;
      a.nascimento = d.nascimento || '';
      a.porte = Number(d.porte) || undefined;
      a.obs = d.obs || '';
      if (d.status && d.status !== (a.status || 'ativo')) {
        a.status = d.status;
        a.statusDesde = hoje();
      }
      if (!trocouFaixa) for (const [k, v] of Object.entries(d)) if (k.startsWith('ck_')) a.check[k.slice(3)] = Number(v);
      if (f.querySelector('[name=rest_texto]')) {
        const texto = (d.rest_texto || '').trim();
        const evitar = d.rest_evitar || [];
        if (texto || evitar.length) a.restricao = { texto, evitar, ate: d.rest_ate || '', desde: a.restricao?.desde || hoje() };
        else delete a.restricao;
      }
    });
    fecharModal();
    toast('Aluno salvo');
  },
  varios: (f, d) => {
    const nomes = d.nomes.split('\n').map((x) => x.trim()).filter(Boolean);
    store.mudar((s) => nomes.forEach((nome) => s.alunos.push({ id: store.uid(), nome, nivel: Number(d.nivel), turmaId: f.dataset.turma, check: {}, historico: [], atencao: [], criadoEm: hoje() })));
    fecharModal();
    toast(plural(nomes.length, 'aluno adicionado', 'alunos adicionados'));
  },
  promover: (f, d) => {
    const ids = d.p || [];
    store.mudar(() => ids.forEach((id) => subirGraduacao(store.aluno(id))));
    fecharModal();
    toast(`${plural(ids.length, 'aluno promovido', 'alunos promovidos')}. Parabéns!`);
  },
  foco: (f, d) => {
    const niveis = (d.niveis || []).map(Number);
    if (!niveis.length) return toast('Escolha pelo menos uma faixa.');
    store.mudar(() => store.turma(f.dataset.turma).focos.push({ id: store.uid(), niveis, cat: d.cat || 'tecnica', intensidade: d.intensidade, ate: d.ate || null, desde: hoje() }));
    fecharModal();
    toast('Foco criado. Cronograma reorganizado.');
  },
  dividir: (f, d) => {
    const niveis = (d.niveis || []).map(Number);
    if (!niveis.length) return toast('Escolha as faixas.');
    store.mudar(() => {
      store.turma(f.dataset.turma).overrides[f.dataset.data] = { divisao: [{ niveis, cat: d.cat }], ...(d.catResto ? { cat: d.catResto } : {}) };
    });
    fecharModal();
    toast('Turma dividida nesta aula');
  },
  'reg-outra': (f, d) => {
    store.mudar((s) => {
      const t = store.turma(f.dataset.turma);
      const niveis = [...new Set(store.alunosAtivos(t.id).map((a) => a.nivel))].sort((a, b) => a - b);
      const antigo = t.registros[f.dataset.data];
      t.registros[f.dataset.data] = { ...(antigo || {}), status: 'feita', texto: d.texto, partes: [{ niveis, cat: d.cat, aulaId: null, texto: d.texto }] };
      delete t.overrides[f.dataset.data];
      s.aprendido = aprender(s.aprendido, d.texto, d.cat);
    });
    fecharModal();
    toast('Registrado! O cronograma levou isso em conta.');
  },
  chamada: (f, d) => {
    const t = store.turma(f.dataset.turma);
    const presentes = d.p || [];
    const voltaram = [];
    store.mudar(() => {
      const reg = garantirRegistro(t, f.dataset.data);
      reg.presentes = presentes;
      const notas = {};
      for (const [k, v] of Object.entries(d)) {
        const m = /^(dif|dst)_(.+)$/.exec(k);
        if (m) (notas[m[2]] ||= {})[m[1]] = v;
      }
      reg.notas = notas;
      if (store.get().ajudantes.length) salvarAjudantesDaAula(t, f.dataset.data, d.aj);
      for (const id of presentes) {
        const a = store.aluno(id);
        if (a?.status === 'afastado') {
          a.status = 'ativo';
          a.statusDesde = f.dataset.data;
          voltaram.push(a.nome);
        }
      }
    });
    for (const id of presentes) {
      const a = store.aluno(id);
      if (a && !voltaram.includes(a.nome) && perguntas.planoDeVolta(a, f.dataset.data)) voltaram.push(a.nome);
    }
    const lista = perguntas.perguntasDaTurma(t).slice(0, 3);
    if (lista.length) modalPerguntas(lista, `Chamada salva. ${lista.length === 1 ? 'Uma pergunta' : 'Umas perguntas'} sobre a turma:`);
    else fecharModal();
    toast(voltaram.length ? `De volta aos treinos: ${voltaram.join(', ')}! O plano de volta está na aula.` : `Chamada salva: ${plural(presentes.length, 'presente', 'presentes')}`);
  },
  avaliar: (f, d) => {
    store.mudar(() => {
      const r = garantirRegistro(store.turma(f.dataset.turma), f.dataset.data);
      r.avaliacao = {};
      for (const [k, v] of Object.entries(d)) if (k.startsWith('n_')) r.avaliacao[k.slice(2)] = Number(v);
    });
    fecharModal();
    toast('Obrigado! O app vai usar isso nas próximas aulas.');
  },
  aula: (f, d) => {
    if (!d.cat) return toast('Escolha a categoria da aula.');
    const id = f.dataset.id || 'minha-' + store.uid();
    store.mudar((s) => {
      const nova = {
        id, custom: true, cat: d.cat, titulo: d.titulo.trim(), descricao: d.descricao || '',
        resumo: (d.descricao || '').split('\n')[0].slice(0, 140),
        principal: (d.principal || '').split('\n').map((x) => x.trim()).filter(Boolean),
        material: d.material || '', publico: d.publico || [], niveis: [], aquecimento: [], calma: [], dicas: [],
      };
      if (!nova.principal.length && d.descricao) nova.principal = [d.descricao];
      const i = s.aulasCustom.findIndex((a) => a.id === id);
      if (i >= 0) s.aulasCustom[i] = nova;
      else s.aulasCustom.push(nova);
      s.aprendido = aprender(s.aprendido, d.titulo + ' ' + (d.descricao || ''), d.cat);
    });
    toast('Aula salva. Ela já entra no cronograma.');
    location.hash = `#/biblioteca/${encodeURIComponent(id)}`;
  },
  exame: (f, d) => {
    store.mudar((s) => {
      const dados = { nome: d.nome.trim(), data: d.data, provisoria: !!d.provisoria };
      if (f.dataset.id) Object.assign(s.exames.find((e) => e.id === f.dataset.id), dados);
      else s.exames.push({ id: store.uid(), ...dados });
    });
    fecharModal();
    toast('Exame salvo. Cronogramas atualizados.');
  },
  folga: (f, d) => {
    store.mudar((s) => {
      const dados = { motivo: d.motivo.trim(), de: d.de, ate: d.ate && d.ate >= d.de ? d.ate : d.de, escolaId: d.escolaId || null, provisoria: !!d.provisoria };
      if (f.dataset.id) Object.assign(s.folgas.find((x) => x.id === f.dataset.id), dados);
      else s.folgas.push({ id: store.uid(), ...dados });
    });
    fecharModal();
    toast('Salvo. Cronogramas atualizados.');
  },
  'timer-cfg': () => {},
};

// ======================= EVENTOS =======================

document.addEventListener('click', (e) => {
  const el = e.target.closest('[data-act]');
  if (!el || el.disabled) return;
  if (el.matches('input[type=checkbox]')) return;
  const fn = ACOES[el.dataset.act];
  if (fn) {
    e.preventDefault();
    fn(el, e);
  }
});

document.addEventListener('change', (e) => {
  const el = e.target;
  if (el.matches('input[type=checkbox][data-act="cfg-toggle"]')) {
    store.mudar((s) => (s.config[el.dataset.k] = el.checked));
    toast('Cronogramas atualizados');
  }
  if (el.matches('select[data-act-change="nivel-aluno"]')) {
    const form = el.closest('form');
    const campo = form.querySelector('.campo-dan');
    if (campo) campo.hidden = el.value !== '10';
    const mc = form.closest('.modal')?.querySelector('.mc-faixa');
    if (mc) mc.outerHTML = faixaSvg(Number(el.value), { cls: 'mc-faixa' });
  }
  if (el.matches('input[name="cat"]') && el.closest('form[data-form="aula"]')) el.closest('form').dataset.catManual = '1';
  if (el.id === 'arquivo-import' && el.files?.[0]) {
    const leitor = new FileReader();
    leitor.onload = async () => {
      if (!(await confirmar('Restaurar este backup? Os dados atuais deste celular serão substituídos.', 'Restaurar', true))) return;
      try {
        store.importar(leitor.result);
        toast('Backup restaurado');
        location.hash = '#/';
      } catch (err) {
        toast(err.message || 'Arquivo inválido');
      }
    };
    leitor.readAsText(el.files[0]);
  }
  if (el.closest('[data-form="timer-cfg"]')) timer.timerReset();
});

document.addEventListener('input', (e) => {
  const el = e.target;
  if (el.matches('[data-classificar]')) atualizarClassificacao(el);
  if (el.matches('input[name="titulo"]') && el.closest('form[data-form="aula"]')) {
    const ta = el.closest('form').querySelector('[data-classificar]');
    if (ta) atualizarClassificacao(ta);
  }
  if (el.matches('[data-classificar-reg]')) {
    const box = document.getElementById('classif-reg');
    const r = el.value.trim() ? classificar(el.value, store.get().aprendido) : null;
    if (box) pintarClassif(box, r, 'Escreva que eu identifico a categoria.');
    const form = el.closest('form');
    if (r?.cat && !form.dataset.catManual) {
      const radio = form.querySelector(`input[name="cat"][value="${r.cat}"]`);
      if (radio) radio.checked = true;
    }
  }
  if (el.matches('input[name="cat"]')) el.closest('form').dataset.catManual = '1';
  if (el.matches('[data-busca="bib"]')) {
    ui.buscaBib = el.value;
    document.getElementById('lista-bib').innerHTML = listaBiblioteca();
  }
  if (el.matches('[data-busca="dic"]')) {
    ui.buscaDic = el.value;
    document.getElementById('lista-dic').innerHTML = listaDicionario();
  }
});

document.addEventListener('submit', (e) => {
  const f = e.target.closest('form[data-form]');
  if (!f) return;
  e.preventDefault();
  FORMS[f.dataset.form]?.(f, dadosDoForm(f));
});

document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') fecharModal();
});

window.addEventListener('hashchange', () => {
  const nova = rota();
  if (pilha.length >= 2 && pilha[pilha.length - 2] === nova) {
    pilha.pop();
    pilha.voltou = true;
  } else {
    pilha.push(nova);
    pilha.voltou = false;
  }
  fecharModal();
  render();
});

window.addEventListener('beforeinstallprompt', (e) => {
  e.preventDefault();
  instalar = e;
  render();
});

// ======================= INÍCIO DO APP =======================

store.carregar();
P.consolidar();
store.aoMudar(() => render());
pilha.push(rota());
render();
document.body.classList.add('pronto');

// Aula de hoje: destaca o bloco que está acontecendo agora
function marcarAgora() {
  const d = new Date();
  const m = d.getHours() * 60 + d.getMinutes();
  document.querySelectorAll('.bl[data-de]').forEach((el) => el.classList.toggle('agora', m >= Number(el.dataset.de) && m < Number(el.dataset.ate)));
}
setInterval(marcarAgora, 30000);
new MutationObserver(marcarAgora).observe(elConteudo, { childList: true });

// Recados do administrador: ao abrir e ao voltar para o app (no máximo a cada 3 horas)
setTimeout(() => buscarRecados(), 1500);
document.addEventListener('visibilitychange', () => { if (!document.hidden) buscarRecados(); });

// APK: procura versão nova ao abrir e ao voltar para o app (no máximo a cada 6 horas)
if (atualizacao.noApk()) {
  setTimeout(procurarVersao, 2500);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) procurarVersao(); });
}

// No computador de desenvolvimento (localhost) o service worker só liga com ?sw=1, para não guardar versão velha.
// No APK (Capacitor) o endereço também é localhost, e lá ele não é necessário.
const local = ['localhost', '127.0.0.1'].includes(location.hostname) && !location.search.includes('sw=1');
if ('serviceWorker' in navigator && location.protocol !== 'file:' && !local) {
  navigator.serviceWorker.register('./sw.js').catch((err) => console.warn('SW', err));
}
