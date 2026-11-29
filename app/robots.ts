import type { MetadataRoute } from 'next'

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://food.folusemporium.com'
const sitemapBase = siteUrl.endsWith('/') ? siteUrl.slice(0, -1) : siteUrl

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: '*',
      allow: '/',
      disallow: ['/admin/', '/account/', '/checkout/', '/api/'],
    },
    sitemap: `${sitemapBase}/sitemap.xml`,
  }
}
