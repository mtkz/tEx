import { i18nConfig } from 'i18nConfig'
import type { MetadataRoute } from 'next'

const baseUrl = process.env.NEXT_PUBLIC_SITE_URL

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const locales = i18nConfig.locales
  const staticRoutes = ['', '/markets', '/download'].flatMap((path) =>
    locales.map((locale) => ({
      url: `${baseUrl}${locale === 'fa' ? '' : `/${locale}`}${path}`,
      lastModified: new Date('2025-12-06').toISOString(),
      changeFrequency: 'monthly' as const,
      priority: 0.7,
    }))
  )
  return staticRoutes
}