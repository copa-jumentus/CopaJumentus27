'use client';

// Rankings no celular: uma categoria por vez, em abas 2 × 2 (antes eram 5 listas
// empilhadas, mais de 3.000 px). No desktop, todas na grade 2 × 2.

import { useState } from 'react';

export interface AbaRanking {
  id: string;
  titulo: string;
  conteudo: React.ReactNode;
}

export function AbasRankings({ abas }: { abas: AbaRanking[] }) {
  const [ativa, setAtiva] = useState(abas[0]?.id);
  return (
    <>
      <div
        role="tablist"
        aria-label="Categorias"
        className="barra-atalhos sticky top-[var(--altura-barra)] z-30 -mx-4 grid grid-cols-2 gap-2 px-4 py-2 lg:hidden"
      >
        {abas.map((a) => (
          <button
            key={a.id}
            type="button"
            role="tab"
            id={`aba-${a.id}`}
            aria-selected={ativa === a.id}
            aria-controls={`painel-${a.id}`}
            onClick={() => setAtiva(a.id)}
            className="chip-nav"
          >
            {a.titulo}
          </button>
        ))}
      </div>
      <div className="grid gap-4 lg:grid-cols-2">
        {abas.map((a) => (
          <div
            key={a.id}
            role="tabpanel"
            id={`painel-${a.id}`}
            aria-labelledby={`aba-${a.id}`}
            className={ativa === a.id ? '' : 'hidden lg:block'}
          >
            {a.conteudo}
          </div>
        ))}
      </div>
    </>
  );
}
