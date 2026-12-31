import type { MetadataRoute } from 'next';
import { createClient } from '@/lib/supabase/server';
import { SITE_URL } from '@/lib/site';
import { SERVICES } from '@/lib/services';
import { hasProfileContent } from '@/lib/pro-profile';

export const dynamic = 'force-dynamic';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const supabase = await createClient();
  const { data } = await supabase
    .from('jobs')
    .select('id, created_at')
    .eq('status', 'open')
    .order('created_at', { ascending: false })
    .limit(1000);

  const { data: pros } = await supabase
    .from('profiles')
    .select('id, bio, portfolio_urls')
    .eq('role', 'pro')
    .limit(1000);

  return [
    { url: SITE_URL, changeFrequency: 'daily', priority: 1 },
    { url: `${SITE_URL}/jobs`, changeFrequency: 'daily', priority: 0.9 },
    { url: `${SITE_URL}/pros`, changeFrequency: 'daily', priority: 0.9 },
    { url: `${SITE_URL}/jobs/new`, changeFrequency: 'monthly', priority: 0.8 },
    { url: `${SITE_URL}/services`, changeFrequency: 'monthly', priority: 0.8 },
    ...SERVICES.map((service) => ({
      url: `${SITE_URL}/services/${service.slug}`,
      changeFrequency: 'monthly' as const,
      priority: 0.8,
    })),
    ...(pros || []).filter(hasProfileContent).map((pro) => ({
      url: `${SITE_URL}/pros/${pro.id}`,
      changeFrequency: 'weekly' as const,
      priority: 0.6,
    })),
    ...(data || []).map((job) => ({
      url: `${SITE_URL}/jobs/${job.id}`,
      lastModified: job.created_at as string,
    })),
  ];
}
