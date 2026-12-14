import { AutoAtualizar } from '@/components/campeonato/AutoAtualizar';
import { ChaveMataMata, LinhaPartida } from '@/components/campeonato/Partidas';
import { AvisoEdicaoSemJogos, Cabecalho, Numero, Vazio, edicaoSemJogos } from '@/components/campeonato/ui';
import { indices, partidasDaFase } from '@/lib/campeonato/consultas';
import { andamento, projecaoMataMata } from '@/lib/domain/campeonato/andamento';
import { resumirJogos, type ResumoJogos } from '@/lib/domain/campeonato/classificacao';
import type { Campeonato, Partida } from '@/lib/domain/campeonato/tipos';

function Resumo({ r, compacto }: { r: ResumoJogos; compacto?: boolean }) {
  if (compacto) {
    return (
      <p className="hud-label !text-[12px] text-text-3">
        {r.jogos} {r.jogos === 1 ? 'jogo' : 'jogos'} · {r.empates} {r.empates === 1 ? 'empate' : 'empates'} · {r.gols} gols · média {r.mediaGols.toLocaleString('pt-BR')}
      </p>
    );
  }
  return (
    <div className="hud-card relative grid grid-cols-4 gap-2 px-4 py-4">
      <Numero valor={r.jogos} rotulo="Jogos" />
      <Numero valor={r.empates} rotulo="Empates" />
      <Numero valor={r.gols} rotulo="Gols" />
      <Numero valor={r.mediaGols.toLocaleString('pt-BR')} rotulo="Média de gols" />
    </div>
  );
}

/**
 * Jogos por fase e rodada, em linhas compactas (horário à esquerda, um time por linha).
 * Atalhos fixos no topo levam ao jogo de agora, a cada rodada e ao mata-mata.
 */
