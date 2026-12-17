'use client';

// Barra de transmissão: brasão oficial como assinatura à esquerda, links em
// Barlow Condensed e filete dourado na base (manual, "Cabeçalho padrão").
// No celular os links descem para uma barra inferior fixa, ao alcance do polegar.
// A área dos admins não é item do menu público: é um botão "Admin" no canto
// direito da barra de cima (decisão do operador, 18/11/2026).

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { SeletorTema } from './SeletorTema';

type Icone = 'inicio' | 'tabela' | 'jogos' | 'rankings' | 'equipes' | 'edicoes' | 'regulamento';

const LINKS: Array<{ href: string; rotulo: string; curto: string; icone: Icone }> = [
  { href: '/', rotulo: 'Início', curto: 'Início', icone: 'inicio' },
  { href: '/classificacao', rotulo: 'Tabela', curto: 'Tabela', icone: 'tabela' },
  { href: '/jogos', rotulo: 'Jogos', curto: 'Jogos', icone: 'jogos' },
  { href: '/rankings', rotulo: 'Rankings', curto: 'Rankings', icone: 'rankings' },
  { href: '/equipes', rotulo: 'Equipes', curto: 'Equipes', icone: 'equipes' },
  // Histórico: sempre a lista geral de edições, mesmo dentro de uma edição antiga.
  { href: '/edicoes', rotulo: 'Edições', curto: 'Edições', icone: 'edicoes' },
];

/** No computador, o Regulamento também entra na barra (a partir de telas largas). */
const LINKS_TOPO: Array<(typeof LINKS)[number] & { so?: 'lg' }> = [
  ...LINKS,
  { href: '/regulamento', rotulo: 'Regulamento', curto: 'Regras', icone: 'regulamento', so: 'lg' },
];

/** Links que não mudam dentro de uma edição antiga: a lista de edições e o regulamento (só existe na raiz). */
const fixo = (href: string) => href === '/edicoes' || href === '/regulamento';

/** Telas de operação (admin, sorteio, cerimônia) e o link do resultado não levam o menu público. */
const SEM_MENU_PUBLICO = /^\/(admin|sorteio|cerimonia|resultado)(\/|$)/;

function caminhos(pathname: string) {
  // Dentro do histórico (/edicoes/<slug>/...), os links ficam na mesma edição.
  const edicao = /^\/edicoes\/[^/]+/.exec(pathname)?.[0] ?? '';
  const caminho = edicao ? pathname.slice(edicao.length) || '/' : pathname;
  return { edicao, caminho };
}

function destino(edicao: string, href: string) {
  if (fixo(href)) return href;
  return edicao ? (href === '/' ? edicao : edicao + href) : href;
}

function ativoEm(pathname: string, caminho: string, href: string) {
  if (fixo(href)) return pathname === href;
  if (pathname === '/edicoes') return false;
  return href === '/' ? caminho === '/' : caminho.startsWith(href);
}

function IconeNav({ nome, tamanho = 22 }: { nome: Icone; tamanho?: number }) {
  const comum = { fill: 'none', stroke: 'currentColor', strokeWidth: 1.8, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const };
  return (
    <svg width={tamanho} height={tamanho} viewBox="0 0 24 24" aria-hidden="true">
      {nome === 'inicio' && <path {...comum} d="M12 3l7 3v6c0 4.2-3 7.6-7 9-4-1.4-7-4.8-7-9V6l7-3z" />}
      {nome === 'tabela' && (
        <>
          <path {...comum} d="M4 6h16M4 12h16M4 18h16" />
          <path {...comum} d="M8 4v16" />
        </>
      )}
      {nome === 'jogos' && (
        <>
          <circle {...comum} cx="12" cy="12" r="8.5" />
          <path {...comum} d="M12 7.5l3.4 2.5-1.3 4h-4.2l-1.3-4L12 7.5zM12 3.5v4M20.2 9.5l-4.8.5M17 19.5l-2.9-5.5M7 19.5l2.9-5.5M3.8 9.5l4.8.5" />
        </>
      )}
      {nome === 'rankings' && <path {...comum} d="M4 20V12h5v8M9 20V6h6v14M15 20v-9h5v9M3 20h18" />}
      {nome === 'equipes' && <path {...comum} d="M8 4l-4 3 2 4 2-1v10h8V10l2 1 2-4-4-3c-.6 1.4-2.1 2.3-4 2.3S8.6 5.4 8 4z" />}
      {nome === 'regulamento' && <path {...comum} d="M6 3.5h9l3 3V20.5H6zM15 3.5v3h3M9 11h6M9 14.5h6M9 18h4" />}
      {nome === 'edicoes' && <path {...comum} d="M7 4h10v4a5 5 0 01-10 0V4zM7 6H4v1a3 3 0 003 3M17 6h3v1a3 3 0 01-3 3M12 13v4M8 20h8M9 17h6" />}
    </svg>
  );
}

