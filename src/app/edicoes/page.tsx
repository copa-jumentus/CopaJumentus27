import Link from 'next/link';
import { Cabecalho, Escudo } from '@/components/campeonato/ui';
import { IndiceSecaoAtual, ProgressoLeitura } from '@/components/campeonato/Movimento';
import { formatarData } from '@/lib/campeonato/consultas';
import { edicoesPublicas } from '@/lib/campeonato/selecao';
import { carregarCampeonato } from '@/lib/repo/campeonato-repo';
import { podio } from '@/lib/domain/campeonato/chaveamento';
import { montarHallDaFama, topDoHall, type JogadorDoHall } from '@/lib/domain/campeonato/hall';
import type { Equipe } from '@/lib/domain/campeonato/tipos';
import { ROTULO_STATUS_CAMPEONATO } from '@/lib/domain/campeonato/tipos';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Edições — Copa Jumentus' };

/** Histórico: toda edição publicada (encerradas continuam consultáveis). */
export default async function Edicoes() {
  const edicoes = await edicoesPublicas();
  const completas = await Promise.all(edicoes.map((e) => carregarCampeonato(e.id)));
  // Campeão de cada edição (pelas súmulas no modelo ou o pódio lançado à mão): diferencia os cartões.
  const campeoes = new Map<number, Equipe | undefined>(
    completas.map((c): [number, Equipe | undefined] => {
      const id = podio(c)?.primeiro ?? c.historico?.podio?.primeiro;
      return [c.id, id ? c.equipes.find((q) => q.id === id) : undefined];
    }),
  );
  const hall = montarHallDaFama(completas);
  return (
    <div className="mx-auto max-w-6xl space-y-6 px-4 pb-20">
      <ProgressoLeitura />
      <Cabecalho titulo="Edições" />
      {(hall.campeoes.length > 0 || hall.jogadores.some((j) => j.gols > 0)) && (
        <IndiceSecaoAtual
          rotulo="Seções da página"
          className="flex flex-wrap gap-2"
          itens={[
            { id: 'lista-edicoes', titulo: 'Edições' },
            { id: 'secao-hall', titulo: 'Hall da fama' },
          ]}
        />
      )}
      {edicoes.length === 0 && <p className="text-sm text-text-3">Nenhuma edição publicada ainda.</p>}
      <ul id="lista-edicoes" className="grid scroll-mt-32 grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {edicoes.map((e) => (
          <li key={e.id}>
            <Link href={`/edicoes/${e.slug}`} className="toque hud-card hud-clip modulo relative flex min-h-[88px] items-center gap-4 p-4">
              {e.escudo && (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={e.escudo} alt="" width={44} height={44} className="h-11 w-auto object-contain" />
              )}
              <span>
                <span className="titulo-hero t-sm block text-2xl">
                  {e.nome}
                  {e.edicao && !e.nome.includes(e.edicao) ? ` ${e.edicao}` : ''}
                </span>
                <span className="hud-label block !text-[13px]">
                  {ROTULO_STATUS_CAMPEONATO[e.status]}
                  {e.inicio ? ` · ${formatarData(e.inicio)}` : ''}
                </span>
                {campeoes.get(e.id) && (
                  <span className="mt-2 flex items-center gap-2">
                    <Escudo equipe={campeoes.get(e.id)} tamanho={30} />
                    <span className="font-mono text-[14px] font-bold uppercase tracking-wide text-[var(--dourado-claro)]">
                      Campeão · {campeoes.get(e.id)!.nome}
                    </span>
                  </span>
                )}
                <span className="hud-label mt-2 block !text-[12px] text-text-1">Ver edição →</span>
              </span>
            </Link>
          </li>
        ))}
      </ul>

      {(hall.campeoes.length > 0 || hall.jogadores.some((j) => j.gols > 0)) && (
        <section id="secao-hall" aria-labelledby="hall" className="scroll-mt-32 space-y-4 pt-4">
          <div>
            <p className="hud-label mb-1">Todas as edições</p>
            <h2 id="hall" className="titulo-hero t-xl text-4xl">
              Hall da fama
            </h2>
          </div>

          {hall.campeoes.length > 0 && (
            <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {hall.campeoes.map((k) => {
                const craque = k.premios.find((p) => /craque/i.test(p.titulo));
                return (
                  <li key={k.edicaoId} className="hud-card hud-clip modulo relative flex items-center gap-4 p-4">
                    <Escudo equipe={k.campeao} tamanho={56} />
                    <div className="min-w-0">
                      <p className="hud-label !text-[12px]">{k.nome}</p>
                      <p className="titulo-hero t-sm truncate text-2xl text-[var(--dourado-claro)]">{k.campeao.nome}</p>
                      {k.vice && <p className="truncate text-sm text-text-2">Vice: {k.vice.nome}</p>}
                      {craque && (
                        <p className="truncate text-sm text-text-2">
                          Craque: <strong className="text-text-1">{craque.jogador}</strong>
                        </p>
                      )}
                    </div>
                  </li>
                );
              })}
            </ul>
          )}

          <div className="grid gap-4 lg:grid-cols-3">
            <ListaHall titulo="Artilheiros" unidade="gols" itens={topDoHall(hall.jogadores, 'gols')} campo="gols" />
            <ListaHall titulo="Garçons" unidade="assist." itens={topDoHall(hall.jogadores, 'assistencias')} campo="assistencias" />
            <ListaHall titulo="Mais títulos" unidade="títulos" itens={topDoHall(hall.jogadores, 'titulos')} campo="titulos" />
          </div>
          <p className="text-xs text-text-3">Os números somam as edições pelo nome de cada jogador. Títulos contam quem estava no elenco campeão.</p>
        </section>
      )}
    </div>
  );
}

function ListaHall({ titulo, unidade, itens, campo }: { titulo: string; unidade: string; itens: JogadorDoHall[]; campo: 'gols' | 'assistencias' | 'titulos' }) {
  // Empatados dividem a posição (1, 1, 3), como nos Rankings.
  const posicoes: number[] = [];
  itens.forEach((it, i) => posicoes.push(i > 0 && it[campo] === itens[i - 1][campo] ? posicoes[i - 1] : i + 1));
  return (
    <section className="hud-card hud-clip modulo relative p-4">
      <h3 className="titulo-hero t-sm mb-3 border-b border-hud pb-2 text-2xl">{titulo}</h3>
      {itens.length === 0 ? (
        <p className="text-sm text-text-3">Ainda sem registros.</p>
      ) : (
        <ol className="divide-y divide-[var(--panel-stroke)]">
          {itens.map((j, i) => (
            <li key={j.chave} className="flex items-center gap-3 py-2">
              <span className="numero w-7 text-lg text-text-2">{posicoes[i]}</span>
              <span className="min-w-0 flex-1">
                <span className="block truncate font-semibold uppercase">{j.nome}</span>
                <span className="block text-xs text-text-3">
                  {j.edicoes} {j.edicoes === 1 ? 'edição' : 'edições'}
                </span>
              </span>
              <span className="text-right">
                <span className="numero block text-3xl leading-none text-[var(--accent)]">{j[campo]}</span>
                <span className="hud-label !text-[10px]">{unidade}</span>
              </span>
            </li>
          ))}
        </ol>
      )}
    </section>
  );
}
