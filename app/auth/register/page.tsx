'use client';

import { useState } from 'react';
import { createClient } from '@/lib/supabase/client';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { safeNextPath } from '@/lib/safe-next';
import { isValidEmail, suggestEmail } from '@/lib/email';
import { Wrench, ArrowRight, Lock, Mail, User, Phone, MapPin, Briefcase } from 'lucide-react';
import { CANADIAN_PROVINCES, CANADIAN_CITIES_MAP, HANDYMAN_CATEGORIES, UserRole } from '@/types';

export default function RegisterPage() {
  const [role, setRole] = useState<UserRole>('client');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [province, setProvince] = useState('ON');
  const [city, setCity] = useState('Toronto');
  const [businessName, setBusinessName] = useState('');
  const [hourlyRate, setHourlyRate] = useState('');
  const [selectedCategories, setSelectedCategories] = useState<string[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const [emailChecked, setEmailChecked] = useState(false);
  const [keptEmail, setKeptEmail] = useState<string | null>(null);
  const emailInvalid = emailChecked && email !== '' && !isValidEmail(email);
  const emailSuggestion = emailChecked && email !== keptEmail ? suggestEmail(email) : null;

  const [confirmEmail, setConfirmEmail] = useState(false);

  const router = useRouter();
  const nextPath = safeNextPath(useSearchParams().get('next'));
  const loginHref = `/auth/login?next=${encodeURIComponent(nextPath)}`;
  const supabase = createClient();

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setEmailChecked(true);
    if (!isValidEmail(email) || (email !== keptEmail && suggestEmail(email))) {
      document.getElementById('email')?.focus();
      return;
    }
    setLoading(true);
    setError(null);

    const { data, error: signUpError } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: {
          role,
          full_name: fullName,
          phone,
          city,
          province,
          business_name: businessName || null,
          hourly_rate_cad: hourlyRate || null,
          categories: selectedCategories.join(','),
        },
      },
    });

    if (signUpError) {
      setError(signUpError.message);
      setLoading(false);
    } else if (!data.session) {
      // Email confirmation is on: there is no session until the link is opened.
      setConfirmEmail(true);
      setLoading(false);
    } else {
      router.push(nextPath);
      router.refresh();
    }
  };

  const handleCategoryToggle = (cat: string) => {
    setSelectedCategories((prev) =>
      prev.includes(cat) ? prev.filter((c) => c !== cat) : [...prev, cat]
    );
  };

  if (confirmEmail) {
    return (
      <div className="min-h-[85vh] flex items-center justify-center px-4 py-12">
        <div className="max-w-md w-full bg-white rounded-2xl shadow-xl border border-gray-100 p-8 text-center space-y-4">
          <h1 className="text-2xl font-bold text-gray-900">Check your email</h1>
          <p className="text-sm text-gray-600">
            Open the link we sent to {email}, then come back to this browser and log in.
            {nextPath === '/jobs/new' && ' Your project is saved here and ready to publish.'}
          </p>
          <Link href={loginHref} className="inline-block text-blue-600 font-semibold hover:underline">
            Log in
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-[85vh] flex items-center justify-center px-4 py-12">
      <div className="max-w-xl w-full bg-white rounded-2xl shadow-xl border border-gray-100 p-8 sm:p-10">
        <div className="text-center mb-8">
          <div className="inline-flex bg-blue-600 text-white p-3 rounded-2xl shadow-md mb-3">
            <Wrench className="w-8 h-8" />
          </div>
          <h1 className="text-2xl font-bold text-gray-900">Join TruePro 🇨🇦</h1>
          <p className="text-sm text-gray-500 mt-1">100% Free during Beta • $0 Lead Fees</p>
        </div>

        {error && (
          <div className="mb-6 bg-red-50 border border-red-200 text-red-700 text-sm p-4 rounded-xl">
            {error}
          </div>
        )}

        <form onSubmit={handleRegister} className="space-y-5">
          {/* Role Selector */}
          <div>
            <label className="block text-xs font-semibold text-gray-700 uppercase tracking-wider mb-2">
              I want to:
            </label>
            <div className="grid grid-cols-2 gap-4">
              <button
                type="button"
                onClick={() => setRole('client')}
                className={`py-3 px-4 rounded-xl font-medium text-sm border transition-all text-center ${
                  role === 'client'
                    ? 'border-blue-600 bg-blue-50/50 text-blue-700 shadow-xs'
                    : 'border-gray-200 hover:border-gray-300 text-gray-700'
                }`}
              >
                🏠 Hire a Handyman (Homeowner)
              </button>
              <button
                type="button"
                onClick={() => setRole('pro')}
                className={`py-3 px-4 rounded-xl font-medium text-sm border transition-all text-center ${
                  role === 'pro'
                    ? 'border-blue-600 bg-blue-50/50 text-blue-700 shadow-xs'
                    : 'border-gray-200 hover:border-gray-300 text-gray-700'
                }`}
              >
                🛠️ Offer Handyman Services (Pro)
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-gray-700 uppercase tracking-wider mb-1">
                Full Name
              </label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-gray-400">
                  <User className="w-4 h-4" />
                </span>
                <input
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="John Doe"
                  className="w-full pl-9 pr-3 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-blue-600 focus:bg-white"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-700 uppercase tracking-wider mb-1">
                Phone Number
              </label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-gray-400">
                  <Phone className="w-4 h-4" />
                </span>
                <input
                  type="text"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+1 (416) 000-0000"
                  className="w-full pl-9 pr-3 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-blue-600 focus:bg-white"
                />
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-gray-700 uppercase tracking-wider mb-1">
                Province
              </label>
              <select
                value={province}
                onChange={(e) => {
                  const p = e.target.value;
                  setProvince(p);
                  setCity(CANADIAN_CITIES_MAP[p]?.[0] || '');
                }}
                className="w-full px-3 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-blue-600 focus:bg-white"
              >
                {CANADIAN_PROVINCES.map((prov) => (
                  <option key={prov.code} value={prov.code}>
                    {prov.name} ({prov.code})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-700 uppercase tracking-wider mb-1">
                City
              </label>
              <select
                value={city}
                onChange={(e) => setCity(e.target.value)}
                className="w-full px-3 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-blue-600 focus:bg-white"
              >
                {(CANADIAN_CITIES_MAP[province] || []).map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {role === 'pro' && (
            <div className="space-y-4 pt-2 border-t border-gray-100">
              <h3 className="text-xs font-bold text-blue-600 uppercase tracking-wider">
                Handyman Pro Details
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-gray-700 uppercase tracking-wider mb-1">
                    Business Name (Optional)
                  </label>
                  <input
                    type="text"
                    value={businessName}
                    onChange={(e) => setBusinessName(e.target.value)}
                    placeholder="Toronto Pro Repairs"
                    className="w-full px-3 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-blue-600 focus:bg-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-700 uppercase tracking-wider mb-1">
                    Hourly Rate (CAD $)
                  </label>
                  <input
                    type="number"
                    value={hourlyRate}
                    onChange={(e) => setHourlyRate(e.target.value)}
                    placeholder="65"
                    className="w-full px-3 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-blue-600 focus:bg-white"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-700 uppercase tracking-wider mb-2">
                  Specialization Categories
                </label>
                <div className="grid grid-cols-2 gap-2">
                  {HANDYMAN_CATEGORIES.map((cat) => (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => handleCategoryToggle(cat)}
                      className={`text-left px-3 py-2 rounded-lg text-xs font-medium border transition-all ${
                        selectedCategories.includes(cat)
                          ? 'bg-blue-600 text-white border-blue-600'
                          : 'bg-gray-50 text-gray-700 border-gray-200 hover:bg-gray-100'
                      }`}
                    >
                      {cat}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-gray-100">
            <div>
              <label htmlFor="email" className="block text-xs font-semibold text-gray-700 uppercase tracking-wider mb-1">
                Email Address
              </label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-gray-400">
                  <Mail className="w-4 h-4" />
                </span>
                <input
                  id="email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    setEmailChecked(false);
                  }}
                  onBlur={() => setEmailChecked(true)}
                  aria-invalid={emailInvalid}
                  aria-describedby="email-help"
                  placeholder="you@example.com"
                  className="w-full pl-9 pr-3 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-blue-600 focus:bg-white"
                />
              </div>
              <div id="email-help" role="status" className="text-sm">
                {emailInvalid && (
                  <p className="mt-2 text-red-700">
                    This email address doesn&apos;t look right. Please check it.
                  </p>
                )}
                {emailSuggestion && (
                  <div className="mt-2 text-gray-700">
                    <p className="break-words">
                      Did you mean <strong>{emailSuggestion}</strong>?
                    </p>
                    <div className="mt-1 flex flex-wrap gap-x-4 gap-y-1">
                      <button
                        type="button"
                        onClick={() => setEmail(emailSuggestion)}
                        className="py-1 text-blue-600 font-semibold hover:underline"
                      >
                        Yes, fix it
                      </button>
                      {!emailInvalid && (
                        <button
                          type="button"
                          onClick={() => setKeptEmail(email)}
                          className="py-1 text-gray-600 font-semibold hover:underline"
                        >
                          No, keep mine
                        </button>
                      )}
                    </div>
                  </div>
                )}
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-700 uppercase tracking-wider mb-1">
                Password
              </label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-gray-400">
                  <Lock className="w-4 h-4" />
                </span>
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full pl-9 pr-3 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-blue-600 focus:bg-white"
                />
              </div>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full mt-4 bg-blue-600 hover:bg-blue-700 text-white font-medium py-3 rounded-xl shadow-md shadow-blue-200 transition-all flex items-center justify-center gap-2 disabled:opacity-50"
          >
            {loading ? 'Creating Account...' : 'Complete Registration & Start Free'}
            <ArrowRight className="w-4 h-4" />
          </button>
        </form>

        <p className="text-center text-sm text-gray-500 mt-6">
          Already have an account?{' '}
          <Link href={loginHref} className="text-blue-600 font-semibold hover:underline">
            Log in
          </Link>
        </p>
      </div>
    </div>
  );
}