export function PaginaJogos({ c, base }: { c: Campeonato; base: string }) {
  const { equipe } = indices(c);
  const a = andamento(c.partidas);
  const agora = a.aoVivo[0] ?? a.proxima;
  const projecao = projecaoMataMata(c);
  const modelo = c.modelo === 'copa-jumentus-8';

  const linhas = (lista: Partida[]) => (
    <div className="grid grid-cols-1 gap-2 lg:grid-cols-2">
      {lista.map((p) => (
        <LinhaPartida
          key={p.id}
          c={c}
          partida={p}
          equipe={equipe}
          href={`${base}/jogos/${p.id}`}
          projecao={projecao.get(p.id)}
          destaque={p.id === a.proxima?.id && a.aoVivo.length === 0}
        />
      ))}
    </div>
  );

  // Atalhos principais (fixos no topo): agora, cada dia e o mata-mata. As rodadas ficam numa
  // segunda linha que quebra no celular, sem rolagem lateral.
  const principais: Array<{ href: string; rotulo: string; agora?: boolean }> = [];
  if (agora?.numero !== undefined) principais.push({ href: `#j${agora.numero}`, rotulo: a.aoVivo.length ? 'Ao vivo' : 'Próximo', agora: true });
  const diasComRodada = [...new Set(c.partidas.filter((p) => p.rodada !== undefined).map((p) => p.dia).filter((d): d is number => !!d))].sort((x, y) => x - y);
  if (diasComRodada.length > 1) diasComRodada.forEach((d) => principais.push({ href: `#dia-${d}`, rotulo: `Dia ${d}` }));
  const rodadasTodas: number[] = [];
  for (const fase of c.fases) {
    const partidas = partidasDaFase(c, fase.id);
    const rodadas = [...new Set(partidas.map((p) => p.rodada).filter((r): r is number => r !== undefined))].sort((x, y) => x - y);
    if (rodadas.length) rodadasTodas.push(...rodadas);
    else if (partidas.length) principais.push({ href: `#fase-${fase.id}`, rotulo: fase.nome });
  }
  const primeiraRodadaDoDia = new Map<number, number>();
  for (const p of c.partidas.filter((p) => p.rodada !== undefined && p.dia).sort((x, y) => x.rodada! - y.rodada!)) {
    if (!primeiraRodadaDoDia.has(p.dia!)) primeiraRodadaDoDia.set(p.dia!, p.rodada!);
  }
  const algumEncerrado = c.partidas.some((p) => p.status === 'encerrada');

  return (
    <div className="mx-auto max-w-6xl space-y-8 px-4 pb-20">
      <AutoAtualizar ativo={a.aoVivo.length > 0} />
      <Cabecalho
        titulo="Jogos"
        legenda={
          a.total === 0
            ? undefined
            : a.terminou
              ? `Campeonato encerrado · ${a.total} jogos.`
              : `${a.encerrados} de ${a.total} jogos encerrados${a.dia ? ` · Dia ${a.dia}` : ''}.`
        }
      />

      {edicaoSemJogos(c) ? (
        <AvisoEdicaoSemJogos base={base} />
      ) : c.partidas.length === 0 ? (
        <Vazio texto="A tabela de jogos ainda não saiu." detalhe="Os jogos aparecem aqui assim que a organização definir os confrontos." />
      ) : (
        <>
          {principais.length > 1 && (
            <nav
              aria-label="Ir para"
              className="barra-atalhos sticky top-[var(--altura-barra)] z-30 -mx-4 px-4 py-2"
            >
              <ul className="flex flex-wrap gap-2">
                {principais.map((at) => (
                  <li key={at.href}>
                    <a
                      href={at.href}
                      className="chip-nav"
                      data-ao-vivo={(at.agora && a.aoVivo.length > 0) || undefined}
                      data-agora={(at.agora && a.aoVivo.length === 0) || undefined}
                    >
                      {at.agora && a.aoVivo.length > 0 && <span className="mr-1.5 h-1.5 w-1.5 animate-pulse rounded-full bg-[var(--vermelho)]" aria-hidden="true" />}
                      {at.rotulo}
                    </a>
                  </li>
                ))}
              </ul>
            </nav>
          )}

          {rodadasTodas.length > 1 && (
            <nav aria-label="Rodadas">
              <ul className="flex flex-wrap items-center gap-1.5">
                <li className="hud-label mr-1 !text-[11px] !text-text-3" aria-hidden="true">
                  Rodadas
                </li>
                {rodadasTodas.map((r) => (
                  <li key={r}>
                    <a href={`#rodada-${r}`} className="chip-nav chip-pequeno" aria-label={`Rodada ${r}`}>
                      R{r}
                    </a>
                  </li>
                ))}
              </ul>
            </nav>
          )}

          {algumEncerrado && <Resumo r={resumirJogos(c.partidas)} />}

          {c.fases.map((fase) => {
            const partidas = partidasDaFase(c, fase.id);
            if (partidas.length === 0) return null;
            const rodadas = [...new Set(partidas.map((p) => p.rodada).filter((r): r is number => r !== undefined))].sort((x, y) => x - y);
            const semRodada = partidas.filter((p) => p.rodada === undefined);
            const chave = modelo && fase.tipo === 'mata-mata' && semRodada.some((p) => p.numero === 34);
            return (
              <section key={fase.id} id={`fase-${fase.id}`} className="scroll-mt-32 space-y-6">
                <h2 className="titulo-hero t-sm text-3xl">{fase.nome}</h2>
                {rodadas.map((r) => {
                  const daRodada = partidas.filter((p) => p.rodada === r);
                  const dias = [...new Set(daRodada.map((p) => p.dia).filter(Boolean))];
                  return (
                    <div key={r} id={`rodada-${r}`} className="scroll-mt-32 space-y-3">
                      {dias.length === 1 && primeiraRodadaDoDia.get(dias[0]!) === r && (
                        <span id={`dia-${dias[0]}`} className="block scroll-mt-32" aria-hidden="true" />
                      )}
                      <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 border-b border-hud pb-2">
                        <h3 className="titulo-hero t-sm text-xl">
                          Rodada {r}
                          {dias.length === 1 && <span className="hud-label ml-3 !text-[12px]">Dia {dias[0]}</span>}
                        </h3>
                        {resumirJogos(daRodada).jogos > 0 && <Resumo r={resumirJogos(daRodada)} compacto />}
                      </div>
                      {linhas(daRodada)}
                    </div>
                  );
                })}
                {semRodada.length > 0 && (chave ? <ChaveMataMata c={c} equipe={equipe} base={base} projecao={projecao} /> : linhas(semRodada))}
              </section>
            );
          })}
        </>
      )}
    </div>
  );
}
