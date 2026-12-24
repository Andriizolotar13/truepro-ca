import { createClient } from '@/lib/supabase/server';

const UUID = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i;

/** Turns job emails on or off for the person whose email held this token. */
export async function setJobEmails(
  token: unknown,
  turnOn: boolean
): Promise<'ok' | 'invalid' | 'error'> {
  if (typeof token !== 'string' || !UUID.test(token)) return 'invalid';
  const supabase = await createClient();
  const { data, error } = await supabase.rpc('set_job_emails', {
    email_token: token,
    turn_on: turnOn,
  });
  if (error) return 'error';
  return data ? 'ok' : 'invalid';
}
