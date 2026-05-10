import { createClient } from "@/lib/supabase/server";
import { Sword, Plus, Trash2, Power, ArrowLeft, Calendar } from "lucide-react";
import Link from "next/link";
import { toggleQuestStatus, deleteQuest } from "./action";

export default async function ManageQuests() {
  const supabase = await createClient();

  // ดึงรายการภารกิจทั้งหมด
  const { data: quests } = await supabase
    .from("quests")
    .select("*")
    .order("created_at", { ascending: false });

  const formatThaiDate = (dateString: string | null) => {
    if (!dateString) return "ไม่มีวันหมดอายุ";
    return new Date(dateString).toLocaleDateString('th-TH', {
      day: '2-digit',
      month: 'short',
      year: '2-digit',
    });
  };

  return (
    <div className="min-h-screen bg-[#050505] text-zinc-100 p-6 md:p-10">
      {/* 🧭 Header */}
      <div className="max-w-5xl mx-auto flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-10">
        <div className="flex items-center gap-4">
          <Link href="/admin" className="p-2 bg-zinc-900 border border-zinc-800 rounded-lg hover:bg-zinc-800 transition-all">
            <ArrowLeft size={20} />
          </Link>
          <div>
            <h1 className="text-3xl font-black tracking-tight text-white mb-1 uppercase">Quest Management</h1>
            <p className="text-zinc-500 font-medium text-sm">จัดการภารกิจความดีทั้งหมดในระบบ</p>
          </div>
        </div>
        <Link href="/gm/quests" className="px-5 py-2.5 bg-blue-600 rounded-xl text-sm font-bold shadow-lg shadow-blue-900/40 hover:bg-blue-500 transition-all flex items-center gap-2">
          <Plus size={18} /> สร้างภารกิจใหม่
        </Link>
      </div>

      <div className="max-w-5xl mx-auto space-y-4">
        {quests?.length === 0 ? (
          <div className="text-center py-20 bg-zinc-900/20 border border-zinc-800 border-dashed rounded-[2rem] text-zinc-600 italic">
            ยังไม่มีการสร้างภารกิจในระบบ
          </div>
        ) : (
          quests?.map((quest) => (
            <div key={quest.quests_id} className={`bg-zinc-900/30 border p-6 rounded-[2rem] transition-all group ${quest.is_active ? 'border-zinc-800' : 'border-red-900/30 opacity-60'}`}>
              <div className="flex flex-col md:flex-row justify-between gap-6">
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-2">
                    <span className={`px-2 py-0.5 rounded text-[10px] font-black uppercase tracking-widest border ${quest.type === 'daily' ? 'bg-blue-500/10 border-blue-500/20 text-blue-400' : 'bg-purple-500/10 border-purple-500/20 text-purple-400'}`}>
                      {quest.type}
                    </span>
                    <h3 className="text-xl font-bold text-white uppercase tracking-tight">{quest.title}</h3>
                  </div>
                  <p className="text-zinc-500 text-sm mb-4 leading-relaxed line-clamp-2">{quest.description}</p>
                  
                  <div className="flex flex-wrap gap-4 text-[10px] font-bold uppercase tracking-widest text-zinc-600">
                    <div className="flex items-center gap-1.5">
                      <Star size={12} className="text-yellow-500" />
                      {quest.base_points} Points
                    </div>
                    <div className="flex items-center gap-1.5">
                      <Calendar size={12} />
                      Exp: {formatThaiDate(quest.expires_at)}
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                   {/* Toggle Active Action */}
                   <form action={async () => {
                     "use server";
                     await toggleQuestStatus(quest.quests_id, quest.is_active);
                   }}>
                    <button 
                      type="submit"
                      className={`p-3 rounded-xl border transition-all flex items-center gap-2 text-xs font-bold ${quest.is_active ? 'bg-green-500/10 border-green-500/20 text-green-500 hover:bg-green-500/20' : 'bg-zinc-800 border-zinc-700 text-zinc-500 hover:bg-zinc-700'}`}
                    >
                      <Power size={16} />
                      {quest.is_active ? 'ACTIVE' : 'INACTIVE'}
                    </button>
                   </form>

                   {/* Delete Action */}
                   <form action={async () => {
                     "use server";
                     if (confirm('คุณแน่ใจหรือไม่ที่จะลบภารกิจนี้?')) {
                       await deleteQuest(quest.quests_id);
                     }
                   }}>
                    <button 
                      type="submit"
                      className="p-3 bg-red-500/10 border border-red-500/20 text-red-500 rounded-xl hover:bg-red-500/20 transition-all"
                      title="Delete Quest"
                    >
                      <Trash2 size={16} />
                    </button>
                   </form>
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

// Icon helper since it wasn't in the scope
function Star({ size, className }: { size: number, className?: string }) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>
  );
}
