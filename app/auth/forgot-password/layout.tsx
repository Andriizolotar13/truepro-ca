import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Reset Password',
  description: 'Get a link to reset your TruePro password.',
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
