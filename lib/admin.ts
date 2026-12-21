import "server-only";
import { createClient } from "@/lib/supabase/server";
import { supabaseConfigured } from "@/lib/supabase/env";

// Looks up the logged-in user and whether their email is on the admin list.
export async function getAdmin() {
  if (!supabaseConfigured) return { supabase: null, user: null, isAdmin: false } as const;
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { supabase, user: null, isAdmin: false } as const;
  const { data: isAdmin } = await supabase.rpc("is_admin");
  return { supabase, user, isAdmin: isAdmin === true } as const;
}

// Use at the top of every server action: stops anyone who isn't an admin.
export async function requireAdmin() {
  const admin = await getAdmin();
  if (!admin.supabase || !admin.user || !admin.isAdmin) throw new Error("Not authorised");
  return { supabase: admin.supabase, user: admin.user };
}
