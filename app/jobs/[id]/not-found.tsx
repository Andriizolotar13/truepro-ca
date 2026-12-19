import Link from 'next/link';

export default function JobNotFound() {
  return (
    <div className="max-w-md mx-auto px-4 py-20 text-center space-y-4">
      <h1 className="text-2xl font-bold text-gray-900">This project is no longer available</h1>
      <p className="text-sm text-gray-600">
        The homeowner may have deleted it. See the current list for other projects.
      </p>
      <Link
        href="/jobs"
        className="inline-block bg-blue-600 hover:bg-blue-700 text-white font-medium px-6 py-3 rounded-xl text-sm shadow-md transition-all"
      >
        Browse Open Jobs
      </Link>
    </div>
  );
}
