import type { Metadata } from 'next';
import { createClient } from '@/lib/supabase/server';
import { PROFILE_COLUMNS } from '@/lib/profile-columns';
import { Profile, HANDYMAN_CATEGORIES, CANADIAN_PROVINCES } from '@/types';

export const dynamic = 'force-dynamic';
import { MapPin, Search, ShieldCheck } from 'lucide-react';
import { isVideoUrl } from '@/lib/media';
import Link from 'next/link';
import { getProRatings } from '@/lib/ratings';
import ProRatingLabel from '@/components/ProRatingLabel';

export const metadata: Metadata = {
  title: 'Local Handymen & Trade Pros in the GTA',
  description:
    'Find local handymen for drywall, painting, flooring, plumbing and assembly in Toronto, Mississauga and across the GTA.',
  alternates: { canonical: '/pros' },
};

interface ProsPageProps {
  searchParams: Promise<{
    category?: string;
    province?: string;
    city?: string;
  }>;
}

export default async function ProsPage({ searchParams }: ProsPageProps) {
  const params = await searchParams;
  const supabase = await createClient();

  let query = supabase
    .from('profiles')
    .select(PROFILE_COLUMNS)
    .eq('role', 'pro')
    .order('created_at', { ascending: false });

  if (params.province) {
    query = query.eq('province', params.province);
  }
  if (params.city) {
    query = query.eq('city', params.city);
  }
  if (params.category) {
    query = query.contains('categories', [params.category]);
  }

  const { data: prosData } = await query;
  const pros = (prosData || []) as Profile[];
  const ratings = await getProRatings(supabase, pros.map((pro) => pro.id));

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold text-gray-900">Canadian Handyman Pros 🇨🇦</h1>
          <p className="text-sm text-gray-500 mt-1">Local home repair & maintenance specialists</p>
        </div>
        <div className="flex items-center gap-1 text-emerald-700 bg-emerald-50 px-4 py-2 rounded-xl text-xs font-semibold shadow-xs">
          <ShieldCheck className="w-4 h-4" /> Zero Commission on Hiring
        </div>
      </div>

      {/* Filters Form */}
      <form method="GET" className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div>
          <label className="block text-xs font-semibold text-gray-700 uppercase tracking-wider mb-1">
            Specialization
          </label>
          <select
            name="category"
            defaultValue={params.category || ''}
            className="w-full px-3 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm"
          >
            <option value="">All Specialties</option>
            {HANDYMAN_CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-xs font-semibold text-gray-700 uppercase tracking-wider mb-1">
            Province
          </label>
          <select
            name="province"
            defaultValue={params.province || ''}
            className="w-full px-3 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm"
          >
            <option value="">All Provinces</option>
            {CANADIAN_PROVINCES.map((p) => (
              <option key={p.code} value={p.code}>
                {p.name}
              </option>
            ))}
          </select>
        </div>

        <div className="flex items-end gap-2 lg:col-span-2">
          <button
            type="submit"
            className="flex-1 bg-blue-600 hover:bg-blue-700 text-white font-medium py-2.5 px-4 rounded-xl text-sm shadow-sm transition-all flex items-center justify-center gap-2"
          >
            <Search className="w-4 h-4" /> Filter Pros
          </button>
          <Link
            href="/pros"
            className="bg-gray-100 hover:bg-gray-200 text-gray-700 font-medium py-2.5 px-4 rounded-xl text-sm transition-all"
          >
            Reset
          </Link>
        </div>
      </form>

      {/* Pros Grid */}
      {pros.length === 0 ? (
        <div className="bg-white rounded-2xl p-16 text-center border border-gray-100 shadow-sm text-gray-500">
          No handyman pros found matching your criteria.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {pros.map((pro) => (
            <div
              key={pro.id}
              className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm hover:shadow-md transition-all flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center gap-4 mb-4">
                  <div className="w-14 h-14 bg-blue-100 text-blue-600 font-bold text-xl rounded-2xl flex items-center justify-center shadow-inner overflow-hidden">
                    {pro.avatar_url ? (
                      <img src={pro.avatar_url} alt={pro.full_name} className="w-full h-full object-cover" />
                    ) : (
                      pro.full_name.charAt(0)
                    )}
                  </div>
                  <div>
                    <h3 className="font-bold text-gray-900 text-lg">
                      <Link href={`/pros/${pro.id}`} className="hover:text-blue-600">
                        {pro.full_name}
                      </Link>
                    </h3>
                    {pro.business_name && (
                      <p className="text-xs text-gray-500">{pro.business_name}</p>
                    )}
                    <ProRatingLabel rating={ratings.get(pro.id)} />
                  </div>
                </div>

                <div className="flex items-center gap-2 text-xs text-gray-500 mb-4">
                  <MapPin className="w-4 h-4 text-blue-600" />
                  <span>
                    {pro.city}, {pro.province} (Radius: {pro.service_radius_km} km)
                  </span>
                </div>

                {pro.bio && (
                  <p className="text-sm text-gray-600 line-clamp-2 mb-4">
                    {pro.bio}
                  </p>
                )}

                {Array.isArray(pro.portfolio_urls) && pro.portfolio_urls.length > 0 && (
                  <div className="mb-4">
                    <p className="text-[11px] font-semibold text-gray-400 uppercase tracking-wider mb-2">
                      Recent Work ({pro.portfolio_urls.length})
                    </p>
                    <div className="grid grid-cols-3 gap-2">
                      {pro.portfolio_urls.slice(0, 3).map((mediaUrl, idx) =>
                        isVideoUrl(mediaUrl) ? (
                          <div key={idx} className="h-16 rounded-lg overflow-hidden border border-gray-200 bg-black">
                            <video
                              src={mediaUrl}
                              controls
                              playsInline
                              preload="metadata"
                              className="w-full h-full object-cover"
                            />
                          </div>
                        ) : (
                          <a
                            key={idx}
                            href={mediaUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="block h-16 rounded-lg overflow-hidden border border-gray-200 bg-gray-100"
                          >
                            <img
                              src={mediaUrl}
                              alt={`${pro.full_name} work ${idx + 1}`}
                              className="w-full h-full object-cover hover:scale-105 transition-transform"
                            />
                          </a>
                        )
                      )}
                    </div>
                  </div>
                )}

                <div className="flex flex-wrap gap-1.5 mb-4">
                  {pro.categories?.map((cat) => (
                    <span
                      key={cat}
                      className="text-[10px] font-medium bg-gray-100 text-gray-700 px-2.5 py-1 rounded-full"
                    >
                      {cat}
                    </span>
                  ))}
                </div>
              </div>

              <div className="pt-4 border-t border-gray-100 flex items-center justify-between">
                <div>
                  <span className="text-xs text-gray-400 block">Hourly Rate</span>
                  <span className="font-bold text-gray-900">
                    {pro.hourly_rate_cad ? `$${pro.hourly_rate_cad} CAD/hr` : 'Negotiable'}
                  </span>
                </div>
                <Link
                  href={`/pros/${pro.id}`}
                  className="bg-blue-50 hover:bg-blue-600 text-blue-600 hover:text-white px-4 py-2 rounded-xl text-xs font-semibold transition-all"
                >
                  View Profile
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
