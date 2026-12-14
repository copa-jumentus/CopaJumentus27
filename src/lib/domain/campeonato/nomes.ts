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

/** Número como aparece na camisa ("01" quando foi lançado com zero à esquerda); sem número, undefined. */
export function numeroNaCamisa(j: { numero?: number; numeroTexto?: string }): string | undefined {
  if (j.numero === undefined) return undefined;
  return j.numeroTexto?.trim() || `${j.numero}`;
}

/** Lê o número digitado em Admin › Equipes: "01" guarda 1 e o texto "01"; "7" guarda só 7; vazio ou 0, nada. */
export function lerNumeroDaCamisa(valor: string): { numero?: number; numeroTexto?: string } {
  const v = valor.trim();
  if (!/^\d{1,3}$/.test(v)) return {};
  const numero = Number(v);
  if (numero <= 0) return {};
  return { numero, numeroTexto: v !== `${numero}` ? v : undefined };
}
