import Link from "next/link";
import { Camera, ScrollText, ChevronRight } from "lucide-react"; // ใช้ lucide-react สำหรับไอคอน

export default function GMPage() {
  return (
    <div className="flex-1 w-full min-h-screen bg-black flex flex-col items-center justify-center p-6">
      {/* ส่วนหัวข้อ */}
      <div className="text-center mb-12">
        <h1 className="text-3xl font-extrabold text-white mb-2 tracking-tight">
          GM <span className="text-blue-500">Dashboard</span>
        </h1>
        <p className="text-zinc-500 text-sm">
          เลือกโมดูลที่ต้องการจัดการระบบ Moral Quest
        </p>
      </div>

      {/* ส่วนปุ่มเลือก (Menu Cards) */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 w-full max-w-2xl">
        
        {/* ปุ่มจัดการรูปภาพ (Photo) */}
        <Link 
          href="/gm/photo"
          className="group relative bg-zinc-900 border border-zinc-800 p-8 rounded-2xl transition-all hover:border-blue-500/50 hover:bg-zinc-800/50 active:scale-95"
        >
          <div className="flex flex-col items-center text-center gap-4">
            <div className="p-4 bg-blue-500/10 rounded-full text-blue-500 group-hover:bg-blue-500 group-hover:text-white transition-colors">
              <Camera size={32} />
            </div>
            <div>
              <h2 className="text-xl font-bold text-white mb-1">จัดการรูปภาพ</h2>
              <p className="text-zinc-500 text-sm">ตรวจสอบและอนุมัติรูปถ่ายภารกิจ</p>
            </div>
            <div className="mt-2 text-blue-500 opacity-0 group-hover:opacity-100 transition-opacity flex items-center text-xs font-medium">
              เข้าสู่ระบบจัดการ <ChevronRight size={14} />
            </div>
          </div>
        </Link>

        {/* ปุ่มจัดการภารกิจ (Quests) */}
        <Link 
          href="/gm/quests"
          className="group relative bg-zinc-900 border border-zinc-800 p-8 rounded-2xl transition-all hover:border-green-500/50 hover:bg-zinc-800/50 active:scale-95"
        >
          <div className="flex flex-col items-center text-center gap-4">
            <div className="p-4 bg-green-500/10 rounded-full text-green-500 group-hover:bg-green-500 group-hover:text-white transition-colors">
              <ScrollText size={32} />
            </div>
            <div>
              <h2 className="text-xl font-bold text-white mb-1">จัดการภารกิจ</h2>
              <p className="text-zinc-500 text-sm">เพิ่มภารกิจและคะแนน</p>
            </div>
            <div className="mt-2 text-green-500 opacity-0 group-hover:opacity-100 transition-opacity flex items-center text-xs font-medium">
              เข้าสู่ระบบจัดการ <ChevronRight size={14} />
            </div>
          </div>
        </Link>

      



      </div>
      
    

      {/* ปุ่มกลับหน้าหลัก */}
      <div className="mt-12">
        <Link href="/" className="text-zinc-600 hover:text-zinc-400 text-sm transition-colors">
          ← กลับหน้าหลัก
        </Link>
      </div>
    </div>
  );
}