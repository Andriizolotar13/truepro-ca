'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { createJob } from '@/app/actions';
import { HANDYMAN_CATEGORIES, CANADIAN_PROVINCES, CANADIAN_CITIES_MAP } from '@/types';
import {
  ACCEPTED_MEDIA_TYPES,
  validateMediaFile,
  isVideoUrl,
  formatFileSize,
} from '@/lib/media';
import { ArrowRight, Upload, Film, Image as ImageIcon, X } from 'lucide-react';
import Logo from '@/components/Logo';
import { createClient } from '@/lib/supabase/client';
import { clearJobDraft, loadJobDraft, saveJobDraft, type JobDraft } from '@/lib/job-draft';

export default function NewJobPage() {
  const [province, setProvince] = useState('ON');
  const [city, setCity] = useState('Toronto');
  const [budgetType, setBudgetType] = useState('fixed');
  const [uploading, setUploading] = useState(false);
  const [mediaUrls, setMediaUrls] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [signedIn, setSignedIn] = useState<boolean | null>(null);
  const [draft, setDraft] = useState<JobDraft | null>(null);
  // Set when the visitor comes from a service page, e.g. /jobs/new?category=Cleaning
  const [linkedCategory, setLinkedCategory] = useState<string | undefined>();

  const router = useRouter();
  const [supabase] = useState(createClient);

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSignedIn(Boolean(session));
      const category = new URLSearchParams(window.location.search).get('category');
      if (category && HANDYMAN_CATEGORIES.includes(category)) setLinkedCategory(category);
      const saved = loadJobDraft();
      if (!saved) return;
      setDraft(saved);
      if (saved.province) setProvince(saved.province);
      if (saved.city) setCity(saved.city);
      if (saved.budget_type) setBudgetType(saved.budget_type);
    });
  }, [supabase]);

  const handleMediaUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    setUploading(true);
    setError(null);

    try {
      const remainingSlots = Math.max(0, 6 - mediaUrls.length);
      if (remainingSlots === 0) {
        setError('Maximum 6 photos/videos per project.');
        return;
      }

      const filesToUpload = Array.from(files).slice(0, remainingSlots);
      const uploadedUrls: string[] = [];

      for (const file of filesToUpload) {
        const validation = validateMediaFile(file);
        if (!validation.valid) {
          throw new Error(validation.error || `Invalid file: ${file.name}`);
        }

        const ext = file.name.split('.').pop()?.toLowerCase() || 'bin';
        const uniqueName = `jobs/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;

        const { error: uploadError } = await supabase.storage
          .from('media')
          .upload(uniqueName, file, {
            cacheControl: '3600',
            upsert: false,
          });

        if (uploadError) {
          throw new Error(`${uploadError.message} (${formatFileSize(file.size)})`);
        }

        const {
          data: { publicUrl },
        } = supabase.storage.from('media').getPublicUrl(uniqueName);

        uploadedUrls.push(publicUrl);
      }

      setMediaUrls((prev) => [...prev, ...uploadedUrls]);
    } catch (err: any) {
      setError(err?.message || 'Error uploading media');
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  const removeMedia = (urlToRemove: string) => {
    setMediaUrls((prev) => prev.filter((url) => url !== urlToRemove));
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    const formData = new FormData(e.currentTarget);

    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) {
      saveJobDraft(formData);
      router.push('/auth/register?next=/jobs/new');
      return;
    }

    mediaUrls.forEach((url) => {
      formData.append('media_urls', url);
      formData.append('photo_urls', url);
    });

    try {
      clearJobDraft();
      await createJob(formData);
    } catch (err: any) {
      // A successful createJob redirects, which Next.js can surface here as an error.
      if (String(err?.digest).startsWith('NEXT_REDIRECT')) return;
      saveJobDraft(formData);
      setError(err?.message || 'Failed to create job');
      setLoading(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="bg-white rounded-2xl shadow-xl border border-gray-100 p-8 sm:p-10">
        <div className="text-center mb-8">
          <div className="inline-flex mb-3">
            <Logo className="w-12 h-12 rounded-2xl shadow-md" />
          </div>
          <h1 className="text-2xl font-bold text-gray-900">Post a Home Repair Project</h1>
          <p className="text-sm text-gray-500 mt-1">
            Connect with local Ontario handymen &amp; trade pros across the GTA. 100% Free.
          </p>
        </div>

        {error && (
          <div className="mb-6 bg-red-50 border border-red-200 text-red-700 text-sm p-4 rounded-xl">
            {error}
          </div>
        )}

        {signedIn && draft && (
          <div className="mb-6 bg-emerald-50 border border-emerald-200 text-emerald-800 text-sm p-4 rounded-xl">
            Your project is saved. Check the details, add photos if you like, and publish.
          </div>
        )}

        <form key={draft ? 'draft' : linkedCategory || 'new'} onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label className="block text-xs font-semibold text-gray-700 uppercase tracking-wider mb-1">
              Project Title
            </label>
            <input
              type="text"
              name="title"
              defaultValue={draft?.title}
              required
              placeholder="e.g. Repair drywall hole in hallway & paint"
              className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-blue-600 focus:bg-white"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-gray-700 uppercase tracking-wider mb-1">
                Category
              </label>
              <select
                name="category"
                defaultValue={draft?.category ?? linkedCategory}
                required
                className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-blue-600 focus:bg-white"
              >
                {HANDYMAN_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-700 uppercase tracking-wider mb-1">
                Urgency
              </label>
              <select
                name="urgency"
                defaultValue={draft?.urgency}
                required
                className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-blue-600 focus:bg-white"
              >
                <option value="asap">ASAP (Emergency / Urgent)</option>
                <option value="this_week">This Week</option>
                <option value="flexible">Flexible Timing</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-gray-700 uppercase tracking-wider mb-1">
              Project Description
            </label>
            <textarea
              name="description"
              defaultValue={draft?.description}
              required
              rows={4}
              placeholder="Describe the scope of work, materials needed, and any specific details..."
              className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-blue-600 focus:bg-white"
            ></textarea>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold text-gray-700 uppercase tracking-wider mb-1">
                Province
              </label>
              <select
                name="province"
                value={province}
                onChange={(e) => {
                  const p = e.target.value;
                  setProvince(p);
                  setCity(CANADIAN_CITIES_MAP[p]?.[0] || '');
                }}
                className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-blue-600 focus:bg-white"
              >
                {CANADIAN_PROVINCES.map((prov) => (
                  <option key={prov.code} value={prov.code}>
                    {prov.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-700 uppercase tracking-wider mb-1">
                City
              </label>
              <select
                name="city"
                value={city}
                onChange={(e) => setCity(e.target.value)}
                className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-blue-600 focus:bg-white"
              >
                {(CANADIAN_CITIES_MAP[province] || []).map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-700 uppercase tracking-wider mb-1">
                Postal Prefix (FSA)
              </label>
              <input
                type="text"
                name="postal_prefix"
                defaultValue={draft?.postal_prefix}
                placeholder="e.g. L5B or M5V"
                maxLength={3}
                className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl text-sm uppercase focus:ring-2 focus:ring-blue-600 focus:bg-white"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-gray-700 uppercase tracking-wider mb-1">
                Budget Type
              </label>
              <select
                name="budget_type"
                value={budgetType}
                onChange={(e) => setBudgetType(e.target.value)}
                className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-blue-600 focus:bg-white"
              >
                <option value="fixed">Fixed Price (CAD)</option>
                <option value="hourly">Hourly Rate (CAD)</option>
                <option value="quote_needed">Quote Needed / Negotiable</option>
              </select>
            </div>

            {budgetType !== 'quote_needed' && (
              <div>
                <label className="block text-xs font-semibold text-gray-700 uppercase tracking-wider mb-1">
                  Estimated Budget (CAD $)
                </label>
                <input
                  type="number"
                  name="budget_cad"
                  defaultValue={draft?.budget_cad}
                  required
                  placeholder="250"
                  className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-blue-600 focus:bg-white"
                />
              </div>
            )}
          </div>

          {/* Photo & Video Upload */}
          <div>
            <label className="block text-xs font-semibold text-gray-700 uppercase tracking-wider mb-1">
              Project Photos &amp; Short Videos (Up to 6 files, max 50 MB each)
            </label>
            <p className="text-xs text-gray-500 mb-3">
              Supported formats: JPG, PNG, WEBP, MP4, MOV, WEBM. Showing clear photos or a quick walkthrough video helps pros give accurate quotes.
            </p>

            {signedIn === false && (
              <p className="text-sm text-gray-600 bg-gray-50 border border-gray-200 rounded-xl p-4">
                You can add photos after you sign up, before the project is published.{' '}
                <Link
                  href="/auth/login?next=/jobs/new"
                  onClick={(e) => {
                    const form = e.currentTarget.closest('form');
                    if (form) saveJobDraft(new FormData(form));
                  }}
                  className="text-blue-600 font-semibold hover:underline"
                >
                  Already have an account?
                </Link>
              </p>
            )}

            <div className="flex flex-wrap gap-4 items-center">
              {mediaUrls.map((url, index) => {
                const isVid = isVideoUrl(url);
                return (
                  <div
                    key={index}
                    className="relative w-28 h-28 rounded-xl overflow-hidden border border-gray-200 bg-gray-100 group"
                  >
                    {isVid ? (
                      <div className="w-full h-full flex flex-col items-center justify-center bg-slate-900 text-white p-2">
                        <Film className="w-6 h-6 text-blue-400 mb-1" />
                        <span className="text-[10px] font-semibold uppercase tracking-wide">Video</span>
                      </div>
                    ) : (
                      <img src={url} alt={`Media ${index + 1}`} className="w-full h-full object-cover" />
                    )}
                    <button
                      type="button"
                      onClick={() => removeMedia(url)}
                      title="Remove file"
                      className="absolute top-1 right-1 bg-black/70 hover:bg-red-600 text-white rounded-full p-1 transition-colors"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                );
              })}

              {signedIn && mediaUrls.length < 6 && (
                <label className="w-28 h-28 border-2 border-dashed border-gray-300 hover:border-blue-600 rounded-xl flex flex-col items-center justify-center cursor-pointer bg-gray-50 text-gray-600 hover:text-blue-600 transition-all p-2 text-center">
                  <Upload className="w-5 h-5 mb-1" />
                  <span className="text-[11px] font-semibold">
                    {uploading ? 'Uploading...' : 'Add Photo / Video'}
                  </span>
                  <span className="text-[10px] text-gray-400 mt-0.5 flex items-center gap-1">
                    <ImageIcon className="w-3 h-3" /> / <Film className="w-3 h-3" />
                  </span>
                  <input
                    type="file"
                    accept={ACCEPTED_MEDIA_TYPES}
                    multiple
                    disabled={uploading}
                    onChange={handleMediaUpload}
                    className="hidden"
                  />
                </label>
              )}
            </div>
          </div>

          <button
            type="submit"
            disabled={loading || uploading}
            className="w-full bg-blue-600 hover:bg-blue-700 text-white font-medium py-3.5 rounded-xl shadow-md shadow-blue-200 transition-all flex items-center justify-center gap-2 disabled:opacity-50"
          >
            {loading
              ? 'Please wait...'
              : signedIn === false
                ? 'Continue: Create Free Account'
                : 'Publish Project Free'}
            <ArrowRight className="w-4 h-4" />
          </button>
        </form>
      </div>
    </div>
  );
}
