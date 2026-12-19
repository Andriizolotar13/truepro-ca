/**
 * Public profile columns. Phone is left out on purpose: the database does not let
 * the site read it directly. Use the get_my_phone and get_job_contact_phone functions.
 */
export const PROFILE_COLUMNS =
  'id, role, full_name, business_name, city, province, bio, avatar_url, categories, hourly_rate_cad, service_radius_km, is_verified, portfolio_urls, created_at';
