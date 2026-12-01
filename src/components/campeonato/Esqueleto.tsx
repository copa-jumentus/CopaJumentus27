// Esqueletos por tela: o desenho de cada página enquanto carrega, sem texto falso.

export function Esqueleto({ tipo }: { tipo: 'tabela' | 'jogos' | 'rankings' | 'equipes' }) {
  return (
    <div className="mx-auto max-w-6xl px-4 pb-20 pt-8 sm:pt-10" aria-busy="true" aria-live="polite">
      <span className="sr-only">Carregando…</span>
      <div className="esqueleto mb-3 h-12 w-56" />
      <div className="filete mb-8 w-24 opacity-60" aria-hidden="true" />
      {tipo === 'tabela' && (
        <div className="space-y-1.5">
          {Array.from({ length: 9 }, (_, i) => (
            <div key={i} className={`esqueleto ${i === 0 ? 'h-9' : 'h-12'} w-full`} />
          ))}
        </div>
      )}
      {tipo === 'jogos' && (
        <>
          <div className="mb-6 flex gap-2">
            {Array.from({ length: 3 }, (_, i) => (
              <div key={i} className="esqueleto h-11 w-24" />
            ))}
          </div>
          <div className="space-y-2">
            {Array.from({ length: 6 }, (_, i) => (
              <div key={i} className="esqueleto h-20 w-full" />
            ))}
          </div>
        </>
      )}
      {tipo === 'rankings' && (
        <div className="grid gap-4 lg:grid-cols-2">
          {Array.from({ length: 4 }, (_, i) => (
            <div key={i} className="esqueleto h-72" />
          ))}
        </div>
      )}
      {tipo === 'equipes' && (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: 8 }, (_, i) => (
            <div key={i} className="esqueleto h-80" />
          ))}
        </div>
      )}
    </div>
  );
}
