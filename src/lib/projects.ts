import { unstable_cache } from 'next/cache';
import { createClient } from '@supabase/supabase-js';

export type Project = {
  id: string;
  slug: string;
  name: string;
  category: string;
  location: string | null;
  style: string | null;
  description: string | null;
  cover_url: string;
  images: string[];
  is_featured: boolean;
  sort_order: number;
  updated_at?: string;
};

const url = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const anon = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;

// website schema 用獨立 client（PostgREST schema profile）
const supabase = createClient(url, anon, { db: { schema: 'website' } });

const getCachedProjects = unstable_cache(
  async (): Promise<Project[]> => {
    const { data, error } = await supabase
      .from('projects')
      .select('*')
      .eq('is_published', true)
      .order('sort_order', { ascending: true });

    if (error) {
      console.error('[getProjects]', error.message);
      throw new Error(error.message);
    }
    return (data ?? []) as Project[];
  },
  ['projects-list'],
  { revalidate: 3600, tags: ['projects'] },
);

const getCachedProject = unstable_cache(
  async (slug: string): Promise<Project | null> => {
    const projects = await getCachedProjects();
    return projects.find((p) => p.slug === slug) ?? null;
  },
  ['project-by-slug'],
  { revalidate: 3600, tags: ['projects'] },
);

/** 取得已發佈作品集，依 sort_order 排序。前台 ISR 與各頁共用快取（1 小時）。 */
export async function getProjects(): Promise<Project[]> {
  try {
    return await getCachedProjects();
  } catch {
    return [];
  }
}

/** 單一作品（/projects/[slug] 用）；優先從 getProjects() 快取結果裡找，不另外查 Supabase。 */
export async function getProject(slug: string): Promise<Project | null> {
  try {
    return await getCachedProject(slug);
  } catch {
    return null;
  }
}

/** 作品內頁網址（首頁卡片、sitemap、相關案例共用） */
export const projectPath = (slug: string) => `/projects/${slug}`;

/** 地點「—」視為未填 */
export const hasLocation = (p: Project) => !!p.location && p.location !== '—';
