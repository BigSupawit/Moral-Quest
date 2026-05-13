import Link from "next/link";
import { Camera, ScrollText, ChevronRight, ClipboardList, List, LogOut, LayoutDashboard, Settings, Bell, Home } from "lucide-react"; 
import { signOutAction } from "@/app/login/action";
import { createClient } from "@/lib/supabase/server";

export default async function GMPage() {
  const supabase = await createClient();
  
  // 🔍 ดึงจำนวนนักเรียน (Heroes) ทั้งหมดแบบ Real-time
  const { count: totalHeroes } = await supabase
    .from("users")
    .select("*", { count: "exact", head: true });

  // 🔍 ดึงจำนวนภารกิจที่กำลังเปิดใช้งาน
  const { count: activeQuests } = await supabase
    .from("quests")
    .select("*", { count: "exact", head: true })
    .eq("is_active", true);

  return (
    <div className="flex-1 w-full min-h-screen bg-[#050505] text-white flex flex-col items-center p-6 pb-20 font-sans">
      {/* 
        📝 อธิบาย Tailwind (โครงสร้างหลัก):
        - bg-[#050505]: พื้นหลังสีดำเข้ม
        - flex flex-col items-center: จัดเรียงแนวตั้งและให้อยู่กึ่งกลางหน้าจอ
      */}
      {/* 🧭 Admin Navbar */}
      <nav className="w-full max-w-6xl flex justify-between items-center py-8 mb-8 border-b border-zinc-900">
        <div className="flex items-center gap-3">
          {/* shadow-[0_0_20px_-5px_...]: การทำเงาเรืองแสงรอบกล่องไอคอน */}
          <div className="w-10 h-10 bg-red-600 rounded-xl flex items-center justify-center shadow-[0_0_20px_-5px_rgba(220,38,38,0.5)]">
            <LayoutDashboard size={22} />
          </div>
          <div>
            <h1 className="text-xl font-black tracking-tight uppercase">GM <span className="text-red-600">Command</span></h1>
            <p className="text-[10px] text-zinc-500 font-bold tracking-[0.2em] uppercase">Central Control System</p>
          </div>
        </div>

        <div className="flex items-center gap-4">
          <Link 
            href="/"
            className="hidden md:flex items-center gap-2 px-5 py-2 bg-zinc-900 border border-zinc-800 text-zinc-400 rounded-full hover:text-white hover:border-zinc-700 transition-all text-xs font-bold active:scale-95 shadow-xl"
          >
            <Home size={14} /> หน้าหลัก
          </Link>
          <button className="p-2 text-zinc-500 hover:text-white transition-colors relative">
            <Bell size={20} />
            <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-red-500 rounded-full border-2 border-[#050505]"></span>
          </button>
          <div className="h-6 w-px bg-zinc-800"></div>
          <form action={signOutAction}>
            <button 
              type="submit"
              className="flex items-center gap-2 px-5 py-2 bg-zinc-900 border border-zinc-800 text-zinc-400 rounded-full hover:bg-red-600 hover:text-white hover:border-red-600 transition-all text-xs font-bold active:scale-95 shadow-xl"
            >
              <LogOut size={14} /> SIGN OUT
            </button>
          </form>
        </div>
      </nav>

      {/* 📊 Summary Stats */}
      <div className="w-full max-w-6xl grid grid-cols-2 md:grid-cols-4 gap-4 mb-12">
         {[
           { label: "Active Quests", val: activeQuests || 0, color: "text-green-500" },
           { label: "Pending Photos", val: "08", color: "text-blue-500" },
           { label: "Total Heroes", val: totalHeroes || 0, color: "text-yellow-500" },
           { label: "System Status", val: "ONLINE", color: "text-emerald-400" },
         ].map((stat, i) => (
           <div key={i} className="bg-zinc-900/30 border border-zinc-900 p-4 rounded-2xl">
              <p className="text-[10px] text-zinc-600 font-bold uppercase tracking-wider mb-1">{stat.label}</p>
              <p className={`text-xl font-black ${stat.color}`}>{stat.val}</p>
           </div>
         ))}
      </div>

      {/* 🎮 Core Modules Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 w-full max-w-6xl">
        
        {/* 1. จัดการรูปภาพ */}
        {/* 
          📝 อธิบาย Tailwind (กล่องโมดูล):
          - group: ตั้งชื่อกลุ่มแม่ เพื่อให้ไอคอนข้างในขยายขนาดหรือเปลี่ยนสีตามเมื่อ Hover ที่กล่อง
          - rounded-[2rem]: ขอบมนขนาดใหญ่พิเศษ
          - active:scale-[0.98]: เอฟเฟกต์ยุบตัวเมื่อกดคลิก (ดูเหมือนกดปุ่มจริงๆ)
        */}
        <Link 
          href="/gm/photo"
          className="group relative overflow-hidden bg-zinc-900 border border-zinc-800 p-8 rounded-[2rem] transition-all hover:border-blue-600/50 hover:bg-zinc-800/30 active:scale-[0.98] shadow-2xl"
        >
          {/* absolute -right-4 -bottom-4: วางไอคอนจางๆ ไว้พื้นหลังเพื่อความเท่ */}
          <div className="absolute -right-4 -bottom-4 opacity-5 group-hover:opacity-10 transition-opacity">
            <Camera size={160} />
          </div>
          <div className="relative z-10 flex flex-col gap-6">
            <div className="w-14 h-14 bg-blue-600/10 rounded-2xl flex items-center justify-center text-blue-500 group-hover:bg-blue-600 group-hover:text-white transition-all duration-500 shadow-inner">
              <Camera size={28} />
            </div>
            <div>
              <h2 className="text-2xl font-black text-white mb-2">จัดการรูปภาพ</h2>
              <p className="text-zinc-500 text-sm leading-relaxed max-w-[200px]">ตรวจสอบและอนุมัติหลักฐานการทำความดีของผู้กล้า</p>
            </div>
            <div className="flex items-center gap-2 text-blue-500 text-xs font-black uppercase tracking-widest">
              Open Module <ChevronRight size={14} />
            </div>
          </div>
        </Link>

        {/* 2. จัดการภารกิจ */}
        <Link 
          href="/gm/quests"
          className="group relative overflow-hidden bg-zinc-900 border border-zinc-800 p-8 rounded-[2rem] transition-all hover:border-emerald-600/50 hover:bg-zinc-800/30 active:scale-[0.98] shadow-2xl"
        >
          <div className="absolute -right-4 -bottom-4 opacity-5 group-hover:opacity-10 transition-opacity">
            <ScrollText size={160} />
          </div>
          <div className="relative z-10 flex flex-col gap-6">
            <div className="w-14 h-14 bg-emerald-600/10 rounded-2xl flex items-center justify-center text-emerald-500 group-hover:bg-emerald-600 group-hover:text-white transition-all duration-500 shadow-inner">
              <ScrollText size={28} />
            </div>
            <div>
              <h2 className="text-2xl font-black text-white mb-2">จัดการภารกิจ</h2>
              <p className="text-zinc-500 text-sm leading-relaxed max-w-[200px]">สร้างเควสใหม่ กำหนดรางวัล และบริหารความท้าทาย</p>
            </div>
            <div className="flex items-center gap-2 text-emerald-500 text-xs font-black uppercase tracking-widest">
              Open Module <ChevronRight size={14} />
            </div>
          </div>
        </Link>

        {/* 3. จัดการข้อมูล */}
        <Link 
          href="/gm/list"
          className="group relative overflow-hidden bg-zinc-900 border border-zinc-800 p-8 rounded-[2rem] transition-all hover:border-orange-600/50 hover:bg-zinc-800/30 active:scale-[0.98] shadow-2xl"
        >
          <div className="absolute -right-4 -bottom-4 opacity-5 group-hover:opacity-10 transition-opacity">
            <List size={160} />
          </div>
          <div className="relative z-10 flex flex-col gap-6">
            <div className="w-14 h-14 bg-orange-600/10 rounded-2xl flex items-center justify-center text-orange-500 group-hover:bg-orange-600 group-hover:text-white transition-all duration-500 shadow-inner">
              <List size={28} />
            </div>
            <div>
              <h2 className="text-2xl font-black text-white mb-2">ฐานข้อมูลผู้กล้า</h2>
              <p className="text-zinc-500 text-sm leading-relaxed max-w-[200px]">บริหารจัดการข้อมูลสมาชิก และสถิติภาพรวมของระบบ</p>
            </div>
            <div className="flex items-center gap-2 text-orange-500 text-xs font-black uppercase tracking-widest">
              Open Module <ChevronRight size={14} />
            </div>
          </div>
        </Link>

        {/* 4. ประวัติภารกิจ */}
        <Link 
          href="/gm/score_logs"
          className="group relative overflow-hidden bg-zinc-900 border border-zinc-800 p-8 rounded-[2rem] transition-all hover:border-purple-600/50 hover:bg-zinc-800/30 active:scale-[0.98] shadow-2xl"
        >
          <div className="absolute -right-4 -bottom-4 opacity-5 group-hover:opacity-10 transition-opacity">
            <ClipboardList size={160} />
          </div>
          <div className="relative z-10 flex flex-col gap-6">
            <div className="w-14 h-14 bg-purple-600/10 rounded-2xl flex items-center justify-center text-purple-500 group-hover:bg-purple-600 group-hover:text-white transition-all duration-500 shadow-inner">
              <ClipboardList size={28} />
            </div>
            <div>
              <h2 className="text-2xl font-black text-white mb-2">ประวัติการรับคะแนน</h2>
              <p className="text-zinc-500 text-sm leading-relaxed max-w-[200px]">ตรวจสอบบันทึกย้อนหลัง (Audit Log) ของคะแนนทั้งหมด</p>
            </div>
            <div className="flex items-center gap-2 text-purple-500 text-xs font-black uppercase tracking-widest">
              Open Module <ChevronRight size={14} />
            </div>
          </div>
        </Link>

      </div>
      
      {/* 🛠️ Footer Settings Link */}
      <div className="mt-16 flex items-center gap-2 text-zinc-700 hover:text-zinc-400 transition-colors cursor-pointer">
        <Settings size={14} />
        <span className="text-[10px] font-black uppercase tracking-widest">System Configuration v2.4.0</span>
      </div>
    </div>
  );
}
