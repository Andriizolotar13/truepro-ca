'use server';

import { setJobEmails } from '@/lib/job-emails';

export async function changeJobEmails(token: string, turnOn: boolean) {
  return setJobEmails(token, turnOn);
}
