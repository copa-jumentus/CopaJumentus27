'use client';

// Escolha de tema (Noite, Vice, Dia), pedido do operador em 14/12/2026.
// O tema fica no localStorage e vira <html data-tema>; o script do <head>
// (SCRIPT_TEMA) aplica antes da pintura, e AplicarTema mantém a regra ao navegar.

import { usePathname } from 'next/navigation';
import { useEffect, useId, useRef, useState, useSyncExternalStore } from 'react';
import { CHAVE_TEMA, lerTema, TEMAS, temaDaRota, type Tema } from '@/lib/tema/tema';

const EVENTO = 'cj-tema';

function assinar(aviso: () => void) {
  window.addEventListener('storage', aviso);
  window.addEventListener(EVENTO, aviso);
  return () => {
    window.removeEventListener('storage', aviso);
    window.removeEventListener(EVENTO, aviso);
  };
}

function lerSalvo(): Tema {
  try {
    return lerTema(localStorage.getItem(CHAVE_TEMA));
  } catch {
    return 'noite';
  }
}

export function useTema(): [Tema, (t: Tema) => void] {
  const tema = useSyncExternalStore(assinar, lerSalvo, () => 'noite' as Tema);
  const escolher = (t: Tema) => {
    try {
      localStorage.setItem(CHAVE_TEMA, t);
    } catch {
      // Navegação privada sem armazenamento: o tema vale só nesta tela.
    }
    aplicarNoDocumento(temaDaRota(t, location.pathname));
    window.dispatchEvent(new Event(EVENTO));
  };
  return [tema, escolher];
}

function aplicarNoDocumento(tema: Tema) {
  const html = document.documentElement;
  if (tema === 'noite') delete html.dataset.tema;
  else html.dataset.tema = tema;
}

/** Mantém o tema certo a cada troca de tela (cerimônia, telão e resultado sempre Noite). */
export function AplicarTema() {
  const pathname = usePathname();
  const [tema] = useTema();
  useEffect(() => aplicarNoDocumento(temaDaRota(tema, pathname)), [tema, pathname]);
  return null;
}

export function IconeTema({ tema, tamanho = 18 }: { tema: Tema; tamanho?: number }) {
  const comum = { fill: 'none', stroke: 'currentColor', strokeWidth: 1.8, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const };
  return (
    <svg width={tamanho} height={tamanho} viewBox="0 0 24 24" aria-hidden="true">
      {tema === 'noite' && <path {...comum} d="M20 14.5A8 8 0 119.5 4a6.5 6.5 0 0010.5 10.5z" />}
      {tema === 'vice' && (
        <>
          <path {...comum} d="M5 15a7 7 0 0114 0" />
          <path {...comum} d="M2.5 15h19M6 18.5h12M9.5 21.5h5M12 4v2.5M4.6 7.6l1.8 1.8M19.4 7.6l-1.8 1.8" />
        </>
      )}
      {tema === 'dia' && (
        <>
          <circle {...comum} cx="12" cy="12" r="4.2" />
          <path {...comum} d="M12 2.5v2.2M12 19.3v2.2M2.5 12h2.2M19.3 12h2.2M5.3 5.3l1.6 1.6M17.1 17.1l1.6 1.6M5.3 18.7l1.6-1.6M17.1 6.9l1.6-1.6" />
        </>
      )}
    </svg>
  );
}

/** Amostra das três cores de cada tema (fundo, superfície, acento). */
const AMOSTRAS: Record<Tema, [string, string, string]> = {
  noite: ['#06122a', '#13284d', '#d4a12a'],
  vice: ['#1e0838', '#7b208f', '#ffb458'],
  dia: ['#f4f2ec', '#ffffff', '#9c6f14'],
};

/**
 * Botão de tema com menu de 3 opções. "compacto" mostra só o ícone (barra do
 * celular); "completo" mostra o nome do tema ao lado.
 */
export function SeletorTema({ modo = 'compacto', alinhar = 'direita' }: { modo?: 'compacto' | 'completo'; alinhar?: 'direita' | 'esquerda' }) {
  const [tema, escolher] = useTema();
  const [aberto, setAberto] = useState(false);
  const caixa = useRef<HTMLDivElement>(null);
  const id = useId();
  const atual = TEMAS.find((t) => t.id === tema) ?? TEMAS[0];

  useEffect(() => {
    if (!aberto) return;
    const fora = (e: PointerEvent) => {
      if (caixa.current && !caixa.current.contains(e.target as Node)) setAberto(false);
    };
    const tecla = (e: KeyboardEvent) => e.key === 'Escape' && setAberto(false);
    document.addEventListener('pointerdown', fora);
    window.addEventListener('keydown', tecla);
    return () => {
      document.removeEventListener('pointerdown', fora);
      window.removeEventListener('keydown', tecla);
    };
  }, [aberto]);

  return (
    <div ref={caixa} className="relative">
      <button
        type="button"
        className={`botao-barra ${modo === 'compacto' ? 'w-10 px-0' : 'gap-2 px-3'}`}
        aria-haspopup="menu"
        aria-expanded={aberto}
        aria-controls={id}
        aria-label={`Tema: ${atual.rotulo}. Trocar tema`}
        title="Trocar tema"
        onClick={() => setAberto((v) => !v)}
      >
        <IconeTema tema={tema} />
        {modo === 'completo' && <span>{atual.rotulo}</span>}
      </button>
      {aberto && (
        <div
          id={id}
          role="menu"
          aria-label="Tema"
          className={`menu-flutuante absolute top-[calc(100%+8px)] z-[60] w-60 p-1.5 ${alinhar === 'direita' ? 'right-0' : 'left-0'}`}
        >
          <p className="hud-label px-2.5 pb-1.5 pt-1 !text-[11px] !text-text-3">Tema</p>
          {TEMAS.map((t) => {
            const ativo = t.id === tema;
            return (
              <button
                key={t.id}
                type="button"
                role="menuitemradio"
                aria-checked={ativo}
                className="item-menu-flutuante"
                onClick={() => {
                  escolher(t.id);
                  setAberto(false);
                }}
              >
                <span className="flex shrink-0 overflow-hidden" aria-hidden="true" style={{ boxShadow: 'inset 0 0 0 1px var(--border-visible)' }}>
                  {AMOSTRAS[t.id].map((cor, i) => (
                    <span key={i} className="block h-6 w-3" style={{ background: cor }} />
                  ))}
                </span>
                <span className="min-w-0 flex-1 text-left">
                  <span className="block font-mono text-[15px] font-bold uppercase tracking-[0.06em]">{t.rotulo}</span>
                  <span className="block text-[13px] leading-tight text-text-3">{t.descricao}</span>
                </span>
                <span className="w-4 text-[var(--accent)]" aria-hidden="true">
                  {ativo && (
                    <svg width="16" height="16" viewBox="0 0 24 24">
                      <path d="M5 12.5l4.5 4.5L19 7.5" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  )}
                </span>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
