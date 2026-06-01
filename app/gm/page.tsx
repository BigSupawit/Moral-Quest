import Link from "next/link";
import Image from "next/image";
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

  // 🔍 ดึงจำนวนรูปหลักฐานทั้งหมด
  const { count: totalPhotos } = await supabase
    .from("photo")
    .select("*", { count: "exact", head: true });

  // 🔍 หาจำนวนผู้ใช้ที่มีความเคลื่อนไหวในวันนี้ (Active Today)
  const today = new Date();
  today.setHours(0, 0, 0, 0); // ตั้งเวลาเป็นเที่ยงคืนของวันนี้
  
  const { data: activeLogs } = await supabase
    .from("score_logs")
    .select("user_id")
    .gte("created_at", today.toISOString());

  // นับจำนวน user_id ที่ไม่ซ้ำกัน
  const uniqueActiveUsers = new Set(activeLogs?.map(log => log.user_id)).size;

  return (
    <div className="min-h-screen bg-graph-paper text-white flex flex-col items-center 
    p-6 md:p-12 font-sans overflow-hidden">
      {/* 
        📝 อธิบาย Tailwind (โครงสร้างหลัก):
        - bg-[#050505]: พื้นหลังสีดำเข้ม
        - flex flex-col items-center: จัดเรียงแนวตั้งและให้อยู่กึ่งกลางหน้าจอ
      */}
      {/* 🧭 Admin Navbar */}
      <nav className="w-full max-w-6xl flex justify-between items-center py-8 mb-8 border-b border-zinc-900">
        <div className="flex items-center gap-3">
          {/* shadow-[0_0_20px_-5px_...]: การทำเงาเรืองแสงรอบกล่องไอคอน */}
         <Link href="/" className="flex items-center gap-2">
          <Image 
            src="/logo1.png" 
            alt="MORAL QUEST" 
            width={240} 
            height={60} 
            className="h-auto w-auto max-h-[60px]"
            priority
          />
        </Link>
        </div>

        <div className="flex items-center gap-4">
          
          <form action={signOutAction}>
            <button 
              type="submit"
              className="flex items-center gap-2 px-5 py-2 bg-zinc-900 border border-zinc-800 text-zinc-400 rounded-full hover:bg-[#FF0000] hover:text-white hover:border-red-600 transition-all text-xs font-daruma active:scale-95 shadow-xl"
            >
              <LogOut size={14} /> SIGN OUT
            </button>
          </form>
        </div>
      </nav>

      {/* 📊 Summary Stats */}
      <div className="w-full max-w-6xl font-daruma grid grid-cols-2 md:grid-cols-4 gap-4 mb-12">
         {[
           { label: "จำนวนภารกิจ", val: activeQuests || 0, color: "text-[#08CB00]" },
           { label: "จำนวนรูปภาพ", val: totalPhotos || 0, color: "text-[#FF0066]" },
           { label: "จำนวนผู้ใช้งาน", val: totalHeroes || 0, color: "text-[#08CB00]" },
           { label: "จำนวนภารกิจที่สำเร็จ", val: uniqueActiveUsers || 0, color: "text-[#FF9B00]" },
         ].map((stat, i) => (
           <div key={i} className="bg-[#DDD9] border border-zinc-900 p-4 rounded-2xl">
              <p className="text-[14px] text-black font-thai uppercase tracking-wider mb-1">{stat.label}</p>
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
          className="group relative overflow-hidden bg-[#DDD9] border-[2px] border-black p-8 rounded-[2rem] transition-all active:scale-[0.98] shadow-2xl"
        >
          {/* absolute -right-4 -bottom-4: วางไอคอนจางๆ ไว้พื้นหลังเพื่อความเท่ */}
          <div className="absolute -right-4 text-[#000080] -bottom-4  transition-opacity">
            <Camera size={160} />
          </div>
          <div className="relative z-10 flex flex-col gap-6">
            <div className="w-14 h-14 bg-[#000080] rounded-2xl border-[#000080] border-[2px] flex items-center justify-center text-white transition-all duration-500 shadow-inner">
              <Camera size={28} />
            </div>
            <div>
              <h2 className="text-[30px] font-thai text-black mb-2">จัดการรูปภาพ</h2>
              <p className="text-black text-sm font-jersey leading-relaxed max-w-[200px]">ตรวจสอบและอนุมัติหลักฐานการทำความดี</p>
            </div>
            <div className="flex items-center gap-2 text-[#000080] font-black text-xs font-daruma uppercase tracking-widest">
              Open Module <ChevronRight size={14} />
            </div>
          </div>
        </Link>

        {/* 2. จัดการภารกิจ */}
        <Link 
          href="/gm/quests"
          className="group relative overflow-hidden bg-[#DDD9] border-[2px] border-black p-8 rounded-[2rem] transition-all active:scale-[0.98] shadow-2xl"
        >
          <div className="absolute -right-4 text-emerald-500 -bottom-4  transition-opacity">
            <ScrollText size={160} />
          </div>
          <div className="relative z-10 flex flex-col gap-6">
            <div className="w-14 h-14 bg-emerald-500 rounded-2xl flex items-center justify-center text-white transition-all duration-500 shadow-inner">
              <ScrollText size={28} />
            </div>
            <div>
              <h2 className="text-2xl font-thai font-black text-black mb-2">จัดการภารกิจ</h2>
              <p className="text-black font-jersey text-sm leading-relaxed max-w-[200px]">สร้างภารกิจใหม่ กำหนดคะแนน อธิบายลายละเอียด และ เปิด-ปิด ลบ กิจกรรม</p>
            </div>
            <div className="flex items-center gap-2 text-emerald-500 text-xs font-daruma font-black uppercase tracking-widest">
              Open Module <ChevronRight size={14} />
            </div>
          </div>
        </Link>

        {/* 3. จัดการข้อมูล */}
        <Link 
          href="/gm/list"
          className="group relative overflow-hidden bg-[#DDD9] border-[2px] border-black p-8 rounded-[2rem] transition-all active:scale-[0.98] shadow-2xl"
        >
          <div className="absolute -right-4 text-[#F25912] -bottom-4  transition-opacity">
            <List size={160} />
          </div>
          <div className="relative z-10 flex flex-col gap-6">
            <div className="w-14 h-14 bg-[#F25912] rounded-2xl flex items-center justify-center text-white transition-all duration-500 shadow-inner">
              <List size={28} />
            </div>
            <div>
              <h2 className="text-2xl font-black font-thai text-black mb-2">ประวัติภารกิจ</h2>
              <p className="text-black font-jersey text-sm leading-relaxed max-w-[200px]">ประวัติภารกิจ รายอายละเอียดภารกิจทั้งหมด</p>
            </div>
            <div className="flex items-center gap-2 text-[#F25912] font-daruma text-xs font-black uppercase tracking-widest">
              Open Module <ChevronRight size={14} />
            </div>
          </div>
        </Link>

        {/* 4. ประวัติภารกิจ */}
        <Link 
          href="/gm/score_logs"
          className="group relative overflow-hidden bg-[#DDD9] border-[2px] border-black p-8 rounded-[2rem] transition-all active:scale-[0.98] shadow-2xl"
        >
          <div className="absolute -right-4 text-purple-500 -bottom-4  transition-opacity">
            <ClipboardList size={160} />
          </div>
          <div className="relative z-10 flex flex-col gap-6">
            <div className="w-14 h-14 bg-purple-500 rounded-2xl flex items-center justify-center text-white duration-500 shadow-inner">
              <ClipboardList size={28} />
            </div>
            <div>
              <h2 className="text-2xl font-thai font-black text-black mb-2">ประวัติการรับคะแนน</h2>
              <p className="text-black font-jersey text-sm leading-relaxed max-w-[200px]">ตรวจสอบบันทึกย้อนหลัง ของคะแนนทั้งหมด</p>
            </div>
            <div className="flex items-center gap-2 text-purple-500 font-daruma text-xs font-black uppercase tracking-widest">
              Open Module <ChevronRight size={14} />
            </div>
          </div>
        </Link>

      </div>
      
      {/* 🛠️ Footer Settings Link */}
      <div className="mt-16 flex items-center gap-2 text-zinc-700 hover:text-zinc-400 transition-colors cursor-pointer">
        <span className="text-[5px] font-black font-chivo uppercase tracking-widest">Moral Quest Project &copy; 2026</span>
        <p className="font-chivo text-black text-[5px]">
          VERSION 0.1.0
        </p>
      </div>
    </div>
  );
}
