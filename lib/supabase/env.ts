// Supabase connection details. Set these in .env.local (on your computer) and in
// Vercel → Project → Settings → Environment Variables (for the live site).
export const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
export const SUPABASE_KEY = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ?? "";

// When the variables aren't set yet, the site still works: the blog and gallery
// show "coming soon" and forms are only emailed.
export const supabaseConfigured = Boolean(SUPABASE_URL && SUPABASE_KEY);

// Name of the storage bucket created by supabase/setup.sql
export const MEDIA_BUCKET = "media";
