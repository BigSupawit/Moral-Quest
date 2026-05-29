import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { decrypt } from "@/lib/session";

/**
 * 🛡️ GM Layout - ป้องกันขั้นเด็ดขาด (Layout-level Protection)
 * หน้าภายใต้ /gm ทั้งหมดจะวิ่งผ่าน Layout นี้ก่อนเสมอ
 */
export default async function GMLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const cookieStore = await cookies();
  const mqSessionCookie = cookieStore.get("mq-session-v2");

  // 1. ตรวจสอบว่ามี Cookie หรือไม่
  if (!mqSessionCookie) {
    redirect("/login");
  }

  // 2. ถอดรหัส JWT และเช็ค Role
  const session = await decrypt(mqSessionCookie.value);
  
  if (!session || (session.role !== "gm" && session.role !== "admin")) {
    // ถ้าไม่ใช่ GM หรือ Admin หรือ Token ปลอม/หมดอายุ ให้ดีดออกทันที
    redirect("/login");
  }

  return <>{children}</>;
}
