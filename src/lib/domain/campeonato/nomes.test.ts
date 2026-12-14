import { describe, expect, it } from 'vitest';
import { compararNoElenco, lerNumeroDaCamisa, nomeDoJogador, numeroNaCamisa } from './nomes';

describe('nomeDoJogador', () => {
  it('usa o nome na camisa quando existe', () => {
    expect(nomeDoJogador({ nome: 'Miguel Anjo', nomeCamisa: 'IBRAGUELMOVIC' })).toBe('IBRAGUELMOVIC');
  });
  it('cai no nome do cadastro sem nome na camisa', () => {
    expect(nomeDoJogador({ nome: 'Pedro Gabriel' })).toBe('Pedro Gabriel');
    expect(nomeDoJogador({ nome: 'Pedro Gabriel', nomeCamisa: '  ' })).toBe('Pedro Gabriel');
  });

  it('elenco: goleiro, capitão e o resto pelo número', () => {
    const js = [
      { id: 'x', goleiro: false, numero: 19, nome: 'Renato' },
      { id: 'c', goleiro: false, numero: 5, nome: 'Tarta' },
      { id: 'g', goleiro: true, numero: 12, nome: 'Rafael' },
      { id: 's', goleiro: false, nome: 'Sem número' },
      { id: 'y', goleiro: false, numero: 7, nome: 'DF' },
    ];
    expect([...js].sort(compararNoElenco('c')).map((j) => j.id)).toEqual(['g', 'c', 'y', 'x', 's']);
  });

  it('número com zero à esquerda', () => {
    expect(lerNumeroDaCamisa('01')).toEqual({ numero: 1, numeroTexto: '01' });
    expect(lerNumeroDaCamisa(' 7 ')).toEqual({ numero: 7, numeroTexto: undefined });
    expect(lerNumeroDaCamisa('')).toEqual({});
    expect(lerNumeroDaCamisa('0')).toEqual({});
    expect(lerNumeroDaCamisa('abc')).toEqual({});
    expect(numeroNaCamisa({ numero: 1, numeroTexto: '01' })).toBe('01');
    expect(numeroNaCamisa({ numero: 9 })).toBe('9');
    expect(numeroNaCamisa({})).toBeUndefined();
  });
});
