'use client';

import { useEffect, useState } from 'react';

function partes(ms: number) {
  const total = Math.max(0, Math.floor(ms / 1000));
  return { dias: Math.floor(total / 86400), horas: Math.floor((total % 86400) / 3600), minutos: Math.floor((total % 3600) / 60), segundos: total % 60 };
}

const dois = (n: number) => String(n).padStart(2, '0');

/** Data (AAAA-MM-DD) de um instante no horário de Brasília. */
const diaEmBrasilia = (ms: number) => new Date(ms).toLocaleDateString('en-CA', { timeZone: 'America/Sao_Paulo' });

/**
 * Contagem regressiva até o primeiro jogo (pedido do operador em 17/12/2026).
 * `alvo` é ISO com fuso; `agoraServidor` evita piscar um número errado antes da hidratação.
 */
export function ContagemRegressiva({ alvo, agoraServidor, legenda }: { alvo: string; agoraServidor: number; legenda: string }) {
  const fim = new Date(alvo).getTime();
  const [agora, setAgora] = useState(agoraServidor);
  useEffect(() => {
    setAgora(Date.now());
    const id = setInterval(() => setAgora(Date.now()), 1000);
    return () => clearInterval(id);
  }, []);
  const falta = fim - agora;
  const { dias, horas, minutos, segundos } = partes(falta);
  // "É hoje" pela data do calendário em Brasília, não por faltar menos de 24 h (ajuste de 17/12/2026).
  const ehHoje = diaEmBrasilia(agora) === diaEmBrasilia(fim);
  // Cronômetro em tempo real (pedido do operador em 17/12/2026): dias, horas, minutos e segundos.
  const blocos: [string, string][] = [
    [String(dias), dias === 1 ? 'dia' : 'dias'],
    [dois(horas), 'horas'],
    [dois(minutos), 'min'],
    [dois(segundos), 'seg'],
  ];

  return (
    // Centralizada (pedido do operador em 17/12/2026).
    <section className="hud-card hud-clip modulo relative px-4 py-5 text-center sm:px-6" aria-label="Contagem regressiva">
      <p className="hud-label !text-[12px]">{falta > 0 ? (ehHoje ? 'É hoje! Faltam' : 'Faltam') : 'É hoje'}</p>
      {falta > 0 ? (
        <div className="mx-auto mt-2 grid max-w-md grid-cols-4 gap-2 sm:flex sm:max-w-none sm:justify-center sm:gap-3" role="timer" aria-live="off">
          {blocos.map(([valor, rotulo], i) => (
            <div key={rotulo} className="flex items-center gap-2 sm:gap-3">
              <div className="flex min-w-0 flex-1 flex-col items-center bg-[var(--surface2)] px-2 py-2 sm:min-w-[7.5rem] sm:px-4 sm:py-3">
                <span
                  className="numero inline-block min-w-[2ch] text-center text-4xl leading-none tabular-nums sm:text-7xl"
                  style={{ color: i === 3 ? 'var(--accent)' : 'var(--text1)' }}
                >
                  {valor}
                </span>
                <span className="hud-label mt-1 !text-[11px] sm:!text-[12px]">{rotulo}</span>
              </div>
              {i < 3 && <span className="numero hidden text-5xl text-text-3 sm:inline" aria-hidden="true">:</span>}
            </div>
          ))}
        </div>
      ) : (
        <p className="titulo-hero t-xl mt-1 text-5xl">A bola já vai rolar</p>
      )}
      <p className="mt-3 text-sm text-text-2">{legenda}</p>
    </section>
  );
}
