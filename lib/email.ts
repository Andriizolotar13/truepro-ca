// Keep these rules the same as private.is_sendable_email in supabase/job-emails.sql.
const EMAIL =
  /^[a-z0-9_%+'-]+(\.[a-z0-9_%+'-]+)*@([a-z0-9]([a-z0-9-]*[a-z0-9])?\.)+([a-z]{2,63}|xn--[a-z0-9-]*[a-z0-9])$/i;
const RESERVED = /[@.](example\.(com|net|org)|example|test|invalid|localhost)$/i;

export function isValidEmail(email: string): boolean {
  return (
    email.length <= 254 &&
    email.indexOf('@') <= 64 &&
    !/[^@.]{64}/.test(email.slice(email.indexOf('@') + 1)) &&
    EMAIL.test(email) &&
    !RESERVED.test(email)
  );
}

const COMMON_DOMAINS = [
  'gmail.com', 'hotmail.com', 'hotmail.ca', 'outlook.com', 'yahoo.com', 'yahoo.ca',
  'icloud.com', 'rogers.com', 'sympatico.ca',
];
// Real providers that look like a typo of one above.
const REAL_DOMAINS = ['mail.com', 'ymail.com'];

/** True if one added, missing, changed or swapped character turns a into b. */
function isOneTypoApart(a: string, b: string): boolean {
  let i = 0;
  while (i < a.length && a[i] === b[i]) i++;
  const restA = a.slice(i);
  const restB = b.slice(i);
  return (
    restA.slice(1) === restB ||
    restA === restB.slice(1) ||
    restA.slice(1) === restB.slice(1) ||
    (restA.slice(2) === restB.slice(2) && restA[0] === restB[1] && restA[1] === restB[0])
  );
}

/** Returns the address with its domain corrected if it looks like a typo of a common one. */
export function suggestEmail(email: string): string | null {
  const at = email.lastIndexOf('@');
  if (at < 1) return null;
  const domain = email.slice(at + 1).toLowerCase();
  if (COMMON_DOMAINS.includes(domain) || REAL_DOMAINS.includes(domain)) return null;
  const match = COMMON_DOMAINS.find(
    (common) =>
      isOneTypoApart(domain, common) ||
      // Extra characters at the end: gmail.com23. Not yahoo.com.br, which is real.
      (domain.startsWith(common) && !domain.slice(common.length).includes('.'))
  );
  if (!match) return null;
  const suggestion = `${email.slice(0, at)}@${match}`;
  return isValidEmail(suggestion) ? suggestion : null;
}
