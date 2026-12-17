// Foto do jogador (pedido do operador em 17/12/2026). O navegador reduz a imagem
// antes de enviar; aqui só se confere o que chegou. Nada de rede nem de banco.

import type { JogadorCampeonato } from './tipos';

/** Tamanho máximo da imagem já reduzida (bytes), com folga para a foto em pé de 720×960. */
export const MAX_BYTES_FOTO = 600 * 1024;

const PREFIXO = /^data:(image\/(?:jpeg|png|webp));base64,([A-Za-z0-9+/]+={0,2})$/;

export interface FotoLida {
  mime: string;
  base64: string;
  bytes: number;
}

/** Confere a data URL enviada pelo admin. Lança Error com mensagem para a tela. */
export function lerFotoEnviada(dados: string): FotoLida {
  const m = PREFIXO.exec(dados.trim());
  if (!m) throw new Error('Arquivo de foto inválido. Use uma imagem JPG, PNG ou WebP.');
  const [, mime, base64] = m;
  const bytes = Math.floor((base64.length * 3) / 4) - (base64.endsWith('==') ? 2 : base64.endsWith('=') ? 1 : 0);
  if (bytes === 0) throw new Error('A foto chegou vazia. Tente de novo.');
  if (bytes > MAX_BYTES_FOTO) throw new Error('A foto ficou grande demais. Tente outra imagem.');
  return { mime, base64, bytes };
}

/** Endereço público da foto, com a versão para o navegador não guardar a antiga. */
export function urlDaFoto(j: Pick<JogadorCampeonato, 'id' | 'foto'>): string | undefined {
  return j.foto ? `/jogadores/${encodeURIComponent(j.id)}/foto?v=${encodeURIComponent(j.foto)}` : undefined;
}
