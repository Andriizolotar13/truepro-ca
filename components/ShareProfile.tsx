'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Copy, ExternalLink } from 'lucide-react';
import { SITE_URL } from '@/lib/site';

export default function ShareProfile({ proId }: { proId: string }) {
  const [status, setStatus] = useState('');
  const url = `${SITE_URL}/pros/${proId}`;

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(url);
      setStatus('Link copied');
    } catch {
      setStatus('Could not copy. Select the link above and copy it.');
    }
  };

  return (
    <section className="bg-white rounded-2xl p-6 border border-gray-200">
      <h2 className="text-lg font-bold text-gray-900">Your public page</h2>
      <p className="text-sm text-gray-600 mt-1">
        Send this link to clients. It shows your description, photos and reviews, but not your phone
        number. Pages with a description or photos can also appear in Google.
      </p>
      <p className="mt-4 text-sm text-gray-800 bg-gray-50 border border-gray-200 rounded-xl px-4 py-3 break-all select-all">
        {url}
      </p>
      <div className="mt-4 flex flex-wrap items-center gap-3">
        <button
          type="button"
          onClick={copy}
          className="inline-flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2.5 rounded-xl font-semibold text-sm transition-colors"
        >
          <Copy className="w-4 h-4" aria-hidden="true" /> Copy link
        </button>
        <Link
          href={`/pros/${proId}`}
          className="inline-flex items-center gap-2 text-blue-600 hover:text-blue-700 px-2 py-2.5 font-semibold text-sm"
        >
          <ExternalLink className="w-4 h-4" aria-hidden="true" /> View page
        </Link>
        <span role="status" className="text-sm text-gray-600">
          {status}
        </span>
      </div>
    </section>
  );
}
