import { BotaoEnviar } from '@/components/admin/BotaoEnviar';
import { Aviso, Escudo, Secao } from '@/components/campeonato/ui';
import { ZONA } from '@/components/campeonato/TabelaClassificacao';
import { grupoEncerrado, indices } from '@/lib/campeonato/consultas';
import { campeonatoDoAdmin } from '@/lib/campeonato/selecao';
import { calcularClassificacao, empatesPendentes } from '@/lib/domain/campeonato/classificacao';
import { estadoDaConferencia, faseDefineVagas } from '@/lib/domain/campeonato/chaveamento';
import type { Campeonato, Fase } from '@/lib/domain/campeonato/tipos';
import {
  conferirFaseAcao,
  desfazerConferenciaAcao,
  criarFase,
  decidirDesempate,
  definirGruposManual,
  editarFase,
  excluirFase,
  gerarJogosDosGrupos,
  moverFase,
  sortearGruposDaFase,
} from '../../acoes';

export const dynamic = 'force-dynamic';
const VOLTA = '/admin/fases';

function Volta() {
  return <input type="hidden" name="volta" value={VOLTA} />;
}

const quando = (iso: string) =>
  new Date(iso).toLocaleString('pt-BR', { timeZone: 'America/Sao_Paulo', day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' });

/** Conferência da classificação final antes de liberar o mata-mata (17/12/2026). */
function Conferencia({ c, fase }: { c: Campeonato; fase: Fase }) {
  const { equipe } = indices(c);
  const e = estadoDaConferencia(c, fase.id);
  const zonaDe = (pos: number) => fase.zonas?.find((z) => pos >= z.de && pos <= z.ate)?.zona;
  const cor = e.estado === 'pendente' || e.estado === 'mudou' ? { background: 'var(--warning-bg)', color: 'var(--warning-text)' } : undefined;
  return (
    <div className="mb-4 rounded-component border border-hud p-3" style={cor} data-testid="conferencia">
      <p className="hud-label mb-1 text-[11px]">Conferência antes do mata-mata</p>
      {e.estado === 'aguardando' && (
        <p className="text-sm text-text-2">
          As vagas do mata-mata abrem depois que todos os jogos desta fase terminarem, os empates forem decididos e um admin conferir a classificação final aqui.
        </p>
      )}
      {e.estado !== 'aguardando' && (
        <>
          <p className="mb-2 text-sm font-semibold">
            {e.estado === 'pendente' && 'Grupo encerrado. Confira a classificação final com a súmula em papel antes de liberar o mata-mata.'}
            {e.estado === 'conferida' && `Conferida${e.conferencia.por ? ` por ${e.conferencia.por}` : ''} em ${quando(e.conferencia.em)}. As vagas do mata-mata estão liberadas.`}
            {e.estado === 'mudou' && 'Um resultado mudou depois da conferência e a classificação ficou diferente. As vagas voltaram a ficar em aberto: confira de novo.'}
          </p>
          <ol className="mb-3 grid gap-1 text-sm sm:grid-cols-2">
            {e.ordem.map((id, i) => {
              const z = zonaDe(i + 1);
              const mudouAqui = e.estado === 'mudou' && e.conferencia.ordem[i] !== id;
              return (
                <li key={id} className="flex items-center gap-2 rounded-component bg-[var(--surface1)] px-2 py-1" style={{ boxShadow: z ? `inset 4px 0 0 ${ZONA[z].cor}` : undefined }}>
                  <span className="numero w-6 text-right">{i + 1}º</span>
                  <Escudo equipe={equipe.get(id)} tamanho={20} />
                  <span className="min-w-0 flex-1 truncate">{equipe.get(id)?.nome ?? id}</span>
                  {z && <span className="hud-label text-[10px] text-text-3">{ZONA[z].rotulo}</span>}
                  {mudouAqui && <span className="hud-label text-[10px]">mudou</span>}
                </li>
              );
            })}
          </ol>
          <div className="flex flex-wrap gap-2">
            {e.estado !== 'conferida' && (
              <form action={conferirFaseAcao}>
                <Volta />
                <input type="hidden" name="faseId" value={fase.id} />
                <BotaoEnviar className="btn-cta" confirmar="Toque de novo para confirmar">
                  <span>Confirmar classificação e liberar o mata-mata</span>
                </BotaoEnviar>
              </form>
            )}
            {e.estado !== 'pendente' && (
              <form action={desfazerConferenciaAcao}>
                <Volta />
                <input type="hidden" name="faseId" value={fase.id} />
                <BotaoEnviar perigo confirmar="Desfazer mesmo?">
                  Desfazer conferência
                </BotaoEnviar>
              </form>
            )}
          </div>
        </>
      )}
    </div>
  );
}

export default async function Fases({ searchParams }: { searchParams: Promise<{ erro?: string }> }) {
  const { erro } = await searchParams;
  const c = await campeonatoDoAdmin();
  const { equipe } = indices(c);

  return (
    <div className="space-y-6">
      <h1 className="titulo-hero t-xl text-4xl">Fases e grupos</h1>
      <p className="text-sm text-text-2">
        {c.modelo === 'copa-jumentus-8'
          ? 'Modelo oficial: o Grupo Único e os 34 jogos vêm prontos e as equipes de cada jogo saem do sorteio de T1 a T8 (Partidas). Aqui ficam as zonas e as decisões de empate.'
          : null}
      </p>
      <p className="text-sm text-text-2" hidden={c.modelo === 'copa-jumentus-8'}>
        O formato é livre: crie as fases na ordem em que acontecem. Fases de grupos geram os jogos de todos contra todos; no
        mata-mata, os confrontos são criados em Partidas.
      </p>
      <Aviso texto={erro} />

      {c.fases.map((fase, i) => {
        const grupos = c.grupos.filter((g) => g.faseId === fase.id);
        const jogos = c.partidas.filter((p) => p.faseId === fase.id).length;
        const grupoDe = new Map(grupos.flatMap((g, gi) => g.equipeIds.map((id) => [id, gi])));
        const quantidade = grupos.length || 2;
        const pendentes = grupos.filter((g) => grupoEncerrado(c, g.id)).flatMap((g) =>
          empatesPendentes(
            calcularClassificacao(g.equipeIds, c.partidas.filter((p) => p.grupoId === g.id), c.pontuacao, c.criterios, { desempates: fase.desempates }),
          ).map((ids) => ({ grupo: g.nome, ids })),
        );
        return (
          <Secao key={fase.id} titulo={fase.nome} acao={<span className="hud-label text-[10px]">{jogos} jogos</span>}>
            {fase.zonas && fase.zonas.length > 0 && (
              <p className="mb-3 flex flex-wrap gap-x-4 gap-y-1 text-xs text-text-2">
                {fase.zonas.map((z) => (
                  <span key={`${z.de}-${z.ate}`} className="flex items-center gap-1.5">
                    <span className="inline-block h-3 w-[3px]" style={{ background: ZONA[z.zona].cor }} aria-hidden="true" />
                    {ZONA[z.zona].rotulo}: {z.de}º a {z.ate}º
                  </span>
                ))}
              </p>
            )}
            {faseDefineVagas(c, fase.id) && <Conferencia c={c} fase={fase} />}
            {pendentes.map(({ grupo, ids }) => (
              <form key={ids.join()} action={decidirDesempate} className="mb-4 rounded-component p-3" style={{ background: 'var(--warning-bg)', color: 'var(--warning-text)' }}>
                <Volta />
                <input type="hidden" name="faseId" value={fase.id} />
                <input type="hidden" name="equipes" value={ids.join(',')} />
                <p className="mb-2 text-sm font-semibold">
                  {grupo}: empate em todos os critérios entre {ids.map((id) => equipe.get(id)?.nome ?? id).join(', ')}. O sistema não sorteia: defina a ordem.
                </p>
                <div className="flex flex-wrap items-end gap-2">
                  {ids.map((id, k) => (
                    <label key={id} className="flex items-center gap-2">
                      <span className="text-sm">{equipe.get(id)?.nome ?? id}</span>
                      <select name={`ordem_${id}`} defaultValue={k + 1} className="campo !w-auto" aria-label={`Posição de ${equipe.get(id)?.nome ?? id} no desempate`}>
                        {ids.map((_, n) => (
                          <option key={n} value={n + 1}>
                            {n + 1}º
                          </option>
                        ))}
                      </select>
                    </label>
                  ))}
                  <button type="submit" className="btn-mini">
                    Decidir
                  </button>
                </div>
              </form>
            ))}
            <div className="flex flex-wrap items-end gap-2">
              <form action={editarFase} className="flex flex-1 flex-wrap items-end gap-2">
                <Volta />
                <input type="hidden" name="faseId" value={fase.id} />
                <label className="min-w-[12rem] flex-1">
                  <span className="rotulo-campo">Nome</span>
                  <input name="nome" defaultValue={fase.nome} className="campo" />
                </label>
                <label>
                  <span className="rotulo-campo">Tipo</span>
                  <select name="tipo" defaultValue={fase.tipo} className="campo">
                    <option value="grupos">Grupos (pontos corridos)</option>
                    <option value="mata-mata">Mata-mata</option>
                  </select>
                </label>
                <button type="submit" className="btn-mini">
                  Salvar
                </button>
              </form>
              {(['cima', 'baixo'] as const).map((direcao) => (
                <form key={direcao} action={moverFase}>
                  <Volta />
                  <input type="hidden" name="faseId" value={fase.id} />
                  <input type="hidden" name="direcao" value={direcao} />
                  <button type="submit" className="btn-mini" disabled={direcao === 'cima' ? i === 0 : i === c.fases.length - 1} aria-label={`Mover fase para ${direcao}`}>
                    {direcao === 'cima' ? '↑' : '↓'}
                  </button>
                </form>
              ))}
              <form action={excluirFase}>
                <Volta />
                <input type="hidden" name="faseId" value={fase.id} />
                <BotaoEnviar perigo confirmar="Excluir fase?">
                  Excluir
                </BotaoEnviar>
              </form>
            </div>

            {fase.tipo === 'grupos' && c.modelo !== 'copa-jumentus-8' && (
              <div className="mt-5 space-y-4 border-t border-hud pt-4">
                <form action={sortearGruposDaFase} className="flex flex-wrap items-end gap-2">
                  <Volta />
                  <input type="hidden" name="faseId" value={fase.id} />
                  <label>
                    <span className="rotulo-campo">Quantidade de grupos</span>
                    <input name="quantidade" type="number" min={1} max={c.equipes.length} defaultValue={quantidade} className="campo w-28" />
                  </label>
                  <button type="submit" className="btn-hud !py-2 !text-sm">
                    Sortear aleatoriamente
                  </button>
                </form>

                <form action={definirGruposManual} className="space-y-3">
                  <Volta />
                  <input type="hidden" name="faseId" value={fase.id} />
                  <input type="hidden" name="quantidade" value={quantidade} />
                  <p className="rotulo-campo">Ou defina à mão ({quantidade} grupos)</p>
                  <div className="grid gap-2 sm:grid-cols-2 xl:grid-cols-3">
                    {c.equipes.map((e) => (
                      <label key={e.id} className="flex items-center gap-2 rounded-component bg-[var(--surface1)] px-2 py-1.5">
                        <Escudo equipe={e} tamanho={22} />
                        <span className="min-w-0 flex-1 truncate text-sm">{e.nome}</span>
                        <select name={`grupo_${e.id}`} defaultValue={grupoDe.get(e.id) ?? -1} className="campo !min-h-0 w-20 !py-1 text-sm">
                          <option value={-1}>—</option>
                          {Array.from({ length: quantidade }, (_, gi) => (
                            <option key={gi} value={gi}>
                              {String.fromCharCode(65 + gi)}
                            </option>
                          ))}
                        </select>
                      </label>
                    ))}
                  </div>
                  <button type="submit" className="btn-mini">
                    Salvar grupos
                  </button>
                </form>

                {grupos.length > 0 && (
                  <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                    {grupos.map((g) => (
                      <div key={g.id} className="rounded-component bg-[var(--surface1)] p-3">
                        <p className="titulo-hero t-sm mb-2 text-base">{g.nome}</p>
                        <ul className="space-y-1 text-sm">
                          {g.equipeIds.map((id) => (
                            <li key={id} className="flex items-center gap-2">
                              <Escudo equipe={equipe.get(id)} tamanho={18} />
                              {equipe.get(id)?.nome}
                            </li>
                          ))}
                        </ul>
                      </div>
                    ))}
                  </div>
                )}

                <form action={gerarJogosDosGrupos}>
                  <Volta />
                  <input type="hidden" name="faseId" value={fase.id} />
                  <button type="submit" className="btn-cta" disabled={grupos.length === 0}>
                    <span>Gerar jogos dos grupos</span>
                  </button>
                  <p className="mt-2 text-xs text-text-3">Cria só os confrontos que faltam. Datas e horários você edita em Partidas.</p>
                </form>
              </div>
            )}
          </Secao>
        );
      })}

      <Secao titulo="Nova fase">
        <form action={criarFase} className="flex flex-wrap items-end gap-2">
          <Volta />
          <label className="min-w-[12rem] flex-1">
            <span className="rotulo-campo">Nome</span>
            <input name="nome" placeholder="Ex.: Quartas de final" required className="campo" />
          </label>
          <label>
            <span className="rotulo-campo">Tipo</span>
            <select name="tipo" defaultValue="mata-mata" className="campo">
              <option value="grupos">Grupos (pontos corridos)</option>
              <option value="mata-mata">Mata-mata</option>
            </select>
          </label>
          <button type="submit" className="btn-mini">
            Adicionar
          </button>
        </form>
      </Secao>
    </div>
  );
}
