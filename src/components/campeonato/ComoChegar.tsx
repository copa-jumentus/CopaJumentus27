import { Secao } from '@/components/campeonato/ui';
import type { ComoChegar as Dados } from '@/lib/domain/campeonato/local';

const DIA_SEMANA = ['Domingo', 'Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta', 'Sábado'];

function nomeDoDia(data: string): string {
  const [a, m, d] = data.split('-').map(Number);
  const semana = DIA_SEMANA[new Date(Date.UTC(a, m - 1, d)).getUTCDay()];
  return `${semana}, ${String(d).padStart(2, '0')}/${String(m).padStart(2, '0')}`;
}

const hora = (hhmm: string) => hhmm.replace(':00', 'h').replace(':', 'h');

/** Local, endereço, mapa e horários de cada dia (pedido do operador em 17/12/2026). */
export function ComoChegar({ dados, id = 'como-chegar' }: { dados: Dados; id?: string }) {
  return (
    <Secao titulo="Como chegar" id={id}>
      <div className="grid gap-5 sm:grid-cols-[1fr_auto] sm:items-start">
        <div>
          <p className="titulo-hero t-sm text-3xl">{dados.local}</p>
          {dados.endereco && <p className="mt-1 text-base text-text-2">{dados.endereco}</p>}
          <a href={dados.mapa} target="_blank" rel="noopener noreferrer" className="btn-cta mt-4 inline-flex">
            <span>Abrir no mapa</span>
          </a>
        </div>
        {dados.dias.length > 0 && (
          <ul className="grid gap-2 sm:min-w-[16rem]">
            {dados.dias.map((d, i) => (
              <li key={d.data} className="border-l-4 bg-[var(--surface1)] px-3 py-2" style={{ borderColor: 'var(--accent)' }}>
                <p className="hud-label !text-[12px]">
                  Dia {i + 1} · {nomeDoDia(d.data)}
                </p>
                <p className="mt-0.5 text-base">
                  Primeiro jogo às <strong className="numero text-lg text-[var(--accent)]">{hora(d.primeiro)}</strong>
                </p>
                <p className="text-sm text-text-2">
                  {d.jogos} jogos · último às {hora(d.ultimo)}
                </p>
              </li>
            ))}
          </ul>
        )}
      </div>
    </Secao>
  );
}
