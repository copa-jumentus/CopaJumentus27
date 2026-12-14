import Link from 'next/link';
import { GuardaAdmin } from '@/components/admin/GuardaAdmin';
import { NavAdmin, type ItemAdmin } from '@/components/admin/NavAdmin';
import { SeletorTema } from '@/components/SeletorTema';
import { exigirAdmin } from '@/lib/auth/servidor';
import { idDoCampeonatoDoAdmin } from '@/lib/campeonato/selecao';
import { ROTULO_STATUS_CAMPEONATO } from '@/lib/domain/campeonato/tipos';
import { listarCampeonatos } from '@/lib/repo/campeonato-repo';
import { sair } from '../acoes-conta';

const ITENS: readonly ItemAdmin[] = [
  { href: '/admin', rotulo: 'Painel', icone: 'painel' },
  { href: '/admin/campeonatos', rotulo: 'Campeonatos', icone: 'campeonatos', grupo: 'Campeonato' },
  { href: '/admin/campeonato', rotulo: 'Dados e regras', icone: 'campeonato' },
  { href: '/admin/inscricoes', rotulo: 'Inscrições', icone: 'inscricoes' },
  { href: '/admin/equipes', rotulo: 'Equipes', icone: 'equipes' },
  { href: '/sorteio', rotulo: 'Sorteio', icone: 'sorteio' },
  { href: '/admin/fases', rotulo: 'Fases e grupos', icone: 'fases', grupo: 'Jogos' },
  { href: '/admin/partidas', rotulo: 'Partidas', icone: 'partidas' },
  { href: '/admin/mesario', rotulo: 'Modo Mesário', icone: 'mesario' },
  { href: '/admin/pagamentos', rotulo: 'Pagamentos', icone: 'pagamentos', grupo: 'Dinheiro' },
  { href: '/admin/financeiro', rotulo: 'Financeiro', icone: 'financeiro' },
  { href: '/admin/artes', rotulo: 'Artes', icone: 'artes', grupo: 'Divulgação' },
  { href: '/admin/admins', rotulo: 'Admins', icone: 'admins', grupo: 'Acesso' },
];

export default async function LayoutAdmin({ children }: { children: React.ReactNode }) {
  const conta = await exigirAdmin({ permitirTrocaPendente: true });
  const [lista, idAtual] = await Promise.all([listarCampeonatos(), idDoCampeonatoDoAdmin()]);
  const atual = lista.find((c) => c.id === idAtual);
  return (
    <GuardaAdmin>
      <div className="mx-auto max-w-7xl px-4 pb-20 pt-4">
        <div className="mb-4 flex items-center gap-2 border-b border-hud pb-3">
          <div className="lg:hidden">
            <NavAdmin itens={ITENS} modo="gaveta" />
          </div>
          <span className="hud-label hidden lg:inline" style={{ color: 'var(--accent)' }}>
            Área dos admins
          </span>
          <div className="ml-auto flex items-center gap-2">
            <SeletorTema />
            <Link href="/admin/conta" className="btn-mini" title="Minha conta">
              {conta.nome}
            </Link>
            <form action={sair}>
              <button type="submit" className="btn-mini">
                Sair
              </button>
            </form>
          </div>
        </div>
        <div className="lg:grid lg:grid-cols-[15rem_minmax(0,1fr)] lg:gap-8">
          <aside className="hidden lg:block">
            <NavAdmin itens={ITENS} modo="lateral" />
          </aside>
          <div className="min-w-0">
            {atual && (
              <p className="mb-6 flex flex-wrap items-center gap-2 text-sm text-text-2">
                <span className="hud-label !text-[11px]">Editando</span>
                <span className="font-semibold text-text-1">
                  {atual.nome}
                  {atual.edicao && !atual.nome.includes(atual.edicao) ? ` ${atual.edicao}` : ''}
                </span>
                <span className="text-text-3">· {ROTULO_STATUS_CAMPEONATO[atual.status]}</span>
                {lista.length > 1 && (
                  <Link href="/admin/campeonatos" className="underline decoration-dotted underline-offset-4">
                    trocar
                  </Link>
                )}
              </p>
            )}
            {children}
          </div>
        </div>
      </div>
    </GuardaAdmin>
  );
}
