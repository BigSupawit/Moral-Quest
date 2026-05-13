import { hasEnvVars } from "@/lib/utils";
import UserManagement from "@/components/UserManagement";
import { signOutAction } from "@/app/login/action";
import Link from "next/link";
import { LogOut, Sword, ShieldCheck, Sparkles, History } from "lucide-react";

export default async function Index() {
  return (
    <div className="flex-1 w-full flex flex-col items-center bg-black min-h-screen text-white">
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
      <nav className="w-full flex justify-center border-b border-zinc-800 h-20 bg-zinc-950/50 backdrop-blur-xl sticky top-0 z-50">
        <div className="w-full max-w-6xl flex justify-between items-center px-6">
          <div className="flex gap-2 items-center font-black text-2xl tracking-tighter italic">
            <div className="p-2 bg-blue-600 rounded-lg shadow-[0_0_20px_-5px_rgba(37,99,235,0.8)]">
              <Sword size={24} className="text-white" />
            </div>
            <span>MORAL <span className="text-blue-500">QUEST</span></span>
          </div>

          <div className="flex items-center gap-4 md:gap-6">
            <Link href="/user/guild" className="flex items-center gap-2 px-4 py-2 bg-zinc-900 border border-zinc-800 hover:border-blue-500/50 hover:text-blue-400 rounded-full transition-all text-xs md:text-sm font-bold active:scale-95 shadow-xl">
              <ShieldCheck size={16} /> <span className="hidden sm:inline">กิลด์ของฉัน</span>
            </Link>
            <Link href="/user/history" className="flex items-center gap-2 px-4 py-2 bg-zinc-900 border border-zinc-800 hover:border-blue-500/50 hover:text-blue-400 rounded-full transition-all text-xs md:text-sm font-bold active:scale-95 shadow-xl">
              <History size={16} /> <span className="hidden sm:inline">ประวัติของฉัน</span>
            </Link>
            
            <Link href="/" className="hidden md:block text-sm font-bold text-zinc-400 hover:text-white transition-colors">
              หน้าหลัก
            </Link>
            {hasEnvVars && (
              <form action={signOutAction}>
                <button
                  type="submit"
                  className="flex items-center gap-2 px-5 py-2 bg-zinc-900 border border-zinc-800 hover:border-red-500/50 hover:text-red-500 rounded-full transition-all text-sm font-bold active:scale-95"
                >
                  <LogOut size={16} /> <span className="hidden sm:inline">ออกจากระบบ</span>
                </button>
              </form>
            )}
          </div>
        </div>
      </nav>

      {/* 🚀 Hero Section */}
      {/* 
        📝 อธิบาย Tailwind (กล่องแนะนำตัว):
        - bg-gradient-to-br: ไล่สีเฉียงจากบนซ้าย (Top Left) ไปล่างขวา (Bottom Right)
        - rounded-[2rem]: ทำมุมโค้งมนขนาดใหญ่ 2rem
      */}
      <section className="w-full max-w-6xl px-6 pt-12 pb-6">
        <div className="relative overflow-hidden bg-gradient-to-br from-blue-600 to-indigo-900 rounded-[2rem] p-8 md:p-12 shadow-2xl shadow-blue-900/20">
          {/* Decorative Elements */}
          {/* rotate-12: หมุนรูปไอคอน 12 องศาเพื่อความสวยงาม */}
          <div className="absolute top-0 right-0 p-12 opacity-10 rotate-12">
             <ShieldCheck size={200} />
          </div>
          <div className="absolute bottom-0 left-0 p-8 opacity-20">
             <Sparkles size={100} className="text-yellow-400" />
          </div>

          <div className="relative z-10 max-w-2xl">
            {/* inline-flex: จัดเรียงข้างในแบบแนวนอน แต่ขนาดกล่องจะเท่ากับเนื้อหา */}
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 backdrop-blur-md border border-white/10 text-xs font-bold uppercase tracking-widest text-blue-100 mb-6">
              <span className="w-2 h-2 rounded-full bg-green-400 animate-pulse"></span>
              Quest Season 1 is Active
            </div>
            <h1 className="text-4xl md:text-6xl font-black mb-6 leading-[1.1] tracking-tight">
              ยินดีต้อนรับ <br /> 
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-yellow-200 to-yellow-500">
                สู่ Moral 
              </span>
            </h1>
            <p className="text-blue-100/70 text-lg md:text-xl font-medium mb-8 leading-relaxed">
              สะสมแต้มความดี ทำภารกิจคุณธรรมให้สำเร็จ <br className="hidden md:block" />
              เพื่อก้าวขึ้นเป็นอันดับหนึ่งในตาราง Hall of Fame ของเรา!
            </p>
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
      <footer className="w-full p-10 border-t border-zinc-900 bg-zinc-950 flex flex-col items-center gap-4">
        <div className="flex gap-6 opacity-30 grayscale invert">
           <img src="https://upload.wikimedia.org/wikipedia/th/thumb/0/00/KMUTNB_Logo.svg/1200px-KMUTNB_Logo.svg.png" alt="KMUTNB" className="h-10" />
        </div>
        <p className="text-zinc-600 text-xs font-medium">
          &copy; 2026 <strong className="text-zinc-400">Moral Quest Project</strong>
        </p>
      </footer>
    </div>
  );
}
