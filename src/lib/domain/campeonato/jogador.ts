// Página de cada jogador (pedido do operador em 17/12/2026): números, posição nos
// rankings e os lances jogo a jogo. Tudo calculado das súmulas, nada gravado.

import { artilharia, assistencias } from './rankings';
import { resumoDaEquipe, type EstatisticaJogador } from './equipe';
import { ordenarPartidas } from './suspensoes';
import type { Campeonato, Equipe, JogadorCampeonato, Partida } from './tipos';

export type TipoLance = 'gol' | 'gol_penalti' | 'gol-contra' | 'assistencia' | 'penalti_perdido' | 'amarelo' | 'vermelho' | 'defesa';

export interface LanceDoJogador {
  id: string;
  tipo: TipoLance;
  minuto?: number;
}

export interface JogoDoJogador {
  partida: Partida;
  lances: LanceDoJogador[];
}

export interface ResumoJogador {
  jogador: JogadorCampeonato;
  equipe?: Equipe;
  estatistica: EstatisticaJogador;
  /** Jogos do time do jogador (a súmula não registra quem entrou em campo). */
  jogos: JogoDoJogador[];
  /** Jogos encerrados do time. */
  jogosDoTime: number;
  /** Posição na artilharia e nas assistências da edição (empatados dividem). Só com valor > 0. */
  posicaoArtilharia?: number;
  posicaoAssistencias?: number;
}

/** Endereço da página do jogador. */
export function caminhoDoJogador(j: Pick<JogadorCampeonato, 'id'>): string {
  return `/jogadores/${encodeURIComponent(j.id)}`;
}

/** Posição com empates divididos (1, 1, 3), como nos Rankings. */
function posicaoNo(lista: { jogadorId: string; valor: number }[], jogadorId: string): number | undefined {
  const meu = lista.find((i) => i.jogadorId === jogadorId)?.valor;
  if (!meu) return undefined;
  return 1 + lista.filter((i) => i.valor > meu).length;
}

export function resumoDoJogador(c: Campeonato, jogadorId: string): ResumoJogador | undefined {
  const jogador = c.jogadores.find((j) => j.id === jogadorId);
  if (!jogador) return undefined;
  const equipe = c.equipes.find((e) => e.id === jogador.equipeId);
  const doTime = resumoDaEquipe(c, jogador.equipeId);
  const estatistica = doTime?.estatisticas.find((s) => s.jogadorId === jogadorId) ?? {
    jogadorId,
    gols: 0,
    assistencias: 0,
    amarelos: 0,
    vermelhos: 0,
    penaltisConvertidos: 0,
    penaltisPerdidos: 0,
  };

  const partidas = ordenarPartidas(c.partidas.filter((p) => p.mandanteId === jogador.equipeId || p.visitanteId === jogador.equipeId));
  const jogos = partidas.map((partida) => {
    const lances: LanceDoJogador[] = [];
    for (const e of partida.eventos) {
      if (e.jogadorId === jogadorId) lances.push({ id: e.id, tipo: e.tipo, ...(e.minuto !== undefined ? { minuto: e.minuto } : {}) });
      if (e.tipo === 'gol' && e.assistenciaId === jogadorId) lances.push({ id: `${e.id}-a`, tipo: 'assistencia', ...(e.minuto !== undefined ? { minuto: e.minuto } : {}) });
    }
    lances.sort((a, b) => (a.minuto ?? 999) - (b.minuto ?? 999));
    return { partida, lances };
  });

  return {
    jogador,
    equipe,
    estatistica,
    jogos,
    jogosDoTime: partidas.filter((p) => p.status === 'encerrada').length,
    posicaoArtilharia: posicaoNo(artilharia(c.partidas), jogadorId),
    posicaoAssistencias: posicaoNo(assistencias(c.partidas), jogadorId),
  };
}
