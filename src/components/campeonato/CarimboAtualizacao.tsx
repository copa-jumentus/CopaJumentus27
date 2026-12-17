'use client';

import { useEffect, useState } from 'react';

const hora = (ms: number) =>
  new Date(ms).toLocaleTimeString('pt-BR', { timeZone: 'America/Sao_Paulo', hour: '2-digit', minute: '2-digit', second: '2-digit' });

/**
 * "Atualizado às 18:42:05" no telão (pedido do operador em 17/12/2026). `em` é o
 * instante em que o servidor montou a página; se ele envelhece além de `limiteSeg`
 * (a recarga falhou, internet caiu), o carimbo fica vermelho e avisa.
 */
export function CarimboAtualizacao({ em, limiteSeg = 30, className = '' }: { em: number; limiteSeg?: number; className?: string }) {
  const [agora, setAgora] = useState(em);
  useEffect(() => {
    setAgora(Date.now());
    const id = setInterval(() => setAgora(Date.now()), 1000);
    return () => clearInterval(id);
  }, [em]);
  const atrasado = agora - em > limiteSeg * 1000;
  return (
    <p className={className} style={atrasado ? { color: 'var(--error-text)' } : undefined} data-testid="carimbo-atualizacao" aria-live="polite">
      {atrasado ? `Sem atualização desde ${hora(em)}` : `Atualizado às ${hora(em)}`}
    </p>
  );
}
