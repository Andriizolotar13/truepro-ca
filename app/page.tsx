import Link from 'next/link';
import { ShieldCheck, ArrowRight, Star, MapPin, CheckCircle, Clock, Sparkles, DollarSign } from 'lucide-react';
import { createClient } from '@/lib/supabase/server';
import { PROFILE_COLUMNS } from '@/lib/profile-columns';
import { Job, Profile } from '@/types';

export const dynamic = 'force-dynamic';

export default async function HomePage() {
  const supabase = await createClient();

  const { data: jobsData } = await supabase
    .from('jobs')
    .select(`*, client:profiles!jobs_client_id_fkey(${PROFILE_COLUMNS})`)
    .eq('status', 'open')
    .order('created_at', { ascending: false })
    .limit(6);

  const { data: prosData } = await supabase
    .from('profiles')
    .select(PROFILE_COLUMNS)
    .eq('role', 'pro')
    .limit(4);

  const jobs = (jobsData || []) as Job[];
  const pros = (prosData || []) as Profile[];

  return (
    <div className="space-y-16 pb-10">
      {/* Hero Section */}
      <section className="relative bg-gradient-to-b from-blue-950 via-blue-900 to-blue-800 text-white py-20 px-4 sm:px-6 lg:px-8 overflow-hidden">
        <div className="absolute inset-0 opacity-10 bg-[radial-gradient(#fff_1px,transparent_1px)] [background-size:16px_16px]"></div>
        <div className="max-w-7xl mx-auto relative z-10 text-center space-y-6">
          <div className="inline-flex items-center gap-2 bg-amber-400/20 border border-amber-400/40 text-amber-300 px-4 py-1.5 rounded-full text-xs font-semibold backdrop-blur-md">
            <span>🇨🇦 Proudly Built in Ontario, Canada</span>
            <span className="w-1.5 h-1.5 bg-amber-400 rounded-full animate-ping" />
            <span>GTA Launch • $0 Lead Fees & Commissions</span>
          </div>

          <h1 className="text-4xl sm:text-6xl font-extrabold tracking-tight max-w-4xl mx-auto leading-tight">
            Local Handymen & Trade Pros Across the GTA
          </h1>

          <p className="text-lg sm:text-xl text-blue-100 max-w-2xl mx-auto leading-relaxed">
            From drywall repair, painting, and flooring to plumbing, roofing, and assembly. Post your home project in 2 minutes and connect directly with local Ontario pros.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-4">
            <Link
              href="/jobs/new"
              className="w-full sm:w-auto bg-amber-400 hover:bg-amber-500 text-blue-950 font-bold px-8 py-4 rounded-xl shadow-lg transition-all flex items-center justify-center gap-2 text-base"
            >
              Post a Job Free <ArrowRight className="w-5 h-5" />
            </Link>
            <Link
              href="/jobs"
              className="w-full sm:w-auto bg-white/10 hover:bg-white/20 text-white font-semibold px-8 py-4 rounded-xl backdrop-blur-md border border-white/20 transition-all text-base"
            >
              Browse Open Jobs
            </Link>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-6 pt-12 max-w-4xl mx-auto text-center border-t border-blue-700/50">
            <div>
              <p className="text-3xl font-extrabold text-amber-400">$0</p>
              <p className="text-xs text-blue-200 mt-1">Lead Fees for Pros</p>
            </div>
            <div>
              <p className="text-3xl font-extrabold text-amber-400">100%</p>
              <p className="text-xs text-blue-200 mt-1">Free for Homeowners</p>
            </div>
            <div>
              <p className="text-3xl font-extrabold text-amber-400">GTA</p>
              <p className="text-xs text-blue-200 mt-1">Local Ontario Focus</p>
            </div>
            <div>
              <p className="text-3xl font-extrabold text-amber-400">Direct</p>
              <p className="text-xs text-blue-200 mt-1">No Middleman Markup</p>
            </div>
          </div>
        </div>
      </section>

      {/* Recent Open Jobs */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h2 className="text-2xl font-bold text-gray-900">Recent Home Repair Jobs</h2>
            <p className="text-sm text-gray-500 mt-1">Active homeowner requests across the Greater Toronto Area</p>
          </div>
          <Link
            href="/jobs"
            className="text-blue-600 hover:text-blue-700 font-semibold text-sm flex items-center gap-1"
          >
            View all jobs <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        {jobs.length === 0 ? (
          <div className="bg-white rounded-2xl p-12 text-center border border-gray-100 shadow-sm">
            <p className="text-gray-500 mb-4">No open jobs right now. Be the first to post a project!</p>
            <Link
              href="/jobs/new"
              className="inline-flex items-center gap-2 bg-blue-600 text-white px-6 py-3 rounded-xl font-medium text-sm shadow-md"
            >
              Post a Job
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
                  <p className="text-sm text-gray-600 line-clamp-2 mb-4">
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
                    <span className="text-xs text-gray-400 block">Estimated Budget</span>
                    <span className="font-bold text-gray-900">
                      {job.budget_type === 'quote_needed'
                        ? 'Quote Needed'
                        : `$${job.budget_cad} CAD (${job.budget_type})`}
                    </span>
                  </div>
                  <Link
                    href={`/jobs/${job.id}`}
                    className="bg-blue-50 hover:bg-blue-600 text-blue-600 hover:text-white px-4 py-2 rounded-xl text-xs font-semibold transition-all"
                  >
                    View Details
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Featured Pros Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h2 className="text-2xl font-bold text-gray-900">Local Handyman Pros</h2>
            <p className="text-sm text-gray-500 mt-1">Local Ontario specialists ready for your home projects</p>
          </div>
          <Link
            href="/pros"
            className="text-blue-600 hover:text-blue-700 font-semibold text-sm flex items-center gap-1"
          >
            Browse all pros <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        {pros.length === 0 ? (
          <div className="bg-white rounded-2xl p-8 text-center border border-gray-100 text-gray-500">
            No pros registered yet. Sign up as a Pro to get listed!
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {pros.map((pro) => (
              <div
                key={pro.id}
                className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm text-center flex flex-col items-center"
              >
                <div className="w-16 h-16 bg-blue-100 text-blue-600 font-bold text-2xl rounded-2xl flex items-center justify-center mb-4 shadow-inner">
                  {pro.full_name.charAt(0)}
                </div>
                <h3 className="font-bold text-gray-900 text-base">
                  <Link href={`/pros/${pro.id}`} className="hover:text-blue-600">
                    {pro.full_name}
                  </Link>
                </h3>
                {pro.business_name && (
                  <p className="text-xs text-gray-500 mt-0.5">{pro.business_name}</p>
                )}

                <div className="flex items-center gap-1 text-xs text-amber-500 font-bold my-2">
                  <Star className="w-4 h-4 fill-amber-400 text-amber-400" />
                  <span>Founding Pro</span>
                </div>

                <p className="text-xs text-gray-500 flex items-center gap-1 mb-4">
                  <MapPin className="w-3.5 h-3.5 text-gray-400" />
                  {pro.city}, {pro.province}
                </p>

                <div className="w-full pt-3 border-t border-gray-100 flex items-center justify-between text-xs">
                  <span className="text-gray-500">Hourly Rate</span>
                  <span className="font-bold text-gray-900">
                    {pro.hourly_rate_cad ? `$${pro.hourly_rate_cad} CAD/hr` : 'Negotiable'}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Our Fair & Transparent Promise */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-gradient-to-br from-slate-900 via-blue-950 to-slate-900 rounded-3xl p-8 sm:p-12 text-white border border-blue-800/60 shadow-xl">
          <div className="max-w-3xl mb-10">
            <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-emerald-400 bg-emerald-400/10 border border-emerald-400/20 px-3 py-1 rounded-full mb-4">
              <ShieldCheck className="w-4 h-4" /> Built for Fairness
            </span>
            <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight">
              Our Fair &amp; Transparent Promise
            </h2>
            <p className="text-blue-100/90 mt-3 text-base leading-relaxed">
              Traditional lead platforms charge contractors $30–$100+ just to send a quote—even when the client never replies. TruePro was built in Ontario to change that.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="bg-white/5 border border-white/10 rounded-2xl p-6 backdrop-blur-sm">
              <div className="w-10 h-10 rounded-xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center mb-4">
                <DollarSign className="w-5 h-5" />
              </div>
              <h3 className="font-bold text-lg text-white mb-2">100% Free GTA Launch</h3>
              <p className="text-sm text-blue-100/80 leading-relaxed">
                $0 for homeowners to post jobs and $0 for tradespeople to browse, quote, and win work. Zero lead fees and zero hidden cuts from your earnings.
              </p>
            </div>

            <div className="bg-white/5 border border-white/10 rounded-2xl p-6 backdrop-blur-sm">
              <div className="w-10 h-10 rounded-xl bg-amber-400/20 text-amber-300 flex items-center justify-center mb-4">
                <Sparkles className="w-5 h-5" />
              </div>
              <h3 className="font-bold text-lg text-white mb-2">Founding Pro Status</h3>
              <p className="text-sm text-blue-100/80 leading-relaxed">
                Early contractors who join TruePro across Ontario earn permanent Founding Pro recognition, priority visibility, and direct client relationships from day one.
              </p>
            </div>

            <div className="bg-white/5 border border-white/10 rounded-2xl p-6 backdrop-blur-sm">
              <div className="w-10 h-10 rounded-xl bg-blue-400/20 text-blue-300 flex items-center justify-center mb-4">
                <CheckCircle className="w-5 h-5" />
              </div>
              <h3 className="font-bold text-lg text-white mb-2">Honest Future Pricing</h3>
              <p className="text-sm text-blue-100/80 leading-relaxed">
                As TruePro grows, core job matching stays fair. Future monetization will only come from optional, affordable profile boosts—never pay-per-lead traps.
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
