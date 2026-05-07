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
      <div className="text-zinc-500 text-center py-20 bg-zinc-900/20 w-full rounded-3xl border border-zinc-900 border-dashed">
        ยังไม่มีภารกิจที่เปิดให้ทำในขณะนี้
      </div>
    );
  }

  const formatThaiDate = (dateString: string | null) => {
    if (!dateString) return "เปิดตลอดเวลา";
    const date = new Date(dateString);
    return date.toLocaleDateString('th-TH', {
      day: 'numeric',
      month: 'short',
    }) + " " + date.toLocaleTimeString('th-TH', { hour: '2-digit', minute: '2-digit' }) + " น.";
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-8 w-full max-w-6xl mt-8">
      {quests.map((quest, index) => {
        const expiresAt = quest.expires_at ? new Date(quest.expires_at) : null;
        const isUrgent = expiresAt && (expiresAt.getTime() - new Date().getTime() < 24 * 60 * 60 * 1000);

        return (
          <div
            key={quest.id || index}
            className="group relative bg-zinc-900/40 border border-zinc-800 p-8 rounded-[2.5rem] overflow-hidden transition-all hover:border-blue-500/50 hover:bg-zinc-900/60 shadow-2xl"
          >
            {/* Background Glow Effect */}
            <div className="absolute -right-20 -top-20 w-40 h-40 bg-blue-600/10 blur-[80px] group-hover:bg-blue-600/20 transition-all"></div>

            <div className="relative z-10">
              <div className="flex justify-between items-start mb-4">
                <div className="p-3 bg-blue-600/10 rounded-2xl text-blue-500 mb-4 group-hover:bg-blue-600 group-hover:text-white transition-all duration-500">
                  <Sparkles size={24} />
                </div>
                <span className={`px-4 py-1.5 text-[10px] font-black uppercase tracking-widest rounded-full border ${
                  quest.type === "daily" 
                  ? "bg-emerald-500/10 text-emerald-500 border-emerald-500/20 shadow-[0_0_10px_-3px_rgba(16,185,129,0.3)]" 
                  : "animate-rainbow shadow-lg shadow-indigo-500/20"
                }`}>
                  {quest.type === "daily" ? "Daily Quest" : "Special Quest"}
                </span>
              </div>

              <h3 className="text-2xl font-black text-white mb-2 group-hover:text-blue-400 transition-colors">
                {quest.title}
              </h3>
              
              <p className="text-zinc-500 text-sm mb-8 leading-relaxed line-clamp-2 h-[40px]">
                {quest.description}
              </p>

              <div className="flex items-center gap-4 mb-8">
                <div className="flex items-center gap-2 px-3 py-1.5 bg-black/40 rounded-xl border border-zinc-800">
                  <Clock size={14} className={isUrgent ? "text-red-500 animate-pulse" : "text-zinc-500"} />
                  <span className={`text-[11px] font-bold ${isUrgent ? "text-red-400" : "text-zinc-400"}`}>
                    {formatThaiDate(quest.expires_at)}
                  </span>
                </div>
                <div className="flex items-center gap-2 px-3 py-1.5 bg-black/40 rounded-xl border border-zinc-800">
                  <Trophy size={14} className="text-yellow-500" />
                  <span className="text-[11px] font-bold text-yellow-500">+{quest.base_points} Points</span>
                </div>
              </div>

              {/* เฉพาะนักเรียนเท่านั้นที่จะเห็นปุ่มส่งหลักฐาน GM จะไม่เห็นปุ่มนี้ในหน้าแรก */}
              {userRole === "user" && (
                <div className="pt-6 border-t border-zinc-800/50">
                  <Link
                    href="/user" 
                    className="flex items-center justify-center gap-2 w-full bg-blue-600 text-white py-4 rounded-2xl font-black text-sm uppercase tracking-widest hover:bg-blue-500 hover:shadow-[0_0_20px_-5px_rgba(37,99,235,0.5)] transition-all active:scale-[0.98]"
                  >
                    <Camera size={18} /> ส่งหลักฐานภารกิจ
                  </Link>
                </div>
              )}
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
    <main className="min-h-screen bg-[#050505] text-white flex flex-col items-center p-6 md:p-12 font-sans overflow-hidden">
      {/* Decorative Background */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full h-[500px] bg-blue-600/5 blur-[120px] pointer-events-none"></div>

      {/* 🧭 Header & Nav */}
      <nav className="w-full max-w-6xl flex justify-between items-center mb-16 relative z-10">
        <div className="flex items-center gap-2 font-black text-xl italic tracking-tighter text-blue-500">
           <Sparkles /> MORAL QUEST
        </div>
        <Link
          href={!isLoggedIn ? "/login" : (userRole === "gm" ? "/gm" : "/user")}
          className="px-6 py-2 bg-zinc-900 border border-zinc-800 text-white rounded-full font-bold hover:border-blue-500/50 transition-all text-sm shadow-xl"
        >
          {!isLoggedIn ? "เข้าสู่ระบบ" : (userRole === "gm" ? "แดชบอร์ด GM" : "แดชบอร์ดของฉัน")}
        </Link>
      </nav>

      {/* 🎯 Hero Section */}
      <div className="max-w-3xl text-center mb-12 relative z-10">
        <div className="inline-flex items-center gap-2 px-3 py-1 bg-blue-500/10 border border-blue-500/20 rounded-full text-[10px] font-black text-blue-500 uppercase tracking-[0.2em] mb-6">
          <span className="w-2 h-2 bg-blue-500 rounded-full animate-pulse"></span>
          Open Quests Available
        </div>
        <h1 className="text-5xl md:text-7xl font-black mb-6 leading-tight tracking-tighter">
          สำรวจภารกิจ <br /> 
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-indigo-600">
             แห่งความดี
          </span>
        </h1>
        <p className="text-zinc-500 text-lg md:text-xl font-medium max-w-xl mx-auto leading-relaxed">
          เลือกทำภารกิจที่คุณสนใจ และส่งหลักฐานเพื่อสะสมแต้มความดี <br />
          ก้าวสู่การเป็นยอดผู้กล้าใน Moral Quest!
        </p>
      </div>

      {/* 🏆 Quest Grid */}
      <Suspense fallback={
        <div className="flex flex-col items-center gap-4 mt-20">
          <div className="w-12 h-12 border-4 border-blue-500/20 border-t-blue-500 rounded-full animate-spin"></div>
          <p className="text-zinc-500 font-bold animate-pulse uppercase tracking-widest text-xs">กำลังเรียกข้อมูลภารกิจ...</p>
        </div>
      }>
        <QuestList />
      </Suspense>

      <footer className="mt-32 text-zinc-700 text-[10px] font-black uppercase tracking-[0.3em]">
        Moral Quest Project &copy; 2026
      </footer>
    </main>
  );
}
