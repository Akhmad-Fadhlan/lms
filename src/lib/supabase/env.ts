export function getSupabasePublicConfig(): {
  readonly url: string | undefined;
  readonly key: string | undefined;
} {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim() || undefined;
  const key =
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY?.trim() ||
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim() ||
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_DEFAULT_KEY?.trim() ||
    undefined;

  return { url, key };
}
