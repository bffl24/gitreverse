export function env(name: string) {
  const value = process.env[name];
  return value && value.trim().length > 0 ? value.trim() : undefined;
}

export function hasSupabaseEnv() {
  return Boolean(env("SUPABASE_URL") && env("SUPABASE_PUBLISHABLE_KEY"));
}

