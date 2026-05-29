import { hasEnvVars } from "@/lib/utils";
import UserManagement from "@/components/UserManagement";
import { signOutAction } from "@/app/login/action";
import Link from "next/link";
import { LogOut, Sword, ShieldCheck, Sparkles, History, ChevronLeft } from "lucide-react";
import { getSession } from "@/lib/session";


export default async function Index() {
  const session = await getSession();

  return (
    <div className="min-h-screen bg-graph-paper text-white flex flex-col items-center 
    p-4 md:p-12 font-sans overflow-x-hidden relative">
      <div className="absolute inset-0 bg-white/20 pointer-events-none"></div>
      {/* 
        📝 อธิบาย Tailwind (โครงสร้างหลัก):
        - flex-1: ให้กินพื้นที่ที่เหลือทั้งหมด
        - min-h-screen: สูงอย่างน้อยเท่าหน้าจอ 100%
        - bg-black: พื้นหลังดำสนิท
      */}
      {/* 🧭 Modern Dark Navbar */}
      {/* 
        📝 อธิบาย Tailwind (แถบเมนู Navbar):
        - h-20: ความสูง 20 (80px)
        - bg-zinc-950/50 backdrop-blur-xl: พื้นหลังดำโปร่งใส + เอฟเฟกต์กระจกฝ้า (Blur)
        - sticky top-0: แปะติดขอบบนตลอดเวลาแม้เลื่อนหน้าจอ
      */}
      
              
        <div className="w-full max-w-6xl flex justify-between items-center px-2 mt-2">
          <Link href="/" className="flex items-center gap-2 font-daruma text-[35px]  
         text-black font-black">
          MORAL QUEST
        </Link>
        

          <div className="flex items-center gap-4 md:gap-6">
            <Link
              href="/user/guild"
              className="flex items-center gap-2 px-4 py-2 bg-white border-2 border-black rounded-full 
              transition-all text-xs md:text-sm font-jersey active:scale-95 shadow-[0.1rem_0.1rem_#121212]"
            >
              🛡️{" "}
              <span className="hidden sm:inline text-black">กิลด์ของฉัน</span>
            </Link>
            <Link
              href="/user/history"
              className="flex items-center gap-2 px-4 py-2 bg-white border-2 border-black 
              rounded-full transition-all text-xs md:text-sm font-jersey active:scale-95 shadow-[0.1rem_0.1rem_#121212]"
            >
              📓{" "}
              <span className="hidden sm:inline text-black">ประวัติของฉัน</span>
            </Link>

            {hasEnvVars && (
              <form action={signOutAction}>
                <button
                  type="submit"
                  className="flex items-center gap-2 px-5 py-2 bg-white border-2 border-black 
                  rounded-full transition-all text-sm font-jersey active:scale-95 shadow-[0.1rem_0.1rem_#121212]"
                >
                  ❌{" "}
                  <span className="hidden sm:inline text-black">ออกจากระบบ</span>
                </button>
              </form>
            )}
          </div>
        </div>
     

      {/* 🚀 Hero Section */}
      {/* 
        📝 อธิบาย Tailwind (กล่องแนะนำตัว):
        - bg-gradient-to-br: ไล่สีเฉียงจากบนซ้าย (Top Left) ไปล่างขวา (Bottom Right)
        - rounded-[2rem]: ทำมุมโค้งมนขนาดใหญ่ 2rem
      */}
      <section className="w-full max-w-4xl px-10 pt-1 pb-6">
        <div className="relative overflow-hidden bg-[#] rounded-[2rem] p-8 md:p-12 ">
          

          <div className="relative z-10 max-w-2xl mt-5 text-center">
            {/* inline-flex: จัดเรียงข้างในแบบแนวนอน แต่ขนาดกล่องจะเท่ากับเนื้อหา */}

            <h1 className="text-black  text-[50px] md:text-[90px] font-jersey">
                สวัสดี 👋
              </h1>
              <h2 className="text-black font-thai text-2xl md:text-4xl ">
                {session?.name || "นักเรียน"}
              </h2>
          </div>
        </div>
      </section>

      {/* 📊 Leaderboard Section */}
      <div className="animate-in flex-1 flex flex-col gap-6 w-full max-w-6xl p-6 pb-20">
        <main>
          <UserManagement />
        </main>
      </div>

      {/* footer */}
      <footer className="w-full p-14 flex flex-col items-center gap-4">
        <div className="flex gap-6 opacity-30 grayscale invert">
          
        </div>
        <div
          className="text-black text-[5px] font-black uppercase
          font-chivo"
        >
          Moral Quest Project &copy; 2026 VERSION 0.1.0
        </div>
      </footer>
    </div>
  );
}
