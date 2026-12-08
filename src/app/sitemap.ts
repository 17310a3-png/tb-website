import type { MetadataRoute } from 'next';
import { getProjects, projectPath } from '@/lib/projects';
import { STORES, storePath } from '@/lib/stores';
import { getArticles, articlePath } from '@/lib/articles';
import reviews from '@/data/reviews.json';

const SITE = process.env.NEXT_PUBLIC_SITE_URL || 'https://www.mrturnkey.com.tw';
const FALLBACK_DATE = new Date('2026-12-03');

function latestDate(values: Array<string | undefined>): Date {
  const times = values
    .map((v) => (v ? new Date(v).getTime() : Number.NaN))
    .filter((t) => !Number.isNaN(t));
  return times.length ? new Date(Math.max(...times)) : FALLBACK_DATE;
}

// 首頁 + 各分店頁 + 每個已發佈作品一個網址；Supabase 新增案子後自動進 sitemap
export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const projects = await getProjects();
  const articles = getArticles();
  const latestProjectDate = latestDate(projects.map((p) => p.updated_at));
  const latestArticleDate = latestDate(articles.map((a) => a.date));

  return [
    { url: `${SITE}/articles`, lastModified: latestArticleDate, changeFrequency: 'weekly' as const, priority: 0.8 },
    { url: `${SITE}/reviews`, lastModified: new Date(reviews.updated), changeFrequency: 'weekly' as const, priority: 0.6 },
    ...articles.map((a) => ({
      url: `${SITE}${articlePath(a.slug)}`,
      lastModified: a.date ? new Date(a.date) : FALLBACK_DATE,
      changeFrequency: 'monthly' as const,
      priority: 0.7,
    })),
    {
      url: SITE,
      lastModified: latestProjectDate,
      changeFrequency: 'weekly',
      priority: 1,
    },
    ...STORES.map((s) => ({
      url: `${SITE}${storePath(s.slug)}`,
      lastModified: latestProjectDate,
      changeFrequency: 'monthly' as const,
      priority: 0.8,
    })),
    ...projects.map((p) => ({
      url: `${SITE}${projectPath(p.slug)}`,
      lastModified: p.updated_at ? new Date(p.updated_at) : FALLBACK_DATE,
      changeFrequency: 'monthly' as const,
      priority: 0.7,
    })),
  ];
}
