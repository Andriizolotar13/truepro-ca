'use client';

import { useEffect, useState } from 'react';
import { createBrowserClient } from '@supabase/ssr';
import { PROFILE_COLUMNS } from '@/lib/profile-columns';
import DeleteAccount from '@/components/DeleteAccount';
import DeleteJob from '@/components/DeleteJob';
import ShareProfile from '@/components/ShareProfile';
import { Profile, Job, Quote } from '@/types';
import { Wrench, User, Briefcase, FileText, CheckCircle, MapPin, DollarSign, Edit3, Loader2 } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { ACCEPTED_MEDIA_TYPES, validateMediaFile, isVideoUrl } from '@/lib/media';

export const dynamic = 'force-dynamic';

export default function DashboardPage() {
  const [user, setUser] = useState<any>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [clientJobs, setClientJobs] = useState<Job[]>([]);
  const [proQuotes, setProQuotes] = useState<Quote[]>([]);
  const [loading, setLoading] = useState(true);

  // Edit form state
  const [fullName, setFullName] = useState('');
  const [businessName, setBusinessName] = useState('');
  const [phone, setPhone] = useState('');
  const [phoneLoaded, setPhoneLoaded] = useState(false);
  const [province, setProvince] = useState('');
  const [city, setCity] = useState('');
  const [hourlyRate, setHourlyRate] = useState('');
  const [bio, setBio] = useState('');
  const [avatarUrl, setAvatarUrl] = useState('');
  const [portfolioUrls, setPortfolioUrls] = useState<string[]>([]);
  const [portfolioUploading, setPortfolioUploading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);

  const supabase = createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  );
  const router = useRouter();

  useEffect(() => {
    async function loadData() {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        router.push('/auth/login');
        return;
      }
      setUser(user);

      const { data: savedProfile } = await supabase
        .from('profiles')
        .select(PROFILE_COLUMNS)
        .eq('id', user.id)
        .single();

      let prof = savedProfile as Partial<Profile> | null;
      if (!prof) {
        const meta = user.user_metadata || {};
        const newProf = {
          id: user.id,
          role: meta.role || 'client',
          full_name: meta.full_name || user.email?.split('@')[0] || 'User',
          phone: meta.phone || '+1 (555) 000-0000',
          city: meta.city || 'Toronto',
          province: meta.province || 'ON',
          bio: '',
          categories: [],
          avatar_url: meta.avatar_url || '',
        };
        await supabase.from('profiles').insert(newProf);
        prof = newProf;
      }

      setProfile(prof as Profile);
      setFullName(prof.full_name || '');
      setBusinessName(prof.business_name || '');
      const { data: myPhone, error: phoneError } = await supabase.rpc('get_my_phone');
      setPhone(myPhone || '');
      setPhoneLoaded(!phoneError);
      setProvince(prof.province || '');
      setCity(prof.city || '');
      setHourlyRate(prof.hourly_rate_cad ? String(prof.hourly_rate_cad) : '');
      setBio(prof.bio || '');
      setAvatarUrl(prof.avatar_url || '');
      setPortfolioUrls(Array.isArray(prof.portfolio_urls) ? prof.portfolio_urls : []);

      if (prof.role === 'client') {
        const { data: jobs } = await supabase
          .from('jobs')
          .select(`*, selected_pro:profiles!jobs_selected_pro_id_fkey(${PROFILE_COLUMNS})`)
          .eq('client_id', user.id)
          .order('created_at', { ascending: false });
        setClientJobs((jobs || []) as Job[]);
      } else if (prof.role === 'pro') {
        const { data: quotes } = await supabase
          .from('quotes')
          .select(`*, job:jobs!quotes_job_id_fkey(*, client:profiles!jobs_client_id_fkey(${PROFILE_COLUMNS}))`)
          .eq('pro_id', user.id)
          .order('created_at', { ascending: false });
        setProQuotes((quotes || []) as Quote[]);
      }

      setLoading(false);
    }
    loadData();
  }, [supabase, router]);

  const handleAvatarUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    try {
      setUploading(true);
      if (!e.target.files || e.target.files.length === 0) return;
      const file = e.target.files[0];
      const fileExt = file.name.split('.').pop();
      const fileName = `${user.id}-${Date.now()}.${fileExt}`;
      const filePath = `avatars/${fileName}`;

      const { error: uploadError } = await supabase.storage
        .from('avatars')
        .upload(filePath, file, { upsert: true });

      if (uploadError) throw uploadError;

      const { data: { publicUrl } } = supabase.storage
        .from('avatars')
        .getPublicUrl(filePath);

      setAvatarUrl(publicUrl);
      await supabase.from('profiles').update({ avatar_url: publicUrl }).eq('id', user.id);
    } catch (err: any) {
      alert('Error uploading avatar: ' + err.message);
    } finally {
      setUploading(false);
    }
  };

  const handlePortfolioUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0 || !user) return;
    setPortfolioUploading(true);
    try {
      const remaining = Math.max(0, 8 - portfolioUrls.length);
      if (remaining === 0) {
        alert("Maximum 8 portfolio photos/videos.");
        return;
      }
      const selected = Array.from(files).slice(0, remaining);
      const uploaded: string[] = [];
      for (const file of selected) {
        const check = validateMediaFile(file);
        if (!check.valid) {
          throw new Error(check.error || "Invalid file");
        }
        const ext = file.name.split(".").pop()?.toLowerCase() || "bin";
        const filePath = `portfolio/${user.id}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}.${ext}`;
        const { error: upErr } = await supabase.storage
          .from("media")
          .upload(filePath, file, { cacheControl: "3600", upsert: false });
        if (upErr) throw upErr;
        const { data: { publicUrl } } = supabase.storage.from("media").getPublicUrl(filePath);
        uploaded.push(publicUrl);
      }
      const updated = [...portfolioUrls, ...uploaded];
      setPortfolioUrls(updated);
      await supabase.from("profiles").update({ portfolio_urls: updated }).eq("id", user.id);
    } catch (err: any) {
      alert("Portfolio upload error: " + (err?.message || "Failed"));
    } finally {
      setPortfolioUploading(false);
      e.target.value = "";
    }
  };

  const handleRemovePortfolioItem = async (urlToRemove: string) => {
    if (!user) return;
    const updated = portfolioUrls.filter((u) => u !== urlToRemove);
    setPortfolioUrls(updated);
    await supabase.from("profiles").update({ portfolio_urls: updated }).eq("id", user.id);
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const { error } = await supabase
        .from('profiles')
        .update({
          full_name: fullName,
          business_name: businessName,
          // Never overwrite the saved phone with a blank one that failed to load.
          ...(phoneLoaded ? { phone } : {}),
          province,
          city,
          hourly_rate_cad: hourlyRate ? Number(hourlyRate) : null,
          bio,
          avatar_url: avatarUrl,
          portfolio_urls: portfolioUrls,
        })
        .eq('id', user.id);

      if (error) throw error;
      alert('Profile updated successfully!');
      router.refresh();
    } catch (err: any) {
      alert('Error updating profile: ' + err.message);
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
      </div>
    );
  }

  const role = profile?.role ?? 'client';

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-12">
      {/* Dashboard Welcome Header */}
      <div className="bg-gradient-to-r from-blue-900 to-blue-700 rounded-3xl p-8 text-white shadow-lg flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="flex items-center gap-6">
          <div className="relative w-20 h-20 rounded-full overflow-hidden bg-white/20 flex items-center justify-center text-white font-bold text-2xl shadow-inner border-2 border-white/30 shrink-0">
            {avatarUrl ? (
              <img src={avatarUrl} alt="Avatar" className="w-full h-full object-cover" />
            ) : (
              <span>{fullName?.charAt(0) || 'U'}</span>
            )}
          </div>
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 bg-white/10 px-3 py-1 rounded-full text-xs font-semibold backdrop-blur-md">
              <span className="w-2 h-2 bg-emerald-400 rounded-full animate-ping" />
              <span>{role === 'client' ? 'Homeowner Account' : 'Handyman Pro Account'}</span>
            </div>
            <h1 className="text-3xl font-extrabold">Welcome back, {fullName}!</h1>
            <p className="text-blue-100 text-sm flex items-center gap-2">
              <MapPin className="w-4 h-4" /> {city}, {province} • {phone}
            </p>
          </div>
        </div>

        {role === 'client' && (
          <a
            href="/jobs/new"
            className="bg-amber-400 hover:bg-amber-500 text-blue-950 font-bold px-6 py-3.5 rounded-xl shadow-md transition-all text-center"
          >
            + Post New Project
          </a>
        )}
      </div>

      {role === 'pro' && user && <ShareProfile proId={user.id} />}

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left 2 Cols: Jobs or Quotes */}
        <div className="lg:col-span-2 space-y-8">
          {role === 'client' ? (
            <div className="space-y-6">
              <h2 className="text-xl font-bold text-gray-900 flex items-center gap-2">
                <Briefcase className="w-5 h-5 text-blue-600" /> My Posted Projects ({clientJobs.length})
              </h2>

              {clientJobs.length === 0 ? (
                <div className="bg-white rounded-2xl p-12 text-center border border-gray-100 text-gray-500">
                  <p className="mb-4">You haven&apos;t posted any repair projects yet.</p>
                  <a
                    href="/jobs/new"
                    className="bg-blue-600 text-white px-6 py-3 rounded-xl font-medium text-sm shadow-md"
                  >
                    Post Your First Project
                  </a>
                </div>
              ) : (
                <div className="space-y-4">
                  {clientJobs.map((job) => (
                    <div key={job.id} className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm space-y-4">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-semibold bg-blue-50 text-blue-700 px-3 py-1 rounded-full">
                          {job.category}
                        </span>
                        <span className="text-xs font-bold uppercase px-3 py-1 rounded-full bg-gray-100 text-gray-700">
                          {job.status.replace('_', ' ')}
                        </span>
                      </div>

                      <h3 className="font-bold text-gray-900 text-lg">{job.title}</h3>
                      <p className="text-sm text-gray-600 line-clamp-2">{job.description}</p>

                      <div className="flex items-center justify-between pt-4 border-t border-gray-100 text-xs">
                        <span className="text-gray-500">
                          Budget: <strong className="text-gray-900">{job.budget_type === 'quote_needed' ? 'Quote Needed' : `$${job.budget_cad} CAD`}</strong>
                        </span>
                        <a
                          href={`/jobs/${job.id}`}
                          className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-xl font-semibold transition-all"
                        >
                          View Quotes & Details
                        </a>
                      </div>

                      {job.status === 'open' && (
                        <DeleteJob
                          jobId={job.id}
                          onDeleted={() => setClientJobs((prev) => prev.filter((j) => j.id !== job.id))}
                        />
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          ) : (
            <div className="space-y-6">
              <h2 className="text-xl font-bold text-gray-900 flex items-center gap-2">
                <FileText className="w-5 h-5 text-blue-600" /> My Submitted Quotes ({proQuotes.length})
              </h2>

              {proQuotes.length === 0 ? (
                <div className="bg-white rounded-2xl p-12 text-center border border-gray-100 text-gray-500">
                  <p className="mb-4">You haven&apos;t submitted any quotes yet.</p>
                  <a
                    href="/jobs"
                    className="bg-blue-600 text-white px-6 py-3 rounded-xl font-medium text-sm shadow-md"
                  >
                    Browse Open Jobs
                  </a>
                </div>
              ) : (
                <div className="space-y-4">
                  {proQuotes.map((quote) => (
                    <div key={quote.id} className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm space-y-4">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-semibold bg-blue-50 text-blue-700 px-3 py-1 rounded-full">
                          {quote.job?.category}
                        </span>
                        <span className={`text-xs font-bold uppercase px-3 py-1 rounded-full ${
                          quote.status === 'accepted' ? 'bg-emerald-100 text-emerald-800' : 'bg-gray-100 text-gray-700'
                        }`}>
                          {quote.status}
                        </span>
                      </div>

                      <h3 className="font-bold text-gray-900 text-lg">{quote.job?.title}</h3>
                      <p className="text-sm text-gray-600">My Quote: <strong className="text-gray-900">${quote.price_cad} CAD</strong> ({quote.price_type})</p>

                      <div className="flex items-center justify-between pt-4 border-t border-gray-100 text-xs">
                        <span className="text-gray-500">Client: {quote.job?.client?.full_name}</span>
                        <a
                          href={`/jobs/${quote.job_id}`}
                          className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-xl font-semibold transition-all"
                        >
                          View Job Details
                        </a>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Right Col: Edit Profile */}
        <div className="space-y-6">
          <div className="bg-white rounded-2xl shadow-xl border border-gray-100 p-6 sm:p-8">
            <h2 className="text-xl font-bold text-gray-900 mb-6 flex items-center gap-2">
              <Edit3 className="w-5 h-5 text-blue-600" /> Edit Profile
            </h2>

            {/* Avatar Upload Section */}
            <div className="flex items-center gap-4 mb-6 pb-6 border-b border-gray-100">
              <div className="relative w-16 h-16 rounded-full overflow-hidden bg-blue-100 flex items-center justify-center text-blue-600 font-bold text-xl shadow-inner shrink-0">
                {avatarUrl ? (
                  <img src={avatarUrl} alt="Avatar" className="w-full h-full object-cover" />
                ) : (
                  <span>{fullName?.charAt(0) || 'U'}</span>
                )}
                {uploading && (
                  <div className="absolute inset-0 bg-black/40 flex items-center justify-center text-white">
                    <Loader2 className="w-5 h-5 animate-spin" />
                  </div>
                )}
              </div>
              <div className="flex-1">
                <label className="block text-xs font-semibold text-gray-700 uppercase tracking-wider mb-1">
                  Profile Photo
                </label>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleAvatarUpload}
                  className="text-xs text-gray-500 file:mr-2 file:py-1.5 file:px-3 file:rounded-xl file:border-0 file:text-xs file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100 cursor-pointer w-full"
                />
              </div>
            </div>

            <form onSubmit={handleSaveProfile} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-gray-700 uppercase tracking-wider mb-1">
                  Full Name
                </label>
                <input
                  type="text"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  required
                  className="w-full px-3 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm"
                />
              </div>

              {role === 'pro' && (
                <div>
                  <label className="block text-xs font-semibold text-gray-700 uppercase tracking-wider mb-1">
                    Business Name
                  </label>
                  <input
                    type="text"
                    value={businessName}
                    onChange={(e) => setBusinessName(e.target.value)}
                    className="w-full px-3 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm"
                  />
                </div>
              )}

              <div>
                <label className="block text-xs font-semibold text-gray-700 uppercase tracking-wider mb-1">
                  Phone Number
                </label>
                <input
                  type="text"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  required
                  className="w-full px-3 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-gray-700 uppercase tracking-wider mb-1">
                    Province
                  </label>
                  <input
                    type="text"
                    value={province}
                    onChange={(e) => setProvince(e.target.value)}
                    required
                    className="w-full px-3 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-700 uppercase tracking-wider mb-1">
                    City
                  </label>
                  <input
                    type="text"
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    required
                    className="w-full px-3 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm"
                  />
                </div>
              </div>

              {role === 'pro' && (
                <div className="pt-2 border-t border-gray-100">
                  <label className="block text-xs font-semibold text-gray-700 uppercase tracking-wider mb-1">
                    Work Portfolio (Photos &amp; Videos up to 50 MB)
                  </label>
                  <p className="text-[11px] text-gray-500 mb-2">
                    JPG, PNG, WEBP, MP4, MOV, WEBM (max 8 files)
                  </p>
                  <input
                    type="file"
                    accept={ACCEPTED_MEDIA_TYPES}
                    multiple
                    disabled={portfolioUploading}
                    onChange={handlePortfolioUpload}
                    className="text-xs text-gray-500 file:mr-2 file:py-1.5 file:px-3 file:rounded-xl file:border-0 file:text-xs file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100 cursor-pointer w-full mb-3"
                  />
                  {portfolioUploading && (
                    <p className="text-xs text-blue-600 font-medium mb-2">Uploading media...</p>
                  )}
                  {portfolioUrls.length > 0 && (
                    <div className="grid grid-cols-3 gap-2">
                      {portfolioUrls.map((url, idx) => (
                        <div key={idx} className="relative h-20 rounded-xl overflow-hidden border border-gray-200 bg-gray-900">
                          {isVideoUrl(url) ? (
                            <video src={url} className="w-full h-full object-cover" muted />
                          ) : (
                            <img src={url} alt="Work sample" className="w-full h-full object-cover" />
                          )}
                          <button
                            type="button"
                            onClick={() => handleRemovePortfolioItem(url)}
                            className="absolute top-1 right-1 bg-black/75 hover:bg-red-600 text-white text-[10px] w-5 h-5 rounded-full flex items-center justify-center"
                            title="Remove"
                          >
                            ×
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {role === 'pro' && (
                <div>
                  <label className="block text-xs font-semibold text-gray-700 uppercase tracking-wider mb-1">
                    Hourly Rate (CAD $)
                  </label>
                  <input
                    type="number"
                    value={hourlyRate}
                    onChange={(e) => setHourlyRate(e.target.value)}
                    className="w-full px-3 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm"
                  />
                </div>
              )}

              <div>
                <label className="block text-xs font-semibold text-gray-700 uppercase tracking-wider mb-1">
                  Bio / About
                </label>
                <textarea
                  value={bio}
                  onChange={(e) => setBio(e.target.value)}
                  rows={4}
                  className="w-full px-3 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm"
                />
              </div>

              <button
                type="submit"
                disabled={saving}
                className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 rounded-xl shadow-md transition-all text-sm flex items-center justify-center gap-2"
              >
                {saving && <Loader2 className="w-4 h-4 animate-spin" />}
                Save Profile Changes
              </button>
            </form>
          </div>

          <DeleteAccount userId={user.id} />
        </div>
      </div>
    </div>
  );
}
