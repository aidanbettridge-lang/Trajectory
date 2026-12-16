import { cookies } from "next/headers";
import { createServerClient, type CookieOptions } from "@supabase/ssr";
import { env } from "@/lib/config/env";

export async function createSupabaseServerClient() {
  if (!env.supabase.url || !env.supabase.anonKey) {
    throw new Error("Supabase auth is not configured.");
  }
  const store = await cookies();
  return createServerClient(env.supabase.url, env.supabase.anonKey, {
    cookieOptions: {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
    },
    cookies: {
      getAll() {
        return store.getAll();
      },
      setAll(cookiesToSet: { name: string; value: string; options: CookieOptions }[]) {
        try {
          for (const { name, value, options } of cookiesToSet) {
            store.set(name, value, options);
          }
        } catch (error) {
          // Server Components cannot write cookies. The request proxy handles
          // session refresh before protected pages and API routes execute.
          // Do not suppress unrelated errors or failures in writable contexts.
          if (!(error instanceof Error) ||
              !error.message.includes("Cookies can only be modified")) {
            throw error;
          }
        }
      },
    },
  });
}
