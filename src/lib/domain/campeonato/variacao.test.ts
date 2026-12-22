import { describe, expect, it } from 'vitest';
import { CRITERIOS_PADRAO, type Partida } from './tipos';
import { variacaoDePosicao } from './variacao';

const PONTOS = { vitoria: 3, empate: 1, derrota: 0 };

function jogo(numero: number, m: string, v: string, gm: number, gv: number, status: Partida['status'] = 'encerrada'): Partida {
  return { id: `j${numero}`, numero, faseId: 'f1', mandanteId: m, visitanteId: v, golsMandante: gm, golsVisitante: gv, status, eventos: [] };
}

describe('variacaoDePosicao', () => {
  it('sem dois jogos encerrados não há variação', () => {
    expect(variacaoDePosicao(['A', 'B'], [jogo(1, 'A', 'B', 1, 0)], PONTOS, CRITERIOS_PADRAO).size).toBe(0);
  });

  it('mostra quem subiu e quem desceu com o último jogo encerrado', () => {
    // J1: A 1x0 B → A 1º, B último. J2: C 3x0 A → C passa A pelo saldo.
    const partidas = [jogo(1, 'A', 'B', 1, 0), jogo(2, 'C', 'A', 3, 0)];
    const v = variacaoDePosicao(['A', 'B', 'C'], partidas, PONTOS, CRITERIOS_PADRAO);
    expect(v.get('C')).toBeGreaterThan(0);
    expect(v.get('A')).toBeLessThan(0);
  });

  it('jogo ao vivo não conta como último jogo', () => {
    const partidas = [jogo(1, 'A', 'B', 1, 0), jogo(2, 'B', 'A', 2, 0), jogo(3, 'C', 'A', 5, 0, 'ao-vivo')];
    const v = variacaoDePosicao(['A', 'B', 'C'], partidas, PONTOS, CRITERIOS_PADRAO);
    const semAoVivo = variacaoDePosicao(['A', 'B', 'C'], partidas.slice(0, 2), PONTOS, CRITERIOS_PADRAO);
    expect([...v]).toEqual([...semAoVivo]);
    // J2 tirou A da liderança: B sobe.
    expect(v.get('B')).toBeGreaterThan(0);
  });

  it('a soma das variações é zero', () => {
    const partidas = [jogo(1, 'A', 'B', 0, 2), jogo(2, 'C', 'D', 1, 1), jogo(3, 'D', 'B', 4, 0)];
    const v = variacaoDePosicao(['A', 'B', 'C', 'D'], partidas, PONTOS, CRITERIOS_PADRAO);
    expect([...v.values()].reduce((s, x) => s + x, 0)).toBe(0);
  });
});
