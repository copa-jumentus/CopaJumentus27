import { describe, expect, it } from 'vitest';
import { lerFotoEnviada, MAX_BYTES_FOTO, urlDaFoto } from './foto';

describe('foto do jogador', () => {
  it('aceita data URL JPEG e conta os bytes', () => {
    const f = lerFotoEnviada('data:image/jpeg;base64,/9j/4AAQ');
    expect(f.mime).toBe('image/jpeg');
    expect(f.bytes).toBe(6);
  });

  it('recusa o que não é imagem', () => {
    expect(() => lerFotoEnviada('data:text/html;base64,PGI+')).toThrow(/inválido/);
    expect(() => lerFotoEnviada('https://exemplo.com/foto.jpg')).toThrow(/inválido/);
  });

  it('recusa foto grande demais', () => {
    const grande = 'A'.repeat(Math.ceil(((MAX_BYTES_FOTO + 10) * 4) / 3));
    expect(() => lerFotoEnviada(`data:image/jpeg;base64,${grande}`)).toThrow(/grande/);
  });

  it('monta o endereço com a versão, só quando há foto', () => {
    expect(urlDaFoto({ id: 'ab12', foto: '1797528600000' })).toBe('/jogadores/ab12/foto?v=1797528600000');
    expect(urlDaFoto({ id: 'ab12' })).toBeUndefined();
  });
});
