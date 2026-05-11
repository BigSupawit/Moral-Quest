import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { hasEnvVars } from "../utils";
import { decrypt } from "../session";

export async function updateSession(request: NextRequest) {
  let supabaseResponse = NextResponse.next({
    request,
  });

  const pathname = request.nextUrl.pathname;

  // 🛡️ 1. กรองหน้าที่ไม่ต้องตรวจสิทธิ์ออกก่อน (Public Routes)
  const isPublicRoute = 
    pathname === "/" || 
    pathname.startsWith("/login") || 
    pathname.startsWith("/auth") || 
    pathname.startsWith("/register");

  if (isPublicRoute) {
    return supabaseResponse;
  }

  // 🛡️ 2. เริ่มการตรวจสอบสิทธิ์สำหรับหน้า Private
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
            request.cookies.set(name, value),
          );
          supabaseResponse = NextResponse.next({
            request,
          });
          cookiesToSet.forEach(({ name, value, options }) =>
            supabaseResponse.cookies.set(name, value, options),
          );
        },
      },
    },
  );

  // ดึงข้อมูล User และ Custom Session
  const { data: { user } } = await supabase.auth.getUser();
  const mqSessionCookie = request.cookies.get("mq-session-v2");
  
  // 🔐 Decrypt JWT Session (Secure)
  let mqSession = null;
  if (mqSessionCookie) {
    mqSession = await decrypt(mqSessionCookie.value);
  }

  // ฟังก์ชันช่วยสร้าง Redirect URL พร้อมข้อความ
  const getRedirectLogin = () => {
    const url = request.nextUrl.clone();
    url.pathname = "/login";
    url.searchParams.set("message", "unauthorized");
    return NextResponse.redirect(url);
  };

  // 🛡️ 3. ตรวจสอบสิทธิ์หน้า /admin (ต้องเป็นบทบาท Admin เท่านั้น)
  if (pathname.startsWith("/admin")) {
    const isAdmin = (mqSession && mqSession.role === "admin");
    if (!isAdmin) {
      return getRedirectLogin();
    }
  }

  // 🛡️ 4. ตรวจสอบสิทธิ์หน้า /gm (ต้องมีบทบาท GM หรือ Admin ขึ้นไป)
  if (pathname.startsWith("/gm")) {
    const isAuthorized = (mqSession && (mqSession.role === "gm" || mqSession.role === "admin")); 
    if (!isAuthorized) {
      return getRedirectLogin();
    }
  }

  // 🛡️ 5. ตรวจสอบสิทธิ์หน้า /user และ /protected (ต้อง Login)
  if (pathname.startsWith("/user") || pathname.startsWith("/protected")) {
    if (!user && !mqSession) {
      return getRedirectLogin();
    }
  }

  // 🛡️ 5. Fallback
  if (!user && !mqSession) {
    return getRedirectLogin();
  }

  return supabaseResponse;
}
