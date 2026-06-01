import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { hasEnvVars } from "../utils";
import { decrypt } from "../session";

export async function updateSession(request: NextRequest) {
  // 🛡️ 1. เพิ่มเกราะป้องกัน CSRF ในระดับภาพรวมภาพรวม (Global Protection)
  // ดักจับคำสั่ง POST ทุกรูปแบบที่วิ่งเข้ามาในระบบ เพื่อตรวจสอบที่มา
  if (request.method === 'POST') {
    const origin = request.headers.get('origin');
    const host = request.headers.get('host');

    // ถ้าตรวจเจอว่าที่มาไม่ตรงกับ Host ของตัวเอง (ถูกยิงจำลองมาจากเว็บอื่นข้ามไซต์) ให้ส่ง 403 บล็อกทันที
    if (origin && host && !origin.includes(host)) {
      return new NextResponse('Invalid Request Origin: Access Denied', { status: 403 });
    }
  }

  // --- 🔒 โครงสร้างตรวจสอบ Session เดิมของคุณ ทำงานต่อจากระบบดักจับ CSRF ---
  let supabaseResponse = NextResponse.next({ request });

  const pathname = request.nextUrl.pathname;

  const isPublicRoute =
    pathname === "/" ||
    pathname.startsWith("/login") ||
    pathname.startsWith("/auth") ||
    pathname.startsWith("/register");

  if (isPublicRoute) return supabaseResponse;

  if (!hasEnvVars) {
    const url = request.nextUrl.clone();
    url.pathname = "/login";
    url.searchParams.set("message", "unauthorized");
    return NextResponse.redirect(url);
  }

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value }) =>
            request.cookies.set(name, value)
          );
          supabaseResponse = NextResponse.next({ request });
          cookiesToSet.forEach(({ name, value, options }) =>
            supabaseResponse.cookies.set(name, value, options)
          );
        },
      },
    }
  );

  const { data: { user } } = await supabase.auth.getUser();
  const mqSessionCookie = request.cookies.get("mq-session-v2");

  let mqSession = null;
  if (mqSessionCookie) {
    mqSession = await decrypt(mqSessionCookie.value);
  }

  const getRedirectLogin = () => {
    const url = request.nextUrl.clone();
    url.pathname = "/login";
    url.searchParams.set("message", "unauthorized");
    return NextResponse.redirect(url);
  };

  if (pathname.startsWith("/admin")) {
    if (!mqSession || mqSession.role !== "admin") return getRedirectLogin();
  }

  if (pathname.startsWith("/gm")) {
    if (!mqSession || !["gm", "admin"].includes(mqSession.role as string)) {
      return getRedirectLogin();
    }
  }

  if (pathname.startsWith("/user") || pathname.startsWith("/protected")) {
    if (!user && !mqSession) return getRedirectLogin();
  }

  // ลบ Fallback block ออก — ให้ route อื่นผ่านได้
  return supabaseResponse;
}