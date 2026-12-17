'use client';

// Menu do admin (decisão do operador em 25/11/2026; revisão visual em 14/12/2026):
// barra lateral fixa no computador e, no celular, uma gaveta que abre pelo botão
// "Menu". Itens agrupados por assunto, com ícone, e o item ativo no dourado
// metálico de ponta cortada.

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';

export type IconeAdmin =
  | 'painel'
  | 'campeonatos'
  | 'inscricoes'
  | 'campeonato'
  | 'fases'
  | 'partidas'
  | 'equipes'
  | 'pagamentos'
  | 'financeiro'
  | 'artes'
  | 'sorteio'
  | 'admins'
  | 'mesario';

export interface ItemAdmin {
  href: string;
  rotulo: string;
  icone?: IconeAdmin;
  /** Título do grupo que começa neste item. */
  grupo?: string;
}

function IconeItem({ nome }: { nome: IconeAdmin }) {
  const c = { fill: 'none', stroke: 'currentColor', strokeWidth: 1.8, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const };
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true" className="shrink-0">
      {nome === 'painel' && <path {...c} d="M4 4h7v7H4zM13 4h7v4h-7zM13 10h7v10h-7zM4 13h7v7H4z" />}
      {nome === 'campeonatos' && <path {...c} d="M7 4h10v4a5 5 0 01-10 0V4zM7 6H4v1a3 3 0 003 3M17 6h3v1a3 3 0 01-3 3M12 13v4M8 20h8M9 17h6" />}
      {nome === 'inscricoes' && <path {...c} d="M9 4h6v3H9zM7 5.5H5V21h14V5.5h-2M8.5 11h7M8.5 14.5h7M8.5 18h4" />}
      {nome === 'campeonato' && <path {...c} d="M12 3.5l1.6 1.2 2-.2.7 1.9 1.8.9-.3 2 1.2 1.6-1.2 1.6.3 2-1.8.9-.7 1.9-2-.2L12 18.3l-1.6-1.2-2 .2-.7-1.9-1.8-.9.3-2L5 10.9l1.2-1.6-.3-2 1.8-.9.7-1.9 2 .2zM12 8.5a2.5 2.5 0 110 5 2.5 2.5 0 010-5z" />}
      {nome === 'fases' && <path {...c} d="M4 5h5v4H4zM4 15h5v4H4zM15 10h5v4h-5zM9 7h3v10H9M12 12h3" />}
      {nome === 'partidas' && (
        <>
          <circle {...c} cx="12" cy="12" r="8.5" />
          <path {...c} d="M12 7.5l3.4 2.5-1.3 4h-4.2l-1.3-4L12 7.5z" />
        </>
      )}
      {nome === 'equipes' && <path {...c} d="M8 4l-4 3 2 4 2-1v10h8V10l2 1 2-4-4-3c-.6 1.4-2.1 2.3-4 2.3S8.6 5.4 8 4z" />}
      {nome === 'pagamentos' && <path {...c} d="M3.5 6.5h17v11h-17zM3.5 10h17M7 14.5h3" />}
      {nome === 'financeiro' && <path {...c} d="M4 20V10M9.5 20V5M15 20v-7M20.5 20V8M3 20h18" />}
      {nome === 'artes' && <path {...c} d="M4 4h16v16H4zM4 16l5-5 4 4 2-2 5 5M15.5 8.5h.01" />}
      {nome === 'sorteio' && <path {...c} d="M5 5h14v14H5zM9 9h.01M15 9h.01M12 12h.01M9 15h.01M15 15h.01" />}
      {nome === 'admins' && <path {...c} d="M12 3.5l7 3v5.5c0 4-3 7.3-7 8.5-4-1.2-7-4.5-7-8.5V6.5l7-3zM9 12l2 2 4-4" />}
      {nome === 'mesario' && <path {...c} d="M8 4h8M12 4v3M12 21a7 7 0 100-14 7 7 0 000 14zM12 11v3.5l2 1.5" />}
    </svg>
  );
}

