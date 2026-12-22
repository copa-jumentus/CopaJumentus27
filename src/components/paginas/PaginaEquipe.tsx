// Tela de uma equipe (esboço pedido pelo operador em 14/12/2026): campanha, jogos
// e estatísticas individuais do elenco, tudo calculado das súmulas (nada gravado).

import { numeroNaCamisa } from '@/lib/domain/campeonato/nomes';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { LinhaPartida, partesDaData } from '@/components/campeonato/Partidas';
import { Cartao, Escudo, IconeLuva, SeloCapitao, Vazio } from '@/components/campeonato/ui';
import { comAlfa, fundoVisivel, textoSobre, tokensDaEquipe } from '@/lib/campeonato/cores';
import { indices, suspensoes } from '@/lib/campeonato/consultas';
import { acharEquipe, resultadoPara, resumoDaEquipe, type EstatisticaJogador, type Resultado } from '@/lib/domain/campeonato/equipe';
import { compararNoElenco, nomeDoJogador } from '@/lib/domain/campeonato/nomes';
import { caminhoDoJogador } from '@/lib/domain/campeonato/jogador';
import type { Campeonato } from '@/lib/domain/campeonato/tipos';
import { ehGoleiro, rotuloPosicao } from '@/lib/domain/tipos';

const COR_RESULTADO: Record<Resultado, { fundo: string; texto: string; nome: string }> = {
  V: { fundo: 'var(--accent)', texto: 'var(--on-accent)', nome: 'Vitória' },
  E: { fundo: 'var(--surface3)', texto: 'var(--text1)', nome: 'Empate' },
  D: { fundo: 'var(--vermelho)', texto: '#ffffff', nome: 'Derrota' },
};

function SeloResultado({ r, tamanho = 'md' }: { r: Resultado; tamanho?: 'sm' | 'md' }) {
  const cor = COR_RESULTADO[r];
  return (
    <span
      className={`numero corte-direita inline-flex items-center justify-center pr-0.5 ${tamanho === 'sm' ? 'h-5 w-6 text-sm' : 'h-7 w-8 text-lg'}`}
      style={{ background: cor.fundo, color: cor.texto }}
      title={cor.nome}
      aria-label={cor.nome}
    >
      {r}
    </span>
  );
}

function Indicador({ valor, rotulo, destaque }: { valor: string | number; rotulo: string; destaque?: boolean }) {
  const vazio = valor === 0 || valor === '0%';
  return (
    <div className="hud-card px-3 py-3 text-center">
      <p className="numero text-3xl sm:text-4xl" style={{ color: vazio ? 'var(--text3)' : destaque ? 'var(--accent)' : 'var(--text1)' }}>
        {valor}
      </p>
      <p className="hud-label mt-1 !text-[11px]">{rotulo}</p>
    </div>
  );
}

function Destaque({ titulo, nome, valor, unidade }: { titulo: string; nome?: string; valor: number; unidade: string }) {
  return (
    <div className="hud-card hud-clip relative flex items-center gap-3 overflow-hidden px-4 py-3">
      <span className="absolute inset-y-0 left-0 w-[4px]" style={{ background: 'var(--gradient-leonida)' }} aria-hidden="true" />
      <div className="min-w-0 flex-1">
        <p className="hud-label !text-[11px]">{titulo}</p>
        <p className="truncate font-mono text-base font-bold uppercase tracking-wide text-text-1">{nome ?? '—'}</p>
      </div>
      <p className="text-right">
        <span className="numero block text-3xl text-[var(--accent)]">{valor}</span>
        <span className="hud-label !text-[10px]">{unidade}</span>
      </p>
    </div>
  );
}

