// Página de um jogador (pedido do operador em 17/12/2026): números da edição, posição
// nos rankings, situação de cartões e os lances jogo a jogo. Nada gravado.

import Link from 'next/link';
import { notFound } from 'next/navigation';
import { LinhaPartida } from '@/components/campeonato/Partidas';
import { Cartao, Escudo, IconeLuva, SeloCapitao, Vazio } from '@/components/campeonato/ui';
import { comAlfa, fundoVisivel, textoSobre, tokensDaEquipe } from '@/lib/campeonato/cores';
import { indices, suspensoes } from '@/lib/campeonato/consultas';
import { caminhoDaEquipe } from '@/lib/domain/campeonato/equipe';
import { urlDaFoto } from '@/lib/domain/campeonato/foto';
import { resumoDoJogador, type LanceDoJogador } from '@/lib/domain/campeonato/jogador';
import { nomeDoJogador, numeroNaCamisa } from '@/lib/domain/campeonato/nomes';
import type { Campeonato } from '@/lib/domain/campeonato/tipos';
import { ehGoleiro } from '@/lib/domain/tipos';

const ROTULO_LANCE: Record<LanceDoJogador['tipo'], string> = {
  gol: 'Gol',
  gol_penalti: 'Gol de pênalti',
  'gol-contra': 'Gol contra',
  assistencia: 'Assistência',
  penalti_perdido: 'Pênalti perdido',
  amarelo: 'Amarelo',
  vermelho: 'Vermelho',
  defesa: 'Defesa',
};

function Lance({ l }: { l: LanceDoJogador }) {
  const destaque = l.tipo === 'gol' || l.tipo === 'gol_penalti';
  return (
    <span
      className="corte-direita inline-flex items-center gap-1.5 px-2 py-1 font-mono text-[12px] font-bold uppercase tracking-wide"
      style={{ background: destaque ? 'var(--accent)' : 'var(--surface2)', color: destaque ? 'var(--on-accent)' : 'var(--text1)' }}
    >
      {(l.tipo === 'amarelo' || l.tipo === 'vermelho') && <Cartao cor={l.tipo} />}
      {ROTULO_LANCE[l.tipo]}
      {l.minuto !== undefined && <span className="opacity-75">{l.minuto}&apos;</span>}
    </span>
  );
}

/** Diagonal da faixa antiga: o lado esquerdo da foto sobe da esquerda para a direita. */
const CORTE_FOTO = 'polygon(34% 0, 100% 0, 100% 100%, 0 100%)';

function Silhueta() {
  return (
    <svg viewBox="0 0 120 160" className="absolute bottom-0 left-[24%] h-[80%] w-auto opacity-40" fill="#F4F2EC" aria-hidden="true">
      <circle cx="60" cy="48" r="28" />
      <path d="M6 160c2-38 24-62 54-62s52 24 54 62z" />
    </svg>
  );
}

function Indicador({ valor, rotulo, destaque, className = '' }: { valor: string | number; rotulo: string; destaque?: boolean; className?: string }) {
  return (
    <div className={`hud-card px-3 py-3 text-center ${className}`}>
      <p className="numero text-4xl" style={{ color: valor === 0 ? 'var(--text3)' : destaque ? 'var(--accent)' : 'var(--text1)' }}>
        {valor}
      </p>
      <p className="hud-label mt-1 !text-[11px]">{rotulo}</p>
    </div>
  );
}

