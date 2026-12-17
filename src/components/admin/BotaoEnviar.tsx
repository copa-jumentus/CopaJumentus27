'use client';

// Botão de envio para os formulários do admin (placar, status, conferência,
// pagamentos). Enquanto o servidor responde ele fica travado, para um toque
// rápido não contar duas vezes (teste de 17/12/2026: + e − tocados depressa
// somavam no banco e a tela ficava velha). Com `confirmar`, pede um segundo
// toque antes de enviar; toque fora ou Esc desarma.

import type { ReactNode } from 'react';
import { useFormStatus } from 'react-dom';
import { usarConfirmacao } from './usar-confirmacao';

export function BotaoEnviar({
  children,
  confirmar,
  className = 'btn-mini',
  rotulo,
  perigo = false,
  pressionado,
}: {
  children: ReactNode;
  /** Texto do botão armado ("Tirar gol?"). Sem ele, envia no primeiro toque. */
  confirmar?: string;
  className?: string;
  /** aria-label do botão. */
  rotulo?: string;
  perigo?: boolean;
  pressionado?: boolean;
}) {
  const { pending } = useFormStatus();
  const { armado, setArmado, ref } = usarConfirmacao<HTMLButtonElement>();
  return (
    <button
      ref={ref}
      // Sempre type="button" e envio manual: trocar o tipo no primeiro toque fazia o
      // próprio toque enviar o formulário (mesmo cuidado do BotaoRemoverEvento).
      type="button"
      disabled={pending}
      aria-busy={pending || undefined}
      aria-pressed={pressionado}
      aria-label={armado && confirmar ? `Confirmar: ${confirmar}` : rotulo}
      data-perigo={perigo || armado || undefined}
      className={`${className} disabled:opacity-50`}
      style={armado ? { borderColor: 'var(--vermelho)', background: 'var(--error-bg)' } : undefined}
      onClick={(e) => {
        if (pending) return;
        if (confirmar && !armado) {
          setArmado(true);
          return;
        }
        setArmado(false);
        e.currentTarget.form?.requestSubmit();
      }}
    >
      {pending ? '…' : armado && confirmar ? confirmar : children}
    </button>
  );
}
