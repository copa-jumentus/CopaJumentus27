// Tela de cada equipe (pedido do operador em 14/12/2026: "uma tela exclusiva de cada
// time, com os jogos desse time, as estatísticas individuais"). Tudo calculado das
// partidas e da súmula, nada gravado.

import { calcularClassificacao, vencedor } from './classificacao';
import { artilharia, assistencias, cartoes, goleiros, penalidades } from './rankings';
import { ordenarPartidas } from './suspensoes';
import type { Campeonato, Equipe, Partida } from './tipos';

export type Resultado = 'V' | 'E' | 'D';

export interface CampanhaEquipe {
  jogos: number;
  vitorias: number;
  empates: number;
  derrotas: number;
  golsPro: number;
  golsContra: number;
  saldo: number;
  /** Aproveitamento em % (0 a 100), pela pontuação do campeonato. */
  aproveitamento: number;
  /** Resultado de cada jogo encerrado, do mais antigo ao mais recente. */
  sequencia: Resultado[];
}

export interface EstatisticaJogador {
  jogadorId: string;
  gols: number;
  assistencias: number;
  amarelos: number;
  vermelhos: number;
  penaltisConvertidos: number;
  penaltisPerdidos: number;
  /** Só goleiro com jogo encerrado. */
  goleiro?: { jogos: number; golsSofridos: number; semSofrerGol: number; defesas: number };
}

export interface PosicaoNoGrupo {
  faseNome: string;
  grupoNome: string;
  posicao: number;
  pontos: number;
  total: number;
}

export interface ResumoEquipe {
  equipe: Equipe;
  partidas: Partida[];
  campanha: CampanhaEquipe;
  estatisticas: EstatisticaJogador[];
  /** Posição na primeira fase de grupos em que a equipe está, se houver. */
  grupo?: PosicaoNoGrupo;
  proximo?: Partida;
}

/** Equipe pela sigla (sem caixa/acento) ou pelo id. */
export function acharEquipe(c: Campeonato, chave: string): Equipe | undefined {
  const norm = (s: string) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
  const alvo = norm(decodeURIComponent(chave));
  return c.equipes.find((e) => norm(e.sigla) === alvo) ?? c.equipes.find((e) => e.id === chave);
}

/** Endereço da tela da equipe: a sigla em minúsculas (ou o id, se a sigla se repetir). */
export function caminhoDaEquipe(c: Campeonato, e: Equipe): string {
  const repetida = c.equipes.filter((o) => o.sigla.toLowerCase() === e.sigla.toLowerCase()).length > 1;
  return `/equipes/${encodeURIComponent(repetida || !e.sigla ? e.id : e.sigla.toLowerCase())}`;
}

/** Resultado de um jogo encerrado para a equipe (pênaltis decidem V/D no mata-mata). */
export function resultadoPara(p: Partida, equipeId: string): Resultado | undefined {
  if (p.status !== 'encerrada') return undefined;
  const v = vencedor(p);
  return v === null ? 'E' : v === equipeId ? 'V' : 'D';
}

export function resumoDaEquipe(c: Campeonato, equipeId: string): ResumoEquipe | undefined {
  const equipe = c.equipes.find((e) => e.id === equipeId);
  if (!equipe) return undefined;
  const partidas = ordenarPartidas(c.partidas.filter((p) => p.mandanteId === equipeId || p.visitanteId === equipeId));

  const campanha: CampanhaEquipe = { jogos: 0, vitorias: 0, empates: 0, derrotas: 0, golsPro: 0, golsContra: 0, saldo: 0, aproveitamento: 0, sequencia: [] };
  for (const p of partidas) {
    const r = resultadoPara(p, equipeId);
    if (!r) continue;
    const casa = p.mandanteId === equipeId;
    campanha.jogos += 1;
    campanha.golsPro += casa ? p.golsMandante : p.golsVisitante;
    campanha.golsContra += casa ? p.golsVisitante : p.golsMandante;
    if (r === 'V') campanha.vitorias += 1;
    else if (r === 'E') campanha.empates += 1;
    else campanha.derrotas += 1;
    campanha.sequencia.push(r);
  }
  campanha.saldo = campanha.golsPro - campanha.golsContra;
  const pontos = campanha.vitorias * c.pontuacao.vitoria + campanha.empates * c.pontuacao.empate + campanha.derrotas * c.pontuacao.derrota;
  const maximo = campanha.jogos * c.pontuacao.vitoria;
  campanha.aproveitamento = maximo ? Math.round((pontos / maximo) * 100) : 0;

  // Estatísticas: os mesmos cálculos dos rankings, só nos jogos da equipe e só do elenco dela.
  const elenco = c.jogadores.filter((j) => j.equipeId === equipeId);
  const porId = new Map<string, EstatisticaJogador>(
    elenco.map((j) => [j.id, { jogadorId: j.id, gols: 0, assistencias: 0, amarelos: 0, vermelhos: 0, penaltisConvertidos: 0, penaltisPerdidos: 0 }]),
  );
  for (const it of artilharia(partidas)) { const s = porId.get(it.jogadorId); if (s) s.gols = it.valor; }
  for (const it of assistencias(partidas)) { const s = porId.get(it.jogadorId); if (s) s.assistencias = it.valor; }
  for (const it of cartoes(partidas)) { const s = porId.get(it.jogadorId); if (s) { s.amarelos = it.amarelos; s.vermelhos = it.vermelhos; } }
  for (const it of penalidades(partidas)) { const s = porId.get(it.jogadorId); if (s) { s.penaltisConvertidos = it.convertidos; s.penaltisPerdidos = it.perdidos; } }
  for (const g of goleiros(partidas, c.jogadores)) {
    const s = porId.get(g.jogadorId);
    if (s) s.goleiro = { jogos: g.jogos, golsSofridos: g.golsSofridos, semSofrerGol: g.semSofrerGol, defesas: g.defesas };
  }

  let grupo: PosicaoNoGrupo | undefined;
  for (const fase of c.fases) {
    if (fase.tipo !== 'grupos') continue;
    const g = c.grupos.find((x) => x.faseId === fase.id && x.equipeIds.includes(equipeId));
    if (!g) continue;
    const tabela = calcularClassificacao(
      g.equipeIds,
      c.partidas.filter((p) => p.faseId === fase.id && p.grupoId === g.id),
      c.pontuacao,
      c.criterios,
      { desempates: fase.desempates },
    );
    const linha = tabela.find((l) => l.equipeId === equipeId);
    if (linha) grupo = { faseNome: fase.nome, grupoNome: g.nome, posicao: linha.posicao, pontos: linha.pontos, total: tabela.length };
    break;
  }

  return {
    equipe,
    partidas,
    campanha,
    estatisticas: [...porId.values()],
    grupo,
    proximo: partidas.find((p) => p.status !== 'encerrada'),
  };
}
