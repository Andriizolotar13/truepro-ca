'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';

const CONFIRM_WORD = 'DELETE';

/** Groups public storage URLs into file paths per bucket. */
function pathsByBucket(urls: (string | null | undefined)[]): Map<string, string[]> {
  const groups = new Map<string, string[]>();
  for (const url of new Set(urls)) {
    const match = url?.match(/\/storage\/v1\/object\/public\/([^/]+)\/([^?]+)/);
    if (!match) continue;
    groups.set(match[1], [...(groups.get(match[1]) || []), decodeURIComponent(match[2])]);
  }
  return groups;
}

export default function DeleteAccount({ userId }: { userId: string }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [confirmText, setConfirmText] = useState('');
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleDelete = async (e: React.FormEvent) => {
    e.preventDefault();
    if (confirmText !== CONFIRM_WORD) return;
    setDeleting(true);
    setError(null);

    const supabase = createClient();

    // File links disappear with the account, so collect them first.
    const [{ data: profile }, { data: jobs }] = await Promise.all([
      supabase.from('profiles').select('avatar_url, portfolio_urls').eq('id', userId).single(),
      supabase.from('jobs').select('photo_urls, media_urls').eq('client_id', userId),
    ]);

    const { error: deleteError } = await supabase.rpc('delete_my_account');
    if (deleteError) {
      setError('We could not delete your account. Nothing was removed. Please try again later.');
      setDeleting(false);
      return;
    }

    // The account is already gone: a leftover file must not look like a failed deletion.
    const files = pathsByBucket([
      profile?.avatar_url,
      ...(profile?.portfolio_urls || []),
      ...(jobs || []).flatMap((job) => [...(job.photo_urls || []), ...(job.media_urls || [])]),
    ]);
    await Promise.allSettled(
      [...files].map(([bucket, paths]) => supabase.storage.from(bucket).remove(paths))
    );

    await supabase.auth.signOut({ scope: 'local' });
    router.push('/');
    router.refresh();
  };

  return (
    <div className="bg-white rounded-2xl p-6 border border-red-100 shadow-sm space-y-3">
      <h2 className="text-lg font-bold text-gray-900">Delete Account</h2>
      <p className="text-sm text-gray-600">
        Permanently removes your profile, jobs, quotes, reviews and photos. This cannot be undone.
      </p>

      {!open ? (
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="text-sm font-semibold text-red-600 border border-red-200 hover:bg-red-50 px-4 py-2.5 rounded-xl transition-all"
        >
          Delete My Account
        </button>
      ) : (
        <form onSubmit={handleDelete} className="space-y-3">
          <label htmlFor="confirm-delete" className="block text-sm text-gray-700">
            Type <strong>{CONFIRM_WORD}</strong> to confirm
          </label>
          <input
            id="confirm-delete"
            type="text"
            autoComplete="off"
            value={confirmText}
            onChange={(e) => setConfirmText(e.target.value)}
            disabled={deleting}
            className="w-full px-3 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm"
          />
          {error && (
            <p role="alert" className="text-sm text-red-700 bg-red-50 border border-red-200 rounded-xl p-3">
              {error}
            </p>
          )}
          <div className="flex gap-2">
            <button
              type="submit"
              disabled={deleting || confirmText !== CONFIRM_WORD}
              className="flex-1 bg-red-600 hover:bg-red-700 text-white font-semibold py-2.5 rounded-xl text-sm transition-all disabled:opacity-50"
            >
              {deleting ? 'Deleting...' : 'Delete Forever'}
            </button>
            <button
              type="button"
              disabled={deleting}
              onClick={() => {
                setOpen(false);
                setConfirmText('');
                setError(null);
              }}
              className="bg-gray-100 hover:bg-gray-200 text-gray-700 font-medium px-4 py-2.5 rounded-xl text-sm transition-all"
            >
              Cancel
            </button>
          </div>
        </form>
      )}
    </div>
  );
}
