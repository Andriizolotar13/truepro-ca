import type { Metadata } from 'next';
import JobEmailsForm from '@/components/JobEmailsForm';

export const metadata: Metadata = {
  title: 'Job Emails',
  robots: { index: false },
  referrer: 'no-referrer',
};

export default async function JobEmailsPage({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  const { token } = await searchParams;

  return (
    <div className="min-h-[60vh] flex items-center justify-center px-4 py-12">
      <div className="max-w-md w-full bg-white rounded-2xl shadow-xl border border-gray-100 p-8 space-y-5 text-center">
        <h1 className="text-2xl font-bold text-gray-900">Emails about new jobs</h1>
        <JobEmailsForm token={typeof token === 'string' ? token : ''} />
      </div>
    </div>
  );
}
