// Quanto cada equipe subiu ou desceu na tabela com o último jogo encerrado do grupo
// (estudo de animações de 22/12/2026: "ao mudar de posição, mostre a direção e a
// quantidade de posições"). Puro: compara a tabela de agora com a de antes desse jogo.

import { calcularClassificacao, type OpcoesClassificacao } from './classificacao';
import { ordenarPartidas } from './suspensoes';
import type { Criterio, Partida, Pontuacao } from './tipos';

/**
 * Variação de posição por equipe: positivo subiu, negativo desceu. Só entram as
 * equipes que mudaram. Sem pelo menos dois jogos encerrados não há "antes" para comparar.
 */
export function variacaoDePosicao(
  equipeIds: readonly string[],
  partidas: readonly Partida[],
  pontuacao: Pontuacao,
  criterios: readonly Criterio[],
  opcoes: OpcoesClassificacao = {},
): Map<string, number> {
  const encerradas = ordenarPartidas(partidas.filter((p) => p.status === 'encerrada'));
  const variacao = new Map<string, number>();
  if (encerradas.length < 2) return variacao;
  const ultimo = encerradas[encerradas.length - 1];
  const agora = calcularClassificacao(equipeIds, partidas, pontuacao, criterios, opcoes);
  const antes = calcularClassificacao(
    equipeIds,
    partidas.filter((p) => p.id !== ultimo.id),
    pontuacao,
    criterios,
    opcoes,
  );
  const posAntes = new Map(antes.map((l, i) => [l.equipeId, i]));
  agora.forEach((l, i) => {
    const a = posAntes.get(l.equipeId);
    if (a !== undefined && a !== i) variacao.set(l.equipeId, a - i);
  });
  return variacao;
}
