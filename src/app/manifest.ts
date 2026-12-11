import type { MetadataRoute } from 'next';

/** Ícone de atalho no celular ("Adicionar à tela inicial") com o brasão oficial sobre o marinho. */
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'Copa Jumentus 2027',
    short_name: 'Copa Jumentus',
    start_url: '/',
    display: 'standalone',
    background_color: '#06122A',
    theme_color: '#06122A',
    icons: [
      { src: '/icones/icone-192.png', sizes: '192x192', type: 'image/png', purpose: 'any' },
      { src: '/icones/icone-512.png', sizes: '512x512', type: 'image/png', purpose: 'any' },
      { src: '/icones/icone-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
    ],
  };
}
