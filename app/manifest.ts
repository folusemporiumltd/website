import type { MetadataRoute } from 'next'

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'Folus Emporium Food',
    short_name: 'Folus Emporium Food',
    description: 'Quality foods, pantry essentials, and thoughtfully curated products from Folus Emporium Food.',
    icons: [
      { src: '/icon.png', sizes: 'any', type: 'image/png', purpose: 'any' },
      { src: '/icon.png', sizes: 'any', type: 'image/png', purpose: 'maskable' },
    ],
  }
}
