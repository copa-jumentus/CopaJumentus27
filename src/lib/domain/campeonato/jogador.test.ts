import { describe, expect, it } from 'vitest';
import { caminhoDoJogador, resumoDoJogador } from './jogador';
import { CRITERIOS_PADRAO, type Campeonato, type Partida } from './tipos';

const partida = (id: string, numero: number, m: string, v: string, extra: Partial<Partida> = {}): Partida => ({
  id,
  faseId: 'f1',
  grupoId: 'g1',
  numero,
  mandanteId: m,
  visitanteId: v,
  status: 'agendada',
  golsMandante: 0,
  golsVisitante: 0,
  eventos: [],
  ...extra,
});

const campeonato = (): Campeonato => ({
  versao: 1,
  id: 1,
  slug: 't',
  nome: 'T',
  status: 'andamento',
  modelo: 'livre',
  pontuacao: { vitoria: 3, empate: 1, derrota: 0 },
  criterios: [...CRITERIOS_PADRAO],
  valorInscricao: 0,
  equipes: [
    { id: 'a', nome: 'Água', sigla: 'AGU', corPrimaria: '#000', corSecundaria: '#111', corTexto: '#fff' },
    { id: 'b', nome: 'Brasa', sigla: 'BRA', corPrimaria: '#000', corSecundaria: '#111', corTexto: '#fff' },
  ],
  jogadores: [
    { id: 'a1', nome: 'Ana', equipeId: 'a', posicao: 'LIN', pago: true },
    { id: 'a2', nome: 'Bia', equipeId: 'a', posicao: 'LIN', pago: true },
    { id: 'b1', nome: 'Caio', equipeId: 'b', posicao: 'LIN', pago: true },
    { id: 'b2', nome: 'Davi', equipeId: 'b', posicao: 'LIN', pago: true },
  ],
  fases: [{ id: 'f1', nome: 'Grupos', tipo: 'grupos' }],
  grupos: [{ id: 'g1', faseId: 'f1', nome: 'Grupo Único', equipeIds: ['a', 'b'] }],
  partidas: [
    partida('p1', 1, 'a', 'b', {
      status: 'encerrada',
      golsMandante: 2,
      golsVisitante: 2,
      eventos: [
        { id: 'e2', tipo: 'gol', jogadorId: 'a2', equipeId: 'a', assistenciaId: 'a1', minuto: 9 },
        { id: 'e1', tipo: 'gol', jogadorId: 'a1', equipeId: 'a', minuto: 3 },
        { id: 'e3', tipo: 'gol', jogadorId: 'b1', equipeId: 'b', minuto: 5 },
        { id: 'e4', tipo: 'gol', jogadorId: 'b2', equipeId: 'b', minuto: 6 },
        { id: 'e5', tipo: 'amarelo', jogadorId: 'a1', equipeId: 'a', minuto: 12 },
      ],
    }),
    partida('p2', 2, 'b', 'a'),
  ],
});

describe('página do jogador', () => {
  it('números, lances jogo a jogo (assistência incluída, por minuto) e jogos do time', () => {
    const r = resumoDoJogador(campeonato(), 'a1')!;
    expect(r.equipe?.id).toBe('a');
    expect(r.estatistica).toMatchObject({ gols: 1, assistencias: 1, amarelos: 1 });
    expect(r.jogos.map((j) => j.partida.id)).toEqual(['p1', 'p2']);
    expect(r.jogos[0].lances.map((l) => [l.tipo, l.minuto])).toEqual([
      ['gol', 3],
      ['assistencia', 9],
      ['amarelo', 12],
    ]);
    expect(r.jogosDoTime).toBe(1);
  });

  it('posição nos rankings divide empates e some sem gols', () => {
    const c = campeonato();
    // a1, a2, b1 e b2 com 1 gol cada: todos em 1º.
    expect(resumoDoJogador(c, 'b2')?.posicaoArtilharia).toBe(1);
    expect(resumoDoJogador(c, 'a1')?.posicaoAssistencias).toBe(1);
    expect(resumoDoJogador(c, 'b1')?.posicaoAssistencias).toBeUndefined();
  });

  it('jogador inexistente e endereço', () => {
    expect(resumoDoJogador(campeonato(), 'zz')).toBeUndefined();
    expect(caminhoDoJogador({ id: 'a1' })).toBe('/jogadores/a1');
  });
});
