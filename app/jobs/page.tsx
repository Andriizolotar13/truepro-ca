import type { Metadata } from 'next';
import Link from 'next/link';
import { createClient } from '@/lib/supabase/server';
import { PROFILE_COLUMNS } from '@/lib/profile-columns';
import { SERVICES } from '@/lib/services';

export const dynamic = 'force-dynamic';
import { Job, HANDYMAN_CATEGORIES, CANADIAN_PROVINCES } from '@/types';
import { MapPin, Clock, Search, Filter } from 'lucide-react';

export const metadata: Metadata = {
  title: 'Handyman Jobs in Toronto & the GTA',
  description: 'Browse open home repair jobs across the GTA and send quotes with no lead fees.',
  alternates: { canonical: '/jobs' },
};

interface JobsPageProps {
  searchParams: Promise<{
    category?: string;
    province?: string;
    city?: string;
    urgency?: string;
  }>;
}

export default async function JobsPage({ searchParams }: JobsPageProps) {
  const params = await searchParams;
  const supabase = await createClient();

  let query = supabase
    .from('jobs')
    .select(`*, client:profiles!jobs_client_id_fkey(${PROFILE_COLUMNS})`)
    .eq('status', 'open')
    .order('created_at', { ascending: false });

  if (params.category) {
    query = query.eq('category', params.category);
  }
  if (params.province) {
    query = query.eq('province', params.province);
  }
  if (params.city) {
    query = query.eq('city', params.city);
  }
  if (params.urgency) {
    query = query.eq('urgency', params.urgency);
  }

  const { data: jobsData } = await query;
  const jobs = (jobsData || []) as Job[];
  const hasFilters = Boolean(params.category || params.province || params.city || params.urgency);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold text-gray-900">Canadian Jobs Board 🇨🇦</h1>
          <p className="text-sm text-gray-500 mt-1">Browse and quote on active homeowner requests</p>
        </div>
        <Link
          href="/jobs/new"
          className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-xl font-medium text-sm shadow-md transition-all self-start"
        >
          Post a New Project
        </Link>
      </div>

      {/* Filters Form */}
      <form method="GET" className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        <div>
          <label className="block text-xs font-semibold text-gray-700 uppercase tracking-wider mb-1">
            Category
          </label>
          <select
            name="category"
            defaultValue={params.category || ''}
            className="w-full px-3 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm"
          >
            <option value="">All Categories</option>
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

        <div>
          <label className="block text-xs font-semibold text-gray-700 uppercase tracking-wider mb-1">
            Urgency
          </label>
          <select
            name="urgency"
            defaultValue={params.urgency || ''}
            className="w-full px-3 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm"
          >
            <option value="">Any Urgency</option>
            <option value="asap">ASAP</option>
            <option value="this_week">This Week</option>
            <option value="flexible">Flexible</option>
          </select>
        </div>

        <div className="flex items-end gap-2 lg:col-span-2">
          <button
            type="submit"
            className="flex-1 bg-blue-600 hover:bg-blue-700 text-white font-medium py-2.5 px-4 rounded-xl text-sm shadow-sm transition-all flex items-center justify-center gap-2"
          >
            <Search className="w-4 h-4" /> Filter Jobs
          </button>
          <Link
            href="/jobs"
            className="bg-gray-100 hover:bg-gray-200 text-gray-700 font-medium py-2.5 px-4 rounded-xl text-sm transition-all"
          >
            Reset
          </Link>
        </div>
      </form>

      {/* Jobs Grid */}
      {jobs.length === 0 && !hasFilters ? (
        <div className="bg-white rounded-2xl p-8 sm:p-10 border border-gray-100 shadow-sm">
          <h2 className="text-xl font-bold text-gray-900">New jobs will appear here</h2>
          <p className="text-gray-600 mt-2 max-w-2xl leading-relaxed">
            TruePro is new in the GTA, and there are no open jobs right now.
          </p>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mt-8">
            <div>
              <h3 className="font-bold text-gray-900">For homeowners</h3>
              <p className="text-gray-600 mt-2 leading-relaxed">
                Describe your repair, add photos and choose your city. Local pros can send you
                quotes, and you decide who to hire. Posting is free.
              </p>
              <Link href="/jobs/new" className="inline-block mt-3 text-blue-600 font-semibold hover:underline">
                Post a job
              </Link>
            </div>
            <div>
              <h3 className="font-bold text-gray-900">For pros</h3>
              <p className="text-gray-600 mt-2 leading-relaxed">
                Create a free profile with your trade, city and photos of your work. We email you
                when a matching job is posted near you. There are no lead fees right now.
              </p>
              <Link href="/auth/register" className="inline-block mt-3 text-blue-600 font-semibold hover:underline">
                Create a pro profile
              </Link>
            </div>
          </div>
          <h3 className="font-bold text-gray-900 mt-8">Prices and tips by service</h3>
          <ul className="flex flex-wrap gap-2 mt-3">
            {SERVICES.map((service) => (
              <li key={service.slug}>
                <Link
                  href={`/services/${service.slug}`}
                  className="inline-block border border-gray-200 hover:border-blue-600 hover:text-blue-600 rounded-full px-4 py-2 text-sm text-gray-700 transition-colors"
                >
                  {service.name}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      ) : jobs.length === 0 ? (
        <div className="bg-white rounded-2xl p-16 text-center border border-gray-100 shadow-sm">
          <p className="text-gray-500 text-base mb-2">No jobs found matching your filters.</p>
          <Link href="/jobs" className="text-blue-600 font-semibold text-sm hover:underline">
            Clear filters & view all jobs
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {jobs.map((job) => (
            <div
              key={job.id}
              className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm hover:shadow-md transition-all flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between gap-2 mb-3">
                  <span className="text-xs font-semibold bg-blue-50 text-blue-700 px-3 py-1 rounded-full">
                    {job.category}
                  </span>
                  <span className="text-xs font-medium text-gray-400 flex items-center gap-1">
                    <Clock className="w-3.5 h-3.5" />
                    {job.urgency.toUpperCase()}
                  </span>
                </div>

                <h3 className="font-bold text-gray-900 text-lg mb-2 line-clamp-1">
                  {job.title}
                </h3>
                <p className="text-sm text-gray-600 line-clamp-3 mb-4">
                  {job.description}
                </p>

                <div className="flex items-center gap-2 text-xs text-gray-500 mb-4">
                  <MapPin className="w-4 h-4 text-blue-600" />
                  <span>
                    {job.city}, {job.province} {job.postal_prefix ? `(${job.postal_prefix})` : ''}
                  </span>
                </div>
              </div>

              <div className="pt-4 border-t border-gray-100 flex items-center justify-between">
                <div>
                  <span className="text-xs text-gray-400 block">Budget</span>
                  <span className="font-bold text-gray-900">
                    {job.budget_type === 'quote_needed'
                      ? 'Quote Needed'
                      : `$${job.budget_cad} CAD`}
                  </span>
                </div>
                <Link
                  href={`/jobs/${job.id}`}
                  className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-xl text-xs font-semibold shadow-sm transition-all"
                >
                  View & Quote
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
