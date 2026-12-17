// Fotos dos jogadores (tabela jogador_foto). Fica fora do documento do campeonato:
// a gravação do campeonato recria as linhas de jogador, e a foto não pode ir junto.

import { eq } from 'drizzle-orm';
import { banco, type Banco } from '@/lib/db/cliente';
import * as t from '@/lib/db/schema';

export async function lerFotoDoJogador(jogadorId: string, db?: Banco): Promise<{ dados: string; atualizadoEm: Date } | null> {
  const d = db ?? (await banco());
  const [f] = await d.select().from(t.jogadorFoto).where(eq(t.jogadorFoto.jogadorId, jogadorId));
  return f ? { dados: f.dados, atualizadoEm: f.atualizadoEm } : null;
}

/** Grava (ou troca) a foto; `dados` já conferido com lerFotoEnviada. */
export async function gravarFotoDoJogador(jogadorId: string, dados: string, db?: Banco): Promise<void> {
  const d = db ?? (await banco());
  const agora = new Date();
  await d
    .insert(t.jogadorFoto)
    .values({ jogadorId, dados, atualizadoEm: agora })
    .onConflictDoUpdate({ target: t.jogadorFoto.jogadorId, set: { dados, atualizadoEm: agora } });
}

export async function apagarFotoDoJogador(jogadorId: string, db?: Banco): Promise<void> {
  const d = db ?? (await banco());
  await d.delete(t.jogadorFoto).where(eq(t.jogadorFoto.jogadorId, jogadorId));
}
