import { describe, expect, it } from 'vitest';
import { lerTema, SCRIPT_TEMA, temaDaRota } from './tema';

describe('tema', () => {
  it('aceita só os temas conhecidos e cai no Noite', () => {
    expect(lerTema('dia')).toBe('dia');
    expect(lerTema('vice')).toBe('vice');
    expect(lerTema('noite')).toBe('noite');
    expect(lerTema('rosa')).toBe('noite');
    expect(lerTema(null)).toBe('noite');
  });

  it('cerimônia, telão e resultado ficam sempre no Noite', () => {
    expect(temaDaRota('dia', '/cerimonia')).toBe('noite');
    expect(temaDaRota('vice', '/telao')).toBe('noite');
    expect(temaDaRota('dia', '/resultado/abc')).toBe('noite');
    expect(temaDaRota('dia', '/jogos')).toBe('dia');
    expect(temaDaRota('dia', '/admin/mesario/3')).toBe('dia');
  });

  it('o script do head aplica o tema salvo antes da pintura', () => {
    const dataset: Record<string, string> = {};
    const rodar = (salvo: string | null, caminho: string) => {
      for (const k of Object.keys(dataset)) delete dataset[k];
      new Function('localStorage', 'document', 'location', SCRIPT_TEMA)(
        { getItem: () => salvo },
        { documentElement: { dataset } },
        { pathname: caminho },
      );
      return dataset.tema;
    };
    expect(rodar('dia', '/')).toBe('dia');
    expect(rodar('vice', '/classificacao')).toBe('vice');
    expect(rodar('noite', '/')).toBeUndefined();
    expect(rodar('dia', '/cerimonia')).toBeUndefined();
    expect(rodar('<script>', '/')).toBeUndefined();
  });
});
