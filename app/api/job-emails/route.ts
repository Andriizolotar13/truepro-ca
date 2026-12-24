import type { NextRequest } from 'next/server';
import { setJobEmails } from '@/lib/job-emails';

const STATUS = { ok: 200, invalid: 400, error: 500 };

/** One-click unsubscribe used by the button that Gmail and others show next to the sender. */
export async function POST(request: NextRequest) {
  const result = await setJobEmails(request.nextUrl.searchParams.get('token'), false);
  return new Response(null, { status: STATUS[result] });
}

/** Opening the link must not unsubscribe anyone: mail scanners open links too. */
export async function GET(request: NextRequest) {
  const url = new URL('/job-emails', request.url);
  url.search = request.nextUrl.search;
  return Response.redirect(url);
}
