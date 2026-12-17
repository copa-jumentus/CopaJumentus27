'use client';

// Foto do jogador em Admin › Equipes (pedido do operador em 17/12/2026).
// O navegador corta a imagem em pé (3:4, 720×960) e reduz para JPEG antes de enviar,
// para caber no banco e carregar rápido no celular.

import { useState, useTransition } from 'react';
import { enviarFotoJogador, removerFotoJogador } from '@/app/admin/acoes';

const LARGURA = 720;
const ALTURA = 960;

async function reduzir(arq: File): Promise<string> {
  const bmp = await createImageBitmap(arq);
  const canvas = document.createElement('canvas');
  canvas.width = LARGURA;
  canvas.height = ALTURA;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('sem canvas');
  const r = Math.max(LARGURA / bmp.width, ALTURA / bmp.height);
  const w = bmp.width * r;
  const h = bmp.height * r;
  // Corta mais embaixo que em cima: na foto em pé, o rosto fica no terço de cima.
  ctx.drawImage(bmp, (LARGURA - w) / 2, (ALTURA - h) * 0.35, w, h);
  bmp.close();
  return canvas.toDataURL('image/jpeg', 0.84);
}

export function CampoFotoJogador({ jogadorId, nome, url, volta }: { jogadorId: string; nome: string; url?: string; volta: string }) {
  const [erro, setErro] = useState(false);
  const [enviando, iniciar] = useTransition();

  async function escolher(arq: File | undefined) {
    if (!arq) return;
    setErro(false);
    let dados: string;
    try {
      dados = await reduzir(arq);
    } catch {
      setErro(true);
      return;
    }
    const f = new FormData();
    f.set('volta', volta);
    f.set('jogadorId', jogadorId);
    f.set('foto', dados);
    // A ação grava e volta para a página (com o aviso de ok ou de erro).
    iniciar(() => enviarFotoJogador(f));
  }

  return (
    <div className="mt-1 flex flex-wrap items-center gap-2 pl-2">
      {url ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={url} alt={`Foto de ${nome}`} width={36} height={48} className="h-12 w-9 shrink-0 object-cover" />
      ) : (
        <span aria-hidden="true" className="inline-block h-12 w-9 shrink-0 border border-dashed border-[var(--border-visible)]" />
      )}
      <label className="btn-mini cursor-pointer" style={{ touchAction: 'manipulation' }}>
        {enviando ? 'Enviando…' : url ? 'Trocar foto' : 'Enviar foto'}
        <input
          type="file"
          accept="image/*"
          className="sr-only"
          disabled={enviando}
          aria-label={`Foto de ${nome}`}
          onChange={(e) => {
            escolher(e.target.files?.[0]);
            e.target.value = '';
          }}
        />
      </label>
      {url && (
        <form action={removerFotoJogador}>
          <input type="hidden" name="volta" value={volta} />
          <input type="hidden" name="jogadorId" value={jogadorId} />
          <button type="submit" className="btn-mini" data-perigo>
            Tirar foto
          </button>
        </form>
      )}
      {erro && <span className="text-xs text-error">Não consegui abrir essa imagem. Tente uma foto JPG ou PNG.</span>}
    </div>
  );
}
