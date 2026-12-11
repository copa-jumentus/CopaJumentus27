import { describe, expect, it } from 'vitest';
import { nomeDoJogador } from './nomes';

describe('nomeDoJogador', () => {
  it('usa o nome na camisa quando existe', () => {
    expect(nomeDoJogador({ nome: 'Miguel Anjo', nomeCamisa: 'IBRAGUELMOVIC' })).toBe('IBRAGUELMOVIC');
  });
  it('cai no nome do cadastro sem nome na camisa', () => {
    expect(nomeDoJogador({ nome: 'Pedro Gabriel' })).toBe('Pedro Gabriel');
    expect(nomeDoJogador({ nome: 'Pedro Gabriel', nomeCamisa: '  ' })).toBe('Pedro Gabriel');
  });
});
