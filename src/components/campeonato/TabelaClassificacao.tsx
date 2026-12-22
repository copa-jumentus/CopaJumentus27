import type { LinhaClassificada } from '@/lib/domain/campeonato/classificacao';
import type { Equipe, TipoZona, Zona } from '@/lib/domain/campeonato/tipos';
import { CorpoAnimado } from './Movimento';
import { Escudo } from './ui';

interface Props {
  titulo: string;
  linhas: LinhaClassificada[];
  equipes: Map<string, Equipe>;
  zonas?: Zona[];
  /** Com o grupo encerrado, empate em tudo aparece como posição dividida ("="). */
  encerrado?: boolean;
  /** Nenhum jogo encerrado: sem posição nem zona, para a ordem inicial não parecer classificação. */
  semJogos?: boolean;
  /** Posições ganhas (+) ou perdidas (−) com o último jogo encerrado (variacao.ts). */
  variacao?: Map<string, number>;
}

/** [campo, sigla, nome, aparece no celular]. No celular ficam PTS, J e SG, com o nome inteiro e sem rolagem lateral. */
const COLUNAS: Array<[keyof LinhaClassificada, string, string, boolean]> = [
  ['pontos', 'PTS', 'Pontos', true],
  ['jogos', 'J', 'Jogos', true],
  ['saldo', 'SG', 'Saldo de gols', true],
  ['vitorias', 'V', 'Vitórias', false],
  ['empates', 'E', 'Empates', false],
  ['derrotas', 'D', 'Derrotas', false],
  ['golsPro', 'GP', 'Gols pró', false],
  ['golsContra', 'GC', 'Gols contra', false],
  ['aproveitamento', '%', 'Aproveitamento', false],
];

const so = (celular: boolean) => (celular ? '' : 'hidden sm:table-cell');

/** Zonas do manual: dourado (semifinal), cinza concreto (repescagem), vermelho (eliminado). Sem verde. */
export const ZONA: Record<TipoZona, { cor: string; fundo: string; rotulo: string }> = {
  semifinal: { cor: 'var(--accent)', fundo: 'var(--zona-semi)', rotulo: 'Semifinal' },
  repescagem: { cor: 'var(--text3)', fundo: 'var(--zona-repesca)', rotulo: 'Repescagem' },
  eliminado: { cor: 'var(--vermelho)', fundo: 'var(--zona-fora)', rotulo: 'Eliminado' },
};

function zonaDa(posicao: number, zonas?: Zona[]): TipoZona | undefined {
  return zonas?.find((z) => posicao >= z.de && posicao <= z.ate)?.zona;
}

