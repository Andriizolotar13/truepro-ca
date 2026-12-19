import Link from 'next/link';
import { PlusCircle, User, LogOut, ShieldCheck } from 'lucide-react';
import { createClient } from '@/lib/supabase/server';
import type { Profile } from '@/types';
import { PROFILE_COLUMNS } from '@/lib/profile-columns';
import NotificationBell from './NotificationBell';
import Logo from './Logo';
import { redirect } from 'next/navigation';

export default async function Navbar() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  let profile: Partial<Profile> | null = null;
  if (user) {
    const { data } = await supabase
      .from('profiles')
      .select(PROFILE_COLUMNS)
      .eq('id', user.id)
      .single();
    profile = data;
    if (!profile) {
      const meta = user.user_metadata || {};
      const newProfile = {
        id: user.id,
        role: meta.role || 'client',
        full_name: meta.full_name || user.email?.split('@')[0] || 'User',
        phone: meta.phone || '+1 (555) 000-0000',
        city: meta.city || 'Toronto',
        province: meta.province || 'ON',
      };
      await supabase.from('profiles').insert(newProfile);
      profile = newProfile;
    }
  }

  const role = profile?.role ?? user?.user_metadata?.role ?? 'client';
  const fullName = profile?.full_name ?? user?.user_metadata?.full_name ?? 'User';

  const handleSignOut = async () => {
    'use server';
    const supabaseServer = await createClient();
    await supabaseServer.auth.signOut();
    redirect('/');
  };

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-gray-100 shadow-xs">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between">
        <div className="flex items-center gap-8">
          <Link href="/" className="flex items-center gap-2.5 font-extrabold text-xl tracking-tight text-gray-900">
            <Logo className="w-9 h-9 shrink-0 shadow-sm rounded-xl" />
            <span className="flex items-center">
              True<span className="text-blue-600">Pro</span>
              <span className="text-xs bg-red-50 text-red-700 border border-red-100 px-2 py-0.5 rounded-full font-semibold ml-2">
                GTA 🇨🇦
              </span>
            </span>
          </Link>

          <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-gray-600">
            <Link href="/jobs" className="hover:text-blue-600 transition-colors">
              Browse Jobs
            </Link>
            <Link href="/pros" className="hover:text-blue-600 transition-colors">
              Find Pros
            </Link>
            <div className="flex items-center gap-1 text-emerald-700 bg-emerald-50 px-3 py-1 rounded-full text-xs font-semibold">
              <ShieldCheck className="w-4 h-4" /> $0 Lead Fees & Commissions
            </div>
          </nav>
        </div>

        <div className="flex items-center gap-4">
          {user && profile ? (
            <>
              <NotificationBell userId={user.id} />

              {role === 'client' && (
                <Link
                  href="/jobs/new"
                  className="hidden sm:flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2.5 rounded-xl font-medium text-sm shadow-sm transition-all shadow-blue-200"
                >
                  <PlusCircle className="w-4 h-4" />
                  Post a Job
                </Link>
              )}

              <Link
                href="/dashboard"
                className="flex items-center gap-2 bg-gray-100 hover:bg-gray-200 text-gray-800 px-3 py-2 rounded-xl font-medium text-sm transition-colors"
              >
                {profile?.avatar_url ? (
                  <img src={profile.avatar_url} alt={fullName} className="w-6 h-6 rounded-full object-cover" />
                ) : (
                  <User className="w-4 h-4" />
                )}
                <span className="hidden sm:inline">{fullName}</span>
                <span className="text-xs bg-blue-100 text-blue-800 px-1.5 py-0.5 rounded font-bold uppercase">
                  {role}
                </span>
              </Link>

              <form action={handleSignOut}>
                <button
                  type="submit"
                  title="Sign out"
                  className="p-2.5 text-gray-500 hover:text-red-600 hover:bg-red-50 rounded-xl transition-colors"
                >
                  <LogOut className="w-5 h-5" />
                </button>
              </form>
            </>
          ) : (
            <div className="flex items-center gap-3">
              <Link
                href="/auth/login"
                className="text-gray-700 hover:text-blue-600 font-medium text-sm px-4 py-2 rounded-xl transition-colors"
              >
                Log In
              </Link>
              <Link
                href="/auth/register"
                className="bg-blue-600 hover:bg-blue-700 text-white px-5 py-2.5 rounded-xl font-medium text-sm shadow-md shadow-blue-200 transition-all"
              >
                Get Started Free
              </Link>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
