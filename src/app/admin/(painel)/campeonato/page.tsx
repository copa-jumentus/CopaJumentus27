import { Aviso, Secao } from '@/components/campeonato/ui';
import { ROTULO_CRITERIO, ROTULO_STATUS_CAMPEONATO, TITULOS_PREMIO, type Premio, type StatusCampeonato } from '@/lib/domain/campeonato/tipos';
import { campeonatoDoAdmin } from '@/lib/campeonato/selecao';
import { escreverRankingManual } from '@/lib/domain/campeonato/historico';
import { aplicarModeloAcao, moverCriterio, moverPremioAcao, removerPremioAcao, salvarCampeonato, salvarHistoricoAcao, salvarPremioAcao } from '../../acoes';

export const dynamic = 'force-dynamic';
const VOLTA = '/admin/campeonato';

export default async function ConfigCampeonato({ searchParams }: { searchParams: Promise<{ erro?: string; ok?: string }> }) {
  const { erro, ok } = await searchParams;
  const c = await campeonatoDoAdmin();

  return (
    <div className="space-y-6">
      <h1 className="titulo-hero t-xl text-4xl">Campeonato</h1>
      <Aviso texto={erro} />
      <Aviso texto={ok} tipo="ok" />

      <Secao titulo="Dados e pontuação">
        <form key={JSON.stringify([c.id, c.status, c.nome, c.edicao, c.local, c.endereco, c.linkMapa])} action={salvarCampeonato} className="grid gap-4 sm:grid-cols-2">
          <input type="hidden" name="volta" value={VOLTA} />
          <Campo rotulo="Nome" nome="nome" valor={c.nome} obrigatorio />
          <Campo rotulo="Edição" nome="edicao" valor={c.edicao} />
          <label className="block">
            <span className="rotulo-campo">Status</span>
            <select key={`${c.id}-${c.status}`} name="status" defaultValue={c.status} className="campo">
              {(Object.keys(ROTULO_STATUS_CAMPEONATO) as StatusCampeonato[]).map((s) => (
                <option key={s} value={s}>
                  {ROTULO_STATUS_CAMPEONATO[s]}
                  {s === 'rascunho' ? ' (fora do site público)' : ''}
                </option>
              ))}
            </select>
          </label>
          <Campo rotulo="Endereço no histórico (/edicoes/…)" nome="slug" valor={c.slug} />
          <Campo rotulo="Subtítulo" nome="subtitulo" valor={c.subtitulo} />
          <Campo rotulo="Banner (caminho ou URL, ~4:1)" nome="banner" valor={c.banner} />
          <Campo rotulo="Escudo da edição (caminho ou URL)" nome="escudo" valor={c.escudo} />
          <Campo rotulo="Início" nome="inicio" tipo="date" valor={c.inicio} />
          <Campo rotulo="Término" nome="fim" tipo="date" valor={c.fim} />
          <Campo rotulo="Local" nome="local" valor={c.local} />
          <Campo rotulo="Endereço do local (Como chegar)" nome="endereco" valor={c.endereco} />
          <div>
            <Campo rotulo="Link do mapa (Google Maps, https://…)" nome="linkMapa" tipo="url" valor={c.linkMapa} />
            <p className="mt-1 text-xs text-text-3">
              É este link que o botão Como chegar abre. Se ele levar ao lugar errado, cole o link certo do Google Maps (ou apague para usar o endereço).
            </p>
          </div>
          <Campo rotulo="Inscrição por jogador (R$)" nome="valorInscricao" tipo="number" valor={String(c.valorInscricao)} passo="0.01" />
          <div className="grid grid-cols-3 gap-3 sm:col-span-2">
            <Campo rotulo="Vitória" nome="vitoria" tipo="number" valor={String(c.pontuacao.vitoria)} />
            <Campo rotulo="Empate" nome="empate" tipo="number" valor={String(c.pontuacao.empate)} />
            <Campo rotulo="Derrota" nome="derrota" tipo="number" valor={String(c.pontuacao.derrota)} />
          </div>
          <div className="sm:col-span-2">
            <button type="submit" className="btn-cta">
              <span>Salvar</span>
            </button>
          </div>
        </form>
      </Secao>

      <Secao titulo="Formato">
        <p className="mb-3 text-sm text-text-2">
          {c.modelo === 'copa-jumentus-8'
            ? 'Modelo oficial: Copa Jumentus · 8 times · 34 jogos (Grupo Único em turno único e mata-mata com repescagem).'
            : 'Formato livre: fases, grupos e partidas definidos à mão.'}
        </p>
        {c.partidas.length === 0 ? (
          <form action={aplicarModeloAcao}>
            <input type="hidden" name="volta" value={VOLTA} />
            <button type="submit" className="btn-cta" disabled={c.equipes.length !== 8}>
              <span>Aplicar modelo oficial (34 jogos)</span>
            </button>
            {c.equipes.length !== 8 && <p className="mt-2 text-xs text-text-3">O modelo precisa de exatamente 8 equipes.</p>}
            <p className="mt-2 text-xs text-text-3">Substitui as fases e grupos atuais pelo Grupo Único e o mata-mata. Só sem partidas.</p>
          </form>
        ) : (
          <p className="text-xs text-text-3">O formato só muda em campeonato sem partidas.</p>
        )}
      </Secao>

      <Secao titulo="Premiação individual">
        <p className="mb-3 text-sm text-text-2">
          Aparece no Início e nos Rankings da edição, na ordem abaixo. O jogador é texto livre, para valer também em edições antigas sem elenco
          cadastrado.
        </p>
        {(c.premios ?? []).length > 0 && (
          <ol className="mb-4 space-y-2">
            {(c.premios ?? []).map((p, i, lista) => (
              <li key={p.id} className="rounded-component bg-[var(--surface1)] p-3">
                <FormPremio premio={p} equipes={c.equipes} jogadores={c.jogadores.map((j) => j.nome)} />
                <div className="mt-2 flex gap-2">
                  {(['cima', 'baixo'] as const).map((direcao) => (
                    <form key={direcao} action={moverPremioAcao}>
                      <input type="hidden" name="volta" value={VOLTA} />
                      <input type="hidden" name="premioId" value={p.id} />
                      <input type="hidden" name="direcao" value={direcao} />
                      <button
                        type="submit"
                        className="btn-mini"
                        disabled={direcao === 'cima' ? i === 0 : i === lista.length - 1}
                        aria-label={`Mover ${p.titulo} para ${direcao}`}
                      >
                        {direcao === 'cima' ? '↑' : '↓'}
                      </button>
                    </form>
                  ))}
                  <form action={removerPremioAcao} className="ml-auto">
                    <input type="hidden" name="volta" value={VOLTA} />
                    <input type="hidden" name="premioId" value={p.id} />
                    <button type="submit" className="btn-mini" data-perigo>
                      Remover
                    </button>
                  </form>
                </div>
              </li>
            ))}
          </ol>
        )}
        <p className="hud-label mb-2 !text-[13px]">Novo prêmio</p>
        <FormPremio equipes={c.equipes} jogadores={c.jogadores.map((j) => j.nome)} />
      </Secao>

      <Secao titulo="Edição antiga (sem súmulas)">
        <p className="mb-3 text-sm text-text-2">
          Para edições jogadas antes do sistema: o pódio e os rankings oficiais lançados aqui aparecem no Início e nos Rankings enquanto a
          edição não tiver súmulas. Uma linha por jogador, no formato <span className="font-mono text-text-1">Nome; Equipe; número</span>.
        </p>
        <form action={salvarHistoricoAcao} className="grid gap-3">
          <input type="hidden" name="volta" value={VOLTA} />
          <div className="grid gap-3 sm:grid-cols-3">
            {(
              [
                ['primeiro', '1º lugar'],
                ['segundo', '2º lugar'],
                ['terceiro', '3º lugar'],
              ] as const
            ).map(([campo, rotulo]) => (
              <label key={campo}>
                <span className="rotulo-campo">{rotulo}</span>
                <select name={campo} defaultValue={c.historico?.podio?.[campo] ?? ''} className="campo">
                  <option value="">—</option>
                  {c.equipes.map((e) => (
                    <option key={e.id} value={e.id}>
                      {e.nome}
                    </option>
                  ))}
                </select>
              </label>
            ))}
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <label>
              <span className="rotulo-campo">Artilharia</span>
              <textarea
                name="artilharia"
                rows={8}
                defaultValue={escreverRankingManual(c.historico?.artilharia, c.equipes)}
                placeholder={'Edu; Roma; 5\nCauã; Roma; 4'}
                className="campo font-mono"
              />
            </label>
            <label>
              <span className="rotulo-campo">Assistências</span>
              <textarea
                name="assistencias"
                rows={8}
                defaultValue={escreverRankingManual(c.historico?.assistencias, c.equipes)}
                placeholder={'Pasquale; Roma; 2'}
                className="campo font-mono"
              />
            </label>
          </div>
          <div>
            <button type="submit" className="btn-mini">
              Salvar histórico
            </button>
          </div>
        </form>
      </Secao>

      <Secao titulo="Critérios de desempate">
        <p className="mb-3 text-sm text-text-2">
          Aplicados de cima para baixo, só entre as equipes que continuam empatadas. Confronto direto com 3 ou mais é uma
          minitabela dos jogos entre elas. Empate em tudo fica pendente em Fases e grupos, para decidir à mão.
        </p>
        <ol className="space-y-2">
          {c.criterios.map((cr, i) => (
            <li key={cr} className="flex items-center gap-3 rounded-component bg-[var(--surface1)] px-3 py-2">
              <span className="w-6 font-mono text-sm text-text-3">{i + 1}</span>
              <span className="flex-1 font-semibold">{ROTULO_CRITERIO[cr]}</span>
              {(['cima', 'baixo'] as const).map((direcao) => (
                <form key={direcao} action={moverCriterio}>
                  <input type="hidden" name="volta" value={VOLTA} />
                  <input type="hidden" name="criterio" value={cr} />
                  <input type="hidden" name="direcao" value={direcao} />
                  <button
                    type="submit"
                    className="btn-mini"
                    disabled={direcao === 'cima' ? i === 0 : i === c.criterios.length - 1}
                    aria-label={`Mover ${ROTULO_CRITERIO[cr]} para ${direcao}`}
                  >
                    {direcao === 'cima' ? '↑' : '↓'}
                  </button>
                </form>
              ))}
            </li>
          ))}
        </ol>
      </Secao>
    </div>
  );
}