export function TabelaClassificacao({ titulo, linhas, equipes, zonas, encerrado = false, semJogos = false, variacao }: Props) {
  const temEmpate = encerrado && linhas.some((l) => l.empatada);
  // A coluna só alarga quando há seta de posição, para não apertar os nomes à toa no celular.
  const temSeta = !semJogos && (variacao?.size ?? 0) > 0;
  return (
    <div className="hud-card hud-clip modulo imprimivel relative px-3 pb-5 pt-0 sm:px-4">
      {titulo && (
        <h3 className="titulo-hero t-sm -mx-3 mb-2 px-3 py-3 text-2xl sm:-mx-4 sm:px-4" style={{ background: 'var(--surface2)' }}>
          {titulo}
        </h3>
      )}
      {semJogos && (
        <p className="mt-3 mb-1 px-1 text-base text-text-1">A classificação começa após o primeiro jogo encerrado.</p>
      )}
      <table className="w-full table-fixed border-collapse text-sm sm:table-auto">
        <thead>
          <tr className="hud-label !text-[12px] text-text-2">
            <th className={`${temSeta ? 'w-[4.25rem] sm:w-20' : 'w-11 sm:w-14'} py-2 pl-2 text-left`}>Pos</th>
            <th className="py-2 text-left">Equipe</th>
            {COLUNAS.map(([, rotulo, titulo, celular]) => (
              <th key={rotulo} className={`w-9 py-2 text-center sm:w-11 ${so(celular)}`} title={titulo}>
                <abbr title={titulo} className="no-underline">
                  {rotulo}
                </abbr>
              </th>
            ))}
          </tr>
        </thead>
        <CorpoAnimado>
          {linhas.map((l, i) => {
            const e = equipes.get(l.equipeId);
            // Com o grupo em andamento, a ordem é a da tabela; dividir posição só no fim.
            const empatada = encerrado && l.empatada;
            const posicao = encerrado ? l.posicao : i + 1;
            const zona = semJogos ? undefined : zonaDa(posicao, zonas);
            // Linha de corte (como na MLS) onde a zona muda.
            const corte = !semJogos && i > 0 && zona !== zonaDa(encerrado ? linhas[i - 1].posicao : i, zonas);
            const mudou = semJogos ? 0 : (variacao?.get(l.equipeId) ?? 0);
            return (
              <tr
                key={l.equipeId}
                data-mudou={mudou > 0 ? 'subiu' : mudou < 0 ? 'desceu' : undefined}
                className={`${corte ? 'border-t-2 border-dashed' : 'border-t border-hud'}${mudou ? ' mudou-posicao' : ''}`}
                style={{ background: zona ? ZONA[zona].fundo : undefined, borderTopColor: corte ? 'var(--border-visible)' : undefined }}
              >
                <td className="relative py-2.5 pl-2">
                  {zona && (
                    <span className="absolute inset-y-0 left-0 w-[6px]" style={{ background: ZONA[zona].cor }} aria-hidden="true" />
                  )}
                  <span className="inline-flex items-center gap-1">
                    {/* Posição em quadrado neutro: a cor da linha é a zona, a cor do time fica no escudo. */}
                    <span
                      className="numero inline-flex h-8 w-8 items-center justify-center bg-[var(--surface3)] text-lg text-text-1"
                      title={empatada ? 'Empate em todos os critérios: aguardando decisão da organização' : zona ? ZONA[zona].rotulo : undefined}
                    >
                      {semJogos ? '—' : posicao}
                      {empatada ? '=' : ''}
                    </span>
                    {mudou !== 0 && (
                      <span className="seta-posicao" data-direcao={mudou > 0 ? 'subiu' : 'desceu'}>
                        <span aria-hidden="true">{mudou > 0 ? '▲' : '▼'}</span>
                        {Math.abs(mudou)}
                        <span className="sr-only">{mudou > 0 ? ' posições acima' : ' posições abaixo'} com o último jogo</span>
                      </span>
                    )}
                  </span>
                  {zona && <span className="sr-only">, {ZONA[zona].rotulo}</span>}
                </td>
                <td className="py-2.5">
                  <span className="flex min-w-0 items-center gap-2">
                    <Escudo equipe={e} tamanho={26} />
                    <span className="truncate font-mono text-base font-bold uppercase tracking-wide">{e?.nome ?? l.equipeId}</span>
                  </span>
                </td>
                {COLUNAS.map(([campo, rotulo, , celular]) => (
                  <td
                    key={rotulo}
                    className={`py-2.5 text-center tabular-nums ${so(celular)} ${campo === 'pontos' ? 'numero text-2xl' : 'font-mono text-base font-semibold text-text-2'}`}
                    style={campo === 'pontos' ? { color: 'var(--accent)' } : undefined}
                  >
                    {String(l[campo])}
                  </td>
                ))}
              </tr>
            );
          })}
        </CorpoAnimado>
      </table>
      {(zonas?.length || temEmpate) && (
        <ul className="mt-4 flex flex-wrap gap-x-6 gap-y-2 text-sm text-text-2" aria-label="Legenda">
          {zonas?.map((z) => (
            <li key={`${z.de}-${z.ate}`} className="flex items-center gap-2">
              <span className="inline-block h-4 w-[6px]" style={{ background: ZONA[z.zona].cor }} aria-hidden="true" />
              <span className="hud-label !text-[13px] text-text-1">
                {ZONA[z.zona].rotulo} · {z.de === z.ate ? `${z.de}º` : `${z.de}º a ${z.ate}º`}
              </span>
            </li>
          ))}
          {temEmpate && (
            <li className="hud-label !text-[13px]">= empate em todos os critérios, aguardando decisão da organização</li>
          )}
        </ul>
      )}
    </div>
  );
}
