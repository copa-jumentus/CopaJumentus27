import { notFound } from 'next/navigation';
import { PaginaEquipe } from '@/components/paginas/PaginaEquipe';
import { campeonatoPublico } from '@/lib/campeonato/selecao';

export const dynamic = 'force-dynamic';

export default async function Equipe({ params }: { params: Promise<{ sigla: string }> }) {
  const { sigla } = await params;
  const atual = await campeonatoPublico();
  if (!atual) notFound();
  return <PaginaEquipe {...atual} chave={sigla} />;
}
