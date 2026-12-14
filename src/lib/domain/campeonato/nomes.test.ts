import { describe, expect, it } from 'vitest';
import { compararNoElenco, nomeDoJogador } from './nomes';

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
});
