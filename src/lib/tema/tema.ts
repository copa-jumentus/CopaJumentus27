// Temas do site (pedido do operador em 14/12/2026). Puro: sem DOM, testado.
// O tema escolhido fica no localStorage do navegador e vira <html data-tema>.

export const TEMAS = [
  { id: 'noite', rotulo: 'Noite', descricao: 'Marinho e dourado' },
  { id: 'vice', rotulo: 'Vice', descricao: 'Céu roxo e âmbar' },
  { id: 'dia', rotulo: 'Dia', descricao: 'Claro, para o sol' },
] as const;

export type Tema = (typeof TEMAS)[number]['id'];

export const TEMA_PADRAO: Tema = 'noite';
export const CHAVE_TEMA = 'cj-tema';

/** Telas projetadas ou de evento: sempre no tema Noite, seja qual for a escolha. */
export const ROTAS_SEMPRE_NOITE = /^\/(cerimonia|telao|resultado)(\/|$)/;

export function lerTema(valor: string | null | undefined): Tema {
  return TEMAS.some((t) => t.id === valor) ? (valor as Tema) : TEMA_PADRAO;
}

export function temaDaRota(escolhido: Tema, caminho: string): Tema {
  return ROTAS_SEMPRE_NOITE.test(caminho) ? 'noite' : escolhido;
}

/**
 * Script que roda no <head> antes da pintura, para a página já nascer no tema
 * escolhido (sem piscar o escuro antes do claro). Mesmas regras de lerTema e temaDaRota.
 */
export const SCRIPT_TEMA = `(function(){try{var t=localStorage.getItem('${CHAVE_TEMA}');if((t==='vice'||t==='dia')&&!${ROTAS_SEMPRE_NOITE.toString()}.test(location.pathname)){document.documentElement.dataset.tema=t}}catch(e){}})();`;
