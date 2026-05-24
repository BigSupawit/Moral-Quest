import { createClient } from "@/lib/supabase/server";
import { Suspense } from "react";
import Link from "next/link";
import { cookies } from "next/headers";
import { Sparkles, Camera, Clock, Trophy } from "lucide-react";
import { decrypt } from "@/lib/session";


// 1. ส่วนดึงข้อมูล (Helper Component)
async function QuestList() {
  const supabase = await createClient();
  const cookieStore = await cookies();
  const mqSessionCookie = cookieStore.get("mq-session-v2");

  // ตรวจสอบว่า Login หรือยัง และเป็น Role อะไร
  let userRole = null;
  if (mqSessionCookie) {
    const session = await decrypt(mqSessionCookie.value);
    userRole = session?.role;
  }

  const { data: quests, error } = await supabase
    .from("quests")
    .select("*")
    .eq("is_active", true)
    .order("created_at", { ascending: false });

  if (error) {
    return <p className="text-red-400 mt-10">ขาดการเชื่อมต่อกับฐานข้อมูลภารกิจได้</p>;
  }

  if (!quests || quests.length === 0) {
    return (
      <div
        className="text-black text-center py-20 bg-white/90 w-full max-w-md 
        rounded-xl border-[2px] border-black font-daruma backdrop-blur-sm"
      >
        COMING SOON ...
      </div>
    );
  }


  const formatThaiDate = (dateString: string | null) => {
    if (!dateString) return "เปิดตลอดเวลา";
    const date = new Date(dateString);
    return (
      date.toLocaleDateString("th-TH", {
        day: "numeric",
        month: "short",
      }) +
      " " +
      date.toLocaleTimeString("th-TH", { hour: "2-digit", minute: "2-digit" }) +
      " น."
    );
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-2xl mx-auto mt-8">
      {/* 
        📝 อธิบาย Tailwind (ส่วนตารางภารกิจ):
        - grid: ใช้ CSS Grid ในการจัดวางกล่อง
        - grid-cols-1 md:grid-cols-2: มือถือแสดง 1 คอลัมน์, จอใหญ่ (md) แสดง 2 คอลัมน์คู่กัน
        - gap-8: ระยะห่างระหว่างกล่องภารกิจ
      */}
      {quests.map((quest, index) => {
        const expiresAt = quest.expires_at ? new Date(quest.expires_at) : null;
        const isUrgent =
          expiresAt &&
          expiresAt.getTime() - new Date().getTime() < 30 * 60 * 1000;

        return (
          <div
            key={quest.id || index}
            className="group relative bg-white/30 backdrop-blur-md border border-white/50 p-8 
                rounded-[1.25rem] overflow-hidden transition-all shadow-lg"
          >
            {/* 
              📝 อธิบาย Tailwind (การตกแต่งการ์ด):
              - group: คีย์เวิร์ดบอกว่าตัวนี้คือ 'แม่' เอาไว้สั่งให้ 'ลูก' (เช่น Glow) เปลี่ยนสีตามตอน Hover
              - bg-zinc-900/40: สีเทาเข้มโปร่งใส 40% (ดูเหมือนกระจก)
              - hover:border-blue-500/50: เมื่อเอาเมาส์ชี้ ขอบจะกลายเป็นสีฟ้า
              - transition-all: ให้การเปลี่ยนสีนุ่มนวล ไม่กระตุก
            */}

            {/* Background Glow Effect */}

            <div className="relative z-10">
              <div className="flex justify-between items-start mb-4">
                <span
                  className={`px-4 py-1.5 text-[10px] font-black uppercase tracking-widest rounded-full border ${
                    quest.type === "daily"
                      ? "bg-white/40 text-[#1a3a14] border border-white/60 backdrop-blur-sm font-thai"
                      : "bg-white/40 text-[#7c1a1a] border border-white/60 backdrop-blur-sm animate-rainbow font-thai"
                  }`}
                >
                  {quest.type === "daily" ? "Daily Quest 🌤️" : "Special Quest 🌈"}
                </span>
              </div>

              {/* group-hover:text-blue-400: ชื่อภารกิจจะเปลี่ยนเป็นสีฟ้าเวลาเราชี้ที่ตัวการ์ดแม่ */}
              <h3 className="text-[30px] font-black text-[#000080] mb-3  font-thai">
                {quest.title}
              </h3>

              <p className="text-black text-[15px] mb-8 font-jersey leading-relaxed line-clamp-none">
                {quest.description}
              </p>

              <div className="flex items-center gap-4 mb-8">
                {/* rounded-xl: ทำมุมกล่องให้มนพอประมาณ (น้อยกว่าการ์ดหลัก) */}
                <div className="flex items-center gap-2 px-3 py-1.5 bg-white/40 backdrop-blur-sm 
                      rounded-xl border border-white/60">
                  ⏰
                  <span
                    className={`text-[11px] font-bold ${isUrgent ? "text-red-400" : "text-black"}`}
                  >   
                    {formatThaiDate(quest.expires_at)}
                  </span>
                </div>
                <div className="flex items-center gap-2 px-3 py-1.5 bg-white/40 backdrop-blur-sm 
                      rounded-xl border border-white/60">
                  🏆
                  <span className="text-[11px] font-bold text-black">
                    +{quest.base_points} Points
                  </span>
                </div>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}

export default async function Page() {
  const cookieStore = await cookies();
  const mqSessionCookie = cookieStore.get("mq-session-v2");

  // ตรวจสอบ Role เพื่อทำระบบนำทาง
  let userRole = null;
  if (mqSessionCookie) {
    const session = await decrypt(mqSessionCookie.value);
    userRole = session?.role;
  }

  const isLoggedIn = !!userRole;

  return (
    <main className="min-h-screen bg-[url('/photo-1.jpg')] bg-cover bg-center bg-no-repeat text-white flex flex-col items-center 
    p-4 md:p-12 font-sans overflow-x-hidden relative">
      {/* 🌑 Background Overlay for better readability */}
      <div className="absolute inset-0 bg-black/5 pointer-events-none"></div>
      {/* 
        📝 อธิบาย Tailwind (โครงสร้างหน้าหลัก):
        - min-h-screen: บังคับความสูงขั้นต่ำเท่าหน้าจอ 100vh
        - flex flex-col items-center: จัดเรียงแนวตั้งและให้อยู่กึ่งกลาง
        - overflow-hidden: ป้องกันภาพล้นออกนอกจอ (Scrollbar แนวนอน)
      */}
        
    

      {/* 🧭 Header & Nav */}
      {/* 
        📝 อธิบาย Tailwind (Navbar):
        - max-w-6xl: จำกัดความกว้างไม่ให้แผ่กว้างเกินไปในจอใหญ่
        - justify-between: แยกโลโก้ไปซ้าย แยกปุ่มไปขวา
        - z-10: ยกเลเยอร์ให้ลอยอยู่เหนือเอฟเฟกต์พื้นหลัง
      */}
      <nav
        className="w-full max-w-4xl mx-auto flex justify-between items-center px-8 py-4 mb-16 relative z-10 bg-white/30 backdrop-blur-md border border-white/50 p-8 
          rounded-[1.25rem] overflow-hidden transition-all shadow-lg"
      >
        <Link href="/" className="flex items-center gap-2 font-daruma text-[40px]  
         tracking-tighter text-[#000080] font-black">
          QUEST BOARD
        </Link>
        <Link
          href={!isLoggedIn ? "/login" : userRole === "gm" ? "/gm" : "/user"}
          className="px-6 py-2 bg-[#FF0000] border-2 border-black text-white rounded-[4px] 
          inline-flex items-center justify-center hover:border-black transition-all text-[15px] 
          shadow-[0.15rem_0.15rem_#121212] active:translate-x-[0.1rem] 
          active:translate-y-[0.2rem] active:shadow-none"
        >
          {!isLoggedIn ? (
            <span className="font-thai">LOGIN</span> // อังกฤษใช้ Jersey
          ) : (
            <span className="font-thai text-[20px] leading-none py-1">
              {userRole === "gm" ? "แดชบอร์ด GM" : "ดูคะแนน"}
            </span> // ไทยใช้ IBM Plex และปรับขนาดลดลงเล็กน้อยเพื่อให้ดูสมดุล
          )}
        </Link>
      </nav>

      {/* 🎯 Hero Section */}
      {/* 
        📝 อธิบาย Tailwind (ข้อความพาดหัว):
        - bg-clip-text text-transparent: เทคนิคทำตัวหนังสือสี Gradient (ไล่สี)
        - bg-gradient-to-r: ไล่สีจากซ้ายไปขวา
        - tracking-tighter: บีบตัวอักษรให้ชิดกัน (ดูเป็นสไตล์ Gaming/Modern)
      */}
      <nav
        className="w-full max-w-3xl mx-auto px-2 py-1 mb-2 relative z-10" 
      >
      <div className="max-w-3xl text-center mb-1 relative z-10">
        <h1 className="text-3xl md:text-5xl lg:text-7xl text-[#000080] mb-2 leading-tight tracking-tighter font-thai">
          Welcome to <br />
          <span className="text-[#FF0000] text-[50px] md:text-[80px] font-daruma">MORAL QUEST</span>
        </h1>
      </div>
      </nav>
      <div className="text-[#081A2E] text-lg md:text-xl font-medium max-w-xl mx-auto leading-relaxed font-thai text-center">
        by Mettawittaya School
        <div className="mt-2 text-black">
          สามารถดูภารกิจได้ที่หน้านี้
        </div>
      </div>
      {/* 🏆 Quest Grid */}
      <Suspense
        fallback={
          <div className="flex flex-col items-center gap-4 mt-20">
            <div className="w-12 h-12 border-4 border-blue-500/20 border-t-blue-500 rounded-full animate-spin"></div>
            <p className="text-zinc-500 font-bold animate-pulse uppercase tracking-widest text-xs font-thai">
              กำลังเรียกข้อมูลภารกิจ ...
            </p>
          </div>
        }
      >
        <QuestList />
      </Suspense>

      <footer className="mt-40 pb-5 flex flex-col items-center gap-5">
        <div
          className="text-black text-[5px] font-black uppercase
          font-chivo"
        >
          Moral Quest Project &copy; 2026 VERSION 0.1.0
        </div>
      </footer>
    </main>
  );
}
