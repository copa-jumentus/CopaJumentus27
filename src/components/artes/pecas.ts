// Artes do Instagram desenhadas no navegador (canvas 2D, sem dependência), nos
// layouts aprovados pelo operador em 25/11/2026: fundos gerados à parte, só
// atmosfera, em public/imagens/fundos/ (docs em public/imagens/README.md); tudo o
// que muda com o resultado (módulos, placar, escudos, nomes) é desenhado aqui.
// Os dados chegam prontos de lib/domain/campeonato/artes.ts.

import type {
  BlocoDeJogos,
  CampeaoArte,
  ClassificacaoArte,
  DiaArte,
  ElencoArte,
  EquipeArte,
  JogadorSelecaoArte,
  JogoArte,
  LanceArte,
  MelhorDaPartidaArte,
  RankingArte,
} from '@/lib/domain/campeonato/artes';
import { slugDe } from '@/lib/domain/campeonato/artes';
import type { SecaoRegulamento } from '@/lib/domain/campeonato/regulamento';

export type Formato = 'feed' | 'story';

export type Peca =
  | { tipo: 'rodada'; bloco: BlocoDeJogos }
  | { tipo: 'jogo'; jogo: JogoArte }
  | { tipo: 'classificacao'; dados: ClassificacaoArte }
  | { tipo: 'programacao'; dia: DiaArte; pagina: number; paginas: number; jogos: JogoArte[] }
  | { tipo: 'ranking'; dados: RankingArte }
  | { tipo: 'elenco'; dados: ElencoArte }
  | { tipo: 'chave'; chave: Record<number, JogoArte> }
  | { tipo: 'melhor'; dados: MelhorDaPartidaArte }
  /** Craque do jogo com a foto do jogador, anexada na hora (URL local do arquivo); só stories. */
  | { tipo: 'craque'; dados: MelhorDaPartidaArte; foto: string }
  | { tipo: 'selecao'; jogadores: JogadorSelecaoArte[]; subtitulo: string }
  | { tipo: 'campeao'; dados: CampeaoArte }
  | { tipo: 'regulamento'; paginas: SecaoRegulamento[][]; pagina: number }
  | { tipo: 'divulgacao'; nome: string; src: string; formato: Formato };

export const L = 1080;
export const ALTURA: Record<Formato, number> = { feed: 1350, story: 1920 };
const M = 80;

const COR = {
  marinho: '#0B1F3F',
  profundo: '#06122A',
  modulo: 'rgba(6,18,42,0.86)',
  texto: '#F4F2EC',
  concreto: '#C9CCD1',
  dourado: '#D4A12A',
  areia: '#FFE08A',
  laranja: '#FFB458',
  vermelho: '#E4002B',
};

/** Escudos com fundo de time pronto (public/imagens/fundos/time-<slug>-*.webp). */
const FUNDOS_DE_TIME = new Set([
  'inter-miami',
  'la-galaxy',
  'lafc',
  'seattle-sounders',
  'atlanta-united',
  'new-york-city-fc',
  'houston-dynamo',
  'orlando-city',
]);

// ---------- fontes e imagens ----------

interface Fontes {
  titulo: string;
  numero: string;
  rotulo: string;
  texto: string;
}

function lerFontes(): Fontes {
  const css = getComputedStyle(document.documentElement);
  const v = (nome: string, reserva: string) => css.getPropertyValue(nome).trim() || reserva;
  return {
    titulo: v('--font-anton', 'Impact, sans-serif'),
    numero: v('--font-big-shoulders', 'Impact, sans-serif'),
    rotulo: v('--font-barlow-condensed', 'sans-serif'),
    texto: v('--font-barlow', 'sans-serif'),
  };
}

const imagens = new Map<string, Promise<HTMLImageElement | null>>();
function carregarImagem(src: string | undefined): Promise<HTMLImageElement | null> {
  if (!src) return Promise.resolve(null);
  const ja = imagens.get(src);
  if (ja) return ja;
  const p = new Promise<HTMLImageElement | null>((resolve) => {
    const img = new Image();
    img.decoding = 'async';
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });
  imagens.set(src, p);
  return p;
}

const LOGO = '/imagens/logo/copa-jumentus-logo.png';
const EM = '/imagens/patrocinadores/em-empreendimentos.webp';
const fundoSrc = (nome: string, f: Formato) => `/imagens/fundos/${nome}-${f === 'feed' ? 'feed' : 'stories'}.webp`;

// ---------- primitivas ----------

type Ctx = CanvasRenderingContext2D;

function ouro(ctx: Ctx, x: number, y: number, w: number, h: number): CanvasGradient {
  const g = ctx.createLinearGradient(x, y + h, x + w, y);
  g.addColorStop(0, '#9C6F14');
  g.addColorStop(0.5, '#F2CB57');
  g.addColorStop(1, '#D4A12A');
  return g;
}

function tracking(ctx: Ctx, px: number) {
  if ('letterSpacing' in ctx) ctx.letterSpacing = `${px}px`;
}

interface OpTexto {
  alinhar?: CanvasTextAlign;
  /** Espaçamento entre letras, em px. */
  tr?: number;
  /** Encolhe a fonte até caber, em vez de cortar. */
  max?: number;
  /** Preenche com o dourado metálico. */
  dourado?: boolean;
  sombra?: boolean;
}

/** Escreve com o topo do texto em `y` (como o `top` do CSS). Devolve a largura. */
function escrever(ctx: Ctx, s: string, x: number, y: number, fonte: string, cor: string, op: OpTexto = {}): number {
  ctx.save();
  ctx.font = fonte;
  ctx.textAlign = op.alinhar ?? 'left';
  ctx.textBaseline = 'top';
  tracking(ctx, op.tr ?? 0);
  if (op.max) {
    const tam = Number(/(\d+(?:\.\d+)?)px/.exec(fonte)?.[1] ?? 40);
    let t = tam;
    while (t > 12 && ctx.measureText(s).width > op.max) {
      t -= 1;
      ctx.font = fonte.replace(`${tam}px`, `${t}px`);
    }
    // Texto encolhido fica centrado na altura que teria no tamanho cheio.
    y += (tam - t) * 0.42;
  }
  const w = ctx.measureText(s).width;
  if (op.sombra) {
    ctx.shadowColor = 'rgba(0,0,0,0.55)';
    ctx.shadowBlur = 18;
    ctx.shadowOffsetY = 4;
  }
  if (op.dourado) {
    const x0 = op.alinhar === 'center' ? x - w / 2 : op.alinhar === 'right' ? x - w : x;
    const h = Number(/(\d+(?:\.\d+)?)px/.exec(ctx.font)?.[1] ?? 40);
    ctx.fillStyle = ouro(ctx, x0, y, w, h);
  } else ctx.fillStyle = cor;
  ctx.fillText(s, x, y);
  ctx.restore();
  return w;
}

/** Retângulo com o canto superior direito cortado a 45° (módulo de transmissão). */
function caminhoCorte(ctx: Ctx, x: number, y: number, w: number, h: number, corte: number) {
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.lineTo(x + w - corte, y);
  ctx.lineTo(x + w, y + corte);
  ctx.lineTo(x + w, y + h);
  ctx.lineTo(x, y + h);
  ctx.closePath();
}

function modulo(ctx: Ctx, x: number, y: number, w: number, h: number, op: { corte?: number; fundo?: string; filete?: boolean } = {}) {
  const corte = op.corte ?? 26;
  ctx.save();
  caminhoCorte(ctx, x, y, w, h, corte);
  ctx.shadowColor = 'rgba(0,0,0,0.45)';
  ctx.shadowBlur = 22;
  ctx.shadowOffsetY = 8;
  ctx.fillStyle = op.fundo ?? COR.modulo;
  ctx.fill();
  ctx.restore();
  vidro(ctx, x, y, w, h, corte);
  ctx.save();
  if (op.filete !== false) {
    ctx.fillStyle = COR.dourado;
    ctx.fillRect(x, y + h - 4, w, 4);
  }
  ctx.restore();
}

/** Acabamento de vidro fosco (manual de marca): luz suave no topo e borda clara de 1 px. */
function vidro(ctx: Ctx, x: number, y: number, w: number, h: number, corte = 0) {
  ctx.save();
  caminhoCorte(ctx, x, y, w, h, corte);
  ctx.clip();
  const luz = ctx.createLinearGradient(0, y, 0, y + Math.min(h, 120));
  luz.addColorStop(0, 'rgba(255,255,255,0.075)');
  luz.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = luz;
  ctx.fillRect(x, y, w, Math.min(h, 120));
  ctx.fillStyle = 'rgba(255,255,255,0.16)';
  ctx.fillRect(x, y, w - corte, 1.5);
  ctx.restore();
}

/** Linha de tabela: fundo marinho com o mesmo vidro dos módulos. */
function faixa(ctx: Ctx, x: number, y: number, w: number, h: number, cor: string) {
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.35)';
  ctx.shadowBlur = 12;
  ctx.shadowOffsetY = 4;
  ctx.fillStyle = cor;
  ctx.fillRect(x, y, w, h);
  ctx.restore();
  vidro(ctx, x, y, w, h);
}

/** Grão de filme (~5%) sobre a peça inteira, para unir fundo e módulos. Ruído fixo, sem sorteio. */
let ladrilhoDeGrao: HTMLCanvasElement | null = null;
function grao(ctx: Ctx, h: number) {
  if (!ladrilhoDeGrao) {
    ladrilhoDeGrao = document.createElement('canvas');
    ladrilhoDeGrao.width = ladrilhoDeGrao.height = 200;
    const c = ladrilhoDeGrao.getContext('2d');
    if (!c) return;
    const img = c.createImageData(200, 200);
    let semente = 7;
    for (let i = 0; i < img.data.length; i += 4) {
      semente = (semente * 1664525 + 1013904223) >>> 0;
      const v = semente >>> 24;
      img.data[i] = img.data[i + 1] = img.data[i + 2] = v;
      img.data[i + 3] = 255;
    }
    c.putImageData(img, 0, 0);
  }
  const padrao = ctx.createPattern(ladrilhoDeGrao, 'repeat');
  if (!padrao) return;
  ctx.save();
  ctx.globalAlpha = 0.05;
  ctx.globalCompositeOperation = 'overlay';
  ctx.fillStyle = padrao;
  ctx.fillRect(0, 0, L, h);
  ctx.restore();
}

