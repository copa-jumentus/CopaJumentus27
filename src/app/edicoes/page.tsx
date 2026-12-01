import Link from 'next/link';
import { Cabecalho, Escudo } from '@/components/campeonato/ui';
import { formatarData } from '@/lib/campeonato/consultas';
import { edicoesPublicas } from '@/lib/campeonato/selecao';
import { carregarCampeonato } from '@/lib/repo/campeonato-repo';
import { podio } from '@/lib/domain/campeonato/chaveamento';
import type { Equipe } from '@/lib/domain/campeonato/tipos';
import { ROTULO_STATUS_CAMPEONATO } from '@/lib/domain/campeonato/tipos';

export const dynamic = 'force-dynamic';
export const metadata = { title: 'Edições — Copa Jumentus' };

/** Histórico: toda edição publicada (encerradas continuam consultáveis). */
export default async function Edicoes() {
  const edicoes = await edicoesPublicas();
  // Campeão de cada edição (pelas súmulas no modelo ou o pódio lançado à mão): diferencia os cartões.
  const campeoes = new Map<number, Equipe | undefined>(
    await Promise.all(
      edicoes.map(async (e): Promise<[number, Equipe | undefined]> => {
        const c = await carregarCampeonato(e.id);
        const id = podio(c)?.primeiro ?? c.historico?.podio?.primeiro;
        return [e.id, id ? c.equipes.find((q) => q.id === id) : undefined];
      }),
    ),
  );
  return (
    <div className="mx-auto max-w-6xl space-y-6 px-4 pb-20">
      <Cabecalho titulo="Edições" />
      {edicoes.length === 0 && <p className="text-sm text-text-3">Nenhuma edição publicada ainda.</p>}
      <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {edicoes.map((e) => (
          <li key={e.id}>
            <Link href={`/edicoes/${e.slug}`} className="hud-card hud-clip modulo relative flex min-h-[88px] items-center gap-4 p-4">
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
    </div>
  );
}