export function Navbar() {
  const pathname = usePathname();
  const { edicao, caminho } = caminhos(pathname);
  const menuPublico = !SEM_MENU_PUBLICO.test(pathname);
  // Cerimônia e telão são projetados, e o Modo Mesário é a beira do campo: tela
  // inteira, sem barra (cada um tem os próprios controles).
  if (/^\/(cerimonia|telao|admin\/mesario)(\/|$)/.test(pathname)) return null;

  return (
    <>
      <nav className="barra-topo fixed inset-x-0 top-0 z-50 nao-imprimir" aria-label="Principal">
        <div className="mx-auto flex h-[calc(var(--altura-barra)-2px)] w-full max-w-[1400px] items-center gap-3 px-4 sm:px-6">
          <Link href={edicao || '/'} className="marca-barra flex shrink-0 items-center gap-2.5 py-1.5" aria-label="Copa Jumentus — início">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/imagens/logo/copa-jumentus-logo.png" alt="" width={30} height={41} className="h-10 w-auto sm:h-12" />
            <span className="flex flex-col leading-none">
              <span className="titulo-hero t-sm text-[19px] text-text-1 sm:text-[22px]">
                Copa <span className="text-[var(--accent)]">Jumentus</span>
              </span>
              <span className="mt-1 font-mono text-[10.5px] font-bold uppercase tracking-[0.16em] text-text-3 sm:text-[11px]">
                Vice City · 2027
              </span>
            </span>
          </Link>

          {menuPublico && (
            <ul className="ml-auto hidden items-stretch self-stretch md:flex">
              {LINKS_TOPO.map((l) => {
                const ativo = ativoEm(pathname, caminho, l.href);
                return (
                  <li key={l.href} className={`flex ${l.so === 'lg' ? 'hidden lg:flex' : ''}`}>
                    <Link
                      href={destino(edicao, l.href)}
                      aria-current={ativo ? 'page' : undefined}
                      className="link-barra"
                      data-ativo={ativo || undefined}
                    >
                      <span className="hidden xl:inline-flex">
                        <IconeNav nome={l.icone} tamanho={18} />
                      </span>
                      {l.rotulo}
                    </Link>
                  </li>
                );
              })}
            </ul>
          )}
          <div className={`flex items-center gap-2 ${menuPublico ? 'ml-auto md:ml-3' : 'ml-auto'}`}>
            <SeletorTema />
            {menuPublico && (
              <Link href="/admin" className="botao-barra gap-1.5 px-2.5 sm:px-3" title="Área dos admins" aria-label="Admin">
                <svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                  <rect x="5" y="11" width="14" height="9" />
                  <path d="M8 11V8a4 4 0 018 0v3" />
                </svg>
                <span className="hidden sm:inline">Admin</span>
              </Link>
            )}
          </div>
        </div>
        <div className="filete !h-[2px]" aria-hidden="true" />
      </nav>

      {menuPublico && (
        <nav className="nav-inferior nao-imprimir fixed inset-x-0 bottom-0 z-50 md:hidden" aria-label="Seções">
          <div className="filete !h-[2px]" aria-hidden="true" />
          <ul className="grid grid-cols-6 px-1">
            {LINKS.map((l) => {
              const ativo = ativoEm(pathname, caminho, l.href);
              return (
                <li key={l.href}>
                  <Link
                    href={destino(edicao, l.href)}
                    aria-current={ativo ? 'page' : undefined}
                    className="item-nav-inferior"
                    data-ativo={ativo || undefined}
                  >
                    <span className="icone-nav-inferior">
                      <IconeNav nome={l.icone} tamanho={21} />
                    </span>
                    {l.curto}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>
      )}
    </>
  );
}

/** Rodapé: assinatura da Copa, atalhos e o Instagram oficial. */
export function Rodape() {
  const pathname = usePathname();
  // O telão vai em tela cheia na TV: o rodapé aparecia embaixo dele (teste de 17/12/2026).
  if (SEM_MENU_PUBLICO.test(pathname) || /^\/telao(\/|$)/.test(pathname)) return null;
  return (
    <footer className="nao-imprimir mx-auto max-w-6xl px-4 pb-28 pt-10 md:pb-10">
      <div className="filete mb-5 w-full opacity-50" aria-hidden="true" />
      <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-4">
        <div className="flex items-center gap-3">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/imagens/logo/copa-jumentus-logo.png" alt="" width={24} height={33} className="h-9 w-auto opacity-80" />
          <div className="leading-tight">
            <p className="titulo-hero t-sm text-base text-text-2">Copa Jumentus</p>
            <p className="font-mono text-[12px] font-semibold uppercase tracking-[0.12em] text-text-3">Vice City · 2027</p>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-x-5 gap-y-2 font-mono text-[13px] font-semibold uppercase tracking-[0.06em] text-text-3">
          <Link href="/regulamento" className="link-rodape">
            Regulamento
          </Link>
          <Link href="/edicoes" className="link-rodape">
            Edições
          </Link>
          <a href="https://www.instagram.com/copajumentus/" target="_blank" rel="noopener noreferrer" className="link-rodape">
            @copajumentus
          </a>
        </div>
      </div>
    </footer>
  );
}
