import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'New Password',
  description: 'Choose a new password for your TruePro account.',
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
