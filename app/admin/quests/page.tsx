"use client";

import { useState, useEffect } from "react";
import { createClient } from "@/lib/supabase/client";
import { Sword, Plus, Trash2, Power, ArrowLeft, Calendar, Star } from "lucide-react";
import Link from "next/link";
import { toggleQuestStatus, deleteQuest } from "./action";

/**
 * 🛡️ หน้าจัดการภารกิจสำหรับผู้ดูแลระบบ
 * สาเหตุที่ปุ่ม ACTIVE/INACTIVE กดไม่ได้ก่อนหน้านี้:
 * 1. การใช้ Server Action แบบ Inline ภายใน Loop ของ Server Component มีข้อจำกัดเรื่องการส่งค่า
 * 2. การเรียกใช้ confirm() ใน Server Action ทำให้เกิด Error (เพราะ confirm มีเฉพาะบน Browser)
 */

export default function ManageQuests() {
  const [quests, setQuests] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const supabase = createClient();

  const fetchQuests = async () => {
    setIsLoading(true);
    const { data } = await supabase
      .from("quests")
      .select("*")
      .order("created_at", { ascending: false });
    
    if (data) setQuests(data);
    setIsLoading(false);
  };

  useEffect(() => {
    fetchQuests();
  }, []);

  const handleToggleStatus = async (id: number, currentStatus: boolean) => {
    const res = await toggleQuestStatus(id, currentStatus);
    if (res.success) {
      fetchQuests(); // โหลดข้อมูลใหม่หลังจากอัปเดต
    } else {
      alert("ไม่สามารถเปลี่ยนสถานะได้: " + res.message);
    }
  };

  const handleDelete = async (id: number) => {
    if (confirm('คุณแน่ใจหรือไม่ที่จะลบภารกิจนี้?')) {
      const res = await deleteQuest(id);
      if (res.success) {
        fetchQuests();
      } else {
        alert("ไม่สามารถลบได้: " + res.message);
      }
    }
  };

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
        {isLoading ? (
          <div className="text-center py-20 text-zinc-500">กำลังโหลดข้อมูลภารกิจ...</div>
        ) : quests.length === 0 ? (
          <div className="text-center py-20 bg-zinc-900/20 border border-zinc-800 border-dashed rounded-[2rem] text-zinc-600 italic">
            ยังไม่มีการสร้างภารกิจในระบบ
          </div>
        ) : (
          quests.map((quest) => (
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
                    <button 
                      onClick={() => handleToggleStatus(quest.quests_id, quest.is_active)}
                      className={`p-3 rounded-xl border transition-all flex items-center gap-2 text-xs font-bold ${quest.is_active ? 'bg-green-500/10 border-green-500/20 text-green-500 hover:bg-green-500/20' : 'bg-zinc-800 border-zinc-700 text-zinc-500 hover:bg-zinc-700'}`}
                    >
                      <Power size={16} />
                      {quest.is_active ? 'ACTIVE' : 'INACTIVE'}
                    </button>

                    <button 
                      onClick={() => handleDelete(quest.quests_id)}
                      className="p-3 bg-red-500/10 border border-red-500/20 text-red-500 rounded-xl hover:bg-red-500/20 transition-all"
                      title="Delete Quest"
                    >
                      <Trash2 size={16} />
                    </button>
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
