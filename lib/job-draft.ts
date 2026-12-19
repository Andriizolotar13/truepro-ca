/** Keeps a guest's project in this browser while they sign up or log in. */
const KEY = 'truepro:job-draft';

export type JobDraft = Record<string, string>;

export function saveJobDraft(formData: FormData) {
  const draft: JobDraft = {};
  formData.forEach((value, name) => {
    if (typeof value === 'string' && name !== 'media_urls' && name !== 'photo_urls') {
      draft[name] = value;
    }
  });
  try {
    localStorage.setItem(KEY, JSON.stringify(draft));
  } catch {
    // Storage can be blocked; the form still works without a draft.
  }
}

export function loadJobDraft(): JobDraft | null {
  try {
    const raw = localStorage.getItem(KEY);
    return raw ? (JSON.parse(raw) as JobDraft) : null;
  } catch {
    return null;
  }
}

export function clearJobDraft() {
  try {
    localStorage.removeItem(KEY);
  } catch {
    // Nothing to clear when storage is blocked.
  }
}
