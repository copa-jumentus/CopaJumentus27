/**
 * Nome do jogador nas telas do campeonato: o nome na camisa, quando já foi lançado em
 * Admin › Equipes; senão, o nome do cadastro (pedido do operador em 10/12/2026).
 */
export function nomeDoJogador(j: { nome: string; nomeCamisa?: string }): string {
  return j.nomeCamisa?.trim() || j.nome;
}

/**
 * Ordem do elenco nas telas e nas artes (pedido do operador em 14/12/2026): goleiro, capitão
 * e o resto pelo número da camisa, crescente; sem número vai para o fim, pelo nome.
 */
export function compararNoElenco(
  capitaoId: string | undefined,
): (a: { id: string; goleiro: boolean; numero?: number; nome: string }, b: { id: string; goleiro: boolean; numero?: number; nome: string }) => number {
  const peso = (j: { id: string; goleiro: boolean }) => (j.goleiro ? 0 : j.id === capitaoId ? 1 : 2);
  return (a, b) =>
    peso(a) - peso(b) || (a.numero ?? Infinity) - (b.numero ?? Infinity) || a.nome.localeCompare(b.nome, 'pt-BR');
}
