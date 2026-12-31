import type { Profile } from '@/types';

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export function isProfileId(id: string): boolean {
  return UUID.test(id);
}

export function proDisplayName(pro: Pick<Profile, 'full_name' | 'business_name'>): string {
  return pro.business_name?.trim() || pro.full_name.trim();
}

/** Only profiles with real text or photos are worth showing in search engines. */
export function hasProfileContent(pro: Pick<Profile, 'bio' | 'portfolio_urls'>): boolean {
  const text = (pro.bio || '').replace(/https?:\/\/\S+/g, '').trim();
  return text.length >= 40 || (pro.portfolio_urls || []).length > 0;
}
