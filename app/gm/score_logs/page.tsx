import { createClient } from "@/lib/supabase/server";
import Link from "next/link";
import { ChevronLeft } from "lucide-react";
import UndoButton from "@/components/UndoButton";

export default async function ScoreLogsPage() {
  const supabase = await createClient();

  // 🎯 ดึงข้อมูลจากตาราง score_logs พร้อม Join ตารางที่เกี่ยวข้อง
  const { data: logs } = await supabase
    .from("score_logs")
    .select(
      `
      score_id, 
      user_id, 
      gm_name, 
      quests_id, 
      photo_id, 
      created_at,
      users (
        student_fullname
      ),
      photo (
        photo_url,
        description,
        guild_users
      )
    `,
    )
    .order("score_id", { ascending: false });

  if (!logs)
    return (
      <div className="text-white p-10 text-center">ไม่พบข้อมูลบันทึกในระบบ</div>
    );

  const formatThaiDate = (dateString: string | null) => {
    if (!dateString) return "ไม่ได้กำหนด";
    return (
      new Date(dateString).toLocaleDateString("th-TH", {
        day: "2-digit",
        month: "short",
        year: "2-digit",
        hour: "2-digit",
        minute: "2-digit",
      }) + " น."
    );
  };

  return (
    <div className="p-8 bg-[#050505] min-h-screen text-white">
      <div className="max-w-5xl mx-auto">
        <h1 className="text-[30px] font-black font-thai text-purple-500 mb-10 flex items-center gap-4 uppercase tracking-tighter">
          <span className="w-2 h-8 bg-white  rounded-full"></span>
          ประวัติการรับคะแนน
        </h1>

        <Link
          href="/gm"
          className="flex items-center gap-2 text-white  transition-colors mb-6 w-fit text-sm font-thai group"
        >
          <div className="p-2 bg-purple-500 border-[2px] text-white border-black rounded-full shadow-sm group-hover:shadow-md transition-all">
            <ChevronLeft size={16} />
          </div>
          กลับสู่หน้าหลัก
        </Link>

        <div className="grid gap-8">
          {logs.map((log: any) => (
            <div
              key={log.score_id}
              className="bg-[#FDF9F2] rounded-[2.5rem] border border-zinc-800/50 overflow-hidden flex flex-col md:flex-row hover:border-zinc-700 transition-all group"
            >
              {/* ส่วนแสดงรูปภาพ */}
              <div className="w-full md:w-64 h-64 md:h-auto bg-zinc-950 shrink-0 relative">
                {log.photo?.photo_url ? (
                  <img
                    src={log.photo.photo_url}
                    alt="Quest Evidence"
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-zinc-700 text-xs text-center p-4">
                    NO IMAGE
                    <br />
                    EVIDENCE
                  </div>
                )}
                <div className="absolute top-4 left-4">
                  <div className="px-3 py-1 bg-black/60 backdrop-blur-md border border-white/10 rounded-full text-[10px] font-black uppercase tracking-widest text-white">
                    Log #{log.score_id}
                  </div>
                </div>
              </div>

              {/* ส่วนข้อมูลรายละเอียด */}
              <div className="p-8 flex-1 flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between mb-6">
                    <div>
                      <h3 className="text-purple-500 font-black font-thai text-2xl tracking-tight mb-1">
                        {log.users?.student_fullname || "ไม่ทราบชื่อนักเรียน"}
                      </h3>
                      <div className="flex items-center gap-2">
                        <span className="px-2 py-0.5 rounded bg-zinc-800 text-white text-[10px] font-thai uppercase tracking-widest border border-zinc-700">
                          {log.photo?.guild_users || "ไม่มีกิลด์"}
                        </span>
                      </div>
                    </div>
                    <div className="bg-green-500/10 text-green-500 border font-thai border-green-500/20 px-4 py-1 rounded-full text-[10px] font-black uppercase tracking-widest">
                      Verified
                    </div>
                  </div>

                  {log.photo?.description && (
                    <div className="mb-6">
                      <span className="text-[10px] font-bold text-zinc-600 uppercase tracking-widest block mb-2">
                        คำอธิบาย
                      </span>
                      <p className="text-black text-sm font-jersey leading-relaxed">
                        "{log.photo.description}"
                      </p>
                    </div>
                  )}

                  <div className="grid grid-cols-2 gap-6 bg-black/20 p-5 rounded-2xl border border-zinc-800/30">
                    <div>
                      <span className="text-zinc-600 block mb-1 text-[10px] font-thai uppercase tracking-widest">
                        Given By (GM)
                      </span>
                      <span className="text-purple-500 font-thai text-sm">
                        {log.gm_name || "ไม่ระบุ"}
                      </span>
                    </div>
                    <div>
                      <span className="text-zinc-600 block mb-1 text-[10px] font-thai uppercase tracking-widest">
                        Quest ID
                      </span>
                      <span className="text-purple-500 font-thai text-sm">
                        #{log.quests_id || "-"}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="mt-8 pt-4 border-t border-zinc-800/50 flex justify-between items-center">
                  <div className="flex items-center gap-2 text-zinc-500">
                    <span className="text-[10px] font-thai uppercase tracking-widest">
                      ช่วงเวลาที่ส่ง:
                    </span>
                    <span className="text-xs font-thai">
                      {formatThaiDate(log.created_at)}
                    </span>
                  </div>

                  {/* 🗑️ ปุ่มยกเลิกและลบรายการ */}
                  <UndoButton 
                    scoreId={log.score_id} 
                    userId={log.user_id} 
                    questsId={log.quests_id} 
                    photoId={log.photo_id} 
                  />
          
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