/** Faixa do próximo compromisso: adversário, dia, hora e campo. */
function ProximoJogo({ c, e, partida, href }: { c: Campeonato; e: Campeonato['equipes'][number]; partida: Campeonato['partidas'][number]; href: string }) {
  const advId = partida.mandanteId === e.id ? partida.visitanteId : partida.mandanteId;
  const adv = c.equipes.find((x) => x.id === advId);
  const { hora, dia } = partesDaData(partida.dataHora);
  const aoVivo = partida.status === 'ao-vivo';
  return (
    <Link href={href} className="hud-card hud-clip group relative flex items-center gap-4 overflow-hidden px-4 py-3 transition hover:brightness-110 sm:px-5">
      <span className="absolute inset-y-0 left-0 w-[4px]" style={{ background: 'var(--accent)' }} aria-hidden="true" />
      <div className="shrink-0">
        <p className="hud-label !text-[11px]" style={{ color: 'var(--accent)' }}>{aoVivo ? 'Ao vivo agora' : 'Próximo jogo'}</p>
        <p className="numero text-3xl leading-none text-text-1">{aoVivo ? 'J' + (partida.numero ?? '') : hora ?? '—'}</p>
        {!aoVivo && dia && <p className="hud-label mt-0.5 !text-[11px]">{dia}</p>}
      </div>
      <span className="h-10 w-px shrink-0 bg-[var(--border-visible)]" aria-hidden="true" />
      <div className="flex min-w-0 flex-1 items-center gap-3">
        <span className="font-mono text-sm font-bold uppercase text-text-3">vs</span>
        {adv ? <Escudo equipe={adv} tamanho={36} /> : null}
        <div className="min-w-0">
          <p className="truncate font-mono text-lg font-bold uppercase tracking-wide text-text-1">{adv?.nome ?? 'A definir'}</p>
          <p className="hud-label truncate !text-[11px]">
            {[partida.numero !== undefined ? `Jogo ${partida.numero}` : partida.rotulo, partida.campo && `Campo ${partida.campo}`].filter(Boolean).join(' · ')}
          </p>
        </div>
      </div>
      <span className="hidden font-mono text-sm font-bold uppercase text-text-2 transition group-hover:translate-x-0.5 group-hover:text-[var(--accent)] sm:inline" aria-hidden="true">Ver jogo →</span>
    </Link>
  );
}

const zero = (n: number) => (n === 0 ? 'text-text-3' : 'text-text-1');

