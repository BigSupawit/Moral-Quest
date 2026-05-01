import { hasEnvVars } from "@/lib/utils"; // 1. ต้องนำเข้าตัวแปรนี้ด้วยครับ
import UserManagement from "@/components/UserManagement";
import { signOutAction } from "@/app/login/action";
import Link from "next/link";

export default async function Index() {
  return (
    <div className="flex-1 w-full flex flex-col items-center">
      {/* ส่วน Navigation Bar ที่ดูเป็นระเบียบขึ้น */}
      <nav className="w-full flex justify-center border-b border-b-foreground/10 h-16 bg-black sticky top-0 z-50">
        <div className="w-full max-w-5xl flex justify-between items-center p-3 px-5 text-sm">
          <div className="flex gap-5 items-center font-bold text-lg">
            <Link href={"/"} className="hover:text-blue-600 transition-colors">
              ⚔️ Moral Quest
            </Link>
          </div>

          <div className="flex items-center gap-4">
            {hasEnvVars && (
              <form action={signOutAction}>
                <button
                  type="submit"
                  className="px-4 py-1.5 bg-red-50 text-red-600 rounded-lg hover:bg-red-100 transition-all font-medium border border-red-100"
                >
                  ออกจากระบบ
                </button>
              </form>
            )}
          </div>
        </div>
      </nav>

      {/* 2. เปลี่ยนจาก max-w-md เป็น max-w-5xl เพื่อให้ตาราง UserManagement ไม่ถูกบีบครับ */}
      <div className="animate-in flex-1 flex flex-col gap-6 w-full max-w-5xl p-5">
        <main className="mt-8">
          <UserManagement />
        </main>
      </div>
      
      {/* Footer สำหรับโปรเจกต์ KMUTNB ITI */}
      <footer className="w-full p-5 border-t text-center text-xs text-gray-500">
        &copy; 2026 <strong>Moral Quest Project</strong>
      </footer>
    </div>
  );
}