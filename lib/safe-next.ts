/** Returns a same-site path to open after sign-in, or the dashboard if it is missing or points elsewhere. */
export function safeNextPath(next: string | null): string {
  if (!next || !/^\/(?![/\\])/.test(next) || /[\\\s]/.test(next)) return '/dashboard';
  return next;
}
