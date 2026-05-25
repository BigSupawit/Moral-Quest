import { createClient } from "@/lib/supabase/server";
import { cookies } from "next/headers";
import { decrypt } from "@/lib/session";
import { redirect } from "next/navigation";
import { ArrowLeft, Image as ImageIcon } from "lucide-react";
import Link from "next/link";
import HistoryBookWrapper from "@/components/HistoryBookWrapper";

/**
 * 📜 หน้าประวัติความดีส่วนตัวของนักเรียน (Flipping Book Edition)
 */
export default async function MyHistoryPage() {
  const cookieStore = await cookies();
  const mqSession = cookieStore.get("mq-session-v2");

  // 🛡️ 1. ตรวจสอบความปลอดภัย
  if (!mqSession) {
    redirect("/login");
  }

  const session = await decrypt(mqSession.value);
  if (!session || session.role !== "user") {
    redirect("/login");
  }

  const userId = session.id;
  const supabase = await createClient();

  // 🔍 2. ดึงข้อมูลส่วนตัว (สีสมุดและชื่อสมุด)
  const { data: userData } = await supabase
    .from("users")
    .select("book_color, book_title, book_theme, book_title_color")
    .eq("user_id", userId)
    .single();

  // 🔍 3. ดึงประวัติกิจกรรม
  const { data: logs, error } = await supabase
    .from("score_logs")
    .select(`
      score_id,
      created_at,
      gm_name,
      quests_id,
      frame_style,
      sticker_id,
      quests (
        title,
        base_points
      ),
      photo (
        photo_url,
        description
      )
    `)
    .eq("user_id", userId)
    .order("created_at", { ascending: true }); // เรียงจากเก่าไปใหม่ เพื่อให้อ่านตามลำดับเวลาในสมุด

  return (
    <div className="min-h-screen bg-[url('/photo-12.jpg')] bg-cover bg-center bg-no-repeat text-white flex flex-col items-center 
    p-4 md:p-12 font-sans overflow-x-hidden relative">
      <div className="absolute inset-0 bg-black/50 pointer-events-none"></div>
      <div className="max-w-6xl mx-auto relative z-10 w-full">
        
        {/* 🧭 Header & Back Button */}
        <div className="flex flex-col md:flex-row justify-between items-center gap-6 mb-10">
          <div className="flex items-center gap-4">
            <Link href="/user" className="p-2 bg-zinc-900 border border-zinc-800 rounded-xl transition-all hover:bg-zinc-800">
              <ArrowLeft size={20} />
            </Link>
            <div>
              <h1 className="text-3xl font-black font-daruma tracking-tight text-[#DA0037] uppercase leading-none">Moral Diary</h1>
              <p className="text-zinc-300 text-sm font-thai mt-1">บันทึกเส้นทางผู้กล้าของ {session.name}</p>
            </div>
          </div>
          
          <div className="hidden md:block bg-white/10 px-4 py-2 rounded-full border border-white/10 text-[10px] font-black uppercase tracking-widest text-white/60">
             Tip: คลิกที่ขอบหน้ากระดาษ หรือลากเพื่อเปิดหน้าถัดไป
          </div>
        </div>

        {/* 📖 Flipping Book Section */}
        <div className="w-full flex justify-center">
          {logs && logs.length > 0 ? (
             <HistoryBookWrapper 
               logs={logs} 
               studentName={session.name} 
               userId={userId}
               initialColor={userData?.book_color || "#DA0037"}
               initialTitle={userData?.book_title || "Moral Diary"}
               initialTheme={userData?.book_theme || "classic"}
               initialTitleColor={userData?.book_title_color || "#FFFFFF"}
             />
          ) : (
            <div className="max-w-md mx-auto text-center py-20 bg-zinc-900/40 border-[2px] border-black rounded-[3rem] backdrop-blur-md">
               <ImageIcon size={48} className="mx-auto text-zinc-500 mb-4" />
               <p className="text-white font-thai ">สมุดบันทึกยังว่างเปล่า <br/> ออกไปผจญภัยทำภารกิจกันเถอะ!</p>
            </div>
          )}
        </div>

      </div>
    </div>
  );
}
