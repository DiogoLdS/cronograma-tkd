// Duplas justas para a luta: parecidas em porte, idade e faixa,
// e sem repetir quem lutou junto nas últimas aulas.

const chave = (a, b) => (a < b ? a + '|' + b : b + '|' + a);

function idade(a, hojeStr) {
  if (!a.nascimento) return null;
  const n = new Date(a.nascimento + 'T12:00:00');
  const h = new Date(hojeStr + 'T12:00:00');
  return (h - n) / (365.25 * 86400000);
}

// gerador previsível a partir de um número (para "sortear de novo" dar outro resultado)
function sorteio(seed) {
  let x = (seed * 2654435761) >>> 0 || 1;
  return () => {
    x ^= x << 13;
    x ^= x >>> 17;
    x ^= x << 5;
    return ((x >>> 0) % 10000) / 10000;
  };
}

// Quem lutou com quem nas últimas aulas: par -> peso (mais recente pesa mais)
export function paresRecentes(turma, ateData) {
  const mapa = new Map();
  const datas = Object.keys(turma.duplas || {}).filter((d) => d <= ateData).sort().reverse().slice(0, 6);
  datas.forEach((d, i) => {
    const peso = i === 0 ? 3 : i < 3 ? 2 : 1;
    for (const par of turma.duplas[d]) {
      for (let x = 0; x < par.length; x++) for (let y = x + 1; y < par.length; y++) {
        const k = chave(par[x], par[y]);
        mapa.set(k, Math.max(mapa.get(k) || 0, peso));
      }
    }
  });
  return mapa;
}

export function montarDuplas(alunos, { recentes = new Map(), hojeStr, semente = 1 } = {}) {
  if (alunos.length < 2) return { pares: [], sobra: alunos };
  const rnd = sorteio(semente);
  const memo = new Map();
  const idades = new Map(alunos.map((a) => [a.id, idade(a, hojeStr)]));
  const custo = (a, b) => {
    const k = chave(a.id, b.id);
    if (memo.has(k)) return memo.get(k);
    let c = Math.abs(a.nivel - b.nivel) * 3;
    c += a.porte && b.porte ? Math.abs(a.porte - b.porte) * 5 : 1.5;
    const ia = idades.get(a.id);
    const ib = idades.get(b.id);
    if (ia != null && ib != null) c += Math.min(8, Math.abs(ia - ib) * 1.3);
    c += (recentes.get(k) || 0) * 2;
    c += rnd() * 1.6;
    memo.set(k, c);
    return c;
  };

  // primeiro quem tem menos opções boas; depois tenta trocar parceiros para melhorar o total
  const resto = new Set(alunos);
  const pares = [];
  while (resto.size > 1) {
    let pior = null;
    let piorMin = -1;
    for (const x of resto) {
      let m = Infinity;
      for (const y of resto) if (y !== x) m = Math.min(m, custo(x, y));
      if (m > piorMin) {
        piorMin = m;
        pior = x;
      }
    }
    let melhor = null;
    let mc = Infinity;
    for (const y of resto) if (y !== pior && custo(pior, y) < mc) {
      mc = custo(pior, y);
      melhor = y;
    }
    pares.push([pior, melhor]);
    resto.delete(pior);
    resto.delete(melhor);
  }
  for (let volta = 0, mudou = true; mudou && volta < 40; volta++) {
    mudou = false;
    for (let i = 0; i < pares.length; i++) for (let j = i + 1; j < pares.length; j++) {
      const [a, b] = pares[i];
      const [c, d] = pares[j];
      const atual = custo(a, b) + custo(c, d);
      if (custo(a, c) + custo(b, d) < atual - 0.01) {
        pares[i] = [a, c];
        pares[j] = [b, d];
        mudou = true;
      } else if (custo(a, d) + custo(b, c) < atual - 0.01) {
        pares[i] = [a, d];
        pares[j] = [c, b];
        mudou = true;
      }
    }
  }
  // número ímpar: quem sobra entra no trio onde fica mais parecido
  const sobra = [...resto];
  if (sobra.length && pares.length) {
    const x = sobra[0];
    let k = 0;
    let mc = Infinity;
    pares.forEach((p, i) => {
      const c = custo(x, p[0]) + custo(x, p[1]);
      if (c < mc) {
        mc = c;
        k = i;
      }
    });
    pares[k].push(x);
  }
  return {
    pares: pares.map((p) => ({ alunos: p, motivos: motivos(p, recentes, idades), semContato: p.some((a) => a.nivel <= 2) })),
    sobra: [],
  };
}

function motivos(p, recentes, idades) {
  const out = [];
  const niveis = p.map((a) => a.nivel);
  const dif = Math.max(...niveis) - Math.min(...niveis);
  out.push(dif === 0 ? 'mesma faixa' : dif === 1 ? '1 faixa de diferença' : `${dif} faixas de diferença`);
  if (p.every((a) => a.porte) && new Set(p.map((a) => a.porte)).size === 1) out.push('mesmo porte');
  const ids = p.map((a) => idades.get(a.id));
  if (ids.every((x) => x != null)) {
    const d = Math.max(...ids) - Math.min(...ids);
    out.push(d < 1 ? 'mesma idade' : `${Math.round(d)} ${Math.round(d) === 1 ? 'ano' : 'anos'} de diferença`);
  }
  if (p.length === 2 && recentes.get(chave(p[0].id, p[1].id))) out.push('já lutaram há pouco');
  return out;
}

export const PORTES = { 1: 'Pequeno', 2: 'Médio', 3: 'Grande' };