/** Grupo de diagonais da marca (marinho, vermelho e dourado a 45°, subindo para a direita) no canto inferior direito. */
function faixasDeCanto(ctx: Ctx, h: number) {
  ctx.save();
  const fitas: Array<[number, number, string | CanvasGradient]> = [
    [90, 30, COR.marinho],
    [124, 12, COR.vermelho],
    [140, 6, ouro(ctx, L - 160, h - 160, 160, 160)],
  ];
  for (const [d, larg, cor] of fitas) {
    ctx.beginPath();
    ctx.moveTo(L - d, h);
    ctx.lineTo(L, h - d);
    ctx.lineTo(L, h - d + larg);
    ctx.lineTo(L - d + larg, h);
    ctx.closePath();
    ctx.fillStyle = cor;
    ctx.fill();
  }
  ctx.restore();
}

function retangulo(ctx: Ctx, x: number, y: number, w: number, h: number, cor: string | CanvasGradient) {
  ctx.fillStyle = cor;
  ctx.fillRect(x, y, w, h);
}

function imagemContida(ctx: Ctx, img: HTMLImageElement | null, x: number, y: number, w: number, h: number, sombra = false) {
  if (!img) return;
  const r = Math.min(w / img.naturalWidth, h / img.naturalHeight);
  const iw = img.naturalWidth * r;
  const ih = img.naturalHeight * r;
  ctx.save();
  if (sombra) {
    ctx.shadowColor = 'rgba(0,0,0,0.5)';
    ctx.shadowBlur = 14;
    ctx.shadowOffsetY = 6;
  }
  ctx.drawImage(img, x + (w - iw) / 2, y + (h - ih) / 2, iw, ih);
  ctx.restore();
}

async function escudo(ctx: Ctx, src: string | undefined, x: number, y: number, lado: number, sombra = false) {
  imagemContida(ctx, await carregarImagem(src), x, y, lado, lado, sombra);
}

async function fundo(ctx: Ctx, nome: string, f: Formato, reserva = 'noite') {
  const img = (await carregarImagem(fundoSrc(nome, f))) ?? (await carregarImagem(fundoSrc(reserva, f)));
  if (img) ctx.drawImage(img, 0, 0, L, ALTURA[f]);
  else retangulo(ctx, 0, 0, L, ALTURA[f], COR.profundo);
}

function rodape(ctx: Ctx, F: Fontes, y: number, direita: string, cor = COR.texto, fim = 1000) {
  retangulo(ctx, M, y, fim - M, 4, ouro(ctx, M, y, fim - M, 4));
  escrever(ctx, '@COPAJUMENTUS', M, y + 18, `700 28px ${F.rotulo}`, cor, { tr: 2 });
  ctx.save();
  ctx.globalAlpha = 0.85;
  escrever(ctx, direita.toUpperCase(), fim, y + 20, `700 24px ${F.rotulo}`, cor, { alinhar: 'right', tr: 1.7, max: 520 });
  ctx.restore();
}

/** Logo da EM sempre sobre placa clara, nas cores originais (manual de marca). */
async function placaEM(ctx: Ctx, F: Fontes, x: number, y: number, w: number, h: number, rotulo: string, tamRot = 24, corRot = COR.texto) {
  escrever(ctx, rotulo.toUpperCase(), x + w / 2, y - tamRot - 12, `700 ${tamRot}px ${F.rotulo}`, corRot, { alinhar: 'center', tr: 1.7 });
  ctx.save();
  caminhoCorte(ctx, x, y, w, h, 22);
  ctx.fillStyle = COR.texto;
  ctx.fill();
  ctx.restore();
  retangulo(ctx, x, y + h - 4, w, 4, COR.dourado);
  const img = await carregarImagem(EM);
  imagemContida(ctx, img, x + w * 0.1, y + (h - 4) * 0.12, w * 0.8, (h - 4) * 0.76);
}

function textoPlacar(j: JogoArte): string {
  return j.golsMandante === undefined ? '' : `${j.golsMandante}–${j.golsVisitante}`;
}

function horaDe(j: JogoArte): string {
  return j.quando.split(' · ')[1] ?? j.situacao;
}

// ---------- grade e moldura comuns ----------
// Revisão de 10/12/2026 (pedido do operador: "algo mais bem elaborado e profissional"):
// todas as peças usam a mesma grade, o mesmo cabeçalho (brasão, rótulo e título com
// filete dourado) e o mesmo rodapé (@copajumentus, site e a placa da EM), e o
// conteúdo ocupa a área útil inteira, com as cores dos times como acento.

interface Grade {
  st: boolean;
  H: number;
  /** Topo do brasão. */
  topo: number;
  tituloY: number;
  tamTitulo: number;
  /** Área de conteúdo. */
  c0: number;
  c1: number;
  /** Linha dourada do rodapé. */
  rod: number;
}

function grade(f: Formato): Grade {
  return f === 'story'
    ? { st: true, H: 1920, topo: 250, tituloY: 404, tamTitulo: 112, c0: 580, c1: 1424, rod: 1452 }
    : { st: false, H: 1350, topo: 48, tituloY: 182, tamTitulo: 100, c0: 340, c1: 1150, rod: 1176 };
}

/** Escurece o topo e a base do fundo para o texto ler bem em qualquer foto. */
function vinheta(ctx: Ctx, g: Grade) {
  const alto = ctx.createLinearGradient(0, 0, 0, g.c0);
  alto.addColorStop(0, 'rgba(6,18,42,0.55)');
  alto.addColorStop(1, 'rgba(6,18,42,0)');
  ctx.fillStyle = alto;
  ctx.fillRect(0, 0, L, g.c0);
  const baixo = ctx.createLinearGradient(0, g.rod - 160, 0, g.H);
  baixo.addColorStop(0, 'rgba(6,18,42,0)');
  baixo.addColorStop(0.45, 'rgba(6,18,42,0.82)');
  baixo.addColorStop(1, 'rgba(6,18,42,0.96)');
  ctx.fillStyle = baixo;
  ctx.fillRect(0, g.rod - 160, L, g.H - g.rod + 160);
}

/** Brasão à esquerda; à direita, o rótulo da peça (dourado) e a assinatura da edição. */
async function moldura(ctx: Ctx, F: Fontes, g: Grade, rotulo: string, assinatura: string, cor = COR.texto) {
  const logo = await carregarImagem(LOGO);
  const lw = g.st ? 100 : 84;
  if (logo) imagemContida(ctx, logo, M, g.topo, lw, (logo.naturalHeight / logo.naturalWidth) * lw, true);
  escrever(ctx, rotulo.toUpperCase(), L - M, g.topo + 22, `700 ${g.st ? 30 : 28}px ${F.rotulo}`, COR.areia, { alinhar: 'right', tr: 2.4, max: 700 });
  ctx.save();
  ctx.globalAlpha = 0.8;
  escrever(ctx, assinatura.toUpperCase(), L - M, g.topo + (g.st ? 64 : 60), `700 ${g.st ? 24 : 22}px ${F.rotulo}`, cor, { alinhar: 'right', tr: 2, max: 700 });
  ctx.restore();
}

/** Título da peça com o filete dourado embaixo e, opcional, um complemento à direita do filete. */
function tituloPeca(ctx: Ctx, F: Fontes, g: Grade, texto: string, complemento?: string, cor = COR.texto) {
  escrever(ctx, texto.toUpperCase(), M - 4, g.tituloY, `${g.tamTitulo}px ${F.titulo}`, cor, { max: L - 2 * M, sombra: true });
  const y = g.tituloY + g.tamTitulo * 1.14;
  retangulo(ctx, M, y, 150, 8, ouro(ctx, M, y, 150, 8));
  ctx.save();
  ctx.globalAlpha = 0.35;
  retangulo(ctx, M + 162, y + 3, L - 2 * M - 162, 2, COR.dourado);
  ctx.restore();
  if (complemento) {
    ctx.font = `700 ${g.st ? 26 : 24}px ${F.rotulo}`;
    tracking(ctx, 2);
    const w = ctx.measureText(complemento.toUpperCase()).width;
    tracking(ctx, 0);
    retangulo(ctx, L - M - w - 28, y - 14, w + 28, 36, COR.profundo);
    escrever(ctx, complemento.toUpperCase(), L - M - 14, y - 9, `700 ${g.st ? 26 : 24}px ${F.rotulo}`, COR.areia, { alinhar: 'right', tr: 2 });
  }
}

/** Logo da EM sobre placa clara (manual de marca), sem rótulo. */
async function placaMarca(ctx: Ctx, x: number, y: number, w: number, h: number) {
  ctx.save();
  caminhoCorte(ctx, x, y, w, h, Math.round(h * 0.28));
  ctx.fillStyle = COR.texto;
  ctx.shadowColor = 'rgba(0,0,0,0.35)';
  ctx.shadowBlur = 16;
  ctx.shadowOffsetY = 4;
  ctx.fill();
  ctx.restore();
  retangulo(ctx, x, y + h - 4, w, 4, COR.dourado);
  imagemContida(ctx, await carregarImagem(EM), x + w * 0.1, y + (h - 4) * 0.14, w * 0.8, (h - 4) * 0.72);
}

/** Rodapé: @copajumentus e o site à esquerda; "oferecimento" e a placa da EM à direita. */
async function rodapePeca(ctx: Ctx, F: Fontes, g: Grade, op: { oferecimento?: string | false; nota?: string; cor?: string } = {}) {
  const cor = op.cor ?? COR.texto;
  faixasDeCanto(ctx, g.H);
  retangulo(ctx, M, g.rod, L - 2 * M, 3, ouro(ctx, M, g.rod, L - 2 * M, 3));
  const y = g.rod + 26;
  escrever(ctx, '@COPAJUMENTUS', M, y, `700 ${g.st ? 32 : 30}px ${F.rotulo}`, cor, { tr: 2.2 });
  ctx.save();
  ctx.globalAlpha = 0.78;
  escrever(ctx, (op.nota ?? 'copa-jumentus.vercel.app').toUpperCase(), M, y + (g.st ? 46 : 42), `700 ${g.st ? 22 : 20}px ${F.rotulo}`, cor, { tr: 1.8, max: 520 });
  ctx.restore();
  if (op.oferecimento === false) return;
  const [pw, ph] = g.st ? [250, 84] : [230, 78];
  const px = L - M - pw;
  await placaMarca(ctx, px, y - 4, pw, ph);
  escrever(ctx, (op.oferecimento ?? 'Oferecimento').toUpperCase(), px - 20, y + ph / 2 - 16, `700 ${g.st ? 22 : 20}px ${F.rotulo}`, cor, { alinhar: 'right', tr: 2, max: 260 });
}

