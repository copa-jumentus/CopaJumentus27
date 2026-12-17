import Image from 'next/image';
import Link from 'next/link';
import { EscudoPorNome, SeloCapitao } from '@/components/campeonato/ui';
import { HudCard } from '@/components/HudCard';
import { PoteInterativo, type InscritoDoPote } from '@/components/PoteInterativo';
import { marcaPorNome } from '@/lib/campeonato/marcas';
import { campeonatoDoAdmin } from '@/lib/campeonato/selecao';
import { formatarInstante } from '@/lib/campeonato/consultas';
import { NOME_COMPETICAO, SUBTITULO_COMPETICAO } from '@/lib/config';
import type { Jogador } from '@/lib/domain/tipos';
import { poteDeGoleiros, poteDeLinha } from '@/lib/domain/validacao';
import { carregarCadastro } from '@/lib/repo/cadastro';

export const dynamic = 'force-dynamic';

export const metadata = { title: 'Pote do sorteio — Copa Jumentus' };

export default async function PaginaPote() {
  const campeonato = await campeonatoDoAdmin();
  const { jogadores, times, problemas, ignorados, origem } = await carregarCadastro(campeonato.id);
  // Sorteio já oficializado: a página avisa e não convida a sortear de novo.
  const feitoEm = campeonato.sorteioOficializadoEm;
  // Sem estrelas no que vai para a página (nem nos dados do cliente).
  const semNivel = (j: Jogador): InscritoDoPote => ({ id: j.id, nome: j.nome, apelido: j.apelido, posicao: j.posicao });
  const pote = poteDeLinha(jogadores).map(semNivel);
  const goleiros = poteDeGoleiros(jogadores).map(semNivel);
  const porTime = times.length > 0 ? pote.length / times.length : 0;

  return (
    <>
      {/* ---------------- HERO ----------------
           A key art e uma arte unica da comissao: skyline, ponte, palmeiras e o
           wordmark ja compostos. Substitui o palco montado em CSS. O h1 continua
           existindo em sr-only, porque o titulo aqui e pixel, nao texto. */}
      <section className="relative">
        {/* A arte e 4:1. Em telas largas ela preenche sozinha; no celular vira uma
            tira de ~94px, entao recebe um ceu em volta para ganhar presenca. */}
        <div className="relative w-full overflow-hidden py-10 sm:py-0">
          {/* Preenchimento: a propria arte ampliada e desfocada. Casa as cores da
              emenda por construcao, em vez de adivinhar um gradiente. */}
          <div
            className="pointer-events-none absolute inset-0 scale-110 sm:hidden"
            style={{
              backgroundImage: 'url(/banner-copa-jumentus.webp)',
              backgroundSize: 'cover',
              backgroundPosition: 'center',
              filter: 'blur(26px) saturate(1.15)',
            }}
            aria-hidden="true"
          />
          <h1 className="sr-only">
            {NOME_COMPETICAO} {SUBTITULO_COMPETICAO}
          </h1>
          <Image
            src="/banner-copa-jumentus.webp"
            alt={`${NOME_COMPETICAO} ${SUBTITULO_COMPETICAO}`}
            width={2000}
            height={504}
            priority
            sizes="100vw"
            className="relative block h-auto w-full"
          />
          {/* Dissolve da arte para o marinho profundo do sistema */}
          <div
            className="pointer-events-none absolute inset-x-0 bottom-0 h-[30%] sm:h-[14%]"
            style={{ backgroundImage: 'linear-gradient(180deg, transparent 0%, var(--background) 92%)' }}
            aria-hidden="true"
          />
        </div>

        <div className="relative mx-auto max-w-5xl px-4 pb-16 pt-8 text-center">
          <p className="hud-label mb-5">Edição 2027 · Comissão organizadora</p>

          <p className="mx-auto max-w-xl text-sm leading-relaxed text-text-2 sm:text-base">
            Sorteio com a mesma composição de níveis em todos os times. {times.length} times começando do zero, um pote de{' '}
            {pote.length} jogadores de linha e {goleiros.length} goleiros. Na cerimônia saem primeiro os goleiros e depois a
            linha, um por um, em ordem aleatória, sem mostrar estrelas.
          </p>

          {feitoEm && (
            <div role="status" data-testid="aviso-sorteio-feito" className="mx-auto mt-8 max-w-xl text-left">
            <HudCard className="border-l-[3px] border-l-[var(--success)] px-5 py-4">
              <p className="hud-label mb-1 text-[11px]" style={{ color: 'var(--success)' }}>
                Sorteio feito
              </p>
              <p className="text-sm text-text-1 sm:text-base">
                O sorteio desta edição já foi feito e oficializado em {formatarInstante(feitoEm)}. Os elencos oficiais estão em
                Equipes. Rever a cerimônia não muda nada no campeonato.
              </p>
            </HudCard>
            </div>
          )}

          <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
            {feitoEm ? (
              <>
                <Link href="/admin/equipes" className="btn-cta">
                  <span>Ver os elencos</span>
                </Link>
                <Link href="/cerimonia" className="btn-hud">
                  Rever a cerimônia
                </Link>
              </>
            ) : (
              <>
                <Link href="/cerimonia" className="btn-cta">
                  <span>Iniciar sorteio</span>
                </Link>
                <Link href="/admin/inscricoes" className="btn-hud">
                  Gerenciar inscrições
                </Link>
              </>
            )}
          </div>
        </div>
      </section>

      {/* ---------------- METRICAS ----------------
           Dados vivem no campo escuro, nunca sobre o ceu aceso. */}
      <section className="relative px-4 pt-6">
        <div className="mx-auto grid max-w-2xl grid-cols-2 gap-3 sm:grid-cols-4">
          {/* Números em off-white e dourado, sem cores fora do manual. */}
          <Metrica rotulo="Times" valor={String(times.length)} cor="var(--text1)" />
          <Metrica rotulo="No pote" valor={String(pote.length)} cor="var(--text1)" />
          <Metrica rotulo="Goleiros" valor={String(goleiros.length)} cor="var(--text1)" />
          <Metrica rotulo="Linha por time" valor={Number.isInteger(porTime) ? String(porTime) : porTime.toFixed(1)} cor="var(--accent)" />
        </div>
      </section>

      {/* ---------------- PENDENCIAS DO CADASTRO ---------------- */}
      {problemas.length > 0 && (
        <section className="relative px-4 pt-8">
          <HudCard className="mx-auto max-w-2xl border-l-[3px] border-l-[var(--warning)] px-4 py-4">
            <p className="hud-label mb-2 text-[10px]" style={{ color: 'var(--warning)' }}>
              Cadastro com {problemas.length} pendência{problemas.length > 1 ? 's' : ''} — sorteio
              bloqueado
            </p>
            <ul className="max-h-72 space-y-1 overflow-y-auto font-mono text-xs text-text-2">
              {problemas.map((p) => (
                <li key={p}>{p}</li>
              ))}
            </ul>
          </HudCard>
        </section>
      )}

      {/* ---------------- TIMES ---------------- */}
      <section className="relative px-4 py-10">
        <div className="mx-auto max-w-6xl">
          <CabecalhoSecao
            titulo={`Os ${times.length} times`}
            legenda="Começam vazios. O capitão é escolhido pelo time depois do sorteio e registrado em Admin › Equipes."
          />

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {times.map((time, i) => {
              const marca = marcaPorNome(time.nome);
              return (
                <HudCard key={time.id} clip className="modulo overflow-hidden">
                  <div
                    className="malha-camisa flex items-center gap-3 px-4 py-3.5"
                    style={
                      marca
                        ? {
                            color: marca.corTexto,
                            backgroundImage: `linear-gradient(135deg, ${marca.corPrimaria} 0 82%, ${marca.corSecundaria} 82% 91%, ${marca.corPrimaria} 91% 93%, #D4A12A 93% 95%, ${marca.corPrimaria} 95%)`,
                          }
                        : { background: 'var(--surface2)' }
                    }
                  >
                    <EscudoPorNome nome={time.nome} tamanho={44} />
                    <div className="min-w-0 flex-1">
                      <span
                        className="font-mono text-xs font-bold uppercase tracking-wider opacity-80"
                        style={{ color: marca?.corTexto }}
                      >
                        #{String(i + 1).padStart(2, '0')} · {marca?.sigla ?? 'MLS'}
                      </span>
                      <h3
                        className="titulo-hero t-sm truncate text-2xl"
                        style={{ color: marca?.corTexto }}
                      >
                        {time.nome}
                      </h3>
                    </div>
                  </div>

                </HudCard>
              );
            })}
          </div>
        </div>
      </section>

      {/* ---------------- POTE ---------------- */}
      <section className="relative px-4 py-10">
        <div className="mx-auto max-w-6xl">
          <CabecalhoSecao
            titulo="O pote"
            legenda={`${pote.length} jogadores de linha e ${goleiros.length} goleiros disponíveis para o sorteio`}
          />

          <PoteInterativo pote={pote} goleiros={goleiros} />
        </div>
      </section>

      <footer className="px-4 py-16 text-center">
        <p className="hud-label text-[10px]">
          {origem === 'banco'
            ? `Cadastro de Admin › Inscrições${ignorados ? ` · ${ignorados} na lista de espera` : ''}`
            : 'Elenco de demonstração — cadastre os jogadores em Admin › Inscrições'}
        </p>
      </footer>
    </>
  );
}

function Metrica({ rotulo, valor, cor }: { rotulo: string; valor: string; cor: string }) {
  return (
    <HudCard className="px-3 py-3 text-left">
      <p className="hud-label text-[10px]">{rotulo}</p>
      <p className="numero text-3xl" style={{ color: cor }}>
        {valor}
      </p>
    </HudCard>
  );
}

function CabecalhoSecao({ titulo, legenda }: { titulo: string; legenda: string }) {
  return (
    <div className="mb-6">
      <h2 className="titulo-hero text-3xl sm:text-4xl">{titulo}</h2>
      <p className="mt-1 text-sm text-text-2">{legenda}</p>
    </div>
  );
}
