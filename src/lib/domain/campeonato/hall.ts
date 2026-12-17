// Hall da fama (pedido do operador em 17/12/2026): campeões de cada edição e os
// números de cada jogador somados entre as edições. Os elencos de cada edição são
// cadastros separados, então o jogador é reconhecido pelo nome (sem acento/caixa).

import { podio } from './chaveamento';
import { nomeDoJogador } from './nomes';
import { artilharia, assistencias } from './rankings';
import type { Campeonato, Equipe, Premio } from './tipos';

export interface CampeaoDaEdicao {
  edicaoId: number;
  slug: string;
  nome: string;
  campeao: Equipe;
  vice?: Equipe;
  premios: Premio[];
}

export interface JogadorDoHall {
  chave: string;
  /** Nome como aparece na edição mais recente em que jogou. */
  nome: string;
  titulos: number;
  gols: number;
  assistencias: number;
  edicoes: number;
}

export interface HallDaFama {
  campeoes: CampeaoDaEdicao[];
  jogadores: JogadorDoHall[];
}

export function chaveDeNome(nome: string): string {
  return nome
    .normalize('NFD')
    .replace(/\p{M}/gu, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
}

/** Edições da mais recente para a mais antiga (a ordem de `ordenarEdicoes`). */
export function montarHallDaFama(edicoes: readonly Campeonato[]): HallDaFama {
  const campeoes: CampeaoDaEdicao[] = [];
  const porChave = new Map<string, JogadorDoHall & { vistas: Set<number> }>();
  const registro = (nome: string, edicaoId: number, chaveFixa?: string) => {
    const chave = chaveFixa ?? chaveDeNome(nome);
    if (!chave) return undefined;
    let j = porChave.get(chave);
    if (!j) {
      j = { chave, nome, titulos: 0, gols: 0, assistencias: 0, edicoes: 0, vistas: new Set() };
      porChave.set(chave, j);
    }
    if (!j.vistas.has(edicaoId)) {
      j.vistas.add(edicaoId);
      j.edicoes += 1;
    }
    return j;
  };

  for (const c of edicoes) {
    const ids = podio(c) ?? (c.historico?.podio?.primeiro ? c.historico.podio : null);
    const campeao = ids?.primeiro ? c.equipes.find((e) => e.id === ids.primeiro) : undefined;
    if (campeao) {
      campeoes.push({
        edicaoId: c.id,
        slug: c.slug,
        nome: [c.nome, c.edicao && !c.nome.includes(c.edicao) ? c.edicao : ''].filter(Boolean).join(' '),
        campeao,
        vice: ids?.segundo ? c.equipes.find((e) => e.id === ids.segundo) : undefined,
        premios: c.premios ?? [],
      });
    }

    // Edição que ainda não começou (nenhum jogo saiu de "agendada") não conta: o
    // elenco inscrito ainda não disputou nada (ajuste de 17/12/2026).
    if (c.status !== 'encerrado' && !c.partidas.some((p) => p.status !== 'agendada')) continue;

    // Xarás na mesma edição (dois "RAFAEL" em times diferentes) são pessoas diferentes:
    // cada um ganha a sigla do time no nome e uma chave própria (ajuste de 17/12/2026).
    const sigla = new Map(c.equipes.map((e) => [e.id, e.sigla]));
    const repeticoes = new Map<string, number>();
    for (const j of c.jogadores) {
      const k = chaveDeNome(nomeDoJogador(j));
      repeticoes.set(k, (repeticoes.get(k) ?? 0) + 1);
    }
    const doJogador = new Map<string, JogadorDoHall & { vistas: Set<number> }>();
    for (const j of c.jogadores) {
      const nome = nomeDoJogador(j);
      const k = chaveDeNome(nome);
      const xara = (repeticoes.get(k) ?? 0) > 1;
      const s = sigla.get(j.equipeId) ?? '';
      const h = xara ? registro(`${nome} (${s})`, c.id, `${k} ${chaveDeNome(s)}`) : registro(nome, c.id);
      if (!h) continue;
      doJogador.set(j.id, h);
      if (campeao && j.equipeId === campeao.id) h.titulos += 1;
    }
    // Gols e assistências: das súmulas (pelo jogador); sem súmulas, do ranking lançado à mão da edição antiga (pelo nome).
    const temSumula = c.partidas.some((p) => p.eventos.length > 0);
    const gols = temSumula
      ? artilharia(c.partidas).map((i) => ({ h: doJogador.get(i.jogadorId), valor: i.valor }))
      : (c.historico?.artilharia ?? []).map((l) => ({ h: registro(l.jogador, c.id), valor: l.valor }));
    const assist = temSumula
      ? assistencias(c.partidas).map((i) => ({ h: doJogador.get(i.jogadorId), valor: i.valor }))
      : (c.historico?.assistencias ?? []).map((l) => ({ h: registro(l.jogador, c.id), valor: l.valor }));
    for (const g of gols) if (g.h) g.h.gols += g.valor;
    for (const a of assist) if (a.h) a.h.assistencias += a.valor;
  }

  const jogadores = [...porChave.values()].map(({ vistas: _vistas, ...j }) => j);
  return { campeoes, jogadores };
}

/** Os `n` primeiros por um campo, sem quem tem zero; empate desempata pelo nome. */
export function topDoHall(jogadores: readonly JogadorDoHall[], campo: 'gols' | 'assistencias' | 'titulos', n = 10): JogadorDoHall[] {
  return jogadores
    .filter((j) => j[campo] > 0)
    .sort((a, b) => b[campo] - a[campo] || a.nome.localeCompare(b.nome, 'pt-BR'))
    .slice(0, n);
}
