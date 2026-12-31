import { cache } from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowRight, MapPin, Star } from 'lucide-react';
import { createClient } from '@/lib/supabase/server';
import { PROFILE_COLUMNS } from '@/lib/profile-columns';
import { hasProfileContent, isProfileId, proDisplayName } from '@/lib/pro-profile';
import { getProRatings } from '@/lib/ratings';
import { isVideoUrl } from '@/lib/media';
import ProRatingLabel from '@/components/ProRatingLabel';
import type { Profile, Review } from '@/types';

export const dynamic = 'force-dynamic';

interface ProPageProps {
  params: Promise<{ id: string }>;
}

/** Pros only: homeowners never get a public page. */
const getPro = cache(async (id: string): Promise<Profile | null> => {
  if (!isProfileId(id)) return null;
  const supabase = await createClient();
  const { data } = await supabase
    .from('profiles')
    .select(PROFILE_COLUMNS)
    .eq('id', id)
    .eq('role', 'pro')
    .maybeSingle();
  return data as Profile | null;
});

export async function generateMetadata({ params }: ProPageProps): Promise<Metadata> {
  const { id } = await params;
  const pro = await getPro(id);
  if (!pro) return { title: 'Pro Not Found' };

  const name = proDisplayName(pro);
  const trades = (pro.categories || []).slice(0, 3).join(', ');
  const title = `${name}, ${pro.city}`;
  const description = (
    pro.bio?.trim() || `${name} in ${pro.city}, ${pro.province}${trades ? `: ${trades}` : ''}.`
  ).slice(0, 155);
  const photo = pro.portfolio_urls?.find((url) => !isVideoUrl(url));

  return {
    title,
    description,
    alternates: { canonical: `/pros/${pro.id}` },
    robots: hasProfileContent(pro) ? undefined : { index: false, follow: true },
    openGraph: {
      title,
      description,
      url: `/pros/${pro.id}`,
      siteName: 'TruePro',
      images: photo ? [photo] : undefined,
    },
  };
}

export default async function ProPage({ params }: ProPageProps) {
  const { id } = await params;
  const pro = await getPro(id);
  if (!pro) notFound();

  const supabase = await createClient();
  const [ratings, { data: reviewData }] = await Promise.all([
    getProRatings(supabase, [pro.id]),
    supabase
      .from('reviews')
      .select('id, rating, comment, created_at')
      .eq('pro_id', pro.id)
      .order('created_at', { ascending: false })
      .limit(20),
  ]);
  const reviews = (reviewData || []) as Pick<Review, 'id' | 'rating' | 'comment' | 'created_at'>[];

  const name = proDisplayName(pro);
  const categories = pro.categories || [];
  const media = pro.portfolio_urls || [];
  const postJobHref = categories[0]
    ? `/jobs/new?category=${encodeURIComponent(categories[0])}`
    : '/jobs/new';

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-12">
      <header>
        <nav aria-label="Breadcrumb" className="text-sm text-gray-500 mb-6">
          <Link href="/pros" className="hover:text-blue-600">
            Find Pros
          </Link>{' '}
          / <span className="text-gray-700">{name}</span>
        </nav>
        <div className="flex items-start gap-5">
          <div className="w-20 h-20 shrink-0 bg-blue-100 text-blue-600 font-bold text-3xl rounded-2xl flex items-center justify-center overflow-hidden">
            {pro.avatar_url ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={pro.avatar_url} alt="" className="w-full h-full object-cover" />
            ) : (
              <span aria-hidden="true">{name.charAt(0).toUpperCase()}</span>
            )}
          </div>
          <div className="min-w-0">
            <h1 className="text-3xl font-extrabold text-gray-900 tracking-tight break-words">{name}</h1>
            {name !== pro.full_name.trim() && <p className="text-gray-600 mt-1">{pro.full_name}</p>}
            <p className="flex items-center gap-1.5 text-gray-600 mt-2">
              <MapPin className="w-4 h-4 text-blue-600 shrink-0" aria-hidden="true" />
              {pro.city}, {pro.province}
            </p>
            <ProRatingLabel rating={ratings.get(pro.id)} />
          </div>
        </div>
        {categories.length > 0 && (
          <ul className="flex flex-wrap gap-2 mt-6">
            {categories.map((category) => (
              <li key={category} className="text-sm bg-gray-100 text-gray-700 px-3 py-1.5 rounded-full">
                {category}
              </li>
            ))}
          </ul>
        )}
        <dl className="mt-6">
          <dt className="text-sm text-gray-500">Hourly rate</dt>
          <dd className="text-xl font-bold text-gray-900">
            {pro.hourly_rate_cad ? `$${pro.hourly_rate_cad} CAD` : 'Ask for a quote'}
          </dd>
        </dl>
      </header>

      {pro.bio?.trim() && (
        <section>
          <h2 className="text-2xl font-bold text-gray-900 mb-3">About</h2>
          <p className="text-gray-700 leading-relaxed whitespace-pre-line break-words">{pro.bio.trim()}</p>
        </section>
      )}

      {media.length > 0 && (
        <section>
          <h2 className="text-2xl font-bold text-gray-900 mb-4">Recent work</h2>
          <ul className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            {media.map((url, index) => (
              <li key={url} className="aspect-square rounded-xl overflow-hidden bg-gray-100 border border-gray-200">
                {isVideoUrl(url) ? (
                  <video src={url} controls playsInline preload="metadata" className="w-full h-full object-cover" />
                ) : (
                  <a href={url} target="_blank" rel="noopener noreferrer" className="block w-full h-full">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={url}
                      alt={`Work by ${name}, photo ${index + 1}`}
                      loading="lazy"
                      className="w-full h-full object-cover"
                    />
                  </a>
                )}
              </li>
            ))}
          </ul>
        </section>
      )}

      <section>
        <h2 className="text-2xl font-bold text-gray-900 mb-4">Reviews</h2>
        {reviews.length === 0 ? (
          <p className="text-gray-600">
            No reviews yet. Homeowners can leave one after a job is completed on TruePro.
          </p>
        ) : (
          <ul className="space-y-4">
            {reviews.map((review) => (
              <li key={review.id} className="bg-white rounded-2xl border border-gray-200 p-5">
                <p className="flex items-center gap-1 font-semibold text-gray-900">
                  <Star className="w-4 h-4 fill-amber-400 text-amber-400" aria-hidden="true" />
                  {review.rating} out of 5
                </p>
                <p className="text-gray-700 mt-2 whitespace-pre-line break-words">{review.comment}</p>
                <p className="text-sm text-gray-500 mt-2">
                  {new Date(review.created_at).toLocaleDateString('en-CA', {
                    year: 'numeric',
                    month: 'long',
                    timeZone: 'America/Toronto',
                  })}
                </p>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="bg-blue-950 text-white rounded-2xl p-8">
        <h2 className="text-2xl font-bold">Need this kind of work done?</h2>
        <p className="text-blue-100 mt-2 leading-relaxed">
          Post your job free. {name} and other local pros in this trade can send you quotes, and you
          choose who to hire.
        </p>
        <Link
          href={postJobHref}
          className="mt-6 inline-flex items-center gap-2 bg-amber-400 hover:bg-amber-500 text-blue-950 font-bold px-6 py-3.5 rounded-xl transition-colors"
        >
          Post your job free <ArrowRight className="w-5 h-5" aria-hidden="true" />
        </Link>
        <p className="text-sm text-blue-200 mt-5">
          TruePro doesn&apos;t vet pros. Please check references, insurance and any licence the job
          needs before you hire.
        </p>
      </section>
    </div>
  );
}
