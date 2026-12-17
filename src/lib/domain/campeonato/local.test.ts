import { describe, expect, it } from 'vitest';
import { comoChegar, primeiroJogo } from './local';
import type { Partida } from './tipos';

const p = (dataHora?: string): Partida => ({ id: dataHora ?? 'x', faseId: 'f', status: 'agendada', golsMandante: 0, golsVisitante: 0, eventos: [], dataHora });

describe('como chegar', () => {
  it('sem local nem endereço, não mostra nada', () => {
    expect(comoChegar({ partidas: [] })).toBeNull();
  });

  it('sem link cadastrado, monta a busca no Google Maps pelo local e endereço', () => {
    const r = comoChegar({ local: 'Ação Livre Fênix', endereco: 'Rua X, 10, Maceió', partidas: [] });
    expect(r?.mapa).toBe('https://www.google.com/maps/search/?api=1&query=A%C3%A7%C3%A3o%20Livre%20F%C3%AAnix%2C%20Rua%20X%2C%2010%2C%20Macei%C3%B3');
  });

  it('link cadastrado vale sobre a busca', () => {
    expect(comoChegar({ local: 'A', linkMapa: 'https://maps.app.goo.gl/abc', partidas: [] })?.mapa).toBe('https://maps.app.goo.gl/abc');
  });

  it('horários de cada dia saem das partidas, em ordem', () => {
    const r = comoChegar({ local: 'A', partidas: [p('2027-01-17T16:00'), p('2027-01-16T22:39'), p('2027-01-16T16:00'), p(), p('2027-01-17T21:14')] });
    expect(r?.dias).toEqual([
      { data: '2027-01-16', jogos: 2, primeiro: '16:00', ultimo: '22:39' },
      { data: '2027-01-17', jogos: 2, primeiro: '16:00', ultimo: '21:14' },
    ]);
  });
});

describe('primeiro jogo', () => {
  it('é o de data e hora mais cedo, no horário de Brasília', () => {
    expect(primeiroJogo([p('2027-01-17T16:00'), p('2027-01-16T16:00'), p()])).toEqual({ dataHora: '2027-01-16T16:00', instante: '2027-01-16T16:00:00-03:00' });
    expect(primeiroJogo([p()])).toBeNull();
  });
});
