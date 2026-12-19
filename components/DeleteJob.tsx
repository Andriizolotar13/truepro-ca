'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';
import { removeUploadedFiles } from '@/lib/storage-files';

interface DeleteJobProps {
  jobId: string;
  /** Called after deletion. Without it, the dashboard opens. */
  onDeleted?: () => void;
}

export default function DeleteJob({ jobId, onDeleted }: DeleteJobProps) {
  const router = useRouter();
  const [confirming, setConfirming] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleDelete = async () => {
    setDeleting(true);
    setError(null);

    const supabase = createClient();
    // The database skips jobs it does not allow to delete without an error, so check the returned row.
    const { data, error: deleteError } = await supabase
      .from('jobs')
      .delete()
      .eq('id', jobId)
      .select('photo_urls, media_urls');

    if (deleteError || !data?.length) {
      setError('We could not delete this project. Refresh the page: a pro may already be chosen.');
      setDeleting(false);
      return;
    }

    await removeUploadedFiles(supabase, [
      ...(data[0].photo_urls || []),
      ...(data[0].media_urls || []),
    ]);

    if (onDeleted) {
      onDeleted();
    } else {
      router.push('/dashboard');
      router.refresh();
    }
  };

  if (!confirming) {
    return (
      <button
        type="button"
        onClick={() => setConfirming(true)}
        className="text-xs font-semibold text-red-600 border border-red-200 hover:bg-red-50 px-4 py-2 rounded-xl transition-all"
      >
        Delete Project
      </button>
    );
  }

  return (
    <div className="space-y-2 text-sm">
      <p className="text-gray-700">Delete this project and all its quotes? This cannot be undone.</p>
      {error && (
        <p role="alert" className="text-red-700 bg-red-50 border border-red-200 rounded-xl p-3">
          {error}
        </p>
      )}
      <div className="flex gap-2">
        <button
          type="button"
          disabled={deleting}
          onClick={handleDelete}
          className="bg-red-600 hover:bg-red-700 text-white text-xs font-semibold px-4 py-2 rounded-xl transition-all disabled:opacity-50"
        >
          {deleting ? 'Deleting...' : 'Yes, Delete'}
        </button>
        <button
          type="button"
          disabled={deleting}
          onClick={() => {
            setConfirming(false);
            setError(null);
          }}
          className="bg-gray-100 hover:bg-gray-200 text-gray-700 text-xs font-semibold px-4 py-2 rounded-xl transition-all"
        >
          Cancel
        </button>
      </div>
    </div>
  );
}
