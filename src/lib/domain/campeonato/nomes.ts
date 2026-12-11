/**
 * Nome do jogador nas telas do campeonato: o nome na camisa, quando já foi lançado em
 * Admin › Equipes; senão, o nome do cadastro (pedido do operador em 10/12/2026).
 */
export function nomeDoJogador(j: { nome: string; nomeCamisa?: string }): string {
  return j.nomeCamisa?.trim() || j.nome;
}
