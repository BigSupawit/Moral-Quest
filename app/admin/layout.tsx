import { getSession } from "@/lib/session";
import { redirect } from "next/navigation";

/**
 * 🛡️ Admin Layout - ระบบคัดกรองสิทธิ์ (Authorization)
 * ด่านหน้าสำหรับทุกหน้าที่อยู่ใน /admin
 * ป้องกันไม่ให้นักเรียนหรือ GM แอบเข้าหน้าจัดการของคุณครู
 */
export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await getSession();

  // 1. ตรวจสอบว่าล็อกอินหรือยัง
  // 2. ตรวจสอบว่ามี Role เป็น 'admin' หรือไม่
  if (!session || session.role !== "admin") {
    // ถ้าไม่ใช่ Admin ให้ส่งกลับไปหน้า Login ทันที
    // แม้ว่าเขาจะล็อกอินอยู่ในฐานะนักเรียนก็ตาม
    redirect("/login");
  }

  // หากเป็น Admin จริง ให้แสดงผลเนื้อหาข้างในได้
  return (
    <>
      {children}
    </>
  );
}
