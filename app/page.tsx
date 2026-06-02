import { createClient } from "@/lib/supabase/server";
import { Suspense } from "react";
import Link from "next/link";
import { cookies } from "next/headers";
import { decrypt } from "@/lib/session";
import RealtimeQuestList from "@/components/RealtimeQuestList";

async function QuestList() {
  const supabase = await createClient();
  const { data: quests, error } = await supabase
    .from("quests")
    .select("*")
    .eq("is_active", true)
    .order("created_at", { ascending: false });

  if (error) {
    return (
      <p className="text-red-400 mt-10">ขาดการเชื่อมต่อกับฐานข้อมูลภารกิจได้</p>
    );
  }

  return <RealtimeQuestList initialQuests={quests || []} />;
}

export default async function Page() {
  const cookieStore = await cookies();
  const mqSessionCookie = cookieStore.get("mq-session-v2");

  let userRole = null;
  if (mqSessionCookie) {
    const session = await decrypt(mqSessionCookie.value);
    userRole = session?.role;
  }

  const isLoggedIn = !!userRole;

  return (
    <main
      className="min-h-screen bg-graph-paper text-white flex flex-col items-center 
    p-4 md:p-12 font-sans overflow-x-hidden relative"
    >
      <div className="absolute inset-0 bg-white/40 pointer-events-none"></div>

      <nav
        className="w-full max-w-4xl mx-auto flex justify-between items-center px-10 py-3 mb-16 relative z-10 
          bg-gradient-to-b from-white to-zinc-50/80 backdrop-blur-md 
          rounded-2xl overflow-hidden transition-all border-2 border-black
          shadow-[0.2rem_0.2rem_#121212]"
      >
        <Link
          href="/"
          className="flex items-center gap-2 font-daruma text-[35px] tracking-tighter text-black font-black"
        >
          MORAL QUEST
        </Link>
        <Link
          href={!isLoggedIn ? "/login" : userRole === "admin" ? "/admin" : userRole === "gm" ? "/gm" : "/user"}
          className="px-6 py-2 bg-[#FF88BA] border-2 border-black text-white rounded-[4px] 
          inline-flex items-center justify-center hover:border-black transition-all text-[15px] 
          shadow-[0.15rem_0.15rem_#121212] active:translate-x-[0.1rem] 
          active:translate-y-[0.2rem] active:shadow-none"
        >
          {!isLoggedIn ? (
            <span className="font-thai">LOGIN</span>
          ) : (
            <span className="font-thai text-[20px] leading-none py-1">
              {userRole === "admin" ? "แดชบอร์ด Admin" : userRole === "gm" ? "แดชบอร์ด GM" : "ดูคะแนน"}
            </span>
          )}
        </Link>
      </nav>

      <nav className="w-full max-w-3xl mx-auto px-2 py-1 relative z-10"></nav>
      <div className="text-black text-xl md:text-xl font-medium max-w-xl mx-auto leading-relaxed font-daruma text-center">
        METTAWITTAYA SCHOOL
        <div className="mt-2 text-black font-thai">สามารถดูภารกิจได้ที่หน้านี้</div>
      </div>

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
        <div className="text-black text-[5px] font-black uppercase font-chivo">
          Moral Quest Project &copy; 2026 VERSION 0.1.0
        </div>
      </footer>
    </main>
  );
}
