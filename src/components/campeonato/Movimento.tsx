"use client";

// Movimento do site (estudo de animações de 22/12/2026). Tudo curto, na curva única
// do sistema, e desligado com prefers-reduced-motion (o CSS e o AutoAnimate respeitam).

import { useAutoAnimate } from "@formkit/auto-animate/react";
import { useEffect, useRef, useState, type ReactNode } from "react";

/**
 * Destaca o conteúdo uma vez quando `chave` muda depois da primeira pintura
 * (novo gol no telão, jogo que mudou de estado). A chave vem do id do lance ou do
 * estado, então as recargas a cada 5 s não repetem o destaque.
 */
export function DestaqueAoMudar({
  chave,
  classe = "destaque-uma-vez",
  className,
  children,
}: {
  chave: string | undefined;
  classe?: string;
  className?: string;
  children: ReactNode;
}) {
  const anterior = useRef(chave);
  const [rodada, setRodada] = useState(0);
  useEffect(() => {
    if (chave !== undefined && chave !== anterior.current)
      setRodada((r) => r + 1);
    anterior.current = chave;
  }, [chave]);
  return (
    <div
      key={rodada}
      className={`${className ?? ""} ${rodada > 0 ? classe : ""}`.trim()}
    >
      {children}
    </div>
  );
}

const ANIMACAO = { duration: 180, easing: "cubic-bezier(0.16, 1, 0.3, 1)" };

/** Corpo de tabela que anima a troca de posição das linhas (AutoAnimate, 180 ms). */
export function CorpoAnimado({ children }: { children: ReactNode }) {
  const [ref] = useAutoAnimate<HTMLTableSectionElement>(ANIMACAO);
  return <tbody ref={ref}>{children}</tbody>;
}

/** Lista ordenada que anima entrada, saída e reordenação dos itens (AutoAnimate). */
export function ListaAnimada({
  className,
  children,
}: {
  className?: string;
  children: ReactNode;
}) {
  const [ref] = useAutoAnimate<HTMLOListElement>(ANIMACAO);
  return (
    <ol ref={ref} className={className}>
      {children}
    </ol>
  );
}

/**
 * Índice de âncoras que marca a seção que está na tela (aria-current), para o
 * regulamento e o hall da fama. Sem IntersectionObserver, os links funcionam igual.
 */
export function IndiceSecaoAtual({
  itens,
  className,
  classeLink = "chip-nav",
  rotulo,
}: {
  itens: Array<{ id: string; titulo: string }>;
  className?: string;
  classeLink?: string;
  rotulo: string;
}) {
  const [atual, setAtual] = useState<string>();
  useEffect(() => {
    if (typeof IntersectionObserver === "undefined") return;
    const visiveis = new Set<string>();
    const obs = new IntersectionObserver(
      (entradas) => {
        for (const e of entradas) {
          if (e.isIntersecting) visiveis.add(e.target.id);
          else visiveis.delete(e.target.id);
        }
        const primeiro = itens.find((i) => visiveis.has(i.id));
        if (primeiro) setAtual(primeiro.id);
      },
      { rootMargin: "-25% 0px -60% 0px" },
    );
    for (const i of itens) {
      const el = document.getElementById(i.id);
      if (el) obs.observe(el);
    }
    return () => obs.disconnect();
  }, [itens]);
  return (
    <nav aria-label={rotulo} className={className}>
      {itens.map((i) => (
        <a
          key={i.id}
          href={`#${i.id}`}
          className={classeLink}
          aria-current={atual === i.id ? "location" : undefined}
        >
          {i.titulo}
        </a>
      ))}
    </nav>
  );
}

/** Barra fina de leitura sob a barra do site, ligada ao scroll pelo CSS (animation-timeline). */
export function ProgressoLeitura() {
  return <div className="progresso-leitura" aria-hidden="true" />;
}
