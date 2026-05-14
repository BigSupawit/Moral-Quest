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
    return <p className="text-red-400">ไม่สามารถดึงข้อมูลภารกิจได้</p>;
  }

  if (!quests || quests.length === 0) {
    return (
      <div
        className="text-black text-center  py-20 bg-white w-1/2  
        rounded-xl border-[2px] border-black font-daruma"
      >
        COOMING SOON ...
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
          expiresAt.getTime() - new Date().getTime() < 24 * 60 * 60 * 1000;

        return (
          <div
            key={quest.id || index}
            className="group relative bg-white border-[2px] border-black p-8 rounded-[1rem] 
            overflow-hidden transition-all  shadow-2xl "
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
                <div className="p-3 bg-black rounded-2xl text-blue-500 mb-4 "></div>
                <span
                  className={`px-4 py-1.5 text-[10px] font-black uppercase tracking-widest rounded-full border ${
                    quest.type === "daily"
                      ? "bg-black text-white border-black shadow-[0_0_10px_-3px_rgba(16,185,129,0.3)] font-thai"
                      : "animate-rainbow shadow-lg shadow-indigo-500/20 font-thai"
                  }`}
                >
                  {quest.type === "daily" ? "Daily Quest" : "Special Quest"}
                </span>
              </div>

              {/* group-hover:text-blue-400: ชื่อภารกิจจะเปลี่ยนเป็นสีฟ้าเวลาเราชี้ที่ตัวการ์ดแม่ */}
              <h3 className="text-[30px] font-black text-[#54A1FC] mb-3  font-thai">
                {quest.title}
              </h3>

              <p className="text-black text-[15px] mb-8 font-jersey leading-relaxed line-clamp-none">
                {quest.description}
              </p>

              <div className="flex items-center gap-4 mb-8">
                {/* rounded-xl: ทำมุมกล่องให้มนพอประมาณ (น้อยกว่าการ์ดหลัก) */}
                <div className="flex items-center gap-2 px-3 py-1.5 bg-white rounded-xl border-[2px] border-black">
                  <Clock
                    size={14}
                    className={
                      isUrgent ? "text-[#DB1A1A] animate-pulse" : "text-black"
                    }
                  />
                  <span
                    className={`text-[11px] font-bold ${isUrgent ? "text-red-400" : "text-black"}`}
                  >
                    {formatThaiDate(quest.expires_at)}
                  </span>
                </div>
                <div className="flex items-center gap-2 px-3 py-1.5 bg-white rounded-xl border-[2px] border-zinc-800">
                  <Trophy size={14} className="text-black" />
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
    <main className="min-h-screen bg-[#F0F0F0] text-white flex flex-col items-center p-6 md:p-12 font-sans overflow-hidden">
      {/* 
        📝 อธิบาย Tailwind (โครงสร้างหน้าหลัก):
        - min-h-screen: บังคับความสูงขั้นต่ำเท่าหน้าจอ 100vh
        - flex flex-col items-center: จัดเรียงแนวตั้งและให้อยู่กึ่งกลาง
        - overflow-hidden: ป้องกันภาพล้นออกนอกจอ (Scrollbar แนวนอน)
      */}
      {/* Decorative Background */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full h-[500px] bg-blue-600/5 blur-[120px] pointer-events-none"></div>

      {/* 🧭 Header & Nav */}
      {/* 
        📝 อธิบาย Tailwind (Navbar):
        - max-w-6xl: จำกัดความกว้างไม่ให้แผ่กว้างเกินไปในจอใหญ่
        - justify-between: แยกโลโก้ไปซ้าย แยกปุ่มไปขวา
        - z-10: ยกเลเยอร์ให้ลอยอยู่เหนือเอฟเฟกต์พื้นหลัง
      */}
      <nav
        className="w-full max-w-7xl mx-auto flex justify-between items-center px-8 py-4 mb-16 relative z-10 
      bg-[#FFFFFF] rounded-3xl shadow-sm"
      >
        <Link href="/" className="flex items-center gap-2 font-daruma text-[40px]  
        hover:text-[#54A1FC] tracking-tighter text-[#FFA5DA]">
          MORAL QUEST
        </Link>
        <Link
          href={!isLoggedIn ? "/login" : userRole === "gm" ? "/gm" : "/user"}
          className="px-6 py-2 bg-[#54A1FC] border-2 border-black text-white rounded-[3px] 
          inline-flex items-center justify-center hover:border-black  hover:bg-[#FFA5DA] transition-all text-[15px] 
          shadow-[0.15rem_0.15rem_#121212] active:translate-x-[0.2rem] 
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
      <div className="max-w-3xl text-center mb-12 relative z-10">
        <h1 className="text-5xl md:text-7xl text-[#081A2E] mb-6 leading-tight tracking-tighter font-thai">
          ยินดีต้อนรับสู่ <br />
          <span className="text-[#FFA5DA] font-daruma">MORAL </span>
          <span className="text-[#54A1FC] font-daruma">QUEST</span>
        </h1>
        <p className="text-[#081A2E] text-lg md:text-xl font-medium max-w-xl mx-auto leading-relaxed font-thai">
          by Mettawittaya School
          <br /> สามารถดูภารกิจได้ที่หน้านี้
        </p>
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
        <p className="font-chivo text-zinc-400 text-[6px] italic">
          VERSION 0.1.0
        </p>
        <div
          className="text-zinc-400 text-[5px] font-black uppercase tracking-[0.5em] opacity-50 
          hover:opacity-100 transition-opacity duration-500 font-chivo"
        >
          Moral Quest Project &copy; 2026
        </div>
      </footer>
    </main>
  );
}
