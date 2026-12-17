// Carregando dentro do painel: mantém o menu do admin na tela. Sem este arquivo,
// o esqueleto da raiz (app/loading.tsx) substituía o painel inteiro depois de
// cada ação e a página parecia em branco (teste de 17/12/2026).
export default function CarregandoPainel() {
  return (
    <div role="status" aria-live="polite" className="space-y-4 py-2">
      <span className="sr-only">Carregando…</span>
      <div className="h-8 w-48 animate-pulse rounded-component bg-[var(--surface2)]" />
      <div className="h-40 animate-pulse rounded-component bg-[var(--surface1)]" />
      <div className="h-24 animate-pulse rounded-component bg-[var(--surface1)]" />
    </div>
  );
}
