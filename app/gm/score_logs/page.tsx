import { createClient } from "@/lib/supabase/server";

export default async function ScoreLogsPage() {
  const supabase = await createClient();
  
  // 🎯 ดึงข้อมูลจากตาราง score_logs พร้อม Join ตาราง photo เพื่อเอา photo_url
  const { data: logs } = await supabase
    .from("score_logs")
    .select(`
      score_id, 
      user_id, 
      gm_id, 
      quests_id, 
      photo_id, 
      created_at,
      photo (
        photo_url,
        description,
        guild_users
      )
    `)
    .order("score_id", { ascending: false });

  if (!logs) return <div className="text-white p-10 text-center">ไม่พบข้อมูลบันทึกในระบบ</div>;

  const formatThaiDate = (dateString: string | null) => {
    if (!dateString) return "ไม่ได้กำหนด";
    return new Date(dateString).toLocaleDateString('th-TH', {
      day: '2-digit',
      month: 'short',
      year: '2-digit',
      hour: '2-digit',
      minute: '2-digit'
    }) + " น.";
  };

  return (
    <div className="p-8 bg-black min-h-screen text-white">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-2xl font-bold text-white mb-8 flex items-center gap-3">
          <span className="w-2 h-8 bg-green-600 rounded-full"></span>
          บันทึกประวัติภารกิจ (Score Logs)
        </h1>

        <div className="grid gap-6">
          {logs.map((log: any) => (
            <div key={log.score_id} className="bg-zinc-900/50 rounded-2xl border border-zinc-800 overflow-hidden flex flex-col md:flex-row">
              {/* ส่วนแสดงรูปภาพ */}
              <div className="w-full md:w-48 h-48 bg-zinc-800 shrink-0">
                {log.photo?.photo_url ? (
                  <img 
                    src={log.photo.photo_url} 
                    alt="Quest Evidence" 
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-zinc-600 text-xs text-center p-4">
                    ไม่มีรูปถ่าย<br/>หลักฐาน
                  </div>
                )}
              </div>

              {/* ส่วนข้อมูลรายละเอียด */}
              <div className="p-6 flex-1 flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center gap-3">
                      <span className="w-2.5 h-2.5 rounded-full bg-blue-500 shadow-[0_0_8px_rgba(59,130,246,0.6)]"></span>
                      <h3 className="text-white font-mono font-bold text-lg">LOG ID: {log.score_id}</h3>
                    </div>
                    <div className="px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest bg-zinc-800 text-zinc-400 border border-zinc-700">
                      Verified
                    </div>
                  </div>
                  
                  {log.photo?.description && (
                    <p className="text-zinc-300 text-sm mb-4 bg-zinc-800/50 p-3 rounded-lg border border-zinc-700/50">
                      {log.photo.description}
                    </p>
                  )}

                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs">
                    <div>
                      <span className="text-zinc-500 block mb-1 uppercase tracking-tighter">User ID</span>
                      <span className="text-zinc-200 font-semibold">{log.user_id}</span>
                    </div>
                    <div>
                      <span className="text-zinc-500 block mb-1 uppercase tracking-tighter">GM ID</span>
                      <span className="text-zinc-200 font-semibold">{log.gm_id}</span>
                    </div>
                    <div>
                      <span className="text-zinc-500 block mb-1 uppercase tracking-tighter">Quest ID</span>
                      <span className="text-zinc-200 font-semibold">{log.quests_id || "-"}</span>
                    </div>
                    <div>
                      <span className="text-zinc-500 block mb-1 uppercase tracking-tighter">Guild</span>
                      <span className="text-zinc-200 font-semibold">{log.photo?.guild_users || "-"}</span>
                    </div>
                  </div>
                </div>
                
                <div className="mt-6 pt-4 border-t border-zinc-800/50 flex justify-between items-end">
                  <div>
                    <span className="text-zinc-500 text-[10px] block mb-1 uppercase tracking-widest">บันทึกเมื่อ</span>
                    <span className="text-zinc-400 text-xs">{formatThaiDate(log.created_at)}</span>
                  </div>
                  <span className="text-[10px] text-zinc-600 font-mono">PID: {log.photo_id || "N/A"}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}