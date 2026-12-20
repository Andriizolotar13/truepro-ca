'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { createClient } from '@/lib/supabase/client';

const MIN_LENGTH = 8;

export default function UpdatePasswordPage() {
  const router = useRouter();
  const [supabase] = useState(createClient);
  const [status, setStatus] = useState<'checking' | 'ready' | 'invalid'>('checking');
  const [tokenHash, setTokenHash] = useState<string | null>(null);
  const [accountEmail, setAccountEmail] = useState('');
  const [password, setPassword] = useState('');
  const [repeat, setRepeat] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function checkLink() {
      // Links from our email carry a token that works in any browser. It is used only when the
      // form is sent, so mail scanners that open the link do not spend it.
      const linkToken = new URLSearchParams(window.location.search).get('token_hash');
      if (linkToken) {
        setTokenHash(linkToken);
        setStatus('ready');
        return;
      }

      const { error: linkError } = await supabase.auth.initialize();
      // A used link has its code removed from the address. If a code or an error is still there,
      // the link failed, and any session belongs to whoever was logged in before: do not use it.
      const params = new URLSearchParams(
        `${window.location.search.slice(1)}&${window.location.hash.slice(1)}`
      );
      const linkFailed = Boolean(linkError) || params.has('code') || params.has('error');
      const {
        data: { session },
      } = await supabase.auth.getSession();
      setAccountEmail(session?.user.email || '');
      setStatus(!linkFailed && session ? 'ready' : 'invalid');
    }
    checkLink();
  }, [supabase]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (password !== repeat) {
      setError('The passwords do not match.');
      return;
    }

    setSaving(true);
    if (tokenHash) {
      const { data, error: tokenError } = await supabase.auth.verifyOtp({
        type: 'recovery',
        token_hash: tokenHash,
      });
      if (tokenError || !data.session) {
        // A 4xx answer means the link itself is bad. Anything else may work on a second try.
        const status = tokenError?.status ?? 0;
        if (status >= 400 && status < 500 && status !== 429) {
          setStatus('invalid');
        } else {
          setError('Something went wrong. Please wait a minute and try again.');
        }
        setSaving(false);
        return;
      }
      // The token works once. If saving fails below, the next try uses the new session.
      setTokenHash(null);
      setAccountEmail(data.session.user.email || '');
    }

    const { error: updateError } = await supabase.auth.updateUser({ password });
    if (updateError) {
      setError(updateError.message);
      setSaving(false);
      return;
    }

    // Whoever knew the old password should not stay logged in elsewhere.
    await supabase.auth.signOut({ scope: 'others' });
    router.push('/dashboard');
    router.refresh();
  };

  const inputClass =
    'w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-600 focus:bg-white';
  const labelClass = 'block text-xs font-semibold text-gray-700 uppercase tracking-wider mb-1';

  return (
    <div className="min-h-[80vh] flex items-center justify-center px-4 py-12">
      <div className="max-w-md w-full bg-white rounded-2xl shadow-xl border border-gray-100 p-8 space-y-5">
        {status === 'checking' && <p className="text-sm text-gray-600 text-center">Checking your link...</p>}

        {status === 'invalid' && (
          <div className="text-center space-y-4">
            <h1 className="text-2xl font-bold text-gray-900">This link does not work</h1>
            <p className="text-sm text-gray-600">
              It may be old or already used. Request a new link and open the newest email.
            </p>
            <Link
              href="/auth/forgot-password"
              className="inline-block bg-blue-600 hover:bg-blue-700 text-white font-medium px-6 py-3 rounded-xl text-sm shadow-md transition-all"
            >
              Get a New Link
            </Link>
          </div>
        )}

        {status === 'ready' && (
          <>
            <div className="text-center">
              <h1 className="text-2xl font-bold text-gray-900">Choose a new password</h1>
              {accountEmail && <p className="text-sm text-gray-500 mt-1">For {accountEmail}</p>}
            </div>
            <form onSubmit={handleSubmit} className="space-y-4">
              {error && (
                <p role="alert" className="bg-red-50 border border-red-200 text-red-700 text-sm p-4 rounded-xl">
                  {error}
                </p>
              )}
              <div>
                <label htmlFor="password" className={labelClass}>
                  New Password (at least {MIN_LENGTH} characters)
                </label>
                <input
                  id="password"
                  type="password"
                  required
                  minLength={MIN_LENGTH}
                  autoComplete="new-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className={inputClass}
                />
              </div>
              <div>
                <label htmlFor="repeat" className={labelClass}>
                  Repeat New Password
                </label>
                <input
                  id="repeat"
                  type="password"
                  required
                  autoComplete="new-password"
                  value={repeat}
                  onChange={(e) => setRepeat(e.target.value)}
                  className={inputClass}
                />
              </div>
              <button
                type="submit"
                disabled={saving}
                className="w-full bg-blue-600 hover:bg-blue-700 text-white font-medium py-3 rounded-xl shadow-md shadow-blue-200 transition-all disabled:opacity-50"
              >
                {saving ? 'Saving...' : 'Save New Password'}
              </button>
            </form>
          </>
        )}
      </div>
    </div>
  );
}
