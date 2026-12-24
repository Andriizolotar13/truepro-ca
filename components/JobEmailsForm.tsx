'use client';

import { useState } from 'react';
import { changeJobEmails } from '@/app/job-emails/actions';

export default function JobEmailsForm({ token }: { token: string }) {
  const [enabled, setEnabled] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const change = async (turnOn: boolean) => {
    setSaving(true);
    setError(null);
    const result = await changeJobEmails(token, turnOn).catch(() => 'error' as const);
    setSaving(false);
    if (result === 'ok') {
      setEnabled(turnOn);
    } else {
      setError(
        result === 'invalid'
          ? 'This link is not valid. Please open it again from a recent TruePro job email.'
          : 'Something went wrong. Please try again in a few minutes.'
      );
    }
  };

  return (
    <>
      <p role="status" className="text-sm text-gray-600">
        {enabled
          ? 'TruePro emails you when a homeowner posts a job in your category and area.'
          : 'Done. You will not get emails about new jobs. Your profile stays on TruePro.'}
      </p>
      {error && (
        <p role="alert" className="bg-red-50 border border-red-200 text-red-700 text-sm p-4 rounded-xl">
          {error}
        </p>
      )}
      <button
        type="button"
        disabled={saving}
        onClick={() => change(!enabled)}
        className="w-full bg-blue-600 hover:bg-blue-700 text-white font-medium py-3 rounded-xl shadow-md shadow-blue-200 transition-all disabled:opacity-50"
      >
        {saving ? 'Saving...' : enabled ? 'Stop job emails' : 'Turn job emails back on'}
      </button>
    </>
  );
}