function Lista({ itens, aoEscolher }: { itens: readonly ItemAdmin[]; aoEscolher?: () => void }) {
  const pathname = usePathname();
  const ativo = (href: string) => (href === '/admin' ? pathname === '/admin' : pathname === href || pathname.startsWith(`${href}/`));
  return (
    <ul className="space-y-0.5">
      {itens.map((i) => {
        const atual = ativo(i.href);
        return (
          <li key={i.href}>
            {i.grupo && <p className="titulo-grupo-admin">{i.grupo}</p>}
            <Link
              href={i.href}
              onClick={aoEscolher}
              aria-current={atual ? 'page' : undefined}
              className="item-nav-admin flex min-h-[2.75rem] items-center gap-3 px-3.5 text-[15px] font-semibold transition-colors duration-150"
              data-ativo={atual || undefined}
            >
              {i.icone && <IconeItem nome={i.icone} />}
              {i.rotulo}
            </Link>
          </li>
        );
      })}
    </ul>
  );
}

export function NavAdmin({ itens, modo }: { itens: readonly ItemAdmin[]; modo: 'lateral' | 'gaveta' }) {
  const [aberto, setAberto] = useState(false);
  const pathname = usePathname();

  // Fecha a gaveta ao trocar de página e com Esc.
  useEffect(() => setAberto(false), [pathname]);
  useEffect(() => {
    if (!aberto) return;
    const tecla = (e: KeyboardEvent) => e.key === 'Escape' && setAberto(false);
    window.addEventListener('keydown', tecla);
    const antes = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', tecla);
      document.body.style.overflow = antes;
    };
  }, [aberto]);

  if (modo === 'lateral') {
    return (
      <nav aria-label="Admin" className="painel-nav-admin sticky top-[calc(var(--altura-barra)+1rem)] max-h-[calc(100dvh-var(--altura-barra)-2rem)] overflow-y-auto py-3">
        <Lista itens={itens} />
      </nav>
    );
  }

  return (
    <>
      <button
        type="button"
        className="botao-barra gap-2.5 px-3 lg:hidden"
        aria-expanded={aberto}
        aria-controls="gaveta-admin"
        aria-label="Abrir o menu do admin"
        onClick={() => setAberto(true)}
      >
        <span aria-hidden className="flex flex-col gap-[4px]">
          <span className="block h-[2px] w-[16px] bg-current" />
          <span className="block h-[2px] w-[16px] bg-current" />
          <span className="block h-[2px] w-[11px] bg-current" />
        </span>
        <span>Menu</span>
      </button>
      {aberto && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <button type="button" aria-label="Fechar o menu" className="veu-gaveta absolute inset-0" onClick={() => setAberto(false)} />
          <nav id="gaveta-admin" aria-label="Admin" className="gaveta-admin absolute inset-y-0 left-0 w-[17.5rem] max-w-[85vw] overflow-y-auto pb-8">
            <div className="flex items-center justify-between gap-3 border-b border-hud px-4 py-3">
              <div className="flex items-center gap-2.5">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src="/imagens/logo/copa-jumentus-logo.png" alt="" width={24} height={33} className="h-9 w-auto" />
                <span className="leading-none">
                  <span className="titulo-hero t-sm block text-lg">Copa Jumentus</span>
                  <span className="hud-label !text-[11px] !text-[var(--accent)]">Área dos admins</span>
                </span>
              </div>
              <button type="button" className="botao-barra w-10 px-0" onClick={() => setAberto(false)} aria-label="Fechar o menu">
                <svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M6 6l12 12M18 6L6 18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
                </svg>
              </button>
            </div>
            <div className="pt-2">
              <Lista itens={itens} aoEscolher={() => setAberto(false)} />
            </div>
          </nav>
        </div>
      )}
    </>
  );
}
