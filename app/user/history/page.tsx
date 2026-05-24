import { createClient } from "@/lib/supabase/server";
import { cookies } from "next/headers";
import { decrypt } from "@/lib/session";
import { redirect } from "next/navigation";
import { ArrowLeft, Clock, Star, Shield, Image as ImageIcon, Download } from "lucide-react";
import Link from "next/link";

/**
 * 📜 หน้าประวัติความดีส่วนตัวของนักเรียน
 * บันทึกการทำงาน:
 * 1. ตรวจสอบสิทธิ์และดึง ID ของนักเรียนจาก Session Cookie (JWT)
 * 2. ดึงข้อมูลจากตาราง 'score_logs' โดยกรองเฉพาะของนักเรียนคนนั้น
 * 3. ทำการ Join กับตาราง 'photo' และ 'quests' เพื่อแสดงรายละเอียดที่ครบถ้วน
 */
export default async function MyHistoryPage() {
  const cookieStore = await cookies();
  const mqSession = cookieStore.get("mq-session-v2");

  // 🛡️ 1. ตรวจสอบความปลอดภัย: ต้องล็อกอินก่อนถึงจะเห็นประวัติตัวเองได้
  if (!mqSession) {
    redirect("/login");
  }

  const session = await decrypt(mqSession.value);
  if (!session || session.role !== "user") {
    redirect("/login");
  }

  const userId = session.id;
  const supabase = await createClient();

  // 🔍 2. ดึงประวัติกิจกรรมของนักเรียนคนนี้ พร้อมรายละเอียดภารกิจและรูปภาพ
  const { data: logs, error } = await supabase
    .from("score_logs")
    .select(`
      score_id,
      created_at,
      gm_name,
      quests_id,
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
    .order("created_at", { ascending: false });

  const formatThaiDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('th-TH', {
      day: '2-digit',
      month: 'long',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    }) + " น.";
  };

  return (
    <div className="min-h-screen bg-[url('/photo-12.jpg')] bg-cover bg-center bg-no-repeat text-white flex flex-col items-center 
    p-4 md:p-12 font-sans overflow-x-hidden relative">
      <div className="absolute inset-0 bg-black/5 pointer-events-none"></div>
      <div className="max-w-4xl mx-auto relative z-10">
        
        {/* 🧭 Header & Back Button */}
        <div className="flex items-center gap-4 mb-10">
          <Link href="/user" className="p-2 bg-zinc-900 border border-zinc-800 rounded-xl transition-all">
            <ArrowLeft size={20} />
          </Link>
          <div>
            <h1 className="text-3xl font-black font-daruma tracking-tight text-[#DA0037] uppercase">My Activity History</h1>
            <p className="text-black font-thai">ประวัติการสะสมแต้มของ {session.name}</p>
          </div>
        </div>

        {/* 📋 Timeline of Activities */}
        <div className="space-y-8 relative before:absolute before:inset-0 before:ml-5 before:-translate-x-px md:before:mx-auto md:before:translate-x-0 before:h-full before:w-0.5 before:bg-gradient-to-b before:from-transparent before:via-zinc-800 before:to-transparent">
          
          {logs && logs.length > 0 ? (
            logs.map((log: any) => (
              <div key={log.score_id} className="relative flex items-center justify-between md:justify-normal md:odd:flex-row-reverse group is-active">
                {/* Dot on Timeline */}
                <div className="flex items-center justify-center w-10 h-10 rounded-full border-[1px] border-black bg-black text-white shadow-xl z-10 shrink-0 md:order-1 md:group-odd:-translate-x-1/2 md:group-even:translate-x-1/2">
                   <Clock size={16} />
                </div>

                {/* Content Card */}
                <div className="w-[calc(100%-4rem)] md:w-[calc(50%-2.5rem)] bg-zinc-900/40 p-6 rounded-[2rem] border-[1px] border-black  transition-all">
                  <div className="flex flex-col gap-4">
                    
                    {/* Activity Info */}
                    <div className="flex justify-between items-start">
                      <div>
                        <span className="text-[10px] font-black text-white font-thai uppercase tracking-widest block mb-5">
                          {formatThaiDate(log.created_at)}
                        </span>
                        <h3 className="text-xl font-thai text-white tracking-tight leading-tight">
                          {log.quests?.title || `ภารกิจ #${log.quests_id}`}
                        </h3>
                      </div>
                      <div className="bg-[#DDD2] text-[#DA0037] px-3 py-1 rounded-full text-xs font-black border-[1px] border-black flex items-center gap-1">
                        <Star size={12} fill="currentColor" />
                        +{log.quests?.base_points || 0}
                      </div>
                    </div>

                    {/* Description (If any) */}
                    {log.photo?.description && (
                      <p className="text-wihte text-sm font-thai  leading-relaxed">
                        "{log.photo.description}"
                      </p>
                    )}

                    {/* Proof Image (Thumbnail) with Download Overlay */}
                    {log.photo?.photo_url && (
                       <div className="w-full h-32 rounded-2xl overflow-hidden border border-zinc-800 bg-zinc-950 mt-2 relative group/image">
                          <img src={log.photo.photo_url} alt="Proof" className="w-full h-full object-cover" />
                          
                          {/* 📥 Download Overlay - Always visible on mobile, hover on desktop */}
                          <div className="absolute inset-0 bg-black/40 md:bg-black/60 opacity-100 md:opacity-0 group-hover/image:opacity-100 transition-all flex items-center justify-center gap-3">
                             <a 
                                href={log.photo.photo_url} 
                                target="_blank" 
                                rel="noopener noreferrer"
                                download={`moral-quest-proof-${log.score_id}.jpg`}
                                className="bg-white text-black px-4 py-2 rounded-xl text-[10px] md:text-xs font-black uppercase flex items-center gap-2 hover:scale-105 active:scale-95 transition-all shadow-lg"
                             >
                                <Download size={14} />
                                <span className="hidden xs:inline">Download Photo</span>
                                <span className="xs:hidden">Download</span>
                             </a>
                          </div>
                       </div>
                    )}

                    {/* Footer Info */}
                    <div className="flex items-center justify-between pt-4 border-t border-zinc-800/50">
                      <div className="flex items-center gap-2 text-[10px] font-thai text-white uppercase">
                        <Shield size={12} className="text-[#DA0037]" />
                        Verified by: {log.gm_name}
                      </div>
                    </div>

                  </div>
                </div>
              </div>
            ))
          ) : (
            <div className="text-center py-20 bg-zinc-900/10 border-[2px] border-black rounded-[3rem]">
               <ImageIcon size={48} className="mx-auto text-zinc-800 mb-4" />
               <p className="text-black font-thai ">ยังไม่มีประวัติถูกบันทึกในขณะนี้ <br/> ออกไปทำภารกิจกันเถอะ!</p>
            </div>
          )}

        </div>

      </div>
    </div>
  );
}
