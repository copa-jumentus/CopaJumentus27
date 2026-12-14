// Contraste de texto sobre as cores dos times (WCAG 2.1). Usado sempre que um
// número, nome ou sigla fica em cima de uma cor de equipe: o manual dá a cor de
// fundo; a cor do texto sai daqui, para nunca ficar branco sobre amarelo.

/** Off-white e marinho profundo do manual. */
export const TEXTO_CLARO = '#F4F2EC';
export const TEXTO_ESCURO = '#06122A';

function canal(v: number): number {
  const c = v / 255;
  return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
}

/** Luminância relativa de uma cor "#RRGGBB" (ou "#RGB"). */
export function luminancia(hex: string): number {
  let h = hex.replace('#', '').trim();
  if (h.length === 3) h = h.split('').map((x) => x + x).join('');
  if (!/^[0-9a-fA-F]{6}$/.test(h)) return 0;
  const [r, g, b] = [0, 2, 4].map((i) => canal(parseInt(h.slice(i, i + 2), 16)));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

/** Razão de contraste entre duas cores (1 a 21). */
export function contraste(a: string, b: string): number {
  const [x, y] = [luminancia(a), luminancia(b)].sort((m, n) => n - m);
  return (x + 0.05) / (y + 0.05);
}

/** Texto do manual (off-white ou marinho profundo) que mais contrasta com o fundo. */
export function textoSobre(fundo: string): string {
  return contraste(TEXTO_CLARO, fundo) >= contraste(TEXTO_ESCURO, fundo) ? TEXTO_CLARO : TEXTO_ESCURO;
}

/**
 * A cor do time só funciona como fundo de destaque se ela se separa do marinho da
 * página. Preto, marinho e cores muito escuras somem; nesses casos usa a outra
 * cor do time, ou a superfície padrão.
 */
export function fundoVisivel(cores: readonly string[], pagina = '#0B1F3F', minimo = 1.5): string | undefined {
  return cores.find((c) => contraste(c, pagina) >= minimo);
}

function rgb(hex: string): [number, number, number] | undefined {
  let h = hex.replace('#', '').trim();
  if (h.length === 3) h = h.split('').map((x) => x + x).join('');
  if (!/^[0-9a-fA-F]{6}$/.test(h)) return undefined;
  return [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16)) as [number, number, number];
}

function hex([r, g, b]: readonly number[]): string {
  return `#${[r, g, b].map((v) => Math.round(Math.min(255, Math.max(0, v))).toString(16).padStart(2, '0')).join('')}`;
}

/** Mistura `peso` (0 a 1) da cor `a` em `b`. Cor inválida em `a` devolve `b`. */
export function misturar(a: string, b: string, peso: number): string {
  const x = rgb(a);
  const y = rgb(b);
  if (!y) return b;
  if (!x) return hex(y);
  return hex(x.map((v, i) => v * peso + y[i] * (1 - peso)));
}

/** "rgba(r, g, b, a)" de uma cor "#RRGGBB". */
export function comAlfa(cor: string, alfa: number): string {
  const c = rgb(cor) ?? [0, 0, 0];
  return `rgba(${c[0]}, ${c[1]}, ${c[2]}, ${alfa})`;
}

/** Quase preto, base das superfícies tingidas com a cor do time. */
const FUNDO_BASE = '#04070d';

/**
 * Tokens de tema nas cores de uma equipe (página da equipe, pedido do operador em
 * 14/12/2026: "a página de cada time deve ser nas cores das equipes"). Fundo e
 * superfícies escuros tingidos com a cor principal; o acento é a cor do time que
 * aparece sobre esse fundo (a secundária primeiro, como no número da camisa), com
 * o texto de maior contraste em cima. Vale sobre o tema Noite (texto claro).
 */
export function tokensDaEquipe(e: { corPrimaria: string; corSecundaria: string }): Record<string, string> {
  const tinta = rgb(e.corPrimaria) ? e.corPrimaria : '#0b1f3f';
  const fundo = misturar(tinta, FUNDO_BASE, 0.2);
  const s1 = misturar(tinta, FUNDO_BASE, 0.3);
  const s2 = misturar(tinta, FUNDO_BASE, 0.4);
  const s3 = misturar(tinta, FUNDO_BASE, 0.52);
  const acento = fundoVisivel([e.corSecundaria, e.corPrimaria], s1, 3) ?? '#d4a12a';
  const acentoClaro = misturar('#ffffff', acento, 0.3);
  const acentoEscuro = misturar(acento, '#000000', 0.62);
  return {
    '--background': fundo,
    '--bg': fundo,
    '--surface1': s1,
    '--surface2': s2,
    '--surface3': s3,
    '--border': s3,
    '--border-visible': misturar(acento, s2, 0.45),
    '--accent': acento,
    '--on-accent': textoSobre(acento),
    '--accent-subtle': misturar(acento, fundo, 0.22),
    '--dourado-claro': acentoClaro,
    '--dourado-escuro': acentoEscuro,
    '--gradient-leonida': `linear-gradient(45deg, ${acentoEscuro} 0%, ${acentoClaro} 55%, ${acento} 100%)`,
    '--panel-fill': comAlfa(s1, 0.84),
    '--panel-stroke': comAlfa(acento, 0.22),
    '--row-hover': comAlfa(acento, 0.08),
    '--hover-acento': comAlfa(acento, 0.08),
    '--shadow-2': `0 0 0 1px ${comAlfa(acento, 0.4)}, 0 6px 18px rgba(0, 0, 0, 0.35)`,
  };
}