/** Formulário de um prêmio (novo ou existente). Sugestões de título e de nome por datalist. */
function FormPremio({ premio, equipes, jogadores }: { premio?: Premio; equipes: Array<{ id: string; nome: string }>; jogadores: string[] }) {
  const sufixo = premio?.id ?? 'novo';
  return (
    <form action={salvarPremioAcao} className="grid gap-2 sm:grid-cols-[1fr_1fr_1fr_8rem_auto] sm:items-end">
      <input type="hidden" name="volta" value={VOLTA} />
      {premio && <input type="hidden" name="premioId" value={premio.id} />}
      <label>
        <span className="rotulo-campo">Prêmio</span>
        <input name="titulo" list="titulos-premio" defaultValue={premio?.titulo ?? ''} required placeholder="Artilheiro" className="campo" />
      </label>
      <label>
        <span className="rotulo-campo">Jogador</span>
        <input name="jogador" list={`jogadores-${sufixo}`} defaultValue={premio?.jogador ?? ''} required className="campo" />
        <datalist id={`jogadores-${sufixo}`}>
          {jogadores.map((n) => (
            <option key={n} value={n} />
          ))}
        </datalist>
      </label>
      <label>
        <span className="rotulo-campo">Equipe</span>
        <select name="equipeId" defaultValue={premio?.equipeId ?? ''} className="campo">
          <option value="">Sem equipe</option>
          {equipes.map((e) => (
            <option key={e.id} value={e.id}>
              {e.nome}
            </option>
          ))}
        </select>
      </label>
      <label>
        <span className="rotulo-campo">Número</span>
        <input name="detalhe" defaultValue={premio?.detalhe ?? ''} placeholder="12 gols" className="campo" />
      </label>
      <button type="submit" className="btn-mini">
        {premio ? 'Salvar' : 'Adicionar'}
      </button>
      {!premio && (
        <datalist id="titulos-premio">
          {TITULOS_PREMIO.map((t) => (
            <option key={t} value={t} />
          ))}
        </datalist>
      )}
    </form>
  );
}

function Campo({
  rotulo,
  nome,
  valor,
  tipo = 'text',
  obrigatorio,
  passo,
}: {
  rotulo: string;
  nome: string;
  valor?: string;
  tipo?: string;
  obrigatorio?: boolean;
  passo?: string;
}) {
  return (
    <label className="block">
      <span className="rotulo-campo">{rotulo}</span>
      <input name={nome} type={tipo} defaultValue={valor ?? ''} required={obrigatorio} step={passo} className="campo" />
    </label>
  );
}
