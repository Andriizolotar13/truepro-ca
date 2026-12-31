import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowRight, Check, MapPin } from 'lucide-react';
import { createClient } from '@/lib/supabase/server';
import { PROFILE_COLUMNS } from '@/lib/profile-columns';
import { proDisplayName } from '@/lib/pro-profile';
import { getProRatings } from '@/lib/ratings';
import { getService, PRICES_CHECKED, SERVICES } from '@/lib/services';
import ProRatingLabel from '@/components/ProRatingLabel';
import type { Profile } from '@/types';

export const dynamic = 'force-dynamic';

interface ServicePageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: ServicePageProps): Promise<Metadata> {
  const { slug } = await params;
  const service = getService(slug);
  if (!service) return { title: 'Service Not Found' };
  return {
    title: service.title,
    description: service.description,
    alternates: { canonical: `/services/${service.slug}` },
  };
}

function BulletList({ items }: { items: string[] }) {
  return (
    <ul className="space-y-2.5">
      {items.map((item) => (
        <li key={item} className="flex gap-2.5 text-gray-700">
          <Check className="w-5 h-5 text-blue-600 shrink-0 mt-0.5" aria-hidden="true" />
          <span>{item}</span>
        </li>
      ))}
    </ul>
  );
}

export default async function ServicePage({ params }: ServicePageProps) {
  const { slug } = await params;
  const service = getService(slug);
  if (!service) notFound();

  const supabase = await createClient();
  const { data } = await supabase
    .from('profiles')
    .select(PROFILE_COLUMNS)
    .eq('role', 'pro')
    .eq('province', 'ON')
    .contains('categories', [service.category])
    .order('created_at', { ascending: false })
    .limit(6);
  const pros = (data || []) as Profile[];
  const ratings = await getProRatings(supabase, pros.map((pro) => pro.id));

  const postJobHref = `/jobs/new?category=${encodeURIComponent(service.category)}`;
  const otherServices = SERVICES.filter((other) => other.slug !== service.slug);

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-12">
      <header>
        <nav aria-label="Breadcrumb" className="text-sm text-gray-500 mb-4">
          <Link href="/services" className="hover:text-blue-600">
            Services
          </Link>{' '}
          / <span className="text-gray-700">{service.name}</span>
        </nav>
        <h1 className="text-3xl sm:text-4xl font-extrabold text-gray-900 tracking-tight">
          {service.heading}
        </h1>
        <p className="text-lg text-gray-600 mt-4 leading-relaxed">{service.intro}</p>
        <Link
          href={postJobHref}
          className="mt-6 inline-flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white font-semibold px-6 py-3.5 rounded-xl shadow-sm transition-colors"
        >
          Post your job free <ArrowRight className="w-5 h-5" aria-hidden="true" />
        </Link>
        <p className="text-sm text-gray-500 mt-3">
          Local pros can send you quotes. You choose who to hire.
        </p>
      </header>

      <section>
        <h2 className="text-2xl font-bold text-gray-900 mb-4">Typical prices</h2>
        <div className="bg-white rounded-2xl border border-gray-200 overflow-hidden">
          <table className="w-full text-left">
            <thead className="sr-only">
              <tr>
                <th scope="col">Job</th>
                <th scope="col">Typical price</th>
              </tr>
            </thead>
            <tbody>
              {service.prices.map((row) => (
                <tr key={row.item} className="border-b border-gray-100 last:border-0">
                  <th scope="row" className="font-normal text-gray-700 px-5 py-3.5">
                    {row.item}
                  </th>
                  <td className="font-semibold text-gray-900 px-5 py-3.5 text-right">{row.price}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="text-sm text-gray-500 mt-3">
          {service.priceNote} These are published estimates in Canadian dollars, not TruePro prices.
          Source:{' '}
          {service.sources.map((source, index) => (
            <span key={source.url}>
              {index > 0 && ', '}
              <a
                href={source.url}
                target="_blank"
                rel="noopener noreferrer nofollow"
                className="text-blue-600 hover:underline"
              >
                {source.label}
              </a>
            </span>
          ))}
          , checked {PRICES_CHECKED}.
        </p>
      </section>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
        <section>
          <h2 className="text-xl font-bold text-gray-900 mb-4">Jobs you can post</h2>
          <BulletList items={service.jobs} />
        </section>
        <section>
          <h2 className="text-xl font-bold text-gray-900 mb-4">What to include for a better quote</h2>
          <BulletList items={service.details} />
        </section>
      </div>

      <section>
        <h2 className="text-2xl font-bold text-gray-900 mb-4">Ask before you hire</h2>
        <BulletList items={service.questions} />
        <p className="text-sm text-gray-600 mt-4 bg-amber-50 border border-amber-200 rounded-xl p-4">
          TruePro is a new website and we don&apos;t vet pros. Please check references, insurance and
          any licence the job needs before you hire.
        </p>
      </section>

      <section>
        <div className="flex items-end justify-between gap-4 mb-4">
          <h2 className="text-2xl font-bold text-gray-900">
            Local pros: {service.category}
          </h2>
          <Link
            href={`/pros?category=${encodeURIComponent(service.category)}`}
            className="text-blue-600 hover:text-blue-700 font-semibold text-sm shrink-0"
          >
            See all
          </Link>
        </div>
        {pros.length === 0 ? (
          <p className="bg-white rounded-2xl border border-gray-200 p-6 text-gray-600">
            No pros in this category yet. You can still post your job, and pros who join later will
            see it.
          </p>
        ) : (
          <ul className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {pros.map((pro) => (
              <li key={pro.id} className="bg-white rounded-2xl border border-gray-200 p-5">
                <h3 className="font-bold text-gray-900">
                  <Link href={`/pros/${pro.id}`} className="hover:text-blue-600">
                    {proDisplayName(pro)}
                  </Link>
                </h3>
                <p className="flex items-center gap-1.5 text-sm text-gray-500 mt-1">
                  <MapPin className="w-4 h-4 text-blue-600" aria-hidden="true" />
                  {pro.city}, {pro.province}
                </p>
                <ProRatingLabel rating={ratings.get(pro.id)} />
                {pro.bio && <p className="text-sm text-gray-600 line-clamp-3 mt-3">{pro.bio}</p>}
              </li>
            ))}
          </ul>
        )}
      </section>

      <section>
        <h2 className="text-2xl font-bold text-gray-900 mb-4">Common questions</h2>
        <div className="space-y-6">
          {service.faq.map((entry) => (
            <div key={entry.question}>
              <h3 className="font-semibold text-gray-900">{entry.question}</h3>
              <p className="text-gray-600 mt-1.5 leading-relaxed">{entry.answer}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="bg-blue-950 text-white rounded-2xl p-8 text-center">
        <h2 className="text-2xl font-bold">Have a job in mind?</h2>
        <p className="text-blue-100 mt-2">
          Describe it once and local pros can send you quotes. Free for homeowners.
        </p>
        <Link
          href={postJobHref}
          className="mt-6 inline-flex items-center gap-2 bg-amber-400 hover:bg-amber-500 text-blue-950 font-bold px-6 py-3.5 rounded-xl transition-colors"
        >
          Post your job free <ArrowRight className="w-5 h-5" aria-hidden="true" />
        </Link>
      </section>

      <nav aria-label="Other services">
        <h2 className="text-lg font-bold text-gray-900 mb-3">Other services</h2>
        <ul className="flex flex-wrap gap-2">
          {otherServices.map((other) => (
            <li key={other.slug}>
              <Link
                href={`/services/${other.slug}`}
                className="inline-block bg-white border border-gray-200 hover:border-blue-600 hover:text-blue-600 rounded-full px-4 py-2 text-sm text-gray-700 transition-colors"
              >
                {other.name}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    </div>
  );
}
