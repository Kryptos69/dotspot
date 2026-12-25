import { createServerClient, type CookieOptions } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

/**
 * Server-side gate for /admin/*.
 * - Demo mode (Supabase unconfigured): passes through; the client demo-admin
 *   flow + labelled banner apply, and no real data is exposed.
 * - Live mode: requires a Supabase session AND an admin role (user_metadata
 *   role=admin or a row in admin_roles, RLS-enforced). Unauthenticated users
 *   are redirected to /login — this never trusts client-side state alone.
 */
export async function middleware(req: NextRequest) {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL || "";
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || "";
  if (!url || !anonKey) return NextResponse.next();

  const res = NextResponse.next();
  const supabase = createServerClient(url, anonKey, {
    cookies: {
      getAll() { return req.cookies.getAll(); },
      setAll(cookiesToSet: Array<{ name: string; value: string; options?: CookieOptions }>) {
        cookiesToSet.forEach(({ name, value, options }) => res.cookies.set(name, value, options));
      },
    },
  });

  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.redirect(new URL("/login", req.url));

  const isMetaAdmin = user.user_metadata?.role === "admin";
  if (!isMetaAdmin) {
    const { data } = await supabase.from("admin_roles").select("user_id").eq("user_id", user.id).maybeSingle();
    if (!data) return NextResponse.redirect(new URL("/", req.url));
  }
  return res;
}

export const config = { matcher: ["/admin/:path*"] };
