import type { Metadata } from 'next';
import { createClient } from '@/lib/supabase/server';
import { PROFILE_COLUMNS } from '@/lib/profile-columns';
import { notFound } from 'next/navigation';

export const dynamic = 'force-dynamic';
import { Job, Quote, Review, Profile } from '@/types';
import { isVideoUrl } from '@/lib/media';
import { MapPin, Clock, DollarSign, CheckCircle, ShieldCheck, Star, Calendar } from 'lucide-react';
import { submitQuote, acceptQuote, completeJob, submitReview } from '@/app/actions';
import { getProRatings } from '@/lib/ratings';
import ProRatingLabel from '@/components/ProRatingLabel';
import DeleteJob from '@/components/DeleteJob';

interface JobDetailPageProps {
  params: Promise<{ id: string }>;
}

export async function generateMetadata({ params }: JobDetailPageProps): Promise<Metadata> {
  const { id } = await params;
  const supabase = await createClient();
  const { data: job } = await supabase
    .from('jobs')
    .select('title, category, city, province, description')
    .eq('id', id)
    .single();

  if (!job) return { title: 'Job Not Found' };
  return {
    title: `${job.title} in ${job.city}, ${job.province}`,
    description: `${job.category} job in ${job.city}: ${job.description}`.slice(0, 155),
    alternates: { canonical: `/jobs/${id}` },
  };
}

