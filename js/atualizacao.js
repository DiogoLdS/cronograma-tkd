// Aviso de versão nova do APK.
// O APK leva dentro um versao.json com o número do build (gravado pelo GitHub Actions).
// O release "apk" no GitHub tem no título "versão 1.N" e nas notas a linha "Novidade: ...".
// Se o número do release for maior que o do APK instalado, o app avisa e oferece o download.

const API = 'https://api.github.com/repos/DiogoLdS/cronograma-tkd/releases/tags/apk';
export const LINK_APK = 'https://github.com/DiogoLdS/cronograma-tkd/releases/download/apk/CronogramaTKD.apk';
const CHAVE = 'tkd-atualizacao';
const INTERVALO = 6 * 60 * 60 * 1000; // procura no máximo a cada 6 horas

export const noApk = () => !!window.Capacitor?.isNativePlatform?.();

function ler() {
  try { return JSON.parse(localStorage.getItem(CHAVE)) || {}; } catch { return {}; }
}
function gravar(d) {
  try { localStorage.setItem(CHAVE, JSON.stringify(d)); } catch { /* sem espaço: tudo bem */ }
}

let local = 0;
export async function versaoLocal() {
  if (local) return local;
  try {
    const r = await fetch('versao.json', { cache: 'no-store' });
    if (r.ok) local = Number((await r.json()).build) || 0;
  } catch { /* sem o arquivo: versão desconhecida */ }
  return local;
}

async function buscarRemota() {
  const ctl = new AbortController();
  const t = setTimeout(() => ctl.abort(), 8000);
  try {
    const r = await fetch(API, { headers: { Accept: 'application/vnd.github+json' }, signal: ctl.signal, cache: 'no-store' });
    if (!r.ok) throw new Error('GitHub respondeu ' + r.status);
    const rel = await r.json();
    const build = Number(/vers[aã]o\s*1\.(\d+)/i.exec(rel.name || '')?.[1]) || 0;
    const novidade = /^Novidade:\s*(.+)$/im.exec(rel.body || '')?.[1]?.trim() || '';
    return { build, novidade };
  } finally {
    clearTimeout(t);
  }
}

// Devolve { local, remota, novidade, nova } ou null se não for o APK / não deu para saber.
// forcar = ignora o intervalo de 6 horas (botão "Procurar atualização"); nesse caso erros sobem.
export async function verificar({ forcar = false } = {}) {
  if (!noApk()) return null;
  const vl = await versaoLocal();
  if (!vl) return null;
  const d = ler();
  let rem = d.remota;
  if (forcar || !rem || !d.checado || Date.now() - d.checado > INTERVALO) {
    try {
      rem = await buscarRemota();
      gravar({ ...ler(), checado: Date.now(), remota: rem });
    } catch (err) {
      if (forcar) throw err;
      if (!rem) return null;
    }
  }
  return { local: vl, remota: rem.build, novidade: rem.novidade, nova: rem.build > vl };
}

export const adiada = () => ler().adiada || 0;
export function adiar(build) {
  gravar({ ...ler(), adiada: build });
}
