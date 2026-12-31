'use client';

import Link from 'next/link';
import { Heart } from 'lucide-react';
import Logo from './Logo';

export default function Footer() {
  return (
    <footer className="bg-gray-900 text-gray-300 mt-20 border-t border-gray-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-12">
          <div className="space-y-4 md:col-span-2">
            <div className="flex items-center gap-2.5 text-white font-extrabold text-xl">
              <Logo className="w-8 h-8 rounded-lg" />
              <span>True<span className="text-blue-400">Pro</span> 🇨🇦</span>
            </div>
            <p className="text-sm text-gray-400 max-w-sm">
              Connecting Ontario homeowners with local handymen and trade pros across the GTA. 100% free during our launch with $0 lead fees or hidden commissions.
            </p>
            <p className="text-xs font-semibold text-blue-400">
              Proudly Built in Ontario, Canada 🇨🇦
            </p>
          </div>

          <div>
            <h4 className="font-semibold text-white mb-4 text-sm">Quick Links</h4>
            <ul className="space-y-2 text-sm text-gray-400">
              <li>
                <Link href="/jobs" className="hover:text-white transition-colors">
                  Browse Jobs Board
                </Link>
              </li>
              <li>
                <Link href="/pros" className="hover:text-white transition-colors">
                  Find Local Pros
                </Link>
              </li>
              <li>
                <Link href="/jobs/new" className="hover:text-white transition-colors">
                  Post a Project
                </Link>
              </li>
              <li>
                <Link href="/services" className="hover:text-white transition-colors">
                  Services &amp; Prices
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="font-semibold text-white mb-4 text-sm">GTA & Ontario Regions</h4>
            <p className="text-xs text-gray-400 leading-relaxed">
              Serving Toronto, Mississauga, Brampton, Oakville, Vaughan, Markham, Richmond Hill, Milton, Etobicoke, North York, Scarborough, Pickering, Ajax, Whitby, Oshawa, and surrounding Ontario communities.
            </p>
          </div>
        </div>

        <div className="pt-8 border-t border-gray-800 flex flex-col sm:flex-row items-center justify-between text-xs text-gray-500 gap-4">
          <p>© 2026 TruePro. Built for Ontario Homeowners & Tradespeople.</p>
          <p className="flex items-center gap-1">
            Made with <Heart className="w-3.5 h-3.5 text-red-500 fill-red-500" /> in Ontario, Canada
          </p>
        </div>
      </div>
    </footer>
  );
}
