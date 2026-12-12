'use server';

import { createClient } from '@/lib/supabase/server';
import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';

export async function createJob(formData: FormData) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    throw new Error('Unauthorized');
  }

  const title = formData.get('title') as string;
  const category = formData.get('category') as string;
  const description = formData.get('description') as string;
  const city = formData.get('city') as string;
  const province = formData.get('province') as string;
  const postal_prefix = formData.get('postal_prefix') as string;
  const budget_type = formData.get('budget_type') as string;
  const budget_cad = formData.get('budget_cad') ? Number(formData.get('budget_cad')) : null;
  const urgency = formData.get('urgency') as string;
  const media_urls = formData.getAll('media_urls') as string[];
  const photo_urls = formData.getAll('photo_urls') as string[];
  const combinedMedia = Array.from(new Set([...media_urls, ...photo_urls])).filter(Boolean);

  const { data, error } = await supabase
    .from('jobs')
    .insert({
      client_id: user.id,
      title,
      category,
      description,
      city,
      province,
      postal_prefix,
      budget_type,
      budget_cad,
      urgency,
      photo_urls: combinedMedia,
      media_urls: combinedMedia,
    })
    .select()
    .single();

  if (error) {
    throw new Error(error.message);
  }

  revalidatePath('/jobs');
  revalidatePath('/dashboard');
  redirect(`/jobs/${data.id}`);
}

export async function submitQuote(formData: FormData) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    throw new Error('Unauthorized');
  }

  const job_id = formData.get('job_id') as string;
  const price_cad = Number(formData.get('price_cad'));
  const price_type = formData.get('price_type') as string;
  const available_date = formData.get('available_date') as string;
  const message = formData.get('message') as string;

  const { error } = await supabase.from('quotes').insert({
    job_id,
    pro_id: user.id,
    price_cad,
    price_type,
    available_date,
    message,
  });

  if (error) {
    throw new Error(error.message);
  }

  revalidatePath(`/jobs/${job_id}`);
  revalidatePath('/dashboard');
}

export async function acceptQuote(jobId: string, quoteId: string, proId: string) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    throw new Error('Unauthorized');
  }

  // Update quote status to accepted
  const { error: quoteError } = await supabase
    .from('quotes')
    .update({ status: 'accepted' })
    .eq('id', quoteId);

  if (quoteError) throw new Error(quoteError.message);

  // Reject other quotes for this job
  await supabase
    .from('quotes')
    .update({ status: 'rejected' })
    .eq('job_id', jobId)
    .neq('id', quoteId);

  // Update job status to in_progress and assign selected_pro_id
  const { error: jobError } = await supabase
    .from('jobs')
    .update({ status: 'in_progress', selected_pro_id: proId })
    .eq('id', jobId);

  if (jobError) throw new Error(jobError.message);

  revalidatePath(`/jobs/${jobId}`);
  revalidatePath('/dashboard');
}

export async function completeJob(jobId: string) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    throw new Error('Unauthorized');
  }

  const { error } = await supabase
    .from('jobs')
    .update({ status: 'completed' })
    .eq('id', jobId);

  if (error) throw new Error(error.message);

  revalidatePath(`/jobs/${jobId}`);
  revalidatePath('/dashboard');
}

export async function submitReview(formData: FormData) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) throw new Error('Unauthorized');

  const job_id = formData.get('job_id') as string;
  const pro_id = formData.get('pro_id') as string;
  const rating = Number(formData.get('rating'));
  const comment = formData.get('comment') as string;

  const { error } = await supabase.from('reviews').insert({
    job_id,
    client_id: user.id,
    pro_id,
    rating,
    comment,
  });

  if (error) throw new Error(error.message);

  revalidatePath(`/jobs/${job_id}`);
  revalidatePath('/dashboard');
}

export async function updateProfile(formData: FormData) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) throw new Error('Unauthorized');

  const full_name = formData.get('full_name') as string;
  const business_name = formData.get('business_name') as string;
  const phone = formData.get('phone') as string;
  const city = formData.get('city') as string;
  const province = formData.get('province') as string;
  const bio = formData.get('bio') as string;
  const categories = formData.getAll('categories') as string[];
  const hourly_rate_cad = formData.get('hourly_rate_cad')
    ? Number(formData.get('hourly_rate_cad'))
    : null;

  const { error } = await supabase
    .from('profiles')
    .update({
      full_name,
      business_name,
      phone,
      city,
      province,
      bio,
      categories,
      hourly_rate_cad,
    })
    .eq('id', user.id);

  if (error) throw new Error(error.message);

  revalidatePath('/dashboard');
  revalidatePath('/pros');
}

export async function updatePortfolio(portfolioUrls: string[]) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) throw new Error('Unauthorized');

  const { error } = await supabase
    .from('profiles')
    .update({ portfolio_urls: portfolioUrls })
    .eq('id', user.id);

  if (error) throw new Error(error.message);

  revalidatePath('/dashboard');
  revalidatePath('/pros');
}
