// "Como chegar" (pedido do operador em 17/12/2026): local, endereço, mapa e os
// horários de cada dia, calculados das partidas (que podem ter sido remarcadas).

import type { Campeonato } from './tipos';

export interface DiaDeJogos {
  /** AAAA-MM-DD */
  data: string;
  jogos: number;
  /** HH:mm do primeiro jogo. */
  primeiro: string;
  /** HH:mm do último jogo do dia (o início dele). */
  ultimo: string;
}

export interface ComoChegar {
  local: string;
  endereco?: string;
  /** Link do mapa cadastrado ou, sem ele, uma busca no Google Maps pelo local e endereço. */
  mapa: string;
  dias: DiaDeJogos[];
}

export function comoChegar(c: Pick<Campeonato, 'local' | 'endereco' | 'linkMapa' | 'partidas'>): ComoChegar | null {
  if (!c.local && !c.endereco) return null;
  const local = c.local ?? c.endereco ?? '';
  const busca = [c.local, c.endereco].filter(Boolean).join(', ');
  const mapa = c.linkMapa || `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(busca)}`;

  const porData = new Map<string, string[]>();
  for (const p of c.partidas) {
    const m = p.dataHora?.match(/^(\d{4}-\d{2}-\d{2})T(\d{2}:\d{2})/);
    if (!m) continue;
    porData.set(m[1], [...(porData.get(m[1]) ?? []), m[2]]);
  }
  const dias = [...porData.entries()]
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([data, horas]) => {
      const ordenadas = [...horas].sort();
      return { data, jogos: horas.length, primeiro: ordenadas[0], ultimo: ordenadas[ordenadas.length - 1] };
    });
  return { local, ...(c.endereco ? { endereco: c.endereco } : {}), mapa, dias };
}

/**
 * Primeiro jogo da edição, para a contagem regressiva: o de data e hora mais cedo.
 * `instante` é o horário de Brasília (UTC−3) convertido para ISO com fuso.
 */
export function primeiroJogo(partidas: Campeonato['partidas']): { dataHora: string; instante: string } | null {
  const datas = partidas.map((p) => p.dataHora).filter((d): d is string => !!d && /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}/.test(d));
  if (!datas.length) return null;
  const primeira = [...datas].sort()[0].slice(0, 16);
  return { dataHora: primeira, instante: `${primeira}:00-03:00` };
}