export function PaginaJogador({ c, base, id }: { c: Campeonato; base: string; id: string }) {
  const r = resumoDoJogador(c, decodeURIComponent(id));
  if (!r) notFound();
  const { jogador: j, equipe: e, estatistica: s } = r;
  const { equipe } = indices(c);
  const situacao = suspensoes(c).get(j.id);
  const goleiro = ehGoleiro(j.posicao);
  const capitao = e?.capitaoId === j.id;
  const numero = numeroNaCamisa(j);
  const nome = nomeDoJogador(j);
  const foto = urlDaFoto(j);

  const tokens = e ? tokensDaEquipe(e) : {};
  const fundoNumero = e ? fundoVisivel([e.corSecundaria, e.corPrimaria]) : undefined;
  const fundoPagina = e
    ? [
        `radial-gradient(ellipse 90% 55% at 15% 0%, ${comAlfa(e.corPrimaria, 0.38)} 0%, transparent 70%)`,
        `linear-gradient(180deg, ${tokens['--surface1']} 0%, ${tokens['--background']} 60%)`,
      ].join(', ')
    : undefined;
  const jogados = r.jogos.filter((x) => x.partida.status !== 'agendada');
  const comLance = jogados.filter((x) => x.lances.length > 0).length;

  return (
    <div data-tema="noite" className="relative" style={{ ...tokens, backgroundImage: fundoPagina, color: 'var(--text1)' }}>
      <div className="mx-auto max-w-4xl space-y-6 px-4 pb-20 pt-6 sm:pt-8">
        {e && (
          <Link href={`${base}${caminhoDaEquipe(c, e)}`} className="hud-label inline-flex items-center gap-1.5 !text-[12px] hover:text-[var(--accent)]">
            <span aria-hidden="true">←</span> {e.nome}
          </Link>
        )}

        <header
          data-tema="noite"
          className="hud-clip modulo relative overflow-hidden"
          style={
            e
              ? {
                  color: e.corTexto,
                  background: e.corPrimaria,
                }
              : { background: 'var(--surface2)' }
          }
        >
          {/* Foto do jogador no lugar da antiga faixa diagonal (pedido do operador em 17/12/2026).
              Sem foto, fica o espaço com uma silhueta; a foto é enviada em Admin › Equipes. */}
          <div aria-hidden={!foto} className="absolute inset-y-0 right-0 w-[6.5rem] sm:w-[14rem]">
            <div className="retrato-borda absolute inset-0" style={{ background: '#D4A12A', clipPath: CORTE_FOTO }} />
            <div
              className="absolute inset-y-0 left-[5px] right-0 overflow-hidden sm:left-[7px]"
              style={{ clipPath: CORTE_FOTO, background: `linear-gradient(rgba(6,18,42,0.32), rgba(6,18,42,0.32)), ${e?.corPrimaria ?? 'var(--surface2)'}` }}
            >
              {foto ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={foto} alt={`Foto de ${nome}`} className="h-full w-full object-cover object-[50%_22%]" />
              ) : (
                <Silhueta />
              )}
            </div>
          </div>
          <div className="relative flex items-center gap-4 py-6 pl-5 pr-[7.25rem] sm:gap-6 sm:py-8 sm:pl-8 sm:pr-[15.5rem]">
            <span
              className="numero corte-direita inline-flex h-20 min-w-[5.5rem] shrink-0 items-center justify-center px-3 pr-4 text-6xl sm:h-24 sm:text-7xl"
              style={{ background: fundoNumero ?? 'var(--surface3)', color: fundoNumero ? textoSobre(fundoNumero) : 'var(--text1)' }}
              aria-label={numero ? `Camisa ${numero}` : 'Número a definir'}
            >
              {numero ?? '—'}
            </span>
            <div className="min-w-0">
              <p className="flex items-center gap-2 font-mono text-[12px] font-bold uppercase tracking-[0.14em] opacity-85">
                {e && <Escudo equipe={e} tamanho={22} />}
                {e?.nome ?? 'Sem equipe'}
              </p>
              <h1 className="titulo-hero t-xl break-words text-[2rem] leading-[1.02] min-[440px]:text-4xl sm:text-6xl" style={{ color: e?.corTexto }}>
                {nome}
              </h1>
              <p className="mt-2 flex flex-wrap items-center gap-2">
                {goleiro && (
                  <span className="corte-direita inline-flex items-center gap-1 bg-[rgba(6,18,42,0.55)] px-2 py-0.5 font-mono text-[12px] font-bold uppercase" style={{ color: '#F4F2EC' }}>
                    <IconeLuva tamanho={14} cor="#F4F2EC" /> Goleiro
                  </span>
                )}
                {capitao && (
                  <span className="corte-direita inline-flex items-center gap-1 bg-[rgba(6,18,42,0.55)] px-2 py-0.5 font-mono text-[12px] font-bold uppercase" style={{ color: '#F4F2EC' }}>
                    <SeloCapitao tamanho={16} /> Capitão
                  </span>
                )}
              </p>
            </div>
          </div>
        </header>

        <section aria-label="Números" className={`grid gap-2 ${goleiro && s.goleiro ? 'grid-cols-2 sm:grid-cols-4' : 'grid-cols-2 sm:grid-cols-5'}`}>
          {goleiro && s.goleiro ? (
            <>
              <Indicador valor={s.goleiro.jogos} rotulo="Jogos" />
              <Indicador valor={s.goleiro.golsSofridos} rotulo="Gols sofridos" />
              <Indicador valor={s.goleiro.semSofrerGol} rotulo="Sem sofrer gol" destaque />
              <Indicador valor={s.goleiro.defesas} rotulo="Defesas" destaque />
            </>
          ) : (
            <>
              <Indicador valor={s.gols} rotulo="Gols" destaque />
              <Indicador valor={s.assistencias} rotulo="Assistências" destaque />
              <Indicador valor={s.amarelos} rotulo="Amarelos" />
              <Indicador valor={s.vermelhos} rotulo="Vermelhos" />
              {/* No celular (2 colunas), o 5º número ocupa a linha inteira em vez de ficar sozinho (ajuste de 17/12/2026). */}
              <Indicador valor={r.jogosDoTime} rotulo="Jogos do time" className="col-span-2 sm:col-span-1" />
            </>
          )}
        </section>

        {(r.posicaoArtilharia || r.posicaoAssistencias || situacao?.suspenso || (situacao?.amarelos ?? 0) > 0) && (
          <section aria-label="Rankings e disciplina" className="flex flex-wrap gap-2">
            {r.posicaoArtilharia && (
              <Link href={`${base}/rankings`} className="btn-hud !py-1.5 !text-sm">
                {r.posicaoArtilharia}º na artilharia
              </Link>
            )}
            {r.posicaoAssistencias && (
              <Link href={`${base}/rankings`} className="btn-hud !py-1.5 !text-sm">
                {r.posicaoAssistencias}º nas assistências
              </Link>
            )}
            {situacao?.suspenso ? (
              <span className="corte-direita hud-label inline-flex items-center px-3 py-1.5 !text-[12px]" style={{ background: 'var(--vermelho)', color: '#ffffff' }}>
                Suspenso no próximo jogo
              </span>
            ) : (
              (situacao?.amarelos ?? 0) > 0 && (
                <span className="hud-label inline-flex items-center gap-2 bg-[var(--surface2)] px-3 py-1.5 !text-[12px]">
                  <Cartao cor="amarelo" /> {situacao!.amarelos} de 3 amarelos para suspensão
                </span>
              )
            )}
          </section>
        )}

        <section className="hud-card hud-clip modulo relative p-4 sm:p-5">
          <div className="mb-4 flex items-baseline justify-between gap-3 border-b border-hud pb-3">
            <h2 className="titulo-hero t-sm text-2xl">Jogo a jogo</h2>
            <span className="hud-label !text-[12px]">
              {comLance} {comLance === 1 ? 'jogo' : 'jogos'} com lance
            </span>
          </div>
          {r.jogos.length === 0 ? (
            <Vazio texto="Sem jogos ainda." detalhe="Os jogos do time aparecem aqui depois do sorteio." />
          ) : (
            <ol className="space-y-3">
              {r.jogos.map(({ partida, lances }) => (
                <li key={partida.id} className="space-y-1.5">
                  <LinhaPartida c={c} partida={partida} equipe={equipe} href={`${base}/jogos/${partida.id}`} />
                  {lances.length > 0 && (
                    <div className="flex flex-wrap gap-1.5 pl-1">
                      {lances.map((l) => (
                        <Lance key={l.id} l={l} />
                      ))}
                    </div>
                  )}
                </li>
              ))}
            </ol>
          )}
          <p className="mt-4 text-xs text-text-3">A súmula registra os lances, não quem entrou em campo: a lista mostra todos os jogos do time.</p>
        </section>
      </div>
    </div>
  );
}
