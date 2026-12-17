// Serve a foto do jogador gravada em Admin › Equipes. Pública, como o resto do site.
// O endereço leva ?v=<versão>, então pode ficar em cache por muito tempo.

import { lerFotoEnviada } from '@/lib/domain/campeonato/foto';
import { lerFotoDoJogador } from '@/lib/repo/fotos-repo';

export const dynamic = 'force-dynamic';

export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const foto = await lerFotoDoJogador(decodeURIComponent(id));
  if (!foto) return new Response('Sem foto', { status: 404 });
  const { mime, base64 } = lerFotoEnviada(foto.dados);
  return new Response(new Uint8Array(Buffer.from(base64, 'base64')), {
    headers: {
      'Content-Type': mime,
      'Cache-Control': 'public, max-age=31536000, immutable',
      'X-Content-Type-Options': 'nosniff',
    },
  });
}
