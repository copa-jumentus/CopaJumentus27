import { describe, expect, it } from 'vitest';
import { chaveDeNome, montarHallDaFama, topDoHall } from './hall';
import { CRITERIOS_PADRAO, type Campeonato } from './tipos';

function edicao(id: number, extra: Partial<Campeonato>): Campeonato {
  return {
    versao: 1,
    id,
    slug: `e${id}`,
    nome: `Copa ${id}`,
    status: 'encerrado',
    modelo: 'livre',
    pontuacao: { vitoria: 3, empate: 1, derrota: 0 },
    criterios: [...CRITERIOS_PADRAO],
    valorInscricao: 0,
    equipes: [
      { id: 'x', nome: 'Xis', sigla: 'X', corPrimaria: '#000', corSecundaria: '#111', corTexto: '#fff' },
      { id: 'y', nome: 'Ípsilon', sigla: 'Y', corPrimaria: '#000', corSecundaria: '#111', corTexto: '#fff' },
    ],
    jogadores: [],
    fases: [],
    grupos: [],
    partidas: [],
    ...extra,
  };
}

describe('hall da fama', () => {
  it('nome sem acento, caixa ou pontuação', () => {
    expect(chaveDeNome('  João P. ')).toBe('joao p');
    expect(chaveDeNome('JOÃO P')).toBe('joao p');
  });

  it('soma gols, assistências, títulos e edições pelo nome entre as edições', () => {
    const recente = edicao(2, {
      historico: { podio: { primeiro: 'y', segundo: 'x' } },
      premios: [{ id: 'p', titulo: 'Craque do campeonato', jogador: 'Lipe' }],
      jogadores: [
        { id: 'a', nome: 'Felipe', nomeCamisa: 'LIPE', equipeId: 'y', posicao: 'LIN', pago: true },
        { id: 'b', nome: 'Guga', equipeId: 'x', posicao: 'LIN', pago: true },
      ],
      partidas: [
        {
          id: 'j',
          faseId: 'f',
          mandanteId: 'x',
          visitanteId: 'y',
          status: 'encerrada',
          golsMandante: 1,
          golsVisitante: 2,
          eventos: [
            { id: '1', tipo: 'gol', jogadorId: 'a', equipeId: 'y', assistenciaId: 'b' },
            { id: '2', tipo: 'gol_penalti', jogadorId: 'a', equipeId: 'y' },
            { id: '3', tipo: 'gol', jogadorId: 'b', equipeId: 'x' },
          ],
        },
      ],
    });
    // Edição antiga sem súmula: rankings lançados à mão.
    const antiga = edicao(1, {
      historico: { podio: { primeiro: 'y' }, artilharia: [{ jogador: 'Lipe', valor: 5 }], assistencias: [{ jogador: 'GUGA', valor: 3 }] },
      jogadores: [{ id: 'c', nome: 'Lipe', equipeId: 'y', posicao: 'LIN', pago: true }],
    });

    const h = montarHallDaFama([recente, antiga]);
    expect(h.campeoes.map((c) => [c.slug, c.campeao.nome, c.vice?.nome])).toEqual([
      ['e2', 'Ípsilon', 'Xis'],
      ['e1', 'Ípsilon', undefined],
    ]);
    const lipe = h.jogadores.find((j) => j.chave === 'lipe')!;
    expect(lipe).toMatchObject({ nome: 'LIPE', titulos: 2, gols: 7, edicoes: 2 });
    expect(h.jogadores.find((j) => j.chave === 'guga')).toMatchObject({ gols: 1, assistencias: 4, titulos: 0, edicoes: 2 });
    expect(topDoHall(h.jogadores, 'gols').map((j) => j.chave)).toEqual(['lipe', 'guga']);
    expect(topDoHall(h.jogadores, 'titulos').map((j) => j.chave)).toEqual(['lipe']);
  });

  it('xarás na mesma edição ficam separados, com a sigla do time', () => {
    const c = edicao(3, {
      jogadores: [
        { id: 'r1', nome: 'Rafinha', nomeCamisa: 'RAFAEL', equipeId: 'x', posicao: 'LIN', pago: true },
        { id: 'r2', nome: 'Rafael Vitoriano', nomeCamisa: 'RAFAEL', equipeId: 'y', posicao: 'LIN', pago: true },
      ],
      partidas: [
        {
          id: 'j',
          faseId: 'f',
          mandanteId: 'x',
          visitanteId: 'y',
          status: 'encerrada',
          golsMandante: 2,
          golsVisitante: 1,
          eventos: [
            { id: '1', tipo: 'gol', jogadorId: 'r1', equipeId: 'x' },
            { id: '2', tipo: 'gol', jogadorId: 'r1', equipeId: 'x' },
            { id: '3', tipo: 'gol', jogadorId: 'r2', equipeId: 'y' },
          ],
        },
      ],
    });
    const h = montarHallDaFama([c]);
    expect(h.jogadores.find((j) => j.chave === 'rafael')).toBeUndefined();
    expect(h.jogadores.find((j) => j.chave === 'rafael x')).toMatchObject({ nome: 'RAFAEL (X)', gols: 2, edicoes: 1 });
    expect(h.jogadores.find((j) => j.chave === 'rafael y')).toMatchObject({ nome: 'RAFAEL (Y)', gols: 1, edicoes: 1 });
  });

  it('edição que ainda não começou não soma edições ao elenco inscrito', () => {
    const futura = edicao(4, {
      status: 'andamento',
      jogadores: [{ id: 'a', nome: 'Lipe', equipeId: 'y', posicao: 'LIN', pago: true }],
      partidas: [{ id: 'j', faseId: 'f', mandanteId: 'x', visitanteId: 'y', status: 'agendada', golsMandante: 0, golsVisitante: 0, eventos: [] }],
    });
    const antiga = edicao(1, { jogadores: [{ id: 'c', nome: 'Lipe', equipeId: 'y', posicao: 'LIN', pago: true }] });
    const h = montarHallDaFama([futura, antiga]);
    expect(h.jogadores.find((j) => j.chave === 'lipe')).toMatchObject({ edicoes: 1 });
    futura.partidas[0].status = 'ao-vivo';
    expect(montarHallDaFama([futura, antiga]).jogadores.find((j) => j.chave === 'lipe')).toMatchObject({ edicoes: 2 });
  });
});