export default async function JobDetailPage({ params }: JobDetailPageProps) {
  const { id } = await params;
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  let userProfile: Profile | null = null;
  if (user) {
    const { data } = await supabase.from('profiles').select(PROFILE_COLUMNS).eq('id', user.id).single();
    userProfile = data;
  }

  // Fetch job
  const { data: jobData, error: jobError } = await supabase
    .from('jobs')
    .select(`*, client:profiles!jobs_client_id_fkey(${PROFILE_COLUMNS}), selected_pro:profiles!jobs_selected_pro_id_fkey(${PROFILE_COLUMNS})`)
    .eq('id', id)
    .single();

  if (jobError || !jobData) {
    notFound();
  }

  const job = jobData as Job;

  // Fetch quotes
  const { data: quotesData } = await supabase
    .from('quotes')
    .select(`*, pro:profiles!quotes_pro_id_fkey(${PROFILE_COLUMNS})`)
    .eq('job_id', id)
    .order('created_at', { ascending: false });

  const quotes = (quotesData || []) as Quote[];
  const ratings = await getProRatings(supabase, quotes.map((quote) => quote.pro_id));

  // Fetch review if exists
  const { data: reviewData } = await supabase
    .from('reviews')
    .select(`*, client:profiles!reviews_client_id_fkey(${PROFILE_COLUMNS}), pro:profiles!reviews_pro_id_fkey(${PROFILE_COLUMNS})`)
    .eq('job_id', id)
    .single();

  const review = reviewData as Review | null;

  const isClientOwner = userProfile && userProfile.id === job.client_id;
  const isAssignedPro = userProfile && userProfile.id === job.selected_pro_id;
  let contactPhone: string | null = null;
  if (job.selected_pro_id && (isClientOwner || isAssignedPro)) {
    const { data } = await supabase.rpc('get_job_contact_phone', { p_job_id: id });
    contactPhone = data;
  }
  const hasAlreadyQuoted = quotes.some((q) => q.pro_id === userProfile?.id);

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* Job Header */}
      <div className="bg-white rounded-2xl p-8 shadow-sm border border-gray-100 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <span className="text-xs font-semibold bg-blue-50 text-blue-700 px-3 py-1 rounded-full">
                {job.category}
              </span>
              <span
                className={`text-xs font-semibold px-3 py-1 rounded-full uppercase ${
                  job.status === 'open'
                    ? 'bg-amber-50 text-amber-700'
                    : job.status === 'in_progress'
                    ? 'bg-blue-50 text-blue-700'
                    : job.status === 'completed'
                    ? 'bg-emerald-50 text-emerald-700'
                    : 'bg-gray-100 text-gray-700'
                }`}
              >
                {job.status.replace('_', ' ')}
              </span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-bold text-gray-900">{job.title}</h1>
          </div>

          <div className="text-right">
            <span className="text-xs text-gray-400 block">Budget ({job.budget_type})</span>
            <span className="text-2xl font-extrabold text-blue-600">
              {job.budget_type === 'quote_needed' ? 'Quote Needed' : `$${job.budget_cad} CAD`}
            </span>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 py-4 border-t border-b border-gray-100 text-sm text-gray-600">
          <div className="flex items-center gap-2">
            <MapPin className="w-4 h-4 text-blue-600" />
            <span>
              {job.city}, {job.province} {job.postal_prefix ? `(${job.postal_prefix})` : ''}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <Clock className="w-4 h-4 text-blue-600" />
            <span>Urgency: {job.urgency.toUpperCase()}</span>
          </div>
          <div className="flex items-center gap-2">
            <Calendar className="w-4 h-4 text-blue-600" />
            <span>Posted: {new Date(job.created_at).toLocaleDateString('en-CA')}</span>
          </div>
        </div>

        <div>
          <h3 className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2">
            Project Description
          </h3>
          <p className="text-gray-700 text-base leading-relaxed whitespace-pre-line">
            {job.description}
          </p>
        </div>

        {(() => {
          const mediaList = Array.from(
            new Set([...(job.media_urls || []), ...(job.photo_urls || [])])
          ).filter(Boolean);
          if (mediaList.length === 0) return null;
          return (
            <div>
              <h3 className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-3">
                Project Photos &amp; Videos
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
                {mediaList.map((url, i) =>
                  isVideoUrl(url) ? (
                    <div
                      key={i}
                      className="rounded-xl overflow-hidden border border-gray-200 bg-black shadow-sm"
                    >
                      <video
                        src={url}
                        controls
                        playsInline
                        preload="metadata"
                        className="w-full h-52 object-cover"
                      />
                    </div>
                  ) : (
                    <a
                      key={i}
                      href={url}
                      target="_blank"
                      rel="noreferrer"
                      className="block h-52 rounded-xl overflow-hidden border border-gray-200 shadow-sm bg-gray-50"
                    >
                      <img
                        src={url}
                        alt={`Project media ${i + 1}`}
                        className="w-full h-full object-cover hover:scale-105 transition-transform"
                      />
                    </a>
                  )
                )}
              </div>
            </div>
          );
        })()}

        {/* Selected Pro Info if in progress or completed */}
        {job.selected_pro && (
          <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-4 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-emerald-600 text-white rounded-full flex items-center justify-center font-bold overflow-hidden">
                {job.selected_pro.avatar_url ? (
                  <img src={job.selected_pro.avatar_url} alt={job.selected_pro.full_name} className="w-full h-full object-cover" />
                ) : (
                  job.selected_pro.full_name.charAt(0)
                )}
              </div>
              <div>
                <p className="text-xs text-emerald-800 font-semibold uppercase">Assigned Handyman Pro</p>
                <p className="font-bold text-gray-900">{job.selected_pro.full_name}</p>
              </div>
            </div>
            {contactPhone && (
              <div className="text-right text-xs text-emerald-800 font-medium">
                {isClientOwner ? 'Pro' : 'Client'} Phone: {contactPhone}
              </div>
            )}
          </div>
        )}

        {isClientOwner && job.status === 'open' && <DeleteJob jobId={job.id} />}

        {/* Complete job button for client */}
        {isClientOwner && job.status === 'in_progress' && (
          <form action={completeJob.bind(null, job.id)}>
            <button
              type="submit"
              className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-semibold py-3 rounded-xl shadow-md transition-all flex items-center justify-center gap-2"
            >
              <CheckCircle className="w-5 h-5" /> Mark Project as Completed & Leave Review
            </button>
          </form>
        )}
      </div>

      {/* Quotes Section */}
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-bold text-gray-900">
            Quotes from Handymen ({quotes.length})
          </h2>
          <span className="text-xs text-gray-500">All quotes include applicable provincial taxes (HST/GST/PST)</span>
        </div>

        {quotes.length === 0 ? (
          <div className="bg-white rounded-2xl p-8 text-center border border-gray-100 text-gray-500 text-sm">
            No quotes submitted yet. Local pros can review this project and send quotes.
          </div>
        ) : (
          <div className="space-y-4">
            {quotes.map((quote) => (
              <div
                key={quote.id}
                className={`bg-white rounded-2xl p-6 border shadow-sm transition-all ${
                  quote.status === 'accepted' ? 'border-emerald-500 ring-2 ring-emerald-100' : 'border-gray-100'
                }`}
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-4">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 bg-blue-100 text-blue-600 font-bold text-lg rounded-xl flex items-center justify-center">
                      {quote.pro?.full_name.charAt(0)}
                    </div>
                    <div>
                      <h4 className="font-bold text-gray-900">
                        <a href={`/pros/${quote.pro_id}`} className="hover:text-blue-600 underline underline-offset-2">
                          {quote.pro?.full_name}
                        </a>
                      </h4>
                      {quote.pro?.business_name && (
                        <p className="text-xs text-gray-500">{quote.pro.business_name}</p>
                      )}
                      <ProRatingLabel rating={ratings.get(quote.pro_id)} />
                    </div>
                  </div>

                  <div className="text-right">
                    <span className="text-2xl font-extrabold text-gray-900">
                      ${quote.price_cad} CAD
                    </span>
                    <span className="text-xs text-gray-400 block">({quote.price_type})</span>
                  </div>
                </div>

                <p className="text-sm text-gray-700 bg-gray-50 p-4 rounded-xl mb-4">
                  {quote.message}
                </p>

                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-4 border-t border-gray-100 text-xs text-gray-500">
                  <span>Available Date: <strong className="text-gray-800">{quote.available_date}</strong></span>

                  {isClientOwner && job.status === 'open' && (
                    <form action={acceptQuote.bind(null, job.id, quote.id, quote.pro_id)}>
                      <button
                        type="submit"
                        className="bg-emerald-600 hover:bg-emerald-700 text-white px-6 py-2.5 rounded-xl font-semibold shadow-sm transition-all"
                      >
                        Accept Quote & Unlock Phone 🇨🇦
                      </button>
                    </form>
                  )}

                  {quote.status === 'accepted' && (
                    <span className="bg-emerald-100 text-emerald-800 px-3 py-1 rounded-full font-bold">
                      ✓ Accepted Quote
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Submit Quote Form for Pros */}
        {userProfile && userProfile.role === 'pro' && job.status === 'open' && !hasAlreadyQuoted && (
          <div className="bg-white rounded-2xl shadow-xl border border-gray-100 p-8 space-y-6">
            <h3 className="text-lg font-bold text-gray-900">Submit Your Quote</h3>
            <form action={submitQuote} className="space-y-4">
              <input type="hidden" name="job_id" value={job.id} />
              
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-gray-700 uppercase tracking-wider mb-1">
                    Price (CAD $)
                  </label>
                  <input
                    type="number"
                    name="price_cad"
                    required
                    placeholder="200"
                    className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-700 uppercase tracking-wider mb-1">
                    Price Type
                  </label>
                  <select
                    name="price_type"
                    className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl text-sm"
                  >
                    <option value="flat">Flat Rate</option>
                    <option value="hourly">Hourly Rate</option>
                    <option value="estimate">Rough Estimate</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-700 uppercase tracking-wider mb-1">
                  Available Date / Timeframe
                </label>
                <input
                  type="text"
                  name="available_date"
                  required
                  placeholder="e.g. This Thursday at 10 AM"
                  className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-700 uppercase tracking-wider mb-1">
                  Proposal Message
                </label>
                <textarea
                  name="message"
                  required
                  rows={3}
                  placeholder="Introduce yourself, your experience with this type of repair, and any details..."
                  className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl text-sm"
                ></textarea>
              </div>

              <button
                type="submit"
                className="w-full bg-blue-600 hover:bg-blue-700 text-white font-medium py-3 rounded-xl shadow-md transition-all"
              >
                Send Quote Free ($0 Lead Fee)
              </button>
            </form>
          </div>
        )}

        {/* Review Section if completed */}
        {job.status === 'completed' && (
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-8 space-y-6">
            <h3 className="text-xl font-bold text-gray-900">Project Review & Feedback</h3>
            {review ? (
              <div className="bg-amber-50/50 border border-amber-200 rounded-xl p-6">
                <div className="flex items-center gap-1 text-amber-500 mb-2">
                  {Array.from({ length: review.rating }).map((_, i) => (
                    <Star key={i} className="w-5 h-5 fill-amber-400 text-amber-400" />
                  ))}
                </div>
                <p className="text-gray-700 text-sm">{review.comment}</p>
              </div>
            ) : isClientOwner && job.selected_pro_id ? (
              <form action={submitReview} className="space-y-4">
                <input type="hidden" name="job_id" value={job.id} />
                <input type="hidden" name="pro_id" value={job.selected_pro_id} />
                <div>
                  <label className="block text-xs font-semibold text-gray-700 uppercase tracking-wider mb-1">
                    Rating (1 to 5 Stars)
                  </label>
                  <select
                    name="rating"
                    defaultValue="5"
                    className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl text-sm"
                  >
                    <option value="5">⭐⭐⭐⭐⭐ (5/5 - Exceptional)</option>
                    <option value="4">⭐⭐⭐⭐ (4/5 - Great)</option>
                    <option value="3">⭐⭐⭐ (3/5 - Good)</option>
                    <option value="2">⭐⭐ (2/5 - Fair)</option>
                    <option value="1">⭐ (1/5 - Poor)</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-700 uppercase tracking-wider mb-1">
                    Review Comment
                  </label>
                  <textarea
                    name="comment"
                    required
                    rows={3}
                    placeholder="Describe your experience working with this pro..."
                    className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl text-sm"
                  ></textarea>
                </div>
                <button
                  type="submit"
                  className="bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 px-6 rounded-xl shadow-md transition-all"
                >
                  Submit Review
                </button>
              </form>
            ) : (
              <p className="text-sm text-gray-500">Project completed successfully.</p>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
