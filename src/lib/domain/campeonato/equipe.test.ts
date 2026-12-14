import { describe, expect, it } from 'vitest';
import { acharEquipe, caminhoDaEquipe, resumoDaEquipe } from './equipe';
import { CRITERIOS_PADRAO, type Campeonato, type Partida } from './tipos';

function partida(id: string, numero: number, m: string, v: string, extra: Partial<Partida> = {}): Partida {
  return { id, faseId: 'f1', grupoId: 'g1', numero, mandanteId: m, visitanteId: v, status: 'agendada', golsMandante: 0, golsVisitante: 0, eventos: [], ...extra };
}

function campeonato(): Campeonato {
  return {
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
      { id: 'c', nome: 'Cobra', sigla: 'COB', corPrimaria: '#000', corSecundaria: '#111', corTexto: '#fff' },
    ],
    jogadores: [
      { id: 'a1', nome: 'Goleiro A', equipeId: 'a', posicao: 'GOL', pago: true },
      { id: 'a2', nome: 'Atacante A', equipeId: 'a', posicao: 'ATA', pago: true },
      { id: 'b1', nome: 'Atacante B', equipeId: 'b', posicao: 'ATA', pago: true },
    ],
    fases: [{ id: 'f1', nome: 'Fase de grupos', tipo: 'grupos' }],
    grupos: [{ id: 'g1', faseId: 'f1', nome: 'Grupo Único', equipeIds: ['a', 'b', 'c'] }],
    partidas: [
      partida('p1', 1, 'a', 'b', {
        status: 'encerrada',
        golsMandante: 2,
        golsVisitante: 1,
        eventos: [
          { id: 'e1', tipo: 'gol', jogadorId: 'a2', equipeId: 'a' },
          { id: 'e2', tipo: 'gol_penalti', jogadorId: 'a2', equipeId: 'a' },
          { id: 'e3', tipo: 'gol', jogadorId: 'b1', equipeId: 'b' },
          { id: 'e4', tipo: 'amarelo', jogadorId: 'a2', equipeId: 'a' },
          { id: 'e5', tipo: 'defesa', jogadorId: 'a1', equipeId: 'a' },
        ],
      }),
      partida('p2', 2, 'c', 'a', { status: 'encerrada', golsMandante: 0, golsVisitante: 0 }),
      partida('p3', 3, 'b', 'c', { status: 'encerrada', golsMandante: 3, golsVisitante: 0 }),
      partida('p4', 4, 'a', 'c'),
    ],
  };
}

describe('tela da equipe', () => {
  it('acha a equipe pela sigla sem caixa e pelo id', () => {
    const c = campeonato();
    expect(acharEquipe(c, 'agu')?.id).toBe('a');
    expect(acharEquipe(c, 'b')?.id).toBe('b');
    expect(acharEquipe(c, 'xyz')).toBeUndefined();
    expect(caminhoDaEquipe(c, c.equipes[0])).toBe('/equipes/agu');
  });

  it('campanha, sequência e próximo jogo só com os jogos da equipe', () => {
    const r = resumoDaEquipe(campeonato(), 'a')!;
    expect(r.partidas.map((p) => p.id)).toEqual(['p1', 'p2', 'p4']);
    expect(r.campanha).toMatchObject({ jogos: 2, vitorias: 1, empates: 1, derrotas: 0, golsPro: 2, golsContra: 1, saldo: 1, aproveitamento: 67 });
    expect(r.campanha.sequencia).toEqual(['V', 'E']);
    expect(r.proximo?.id).toBe('p4');
  });

  it('estatísticas individuais só do elenco, e o goleiro com jogos e gols sofridos', () => {
    const r = resumoDaEquipe(campeonato(), 'a')!;
    const por = new Map(r.estatisticas.map((s) => [s.jogadorId, s]));
    expect(por.has('b1')).toBe(false);
    expect(por.get('a2')).toMatchObject({ gols: 2, assistencias: 0, amarelos: 1, penaltisConvertidos: 1 });
    expect(por.get('a1')?.goleiro).toEqual({ jogos: 2, golsSofridos: 1, semSofrerGol: 1, defesas: 1 });
  });

  it('posição no grupo pela classificação', () => {
    expect(resumoDaEquipe(campeonato(), 'a')?.grupo).toMatchObject({ grupoNome: 'Grupo Único', posicao: 1, pontos: 4, total: 3 });
    expect(resumoDaEquipe(campeonato(), 'b')?.grupo?.posicao).toBe(2);
  });
});
