import { notFound } from 'next/navigation';
import { PaginaJogador } from '@/components/paginas/PaginaJogador';
import { campeonatoPublico } from '@/lib/campeonato/selecao';

export const dynamic = 'force-dynamic';

export default async function Jogador({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const atual = await campeonatoPublico();
  if (!atual) notFound();
  return <PaginaJogador {...atual} id={id} />;
}