export function PaginaEquipe({ c, base, chave }: { c: Campeonato; base: string; chave: string }) {
  const e = acharEquipe(c, chave);
  if (!e) notFound();
  const r = resumoDaEquipe(c, e.id)!;
  const { equipe } = indices(c);
  const situacao = suspensoes(c);
  const stats = new Map(r.estatisticas.map((s) => [s.jogadorId, s]));

  const elenco = c.jogadores
    .filter((j) => j.equipeId === e.id)
    .map((j) => ({ ...j, goleiro: ehGoleiro(j.posicao) }))
    .sort(compararNoElenco(e.capitaoId));

  const lider = (campo: 'gols' | 'assistencias') =>
    [...r.estatisticas].filter((s) => s[campo] > 0).sort((a, b) => b[campo] - a[campo])[0];
  const artilheiro = lider('gols');
  const garcom = lider('assistencias');
  const nomeDe = (s?: EstatisticaJogador) => {
    const j = s && c.jogadores.find((x) => x.id === s.jogadorId);
    return j ? nomeDoJogador(j) : undefined;
  };
  const goleiro = [...r.estatisticas].filter((s) => s.goleiro).sort((a, b) => b.goleiro!.jogos - a.goleiro!.jogos)[0];

  const fundoNumero = fundoVisivel([e.corSecundaria, e.corPrimaria]);
  const textoNumero = fundoNumero ? textoSobre(fundoNumero) : 'var(--text1)';
  const ultimos = r.campanha.sequencia.slice(-5);
  const encerrados = r.partidas.filter((p) => p.status === 'encerrada').length;
  const dataEstreia = partesDaData(r.partidas[0]?.dataHora);
  const estreia = encerrados === 0 && dataEstreia.dia ? `${dataEstreia.dia.split(' ')[1]} · ${dataEstreia.hora}` : undefined;

  // A página inteira veste as cores do time (pedido do operador em 14/12/2026): tokens do
  // tema Noite trocados por fundo e superfícies tingidos com a principal e acento do time.
  const tokens = tokensDaEquipe(e);
  // Filete da base do cabeçalho no acento do time, a cor que se lê no fundo (estudo de 22/12/2026).
  const filete: Record<string, string> = { '--filete-time': tokens['--accent'] };
  const fundoPagina = [
    `radial-gradient(ellipse 90% 55% at 15% 0%, ${comAlfa(e.corPrimaria, 0.38)} 0%, transparent 70%)`,
    `radial-gradient(ellipse 60% 40% at 100% 30%, ${comAlfa(tokens['--accent'], 0.14)} 0%, transparent 70%)`,
    `linear-gradient(180deg, ${tokens['--surface1']} 0%, ${tokens['--background']} 60%)`,
  ].join(', ');

  return (
    <div data-tema="noite" className="pagina-equipe relative" style={{ ...tokens, backgroundImage: fundoPagina, color: 'var(--text1)' }}>
    <div className="mx-auto max-w-6xl space-y-6 px-4 pb-20 pt-6 sm:pt-8">
      <Link href={`${base}/equipes`} className="hud-label inline-flex items-center gap-1.5 !text-[12px] hover:text-[var(--accent)]">
        <span aria-hidden="true">←</span> Todas as equipes
      </Link>

      {/* Cabeça da equipe nas cores do time: faixa a 45° (manual §7.3), escudo grande, posição e sequência */}
      <header
        data-tema="noite"
        className="hud-clip modulo filete-time relative overflow-hidden"
        style={{
          ...filete,
          color: e.corTexto,
          backgroundImage: `linear-gradient(135deg, ${e.corPrimaria} 0 78%, ${e.corSecundaria} 78% 88%, ${e.corPrimaria} 88% 90.5%, #D4A12A 90.5% 93%, ${e.corPrimaria} 93%)`,
        }}
      >
        <div className="pointer-events-none absolute inset-0 opacity-[0.08]" style={{ backgroundImage: 'repeating-linear-gradient(45deg, currentColor 0 1px, transparent 1px 7px)' }} aria-hidden="true" />
        <div className="relative flex flex-col gap-5 px-5 py-6 sm:flex-row sm:items-center sm:px-8 sm:py-8">
          <div className="flex items-center gap-4 sm:gap-6">
            <Escudo equipe={e} tamanho={96} />
            <div className="min-w-0">
              <p className="font-mono text-[12px] font-bold uppercase tracking-[0.14em] opacity-85">
                {e.sigla}
                {e.numeroTabela !== undefined && <span> · T{e.numeroTabela}</span>}
              </p>
              <h1 className="titulo-hero t-xl text-4xl leading-[1.02] sm:text-6xl" style={{ color: e.corTexto }}>
                {e.nome}
              </h1>
              {r.grupo && r.campanha.jogos > 0 && (
                <p className="mt-2 font-mono text-sm font-bold uppercase tracking-wide opacity-90">
                  {r.grupo.posicao}º no {r.grupo.grupoNome} · {r.grupo.pontos} {r.grupo.pontos === 1 ? 'ponto' : 'pontos'}
                </p>
              )}
            </div>
          </div>
          <div className="self-start bg-[rgba(6,18,42,0.55)] px-3 py-2 backdrop-blur-sm sm:ml-auto sm:self-center sm:text-right" style={{ color: '#F4F2EC' }}>
            <p className="font-mono text-[11px] font-bold uppercase tracking-[0.14em] opacity-85">{ultimos.length === 0 && estreia ? 'Estreia' : 'Últimos jogos'}</p>
            <div className="mt-1.5 flex gap-1.5 sm:justify-end">
              {ultimos.length === 0 ? (
                <span className="font-mono text-sm font-semibold uppercase opacity-90">
                  {estreia ?? 'Ainda não jogou'}
                </span>
              ) : (
                ultimos.map((x, i) => <SeloResultado key={i} r={x} />)
              )}
            </div>
          </div>
        </div>
      </header>

      {/* Números da campanha */}
      <section aria-label="Campanha" className="grid grid-cols-4 gap-2 sm:grid-cols-8">
        <Indicador valor={r.campanha.jogos} rotulo="Jogos" />
        <Indicador valor={r.campanha.vitorias} rotulo="Vitórias" destaque />
        <Indicador valor={r.campanha.empates} rotulo="Empates" />
        <Indicador valor={r.campanha.derrotas} rotulo="Derrotas" />
        <Indicador valor={r.campanha.golsPro} rotulo="Gols pró" />
        <Indicador valor={r.campanha.golsContra} rotulo="Gols contra" />
        <Indicador valor={r.campanha.saldo > 0 ? `+${r.campanha.saldo}` : r.campanha.saldo} rotulo="Saldo" />
        <Indicador valor={`${r.campanha.aproveitamento}%`} rotulo="Aproveit." destaque />
      </section>

      {r.proximo && <ProximoJogo c={c} e={e} partida={r.proximo} href={`${base}/jogos/${r.proximo.id}`} />}

      {/* Destaques do time: só depois do primeiro jogo */}
      {r.campanha.jogos > 0 && (
      <section aria-label="Destaques" className="grid gap-2 sm:grid-cols-3">
        <Destaque titulo="Artilheiro do time" nome={nomeDe(artilheiro)} valor={artilheiro?.gols ?? 0} unidade="gols" />
        <Destaque titulo="Garçom do time" nome={nomeDe(garcom)} valor={garcom?.assistencias ?? 0} unidade="assist." />
        <Destaque titulo="Paredão" nome={nomeDe(goleiro)} valor={goleiro?.goleiro?.semSofrerGol ?? 0} unidade="sem sofrer gol" />
      </section>
      )}

      <div className="grid gap-6 lg:grid-cols-[1fr_1.15fr]">
        {/* Jogos da equipe */}
        <section className="hud-card hud-clip modulo relative p-4 sm:p-5">
          <div className="mb-4 flex items-baseline justify-between gap-3 border-b border-hud pb-3">
            <h2 className="titulo-hero t-sm text-2xl">Jogos</h2>
            <span className="hud-label !text-[12px]">
              {encerrados} de {r.partidas.length} jogados
            </span>
          </div>
          {r.partidas.length === 0 ? (
            <Vazio texto="Sem jogos ainda." detalhe="Os confrontos aparecem aqui depois do sorteio." />
          ) : (
            <ol className="space-y-2">
              {r.partidas.map((p) => {
                const res = resultadoPara(p, e.id);
                return (
                  <li key={p.id} className="flex items-center gap-2">
                    {encerrados > 0 && (
                      <span className="w-8 shrink-0 text-center">
                        {res ? <SeloResultado r={res} tamanho="sm" /> : <span className="inline-block h-5 w-6 border border-dashed border-[var(--border-visible)]" aria-hidden="true" />}
                      </span>
                    )}
                    <div className="min-w-0 flex-1">
                      <LinhaPartida c={c} partida={p} equipe={equipe} href={`${base}/jogos/${p.id}`} destaque={p.id === r.proximo?.id} />
                    </div>
                  </li>
                );
              })}
            </ol>
          )}
        </section>

        {/* Elenco com estatísticas individuais */}
        <section className="hud-card hud-clip modulo relative flex flex-col p-4 sm:p-5">
          <div className="mb-3 flex items-baseline justify-between gap-3 border-b border-hud pb-3">
            <h2 className="titulo-hero t-sm text-2xl">Elenco e números</h2>
            <span className="hud-label !text-[12px]">{elenco.length} jogadores</span>
          </div>
          {elenco.length === 0 ? (
            <Vazio texto="Elenco a definir." detalhe="Os elencos saem no sorteio." />
          ) : (
            // A tabela estica até o fim do cartão: as linhas dividem a altura que sobra
            // ao lado da lista de jogos, sem deixar vazio embaixo.
            <div className="flex-1">
            <table className="h-full w-full text-sm">
              <thead>
                <tr className="hud-label h-px !text-[11px] text-text-3">
                  <th className="pb-2 text-left font-semibold" colSpan={2}>Jogador</th>
                  <th className="w-9 pb-2 text-center font-semibold" title="Gols">G</th>
                  <th className="w-9 pb-2 text-center font-semibold" title="Assistências">A</th>
                  <th className="w-16 pb-2 text-center font-semibold" title="Cartões">Cartões</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--panel-stroke)]">
                {elenco.map((j) => {
                  const s = stats.get(j.id);
                  const ehCapitao = e.capitaoId === j.id;
                  return (
                    <tr key={j.id} className="align-middle">
                      <td className="w-14 py-2.5">
                        <span
                          className="numero corte-direita inline-flex h-9 w-11 items-center justify-center pr-1 text-2xl"
                          style={{
                            background: j.numero !== undefined ? (fundoNumero ?? 'var(--surface3)') : 'var(--surface2)',
                            color: j.numero !== undefined ? textoNumero : 'var(--text3)',
                          }}
                        >
                          {numeroNaCamisa(j) ?? '—'}
                        </span>
                      </td>
                      <td className="py-2.5 pr-2">
                        <span className="flex min-w-0 items-center gap-1.5">
                          <Link href={`${base}${caminhoDoJogador(j)}`} className="toque truncate font-mono text-[17px] font-bold uppercase tracking-wide text-text-1 hover:text-[var(--accent)] hover:underline">
                            {nomeDoJogador(j)}
                          </Link>
                          {j.goleiro && <IconeLuva tamanho={15} cor="var(--accent-armor)" />}
                          {ehCapitao && <SeloCapitao tamanho={18} />}
                          {situacao.get(j.id)?.suspenso && (
                            <span className="corte-direita hud-label px-1.5 py-0.5 !text-[10px]" style={{ background: 'var(--vermelho)', color: '#ffffff' }}>
                              Suspenso
                            </span>
                          )}
                        </span>
                        <span className="mt-0.5 block font-mono text-[12px] font-semibold uppercase tracking-wide text-text-3">
                          {s?.goleiro
                            ? `${s.goleiro.jogos} ${s.goleiro.jogos === 1 ? 'jogo' : 'jogos'} · ${s.goleiro.golsSofridos} ${s.goleiro.golsSofridos === 1 ? 'sofrido' : 'sofridos'}${s.goleiro.defesas ? ` · ${s.goleiro.defesas} ${s.goleiro.defesas === 1 ? 'defesa' : 'defesas'}` : ''}`
                            : j.goleiro ? 'Goleiro' : rotuloPosicao(j.posicao)}
                          {s && s.penaltisConvertidos + s.penaltisPerdidos > 0 && ` · pênaltis ${s.penaltisConvertidos}/${s.penaltisConvertidos + s.penaltisPerdidos}`}
                        </span>
                      </td>
                      <td className={`numero text-center text-2xl ${zero(s?.gols ?? 0)}`}>{s?.gols ?? 0}</td>
                      <td className={`numero text-center text-2xl ${zero(s?.assistencias ?? 0)}`}>{s?.assistencias ?? 0}</td>
                      <td className="text-center">
                        {s && s.amarelos + s.vermelhos > 0 ? (
                          <span className="inline-flex items-center gap-2">
                            {s.amarelos > 0 && <span className="inline-flex items-center gap-0.5"><Cartao cor="amarelo" /><span className="numero text-base">{s.amarelos}</span></span>}
                            {s.vermelhos > 0 && <span className="inline-flex items-center gap-0.5"><Cartao cor="vermelho" /><span className="numero text-base">{s.vermelhos}</span></span>}
                          </span>
                        ) : (
                          <span className="text-text-3">—</span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
            </div>
          )}
        </section>
      </div>
    </div>
    </div>
  );
}