/** Faixa de cor do time que some para o marinho (acento dos módulos). */
function brilhoDeTime(ctx: Ctx, x: number, y: number, w: number, h: number, cor: string, daEsquerda: boolean, forca = 0.55) {
  const gr = ctx.createLinearGradient(daEsquerda ? x : x + w, 0, daEsquerda ? x + w : x, 0);
  gr.addColorStop(0, comAlfa(cor, forca));
  gr.addColorStop(1, comAlfa(cor, 0));
  ctx.fillStyle = gr;
  ctx.fillRect(x, y, w, h);
}

function comAlfa(hex: string, a: number): string {
  const m = /^#?([0-9a-f]{6})$/i.exec(hex.trim());
  if (!m) return `rgba(201,204,209,${a})`;
  const n = parseInt(m[1], 16);
  return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${a})`;
}

/** Bola desenhada (o manual proíbe emoji). */
function bola(ctx: Ctx, cx: number, cy: number, r: number, cor = COR.texto) {
  ctx.save();
  ctx.strokeStyle = cor;
  ctx.lineWidth = Math.max(2, r * 0.18);
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = cor;
  ctx.beginPath();
  for (let i = 0; i < 5; i++) {
    const a = -Math.PI / 2 + (i * 2 * Math.PI) / 5;
    const px = cx + Math.cos(a) * r * 0.42;
    const py = cy + Math.sin(a) * r * 0.42;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

/** Selo de texto com fundo (capitão, goleiro, ao vivo). */
function selo(ctx: Ctx, F: Fontes, texto: string, x: number, y: number, tam: number, fundoCor: string | CanvasGradient, corTexto: string): number {
  ctx.font = `700 ${tam}px ${F.rotulo}`;
  tracking(ctx, 1.5);
  const w = ctx.measureText(texto).width + tam;
  tracking(ctx, 0);
  const h = tam + 12;
  retangulo(ctx, x, y, w, h, fundoCor);
  escrever(ctx, texto, x + tam / 2, y + 6, `700 ${tam}px ${F.rotulo}`, corTexto, { tr: 1.5 });
  return w;
}

/** Nome de time centrado em `meio`; se não couber numa linha sem encolher demais, quebra em duas. */
function nomeEmDuasLinhas(ctx: Ctx, F: Fontes, nome: string, x: number, meio: number, tam: number, larg: number, alinhar: CanvasTextAlign) {
  ctx.font = `${tam}px ${F.titulo}`;
  const partes = nome.split(' ');
  if (ctx.measureText(nome).width * 0.8 <= larg || partes.length < 2) {
    escrever(ctx, nome, x, meio - tam / 2 - 2, `${tam}px ${F.titulo}`, COR.texto, { alinhar, max: larg });
    return;
  }
  const corte = Math.ceil(partes.length / 2);
  const linhas = [partes.slice(0, corte).join(' '), partes.slice(corte).join(' ')];
  const t2 = Math.round(tam * 0.92);
  linhas.forEach((l, i) => escrever(ctx, l, x, meio - t2 + i * t2 * 0.98 - 2, `${t2}px ${F.titulo}`, COR.texto, { alinhar, max: larg }));
}

// ---------- peças ----------

/** Uma linha de jogo (resultados): brilho de cada time nas pontas e o placar no centro. */
async function linhaDeJogo(ctx: Ctx, F: Fontes, j: JogoArte, y: number, h: number, st: boolean) {
  const x = M;
  const w = L - 2 * M;
  modulo(ctx, x, y, w, h, { corte: 24, filete: false });
  ctx.save();
  caminhoCorte(ctx, x, y, w, h, 24);
  ctx.clip();
  brilhoDeTime(ctx, x, y, w * 0.42, h, j.mandante.cor, true, 0.42);
  brilhoDeTime(ctx, x + w * 0.58, y, w * 0.42, h, j.visitante.cor, false, 0.42);
  retangulo(ctx, x, y, 8, h, j.mandante.cor);
  retangulo(ctx, x + w - 8, y, 8, h, j.visitante.cor);
  ctx.restore();
  retangulo(ctx, x, y + h - 3, w, 3, comAlfa(COR.dourado, 0.6));

  const caixa = st ? 236 : 220;
  const cx = L / 2;
  retangulo(ctx, cx - caixa / 2, y, caixa, h, 'rgba(6,18,42,0.92)');
  retangulo(ctx, cx - caixa / 2, y + h - 5, caixa, 5, ouro(ctx, cx - caixa / 2, y + h - 5, caixa, 5));
  const meta = j.numero !== undefined ? `JOGO ${j.numero}` : j.rotulo.toUpperCase();
  const aoVivo = !j.encerrado && j.situacao === 'AO VIVO';
  escrever(ctx, aoVivo ? 'AO VIVO' : meta, cx, y + 12, `700 ${st ? 22 : 20}px ${F.rotulo}`, aoVivo ? COR.vermelho : COR.concreto, { alinhar: 'center', tr: 2 });

  const placar = textoPlacar(j);
  const tamP = Math.min(st ? 112 : 100, h - 56);
  if (placar) escrever(ctx, placar, cx, y + h / 2 - tamP * 0.44 + 8, `900 ${tamP}px ${F.numero}`, '', { alinhar: 'center', dourado: true });
  else escrever(ctx, horaDe(j), cx, y + h / 2 - 22, `900 ${st ? 60 : 54}px ${F.numero}`, COR.texto, { alinhar: 'center' });
  if (j.penaltis) escrever(ctx, `PÊN. ${j.penaltis[0]}–${j.penaltis[1]}`, cx, y + h - 34, `700 ${st ? 20 : 18}px ${F.rotulo}`, COR.areia, { alinhar: 'center', tr: 1.5 });

  const esc = Math.min(st ? 112 : 104, h - 40);
  const meio = y + h / 2;
  const tam = st ? 38 : 34;
  const lados: Array<[JogoArte['mandante'], boolean]> = [
    [j.mandante, true],
    [j.visitante, false],
  ];
  for (const [lado, esq] of lados) {
    const perdeu = !!j.vencedor && j.vencedor !== (esq ? 'mandante' : 'visitante');
    ctx.save();
    if (perdeu) ctx.globalAlpha = 0.62;
    const ex = esq ? x + 28 : x + w - 40 - esc;
    await escudo(ctx, lado.escudo, ex, meio - esc / 2, esc, true);
    const larg = cx - caixa / 2 - 30 - (x + 28 + esc + 18);
    nomeEmDuasLinhas(ctx, F, lado.nome.toUpperCase(), esq ? ex + esc + 18 : ex - 18, meio, tam, larg, esq ? 'left' : 'right');
    ctx.restore();
  }
}

async function pecaRodada(ctx: Ctx, F: Fontes, f: Formato, b: BlocoDeJogos, assinatura: string) {
  const g = grade(f);
  await fundo(ctx, 'resultados', f);
  vinheta(ctx, g);
  await moldura(ctx, F, g, b.legenda, assinatura);
  tituloPeca(ctx, F, g, b.titulo, b.faixa);
  const n = Math.max(1, b.jogos.length);
  const gap = g.st ? 26 : 20;
  const h = Math.min(g.st ? 196 : 180, (g.c1 - g.c0 - gap * (n - 1)) / n);
  const total = n * h + (n - 1) * gap;
  const y0 = g.c0 + (g.c1 - g.c0 - total) / 2;
  for (const [k, j] of b.jogos.entries()) await linhaDeJogo(ctx, F, j, y0 + k * (h + gap), h, g.st);
  await rodapePeca(ctx, F, g, { nota: 'Tabela completa em copa-jumentus.vercel.app' });
}

const SUFIXO: Partial<Record<LanceArte['tipo'], string>> = { penalti: ' (pên.)', contra: ' (contra)' };

function linhasDeGol(ls: LanceArte[]): string[] {
  return ls.filter((l) => l.tipo === 'gol' || l.tipo === 'penalti' || l.tipo === 'contra').map((l) => `${l.nome}${l.minuto !== undefined ? ` ${l.minuto}’` : ''}${SUFIXO[l.tipo] ?? ''}`);
}

/** Palco do Matchday: as duas cores de time na diagonal, escudos grandes e o placar no centro. */
async function palco(ctx: Ctx, F: Fontes, j: JogoArte, y: number, h: number, st: boolean) {
  const x = M;
  const w = L - 2 * M;
  ctx.save();
  caminhoCorte(ctx, x, y, w, h, 34);
  ctx.clip();
  retangulo(ctx, x, y, w, h, COR.profundo);
  const inc = h * 0.18;
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.lineTo(L / 2 + inc, y);
  ctx.lineTo(L / 2 - inc, y + h);
  ctx.lineTo(x, y + h);
  ctx.closePath();
  ctx.fillStyle = comAlfa(j.mandante.cor, 0.5);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(L / 2 + inc, y);
  ctx.lineTo(x + w, y);
  ctx.lineTo(x + w, y + h);
  ctx.lineTo(L / 2 - inc, y + h);
  ctx.closePath();
  ctx.fillStyle = comAlfa(j.visitante.cor, 0.5);
  ctx.fill();
  const sombra = ctx.createRadialGradient(L / 2, y + h / 2, 40, L / 2, y + h / 2, w * 0.62);
  sombra.addColorStop(0, 'rgba(6,18,42,0.72)');
  sombra.addColorStop(1, 'rgba(6,18,42,0.25)');
  ctx.fillStyle = sombra;
  ctx.fillRect(x, y, w, h);
  // filete dourado na diagonal
  ctx.strokeStyle = COR.dourado;
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(L / 2 + inc, y);
  ctx.lineTo(L / 2 - inc, y + h);
  ctx.stroke();
  ctx.restore();
  retangulo(ctx, x, y + h - 6, w, 6, ouro(ctx, x, y + h - 6, w, 6));

  const esc = st ? 250 : 210;
  const cxs = [x + w * 0.2, x + w * 0.8];
  const lados: Array<[JogoArte['mandante'], 'mandante' | 'visitante']> = [
    [j.mandante, 'mandante'],
    [j.visitante, 'visitante'],
  ];
  for (const [i, [lado, qual]] of lados.entries()) {
    ctx.save();
    if (j.vencedor && j.vencedor !== qual) ctx.globalAlpha = 0.7;
    await escudo(ctx, lado.escudo, cxs[i] - esc / 2, y + h * 0.13, esc, true);
    escrever(ctx, lado.nome.toUpperCase(), cxs[i], y + h * 0.13 + esc + 20, `${st ? 42 : 38}px ${F.titulo}`, COR.texto, { alinhar: 'center', max: w * 0.36, sombra: true });
    ctx.restore();
  }
  const cy = y + h * 0.46;
  const [bw, bh] = st ? [330, 270] : [290, 230];
  modulo(ctx, L / 2 - bw / 2, cy - bh / 2, bw, bh, { corte: 28, fundo: 'rgba(6,18,42,0.94)' });
  if (j.golsMandante !== undefined) {
    const tam = st ? 210 : 180;
    escrever(ctx, `${j.golsMandante}`, L / 2 - 36, cy - tam * 0.5, `900 ${tam}px ${F.numero}`, '', { alinhar: 'right', dourado: true, sombra: true });
    escrever(ctx, `${j.golsVisitante}`, L / 2 + 36, cy - tam * 0.5, `900 ${tam}px ${F.numero}`, '', { alinhar: 'left', dourado: true, sombra: true });
    retangulo(ctx, L / 2 - 12, cy - 6, 24, 9, COR.areia);
  } else {
    escrever(ctx, horaDe(j), L / 2, cy - 50, `900 ${st ? 110 : 96}px ${F.numero}`, COR.texto, { alinhar: 'center', sombra: true });
  }
  const sit = j.penaltis ? `Pênaltis ${j.penaltis[0]} × ${j.penaltis[1]}` : j.encerrado ? 'Encerrado' : j.situacao === 'AO VIVO' ? 'Ao vivo' : j.quando || 'A definir';
  const corSelo = j.situacao === 'AO VIVO' && !j.encerrado ? COR.vermelho : j.penaltis ? COR.dourado : COR.marinho;
  ctx.font = `700 ${st ? 26 : 24}px ${F.rotulo}`;
  tracking(ctx, 2);
  const sw = ctx.measureText(sit.toUpperCase()).width + 36;
  tracking(ctx, 0);
  selo(ctx, F, sit.toUpperCase(), L / 2 - sw / 2, y + h - (st ? 92 : 80), st ? 26 : 24, corSelo, corSelo === COR.dourado ? COR.profundo : COR.texto);
}

async function pecaJogo(ctx: Ctx, F: Fontes, f: Formato, j: JogoArte, assinatura: string) {
  const g = grade(f);
  await fundo(ctx, 'resultados', f);
  vinheta(ctx, g);
  await moldura(ctx, F, g, `${j.fase ? `${j.fase} · ` : ''}${j.rotulo}`, assinatura);
  const titulo = j.encerrado ? 'Fim de jogo' : j.situacao === 'AO VIVO' ? 'Ao vivo' : 'Próximo jogo';
  tituloPeca(ctx, F, g, titulo, j.numero !== undefined ? `Jogo ${j.numero}` : undefined);
  const ph = g.st ? 600 : 500;
  await palco(ctx, F, j, g.c0, ph, g.st);

  const [gm, gv] = [linhasDeGol(j.lances.mandante), linhasDeGol(j.lances.visitante)];
  const gy = g.c0 + ph + (g.st ? 36 : 26);
  const disp = g.c1 - gy;
  if (gm.length + gv.length > 0 && disp > 90) {
    const lh = g.st ? 48 : 42;
    const max = Math.max(1, Math.floor((disp - 60) / lh));
    const corta = (ls: string[]) => (ls.length > max ? [...ls.slice(0, max - 1), `+${ls.length - max + 1} gols`] : ls);
    const linhas = Math.min(max, Math.max(gm.length, gv.length));
    const mh = 56 + linhas * lh;
    const cw = (L - 2 * M - 20) / 2;
    for (const [i, ls] of [corta(gm), corta(gv)].entries()) {
      const mx = M + i * (cw + 20);
      modulo(ctx, mx, gy, cw, mh, { corte: 18 });
      retangulo(ctx, mx, gy, 6, mh - 4, i === 0 ? j.mandante.cor : j.visitante.cor);
      escrever(ctx, 'GOLS', mx + 28, gy + 16, `700 ${g.st ? 22 : 20}px ${F.rotulo}`, COR.areia, { tr: 3 });
      ls.forEach((s, k) => {
        const ly = gy + 52 + k * lh;
        bola(ctx, mx + 40, ly + (g.st ? 15 : 13), g.st ? 11 : 10);
        escrever(ctx, s.toUpperCase(), mx + 62, ly, `700 ${g.st ? 30 : 27}px ${F.rotulo}`, COR.texto, { tr: 1, max: cw - 80 });
      });
    }
  }
  await rodapePeca(ctx, F, g);
}

const COR_ZONA = { semifinal: COR.dourado, repescagem: COR.concreto, eliminado: COR.vermelho } as const;

async function pecaClassificacao(ctx: Ctx, F: Fontes, f: Formato, c: ClassificacaoArte, assinatura: string) {
  const g = grade(f);
  const st = g.st;
  await fundo(ctx, 'classificacao', f);
  vinheta(ctx, g);
  await moldura(ctx, F, g, c.momento, assinatura);
  tituloPeca(ctx, F, g, 'Classificação', c.grupo);
  const cols = ['J', 'V', 'E', 'D', 'SG'];
  const wCol = st ? 64 : 60;
  const wPts = st ? 104 : 96;
  const xPts = L - M - cols.length * wCol - wPts;
  const legenda = c.zonas.length ? (st ? 60 : 46) : 0;
  const cab = st ? 50 : 44;
  const n = Math.max(1, c.linhas.length);
  const gap = st ? 8 : 6;
  const h = Math.min(st ? 96 : 88, (g.c1 - g.c0 - cab - legenda - gap * n) / n);
  // cabeçalho da tabela
  retangulo(ctx, M, g.c0, L - 2 * M, cab, COR.profundo);
  retangulo(ctx, xPts, g.c0, wPts, cab, ouro(ctx, xPts, g.c0, wPts, cab));
  const fc = `700 ${st ? 22 : 20}px ${F.rotulo}`;
  escrever(ctx, '#', M + 40, g.c0 + cab / 2 - 11, fc, COR.areia, { alinhar: 'center', tr: 2 });
  escrever(ctx, 'EQUIPE', M + 172, g.c0 + cab / 2 - 11, fc, COR.areia, { tr: 2.5 });
  escrever(ctx, 'PTS', xPts + wPts / 2, g.c0 + cab / 2 - 11, fc, COR.profundo, { alinhar: 'center', tr: 2.5 });
  cols.forEach((col, i) => escrever(ctx, col, xPts + wPts + i * wCol + wCol / 2, g.c0 + cab / 2 - 11, fc, COR.areia, { alinhar: 'center', tr: 2 }));

  let y = g.c0 + cab + gap;
  for (const [i, l] of c.linhas.entries()) {
    const zona = l.zona ? COR_ZONA[l.zona] : COR.concreto;
    faixa(ctx, M, y, L - 2 * M, h, i % 2 ? 'rgba(11,31,63,0.86)' : 'rgba(6,18,42,0.9)');
    brilhoDeTime(ctx, M, y, 420, h, l.equipe.corPrimaria, true, 0.22);
    retangulo(ctx, xPts, y, wPts, h, 'rgba(212,161,42,0.14)');
    retangulo(ctx, M, y, 8, h, zona);
    const meio = y + h / 2;
    const q = st ? 58 : 52;
    retangulo(ctx, M + 18, meio - q / 2, q, q, l.zona === 'semifinal' ? ouro(ctx, M + 18, meio - q / 2, q, q) : 'rgba(244,242,236,0.1)');
    escrever(ctx, `${l.posicao}`, M + 18 + q / 2, meio - q * 0.36, `900 ${Math.round(q * 0.72)}px ${F.numero}`, l.zona === 'semifinal' ? COR.profundo : COR.texto, { alinhar: 'center' });
    const esc = Math.min(st ? 66 : 58, h - 16);
    await escudo(ctx, l.equipe.escudo, M + 96, meio - esc / 2, esc, true);
    escrever(ctx, l.equipe.nome.toUpperCase(), M + 172, meio - (st ? 20 : 18), `${st ? 38 : 34}px ${F.titulo}`, COR.texto, { max: xPts - M - 188 });
    escrever(ctx, `${l.pontos}`, xPts + wPts / 2, meio - (st ? 28 : 25), `900 ${st ? 54 : 48}px ${F.numero}`, '', { alinhar: 'center', dourado: true });
    const sg = l.saldo > 0 ? `+${l.saldo}` : `${l.saldo}`;
    [l.jogos, l.vitorias, l.empates, l.derrotas, sg].forEach((v, k) =>
      escrever(ctx, `${v}`, xPts + wPts + k * wCol + wCol / 2, meio - (st ? 16 : 15), `700 ${st ? 30 : 28}px ${F.rotulo}`, COR.concreto, { alinhar: 'center' }),
    );
    if (i < c.linhas.length - 1 && c.linhas[i + 1].zona !== l.zona) {
      ctx.save();
      ctx.strokeStyle = COR.areia;
      ctx.setLineDash([10, 8]);
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(M, y + h + gap / 2);
      ctx.lineTo(L - M, y + h + gap / 2);
      ctx.stroke();
      ctx.restore();
    }
    y += h + gap;
  }
  if (c.zonas.length) {
    const ly = y + (st ? 18 : 12);
    const ft = `700 ${st ? 22 : 20}px ${F.rotulo}`;
    ctx.font = ft;
    tracking(ctx, 1.4);
    const larg = c.zonas.map((z) => ctx.measureText(z.texto.toUpperCase()).width + 30);
    tracking(ctx, 0);
    let x = L / 2 - (larg.reduce((s, w) => s + w, 0) + 32 * (c.zonas.length - 1)) / 2;
    c.zonas.forEach((z, i) => {
      retangulo(ctx, x, ly + 3, 16, 16, COR_ZONA[z.zona]);
      escrever(ctx, z.texto.toUpperCase(), x + 26, ly, ft, COR.texto, { tr: 1.4 });
      x += larg[i] + 32;
    });
  }
  await rodapePeca(ctx, F, g);
}

async function pecaProgramacao(ctx: Ctx, F: Fontes, f: Formato, p: Extract<Peca, { tipo: 'programacao' }>, assinatura: string) {
  const g = grade(f);
  const st = g.st;
  await fundo(ctx, 'campo', f);
  vinheta(ctx, g);
  await moldura(ctx, F, g, p.dia.titulo, assinatura);
  tituloPeca(ctx, F, g, 'Jogos do dia', p.paginas > 1 ? `Parte ${p.pagina} de ${p.paginas}` : undefined);
  const rot = st ? 46 : 40;
  const rotulos = p.jogos.filter((j, i) => i === 0 || j.rotulo !== p.jogos[i - 1].rotulo).length;
  const gap = st ? 12 : 10;
  const n = Math.max(1, p.jogos.length);
  const h = Math.min(st ? 118 : 104, (g.c1 - g.c0 - rotulos * rot - gap * n) / n);
  let y = g.c0;
  let ultimo = '';
  const tam = st ? 32 : 29;
  const esc = Math.min(st ? 66 : 58, h - 22);
  const wHora = st ? 168 : 154;
  for (const j of p.jogos) {
    if (j.rotulo !== ultimo) {
      const w = escrever(ctx, j.rotulo.toUpperCase(), M, y + 6, `700 ${st ? 24 : 22}px ${F.rotulo}`, COR.areia, { tr: 3 });
      ctx.save();
      ctx.globalAlpha = 0.4;
      retangulo(ctx, M + w + 16, y + 18, L - 2 * M - w - 16, 2, COR.dourado);
      ctx.restore();
      y += rot;
      ultimo = j.rotulo;
    }
    modulo(ctx, M, y, L - 2 * M, h, { corte: 20, filete: false });
    ctx.save();
    caminhoCorte(ctx, M, y, L - 2 * M, h, 20);
    ctx.clip();
    brilhoDeTime(ctx, M + wHora, y, 300, h, j.mandante.cor, true, 0.3);
    brilhoDeTime(ctx, L - M - 300, y, 300, h, j.visitante.cor, false, 0.3);
    ctx.restore();
    retangulo(ctx, M, y, wHora, h, ouro(ctx, M, y, wHora, h));
    const meio = y + h / 2;
    escrever(ctx, horaDe(j), M + wHora / 2, meio - (st ? 30 : 27), `900 ${st ? 56 : 50}px ${F.numero}`, COR.profundo, { alinhar: 'center' });
    const xVs = M + wHora + (L - M - wHora - M) / 2;
    escrever(ctx, 'X', xVs, meio - 13, `700 ${st ? 26 : 24}px ${F.rotulo}`, COR.areia, { alinhar: 'center' });
    await escudo(ctx, j.mandante.escudo, xVs - 26 - esc, meio - esc / 2, esc, true);
    escrever(ctx, j.mandante.nome.toUpperCase(), xVs - 26 - esc - 14, meio - tam / 2 - 2, `${tam}px ${F.titulo}`, COR.texto, { alinhar: 'right', max: xVs - 26 - esc - 14 - (M + wHora + 18) });
    await escudo(ctx, j.visitante.escudo, xVs + 26, meio - esc / 2, esc, true);
    const fimNome = L - M - (j.numero !== undefined ? 70 : 18);
    escrever(ctx, j.visitante.nome.toUpperCase(), xVs + 26 + esc + 14, meio - tam / 2 - 2, `${tam}px ${F.titulo}`, COR.texto, { max: fimNome - (xVs + 26 + esc + 14) });
    if (j.numero !== undefined) escrever(ctx, `J${j.numero}`, L - M - 18, meio - 12, `700 ${st ? 24 : 22}px ${F.rotulo}`, COR.concreto, { alinhar: 'right', tr: 1 });
    y += h + gap;
  }
  await rodapePeca(ctx, F, g, { nota: p.dia.titulo ? `Ação Livre Fênix · copa-jumentus.vercel.app` : undefined });
}

async function pecaRanking(ctx: Ctx, F: Fontes, f: Formato, r: RankingArte, assinatura: string) {
  const g = grade(f);
  const st = g.st;
  await fundo(ctx, 'noite', f);
  vinheta(ctx, g);
  await moldura(ctx, F, g, r.momento, assinatura);
  tituloPeca(ctx, F, g, r.tipo === 'artilharia' ? 'Artilharia' : 'Assistências');
  const unidade = r.tipo === 'artilharia' ? 'gols' : 'assist.';
  const [top, ...resto] = r.itens;
  if (!top) {
    escrever(ctx, r.tipo === 'artilharia' ? 'NENHUM GOL AINDA' : 'NENHUMA ASSISTÊNCIA AINDA', L / 2, (g.c0 + g.c1) / 2 - 20, `700 40px ${F.rotulo}`, COR.concreto, { alinhar: 'center', tr: 2 });
    await rodapePeca(ctx, F, g, { oferecimento: 'Premiação' });
    return;
  }
  const hh = st ? 330 : 280;
  const x = M;
  const w = L - 2 * M;
  modulo(ctx, x, g.c0, w, hh, { corte: 34, filete: false });
  ctx.save();
  caminhoCorte(ctx, x, g.c0, w, hh, 34);
  ctx.clip();
  brilhoDeTime(ctx, x, g.c0, w * 0.75, hh, top.cor, true, 0.6);
  const marca = await carregarImagem(top.escudo);
  if (marca) {
    ctx.globalAlpha = 0.16;
    imagemContida(ctx, marca, x + w - hh * 1.5, g.c0 - hh * 0.2, hh * 1.4, hh * 1.4);
    ctx.globalAlpha = 1;
  }
  ctx.restore();
  retangulo(ctx, x, g.c0 + hh - 6, w, 6, ouro(ctx, x, g.c0 + hh - 6, w, 6));
  const esc = hh - 80;
  await escudo(ctx, top.escudo, x + 34, g.c0 + 36, esc, true);
  const xn = x + 34 + esc + 32;
  selo(ctx, F, `1º LUGAR${top.sigla ? ` · ${top.sigla}` : ''}`, xn, g.c0 + (st ? 52 : 44), st ? 24 : 22, ouro(ctx, xn, g.c0, 200, 40), COR.profundo);
  escrever(ctx, top.nome.toUpperCase(), xn, g.c0 + (st ? 120 : 106), `${st ? 96 : 84}px ${F.titulo}`, COR.texto, { max: L - M - 230 - xn, sombra: true });
  escrever(ctx, `${top.valor}`, L - M - 40, g.c0 + (st ? 40 : 34), `900 ${st ? 210 : 180}px ${F.numero}`, '', { alinhar: 'right', dourado: true, sombra: true });
  escrever(ctx, unidade.toUpperCase(), L - M - 44, g.c0 + hh - (st ? 58 : 50), `700 ${st ? 24 : 22}px ${F.rotulo}`, COR.texto, { alinhar: 'right', tr: 2 });

  const ly = g.c0 + hh + (st ? 26 : 20);
  const gap = st ? 10 : 8;
  const n = Math.max(1, resto.length);
  const h = Math.min(st ? 112 : 96, (g.c1 - ly - gap * (n - 1)) / n);
  for (const [i, it] of resto.entries()) {
    const y = ly + i * (h + gap);
    faixa(ctx, M, y, L - 2 * M, h, i % 2 ? 'rgba(11,31,63,0.86)' : 'rgba(6,18,42,0.9)');
    brilhoDeTime(ctx, M, y, 380, h, it.cor, true, 0.28);
    retangulo(ctx, M, y, 6, h, it.cor);
    const meio = y + h / 2;
    escrever(ctx, `${it.posicao}º`, M + 52, meio - (st ? 24 : 21), `900 ${st ? 46 : 40}px ${F.numero}`, COR.texto, { alinhar: 'center' });
    const e = Math.min(st ? 72 : 62, h - 18);
    await escudo(ctx, it.escudo, M + 104, meio - e / 2, e, true);
    escrever(ctx, it.nome.toUpperCase(), M + 104 + e + 22, meio - (st ? 21 : 19), `${st ? 42 : 38}px ${F.titulo}`, COR.texto, { max: 470 });
    escrever(ctx, it.sigla, L - M - 150, meio - 12, `700 ${st ? 24 : 22}px ${F.rotulo}`, COR.concreto, { alinhar: 'right', tr: 2 });
    retangulo(ctx, L - M - 120, y, 120, h, 'rgba(212,161,42,0.14)');
    escrever(ctx, `${it.valor}`, L - M - 60, meio - (st ? 31 : 27), `900 ${st ? 60 : 52}px ${F.numero}`, '', { alinhar: 'center', dourado: true });
  }
  await rodapePeca(ctx, F, g, { oferecimento: 'Premiação' });
}

async function pecaElenco(ctx: Ctx, F: Fontes, f: Formato, e: ElencoArte, assinatura: string) {
  const g = grade(f);
  const st = g.st;
  const q = e.equipe;
  if (FUNDOS_DE_TIME.has(q.slug)) await fundo(ctx, `time-${q.slug}`, f);
  else retangulo(ctx, 0, 0, L, ALTURA[f], q.corPrimaria);
  vinheta(ctx, g);
  await moldura(ctx, F, g, 'Elenco oficial', assinatura);
  // bloco do time: escudo grande e nome em duas linhas
  const ey = g.tituloY - (st ? 6 : 10);
  const el = st ? 280 : 236;
  await escudo(ctx, q.escudo, M, ey, el, true);
  const partes = q.nome.split(' ');
  const linhas = partes.length >= 2 ? [partes.slice(0, -1).join(' '), partes[partes.length - 1]] : [q.nome];
  const tam = st ? 112 : 104;
  const tx = M + el + 36;
  const ty = ey + el / 2 - (linhas.length * tam * 0.96) / 2;
  linhas.forEach((s, i) => escrever(ctx, s.toUpperCase(), tx, ty + i * tam * 0.96, `${tam}px ${F.titulo}`, COR.texto, { max: L - M - tx, sombra: true }));
  const by = ey + el + (st ? 30 : 22);
  retangulo(ctx, M, by, 150, 8, ouro(ctx, M, by, 150, 8));

  const sec = q.corSecundaria;
  const claro = /^#(FFD200|C39E6D|FDE192|F[0-9A-F]{5})$/i.test(sec);
  const corNum = claro ? COR.profundo : COR.texto;
  const topo = by + (st ? 44 : 34);
  const gap = st ? 12 : 9;
  const n = Math.max(1, e.jogadores.length);
  const h = Math.min(st ? 96 : 82, (g.c1 - topo - gap * (n - 1)) / n);
  const wNum = st ? 136 : 124;
  for (const [i, jg] of e.jogadores.entries()) {
    const y = topo + i * (h + gap);
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(M, y);
    ctx.lineTo(M + wNum, y);
    ctx.lineTo(M + wNum - 20, y + h);
    ctx.lineTo(M, y + h);
    ctx.closePath();
    ctx.fillStyle = sec;
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(M + wNum + 10 + 20, y);
    ctx.lineTo(L - M, y);
    ctx.lineTo(L - M, y + h);
    ctx.lineTo(M + wNum + 10, y + h);
    ctx.closePath();
    ctx.fillStyle = 'rgba(6,18,42,0.88)';
    ctx.fill();
    ctx.restore();
    retangulo(ctx, M + wNum + 10, y + h - 3, L - 2 * M - wNum - 10, 3, jg.capitao ? ouro(ctx, M, y, L, 3) : 'rgba(212,161,42,0.35)');
    const meio = y + h / 2;
    const num = jg.numero !== undefined ? `${jg.numero}` : jg.goleiro ? 'GOL' : '–';
    if (jg.numero !== undefined) escrever(ctx, num, M + wNum / 2 - 8, meio - (st ? 30 : 26), `900 ${st ? 58 : 52}px ${F.numero}`, corNum, { alinhar: 'center' });
    else escrever(ctx, num, M + wNum / 2 - 8, meio - 15, `700 28px ${F.rotulo}`, corNum, { alinhar: 'center', tr: 1.5 });
    const fs = Math.min(st ? 46 : 42, h - 30);
    const w = escrever(ctx, jg.nome.toUpperCase(), M + wNum + 46, meio - fs / 2 - 1, `${fs}px ${F.titulo}`, COR.texto, { max: 560 });
    let sx = M + wNum + 46 + w + 18;
    const ts = st ? 22 : 20;
    if (jg.goleiro) sx += selo(ctx, F, 'GOLEIRO', sx, meio - (ts + 12) / 2, ts, COR.concreto, COR.profundo) + 10;
    if (jg.capitao) selo(ctx, F, 'CAPITÃO', sx, meio - (ts + 12) / 2, ts, ouro(ctx, sx, meio, 120, 20), COR.profundo);
  }
  await rodapePeca(ctx, F, g);
}

async function caixaChave(ctx: Ctx, F: Fontes, x: number, y: number, w: number, rh: number, fs: number, rotulo: string, j: JogoArte, destaque = false) {
  const h = rh * 2 + 4;
  escrever(ctx, rotulo.toUpperCase(), x, y - fs + 4, `700 ${fs - 10}px ${F.rotulo}`, COR.areia, { tr: 1.8, max: w });
  modulo(ctx, x, y, w, h, { corte: 18, fundo: destaque ? 'rgba(6,18,42,0.95)' : COR.modulo });
  if (destaque) {
    ctx.save();
    ctx.strokeStyle = COR.dourado;
    ctx.lineWidth = 3;
    caminhoCorte(ctx, x, y, w, h, 18);
    ctx.stroke();
    ctx.restore();
  }
  const linhas: Array<[JogoArte['mandante'], number | undefined, boolean]> = [
    [j.mandante, j.penaltis ? j.penaltis[0] : j.golsMandante, j.vencedor === 'mandante'],
    [j.visitante, j.penaltis ? j.penaltis[1] : j.golsVisitante, j.vencedor === 'visitante'],
  ];
  for (const [i, [lado, gols, venceu]] of linhas.entries()) {
    const yy = y + i * (rh + 4);
    ctx.save();
    if (j.vencedor && !venceu) ctx.globalAlpha = 0.5;
    const temTime = !!lado.escudo;
    if (temTime) retangulo(ctx, x, yy, 6, rh, lado.cor);
    let xt = x + 18;
    if (temTime) {
      await escudo(ctx, lado.escudo, x + 16, yy + 10, rh - 20);
      xt = x + rh + 10;
    }
    if (temTime) nomeEmDuasLinhas(ctx, F, lado.nome.toUpperCase(), xt, yy + rh / 2 + 1, fs, x + w - rh - xt - 8, 'left');
    else escrever(ctx, lado.texto.toUpperCase(), xt, yy + rh / 2 - fs / 2 - 1, `700 ${fs - 6}px ${F.rotulo}`, COR.concreto, { max: x + w - rh - xt - 6 });
    if (gols !== undefined) {
      retangulo(ctx, x + w - rh, yy, rh, rh, venceu ? 'rgba(212,161,42,0.2)' : 'rgba(244,242,236,0.05)');
      escrever(ctx, `${gols}`, x + w - rh / 2, yy + rh / 2 - (fs + 14) / 2, `900 ${fs + 14}px ${F.numero}`, COR.texto, { alinhar: 'center', dourado: venceu });
    }
    ctx.restore();
  }
  ctx.fillStyle = 'rgba(201,204,209,0.2)';
  ctx.fillRect(x + 10, y + rh + 1, w - 20, 2);
}

function ligacao(ctx: Ctx, x1: number, y1: number, x2: number, y2: number) {
  const xm = Math.round((x1 + x2) / 2);
  ctx.fillStyle = 'rgba(212,161,42,0.8)';
  ctx.fillRect(x1, y1, xm - x1, 3);
  ctx.fillRect(xm, Math.min(y1, y2), 3, Math.abs(y2 - y1) + 3);
  ctx.fillRect(xm, y2, x2 - xm, 3);
}

async function pecaChave(ctx: Ctx, F: Fontes, f: Formato, c: Record<number, JogoArte>, assinatura: string) {
  const g = grade(f);
  const st = g.st;
  await fundo(ctx, 'mata-mata', f);
  vinheta(ctx, g);
  await moldura(ctx, F, g, 'Dia 2 · Mata-mata', assinatura);
  tituloPeca(ctx, F, g, 'Mata-mata', 'Rumo à final');
  const [rh, fs, w] = st ? [96, 34, 292] : [80, 30, 292];
  const xs = [M, M + 312, M + 624];
  const h = rh * 2 + 4;
  const top = g.c0 + (st ? 90 : 70);
  const gap = st ? 440 : 430;
  const r1 = top;
  const r2 = top + gap;
  const s1 = r1 + rh;
  const s2 = r2 - rh;
  const fy = (s1 + s2) / 2;
  const ty = fy + h + (st ? 110 : 150);
  const rot = (n: number) => {
    const j = c[n];
    return `J${n} · ${j.rotulo}${j.encerrado ? '' : ` · ${horaDe(j)}`}`;
  };
  await caixaChave(ctx, F, xs[0], r1, w, rh, fs, rot(29), c[29]);
  await caixaChave(ctx, F, xs[0], r2, w, rh, fs, rot(30), c[30]);
  await caixaChave(ctx, F, xs[1], s1, w, rh, fs, rot(31), c[31]);
  await caixaChave(ctx, F, xs[1], s2, w, rh, fs, rot(32), c[32]);
  await caixaChave(ctx, F, xs[2], fy, w, rh, fs, rot(34), c[34], true);
  await caixaChave(ctx, F, xs[2], ty, w, rh, fs, rot(33), c[33]);
  // J29 alimenta a J31 (vaga de baixo) e a J30 alimenta a J32 (vaga de baixo).
  ligacao(ctx, xs[0] + w, r1 + h / 2, xs[1], s1 + rh + 4 + rh / 2);
  ligacao(ctx, xs[0] + w, r2 + h / 2, xs[1], s2 + rh + 4 + rh / 2);
  ligacao(ctx, xs[1] + w, s1 + h / 2, xs[2], fy + rh / 2);
  ligacao(ctx, xs[1] + w, s2 + h / 2, xs[2], fy + rh + 4 + rh / 2);
  await rodapePeca(ctx, F, g, { nota: 'Empate no tempo normal vai para os pênaltis' });
}

async function pecaMelhor(ctx: Ctx, F: Fontes, f: Formato, m: MelhorDaPartidaArte, assinatura: string) {
  const g = grade(f);
  const st = g.st;
  await fundo(ctx, 'melhor-da-partida', f);
  vinheta(ctx, g);
  const j = m.jogo;
  await moldura(ctx, F, g, `${j.rotulo}${j.numero !== undefined ? ` · Jogo ${j.numero}` : ''}`, assinatura);
  const ky = g.tituloY - (st ? 10 : 20);
  const kt = st ? 30 : 28;
  ctx.font = `700 ${kt}px ${F.rotulo}`;
  tracking(ctx, 1.5);
  const kw = ctx.measureText('MELHOR DA PARTIDA').width + kt;
  tracking(ctx, 0);
  selo(ctx, F, 'MELHOR DA PARTIDA', L / 2 - kw / 2, ky, kt, ouro(ctx, L / 2 - kw / 2, ky, kw, 40), COR.profundo);
  const tamNome = st ? 200 : 170;
  escrever(ctx, m.nome.toUpperCase(), L / 2, ky + (st ? 80 : 72), `${tamNome}px ${F.titulo}`, COR.texto, { alinhar: 'center', max: L - 2 * M, sombra: true });
  // números do jogador, logo abaixo do nome
  const stats: string[] = [];
  if (m.gols) stats.push(`${m.gols} ${m.gols === 1 ? 'gol' : 'gols'}`);
  if (m.assistencias) stats.push(`${m.assistencias} ${m.assistencias === 1 ? 'assistência' : 'assistências'}`);
  const sy = ky + (st ? 80 : 72) + tamNome * 1.08;
  if (stats.length) escrever(ctx, stats.join('  ·  ').toUpperCase(), L / 2, sy, `700 ${st ? 34 : 30}px ${F.rotulo}`, COR.areia, { alinhar: 'center', tr: 3 });
  // escudo no holofote do fundo
  const ph = st ? 120 : 100;
  const py = g.c1 - ph;
  const es = st ? 420 : 340;
  const ey = py - es - (st ? 100 : 72);
  const halo = ctx.createRadialGradient(L / 2, ey + es * 0.55, 20, L / 2, ey + es * 0.55, es * 0.8);
  halo.addColorStop(0, comAlfa(m.equipe.corPrimaria, 0.45));
  halo.addColorStop(1, comAlfa(m.equipe.corPrimaria, 0));
  ctx.fillStyle = halo;
  ctx.fillRect(L / 2 - es, ey - es / 3, es * 2, es * 1.7);
  await escudo(ctx, m.equipe.escudo, L / 2 - es / 2, ey, es, true);
  escrever(ctx, m.equipe.nome.toUpperCase(), L / 2, ey + es + 18, `700 ${st ? 32 : 28}px ${F.rotulo}`, COR.texto, { alinhar: 'center', tr: 4 });
  // placar do jogo
  const pw = L - 2 * M;
  modulo(ctx, M, py, pw, ph, { corte: 20, filete: false });
  ctx.save();
  caminhoCorte(ctx, M, py, pw, ph, 20);
  ctx.clip();
  brilhoDeTime(ctx, M, py, pw * 0.4, ph, j.mandante.cor, true, 0.45);
  brilhoDeTime(ctx, M + pw * 0.6, py, pw * 0.4, ph, j.visitante.cor, false, 0.45);
  ctx.restore();
  retangulo(ctx, M, py + ph - 4, pw, 4, ouro(ctx, M, py + ph - 4, pw, 4));
  const e2 = ph - 30;
  await escudo(ctx, j.mandante.escudo, M + 22, py + 15, e2);
  escrever(ctx, j.mandante.nome.toUpperCase(), M + 22 + e2 + 16, py + ph / 2 - 20, `${st ? 40 : 36}px ${F.titulo}`, COR.texto, { max: 280 });
  await escudo(ctx, j.visitante.escudo, L - M - 22 - e2, py + 15, e2);
  escrever(ctx, j.visitante.nome.toUpperCase(), L - M - 22 - e2 - 16, py + ph / 2 - 20, `${st ? 40 : 36}px ${F.titulo}`, COR.texto, { alinhar: 'right', max: 280 });
  const pl = j.golsMandante !== undefined ? `${j.golsMandante} – ${j.golsVisitante}` : horaDe(j);
  escrever(ctx, pl, L / 2, py + ph / 2 - (st ? 40 : 34), `900 ${st ? 76 : 66}px ${F.numero}`, '', { alinhar: 'center', dourado: true });
  await rodapePeca(ctx, F, g);
}

/** Seleção da Copa no campo, 1 goleiro e 7 de linha (3-3-1). */
const POSICOES_SELECAO: ReadonlyArray<[number, number]> = [
  [540, 1040],
  [235, 850],
  [540, 820],
  [845, 850],
  [235, 620],
  [540, 590],
  [845, 620],
  [540, 390],
];

async function pecaSelecao(ctx: Ctx, F: Fontes, jogadores: JogadorSelecaoArte[], subtitulo: string, assinatura: string) {
  const f: Formato = 'feed';
  const g = grade(f);
  await fundo(ctx, 'campo', f);
  vinheta(ctx, g);
  await moldura(ctx, F, g, subtitulo, assinatura);
  tituloPeca(ctx, F, g, 'Seleção da Copa');
  for (const [i, jg] of jogadores.slice(0, POSICOES_SELECAO.length).entries()) {
    const [x, y] = POSICOES_SELECAO[i];
    const w = 250;
    const ch = 58;
    // halo na cor do time atrás da foto (ou do escudo)
    const halo = ctx.createRadialGradient(x, y - 50, 10, x, y - 50, 100);
    halo.addColorStop(0, comAlfa(jg.equipe.corPrimaria, 0.55));
    halo.addColorStop(1, comAlfa(jg.equipe.corPrimaria, 0));
    ctx.fillStyle = halo;
    ctx.fillRect(x - 110, y - 150, 220, 200);
    const img = jg.foto ? await carregarImagem(jg.foto) : null;
    if (img) {
      // Foto do jogador (Admin › Equipes, pedido de 17/12/2026): cartão em pé com o escudo no canto.
      const [fw, fh] = [114, 148];
      const [fx, fy] = [x - fw / 2, y + 8 - fh];
      ctx.save();
      caminhoCorte(ctx, fx - 4, fy - 4, fw + 8, fh + 8, 18);
      ctx.fillStyle = jg.equipe.corPrimaria;
      ctx.fill();
      ctx.restore();
      ctx.save();
      caminhoCorte(ctx, fx, fy, fw, fh, 15);
      ctx.clip();
      imagemCobrindo(ctx, img, fx, fy, fw, fh);
      ctx.restore();
      await escudo(ctx, jg.equipe.escudo, fx + fw - 26, fy + fh - 40, 48, true);
    } else {
      await escudo(ctx, jg.equipe.escudo, x - 50, y - 92, 100, true);
    }
    modulo(ctx, x - w / 2, y + 16, w, ch, { corte: 14 });
    retangulo(ctx, x - w / 2, y + 16, 6, ch - 4, jg.equipe.corPrimaria);
    escrever(ctx, jg.nome.toUpperCase(), x + 3, y + 16 + ch / 2 - 18, `34px ${F.titulo}`, COR.texto, { alinhar: 'center', max: w - 28 });
    if (jg.goleiro) escrever(ctx, 'GOLEIRO', x, y + 16 + ch + 8, `700 18px ${F.rotulo}`, COR.areia, { alinhar: 'center', tr: 2 });
  }
  await rodapePeca(ctx, F, g, { nota: 'Escolha da organização' });
}

async function pecaCampeao(ctx: Ctx, F: Fontes, f: Formato, c: CampeaoArte, assinatura: string) {
  const g = grade(f);
  const st = g.st;
  await fundo(ctx, 'campeao', f);
  vinheta(ctx, g);
  await moldura(ctx, F, g, 'Final · Jogo 34', assinatura);
  const ty = g.tituloY - (st ? 0 : 20);
  escrever(ctx, 'CAMPEÃO', L / 2, ty, `${st ? 200 : 170}px ${F.titulo}`, '', { alinhar: 'center', dourado: true, sombra: true });
  const es = st ? 420 : 330;
  const ey = ty + (st ? 250 : 210);
  const halo = ctx.createRadialGradient(L / 2, ey + es / 2, 20, L / 2, ey + es / 2, es * 0.85);
  halo.addColorStop(0, 'rgba(255,224,138,0.45)');
  halo.addColorStop(1, 'rgba(255,224,138,0)');
  ctx.fillStyle = halo;
  ctx.fillRect(L / 2 - es, ey - es / 2, es * 2, es * 2);
  await escudo(ctx, c.campeao.escudo, L / 2 - es / 2, ey, es, true);
  escrever(ctx, c.campeao.nome.toUpperCase(), L / 2, ey + es + 20, `${st ? 112 : 92}px ${F.titulo}`, COR.texto, { alinhar: 'center', max: L - 2 * M, sombra: true });
  const fj = c.final;
  const placar = `Final: ${fj.mandante.nome} ${fj.golsMandante ?? 0} × ${fj.golsVisitante ?? 0} ${fj.visitante.nome}${fj.penaltis ? ` (pên. ${fj.penaltis[0]}–${fj.penaltis[1]})` : ''}`;
  const py = ey + es + (st ? 150 : 124);
  escrever(ctx, placar.toUpperCase(), L / 2, py, `700 ${st ? 28 : 25}px ${F.rotulo}`, COR.areia, { alinhar: 'center', tr: 1.6, max: L - 2 * M });
  // vice e terceiro em cartões
  const outros: Array<[string, EquipeArte]> = [['Vice', c.vice]];
  if (c.terceiro) outros.push(['3º lugar', c.terceiro]);
  const cw = st ? 400 : 380;
  const ch = st ? 104 : 88;
  const tot = outros.length * cw + (outros.length - 1) * 24;
  const cy = py + (st ? 70 : 56);
  if (cy + ch <= g.c1 + 20) {
    for (const [i, [r, e]] of outros.entries()) {
      const cx = L / 2 - tot / 2 + i * (cw + 24);
      modulo(ctx, cx, cy, cw, ch, { corte: 18 });
      retangulo(ctx, cx, cy, 6, ch - 4, e.corPrimaria);
      await escudo(ctx, e.escudo, cx + 20, cy + 12, ch - 28);
      escrever(ctx, r.toUpperCase(), cx + ch + 6, cy + 14, `700 ${st ? 20 : 18}px ${F.rotulo}`, COR.areia, { tr: 2 });
      escrever(ctx, e.nome.toUpperCase(), cx + ch + 6, cy + (st ? 42 : 36), `${st ? 40 : 34}px ${F.titulo}`, COR.texto, { max: cw - ch - 24 });
    }
  }
  await rodapePeca(ctx, F, g, { oferecimento: 'Premiação' });
}

/** Imagem cortada para cobrir a área inteira (como `object-fit: cover`). */
function imagemCobrindo(ctx: Ctx, img: HTMLImageElement, x: number, y: number, w: number, h: number) {
  const r = Math.max(w / img.naturalWidth, h / img.naturalHeight);
  const iw = img.naturalWidth * r;
  const ih = img.naturalHeight * r;
  // Corta mais embaixo que em cima: na foto em pé, a cabeça fica no terço de cima.
  ctx.drawImage(img, x + (w - iw) / 2, y + (h - ih) * 0.35, iw, ih);
}

/** Craque do jogo (stories): foto do jogador numa moldura, nome e placar embaixo, EM abaixo. */
async function pecaCraque(ctx: Ctx, F: Fontes, m: MelhorDaPartidaArte, foto: string) {
  const f: Formato = 'story';
  await fundo(ctx, 'craque-do-jogo', f, 'resultados');
  escrever(ctx, 'CRAQUE DO JOGO', L / 2, 222, `118px ${F.titulo}`, '', { alinhar: 'center', dourado: true, sombra: true, max: L - 2 * M });
  const [x0, y0, x1, y1] = [97, 384, 983, 1478];
  const w = x1 - x0;
  const h = y1 - y0;
  ctx.save();
  caminhoCorte(ctx, x0 - 8, y0 - 8, w + 16, h + 16, 44);
  ctx.fillStyle = COR.marinho;
  ctx.fill();
  ctx.restore();
  ctx.save();
  caminhoCorte(ctx, x0, y0, w, h, 38);
  ctx.clip();
  const img = await carregarImagem(foto);
  if (img) imagemCobrindo(ctx, img, x0, y0, w, h);
  else retangulo(ctx, x0, y0, w, h, COR.profundo);
  const sombra = ctx.createLinearGradient(0, y1 - 300, 0, y1);
  sombra.addColorStop(0, 'rgba(6,18,42,0)');
  sombra.addColorStop(1, 'rgba(6,18,42,0.94)');
  ctx.fillStyle = sombra;
  ctx.fillRect(x0, y1 - 300, w, 300);
  ctx.restore();
  retangulo(ctx, x0 - 8, y1 + 8, w + 16, 6, ouro(ctx, x0 - 8, y1 + 8, w + 16, 6));
  const logo = await carregarImagem(LOGO);
  if (logo) imagemContida(ctx, logo, x1 - 110, y0 + 24, 86, (logo.naturalHeight / logo.naturalWidth) * 86, true);

  const j = m.jogo;
  const quando = `${j.rotulo}${j.numero !== undefined ? ` · Jogo ${j.numero}` : ''}`;
  escrever(ctx, quando.toUpperCase(), x0 + 34, y1 - 214, `700 26px ${F.rotulo}`, COR.areia, { tr: 3.5 });
  escrever(ctx, m.nome.toUpperCase(), x0 + 34, y1 - 178, `92px ${F.titulo}`, COR.texto, { max: w - 68, sombra: true });
  const placar = j.golsMandante !== undefined ? `${j.mandante.nome} ${j.golsMandante} × ${j.golsVisitante} ${j.visitante.nome}` : `${j.mandante.nome} × ${j.visitante.nome}`;
  escrever(ctx, placar.toUpperCase(), x0 + 34, y1 - 70, `700 30px ${F.rotulo}`, COR.texto, { tr: 1.5, max: w - 68 });
  await placaEM(ctx, F, 340, 1556, 400, 108, 'Oferecimento', 24, COR.profundo);
}


// ---------- regulamento (feed, em páginas) ----------

const REG = { x: M, largura: L - 2 * M, topo: 350, fim: 1120, tamTexto: 25, linha: 34, tamTitulo: 22 };

function quebrar(ctx: Ctx, texto: string, largura: number): string[] {
  const palavras = texto.split(/\s+/);
  const linhas: string[] = [];
  let atual = '';
  for (const p of palavras) {
    const t = atual ? `${atual} ${p}` : p;
    if (ctx.measureText(t).width > largura && atual) {
      linhas.push(atual);
      atual = p;
    } else atual = t;
  }
  if (atual) linhas.push(atual);
  return linhas;
}

/** Divide o regulamento em páginas do feed, sem cortar um item no meio. Precisa de um canvas para medir. */
export function paginarRegulamento(secoes: SecaoRegulamento[]): SecaoRegulamento[][] {
  const ctx = document.createElement('canvas').getContext('2d');
  if (!ctx) return [secoes];
  const F = lerFontes();
  ctx.font = `500 ${REG.tamTexto}px ${F.texto}`;
  const paginas: SecaoRegulamento[][] = [[]];
  let y = REG.topo;
  for (const s of secoes) {
    let atual: SecaoRegulamento = { titulo: s.titulo, itens: [] };
    const cabeca = 48;
    if (y + cabeca + REG.linha > REG.fim) {
      paginas.push([]);
      y = REG.topo;
    }
    paginas[paginas.length - 1].push(atual);
    y += cabeca;
    for (const it of s.itens) {
      const h = quebrar(ctx, it, REG.largura - 28).length * REG.linha + 8;
      if (y + h > REG.fim) {
        atual = { titulo: `${s.titulo} (cont.)`, itens: [] };
        paginas.push([atual]);
        y = REG.topo + cabeca;
      }
      atual.itens.push(it);
      y += h;
    }
    y += 22;
  }
  return paginas.filter((p) => p.length > 0);
}

async function pecaRegulamento(ctx: Ctx, F: Fontes, paginas: SecaoRegulamento[][], pagina: number, assinatura: string) {
  const f: Formato = 'feed';
  await fundo(ctx, 'regulamento', f);
  const NAV = COR.profundo;
  const logo = await carregarImagem(LOGO);
  if (logo) ctx.drawImage(logo, M, 18, 96, (logo.naturalHeight / logo.naturalWidth) * 96);
  escrever(ctx, `${assinatura}${paginas.length > 1 ? ` · ${pagina}/${paginas.length}` : ''}`.toUpperCase(), L - M, 62, `700 28px ${F.rotulo}`, COR.texto, { alinhar: 'right', tr: 2 });
  escrever(ctx, 'REGULAMENTO', M, 205, `100px ${F.titulo}`, NAV);
  let y = REG.topo;
  for (const s of paginas[pagina - 1] ?? []) {
    const wt = selo(ctx, F, s.titulo.toUpperCase(), REG.x, y - 4, REG.tamTitulo, NAV, COR.areia);
    retangulo(ctx, REG.x + wt, y + 14, REG.largura - wt, 3, COR.dourado);
    y += 48;
    ctx.font = `500 ${REG.tamTexto}px ${F.texto}`;
    for (const it of s.itens) {
      retangulo(ctx, REG.x, y + 13, 8, 8, COR.dourado);
      ctx.font = `500 ${REG.tamTexto}px ${F.texto}`;
      for (const linha of quebrar(ctx, it, REG.largura - 28)) {
        escrever(ctx, linha, REG.x + 28, y, `500 ${REG.tamTexto}px ${F.texto}`, NAV);
        y += REG.linha;
      }
      y += 8;
    }
    y += 22;
  }
  rodape(ctx, F, 1235, 'copa-jumentus.vercel.app', NAV, 820);
}

// ---------- entrada ----------

let fontesProntas: Promise<unknown> | null = null;
async function esperarFontes(F: Fontes) {
  fontesProntas ??= Promise.all(
    [`40px ${F.titulo}`, `900 40px ${F.numero}`, `700 40px ${F.rotulo}`, `500 40px ${F.texto}`].map((x) => document.fonts.load(x).catch(() => [])),
  );
  await fontesProntas;
}

/** Formatos em que a peça existe. */
export function formatosDa(p: Peca): Formato[] {
  if (p.tipo === 'selecao' || p.tipo === 'regulamento') return ['feed'];
  if (p.tipo === 'craque') return ['story'];
  if (p.tipo === 'divulgacao') return [p.formato];
  return ['feed', 'story'];
}

export async function desenharPeca(canvas: HTMLCanvasElement, p: Peca, f: Formato, assinatura: string) {
  canvas.width = L;
  canvas.height = ALTURA[f];
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const F = lerFontes();
  await esperarFontes(F);
  ctx.clearRect(0, 0, L, ALTURA[f]);
  await desenharConteudo(ctx, F, p, f, assinatura);
  if (p.tipo !== 'divulgacao') grao(ctx, ALTURA[f]);
}

async function desenharConteudo(ctx: Ctx, F: Fontes, p: Peca, f: Formato, assinatura: string) {
  switch (p.tipo) {
    case 'rodada':
      return pecaRodada(ctx, F, f, p.bloco, assinatura);
    case 'jogo':
      return pecaJogo(ctx, F, f, p.jogo, assinatura);
    case 'classificacao':
      return pecaClassificacao(ctx, F, f, p.dados, assinatura);
    case 'programacao':
      return pecaProgramacao(ctx, F, f, p, assinatura);
    case 'ranking':
      return pecaRanking(ctx, F, f, p.dados, assinatura);
    case 'elenco':
      return pecaElenco(ctx, F, f, p.dados, assinatura);
    case 'chave':
      return pecaChave(ctx, F, f, p.chave, assinatura);
    case 'melhor':
      return pecaMelhor(ctx, F, f, p.dados, assinatura);
    case 'craque':
      return pecaCraque(ctx, F, p.dados, p.foto);
    case 'selecao':
      return pecaSelecao(ctx, F, p.jogadores, p.subtitulo, assinatura);
    case 'campeao':
      return pecaCampeao(ctx, F, f, p.dados, assinatura);
    case 'regulamento':
      return pecaRegulamento(ctx, F, p.paginas, p.pagina, assinatura);
    case 'divulgacao': {
      const img = await carregarImagem(p.src);
      if (img) ctx.drawImage(img, 0, 0, L, ALTURA[f]);
      return;
    }
  }
}

export function nomeDaPeca(p: Peca, f: Formato): string {
  const qual = (() => {
    switch (p.tipo) {
      case 'rodada':
        return `resultados-${p.bloco.titulo}`;
      case 'jogo':
        return `${p.jogo.numero !== undefined ? `j${p.jogo.numero}` : 'jogo'}-${p.jogo.mandante.texto}-x-${p.jogo.visitante.texto}`;
      case 'classificacao':
        return `classificacao-${p.dados.grupo}`;
      case 'programacao':
        return `programacao-${p.dia.titulo}${p.paginas > 1 ? `-${p.pagina}` : ''}`;
      case 'ranking':
        return p.dados.tipo;
      case 'elenco':
        return `elenco-${p.dados.equipe.slug}`;
      case 'chave':
        return 'mata-mata';
      case 'melhor':
        return `melhor-da-partida-${p.dados.jogo.numero !== undefined ? `j${p.dados.jogo.numero}-` : ''}${p.dados.nome}`;
      case 'craque':
        return `craque-do-jogo-${p.dados.jogo.numero !== undefined ? `j${p.dados.jogo.numero}-` : ''}${p.dados.nome}`;
      case 'selecao':
        return 'selecao-da-copa';
      case 'campeao':
        return `campeao-${p.dados.campeao.nome}`;
      case 'regulamento':
        return `regulamento-${p.pagina}`;
      case 'divulgacao':
        return p.nome;
    }
  })();
  // As peças de divulgação já trazem o formato no nome ("anuncio-feed").
  if (p.tipo === 'divulgacao') return `copa-jumentus-${slugDe(qual)}.png`;
  return `copa-jumentus-${slugDe(qual)}-${f === 'feed' ? 'feed' : 'stories'}.png`;
}

export function comoBlob(canvas: HTMLCanvasElement): Promise<Blob | null> {
  return new Promise((resolve) => canvas.toBlob(resolve, 'image/png'));
}

/** Desenha num canvas fora da tela e devolve o PNG. */
export async function gerarPng(p: Peca, f: Formato, assinatura: string): Promise<{ blob: Blob; nome: string } | null> {
  const canvas = document.createElement('canvas');
  await desenharPeca(canvas, p, f, assinatura);
  const blob = await comoBlob(canvas);
  return blob ? { blob, nome: nomeDaPeca(p, f) } : null;
}

/** Só a arte de um jogo (página pública do jogo). */
export function arteDoJogo(jogo: JogoArte, f: Formato, assinatura: string) {
  return gerarPng({ tipo: 'jogo', jogo }, f, assinatura);
}
