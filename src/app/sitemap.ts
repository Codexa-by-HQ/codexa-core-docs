import type { MetadataRoute } from 'next';
import { source } from '@/lib/source';
import { siteUrl, unindexedDocRoutes } from '@/lib/shared';

export default function sitemap(): MetadataRoute.Sitemap {
  const docs = source.getPages('en').filter((page) => !unindexedDocRoutes.includes(page.url)).map((page) => ({
    url: `${siteUrl}${page.url}`,
    changeFrequency: 'weekly' as const,
    priority: page.url === '/docs' ? 1 : 0.7,
  }));

  return [
    {
      url: siteUrl,
      changeFrequency: 'weekly',
      priority: 1,
    },
    ...docs,
  ];
}
