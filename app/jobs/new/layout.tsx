import type { Metadata } from 'next';
import { Suspense } from 'react';

export const metadata: Metadata = {
  title: 'Post a Home Repair Job Free',
  description: 'Describe your home repair project and get quotes from local handymen across the GTA. Free for homeowners.',
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <Suspense>{children}</Suspense>;
}
