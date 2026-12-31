import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { SERVICES } from '@/lib/services';

export const metadata: Metadata = {
  title: 'Home Repair Services and Prices in Toronto & the GTA',
  description:
    'Typical GTA prices and hiring tips for drywall repair, painting, flooring, tile, furniture assembly and brick repair. Post your job free on TruePro.',
  alternates: { canonical: '/services' },
};

export default function ServicesPage() {
  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <h1 className="text-3xl sm:text-4xl font-extrabold text-gray-900 tracking-tight">
        Home repair services in Toronto and the GTA
      </h1>
      <p className="text-lg text-gray-600 mt-4 max-w-2xl leading-relaxed">
        See typical prices, what to ask before you hire, and which local pros do the work.
      </p>
      <ul className="grid grid-cols-1 sm:grid-cols-2 gap-5 mt-10">
        {SERVICES.map((service) => (
          <li key={service.slug}>
            <Link
              href={`/services/${service.slug}`}
              className="group block h-full bg-white rounded-2xl border border-gray-200 hover:border-blue-600 p-6 transition-colors"
            >
              <h2 className="text-lg font-bold text-gray-900 group-hover:text-blue-600">
                {service.name}
              </h2>
              <p className="text-sm text-gray-600 mt-2 leading-relaxed">{service.intro}</p>
              <span className="inline-flex items-center gap-1 text-sm font-semibold text-blue-600 mt-4">
                Prices and tips <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
