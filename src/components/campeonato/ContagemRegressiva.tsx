'use client';

import { useEffect, useState } from 'react';

function partes(ms: number) {
  const total = Math.max(0, Math.floor(ms / 1000));
  return { dias: Math.floor(total / 86400), horas: Math.floor((total % 86400) / 3600), minutos: Math.floor((total % 3600) / 60), segundos: total % 60 };
}

const dois = (n: number) => String(n).padStart(2, '0');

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
  const blocos: [number | string, string][] =
    dias > 0
      ? [
          [dias, dias === 1 ? 'dia' : 'dias'],
          [dois(horas), 'horas'],
          [dois(minutos), 'min'],
        ]
      : [
          [dois(horas), 'horas'],
          [dois(minutos), 'min'],
          [dois(segundos), 'seg'],
        ];

  return (
    <section className="hud-card hud-clip modulo relative px-4 py-5 sm:px-6" aria-label="Contagem regressiva">
      <p className="hud-label !text-[12px]">{falta > 0 ? (dias > 0 ? (dias === 1 ? 'Falta' : 'Faltam') : 'É hoje! Faltam') : 'É hoje'}</p>
      {falta > 0 ? (
        <div className="mt-1 flex flex-wrap items-end gap-x-4 gap-y-2 sm:gap-x-6" role="timer" aria-live="off">
          {blocos.map(([valor, rotulo]) => (
            <div key={rotulo} className="flex items-baseline gap-1.5">
              <span className="numero text-5xl leading-none text-text-1 sm:text-7xl">{valor}</span>
              <span className="font-mono text-base font-bold uppercase tracking-wider text-text-2">{rotulo}</span>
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
