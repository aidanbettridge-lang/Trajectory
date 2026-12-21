import { createServerClient, type CookieOptions } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { env } from "@/lib/config/env";

export async function proxy(request: NextRequest) {
  let response = NextResponse.next({ request });
  const path = request.nextUrl.pathname;

  if (path.startsWith("/api/") && !["GET", "HEAD", "OPTIONS"].includes(request.method || "GET")) {
    const origin = request.headers.get("origin");
    const fetchSite = request.headers.get("sec-fetch-site");
    const expected = new URL(env.appUrl).origin;
    if (origin !== expected || fetchSite === "cross-site") return NextResponse.json({error:"Cross-origin mutation denied."},{status:403});
    const length=Number(request.headers.get("content-length")||0);
    if(length>5_000_000)return NextResponse.json({error:"Request exceeds 5 MB."},{status:413});
  }
  // Login, registration and logout write their own cookies. Health checks
  // must not depend on an authentication service request.
  if (env.authMode !== "supabase" || path === "/api/health" ||
      path === "/api/auth" || path.startsWith("/api/auth/")) {
    return response;
  }
  if (!env.supabase.url || !env.supabase.anonKey) {
    throw new Error("Supabase auth is not configured.");
  }

  const supabase = createServerClient(env.supabase.url, env.supabase.anonKey, {
    cookieOptions: {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
    },
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet: { name: string; value: string; options: CookieOptions }[]) {
        for (const { name, value } of cookiesToSet) {
          request.cookies.set(name, value);
        }
        // Forward updated cookies to the server-rendered page and preserve
        // all prior outgoing cookies if the SDK writes more than once.
        const previousCookies = response.cookies.getAll();
        response = NextResponse.next({ request });
        for (const cookie of previousCookies) response.cookies.set(cookie);
        for (const { name, value, options } of cookiesToSet) {
          response.cookies.set(name, value, options);
        }
        response.headers.set("Cache-Control", "private, no-store");
      },
    },
  });

  // getUser is available in the existing Supabase dependency range and
  // refreshes an expired session. Keep the downstream requireSession /
  // requireOrg / requirePlan checks: this proxy is not an authorisation gate.
  await supabase.auth.getUser();
  response.headers.set("Cache-Control", "private, no-store");
  return response;
}

export const config = {
  matcher: ["/dashboard/:path*", "/projects/:path*", "/plans/:path*", "/api/:path*"],
};
