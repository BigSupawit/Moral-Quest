"use client";

import { Suspense, useActionState, useState, useEffect } from "react";
import { createQuest } from "./action"; // เปลี่ยนชื่อให้สื่อความหมาย
import { useRouter } from "next/navigation";
import { ChevronLeft, Power, Trash2, Star, Calendar } from "lucide-react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";
import { toggleQuestStatus, deleteQuest } from "@/app/admin/quests/action";

const initialState = { success: false, message: "" as string | null };

function MainContent() {
  const [state, formAction, isPending] = useActionState(
    createQuest,
    initialState,
  );
  
  const [quests, setQuests] = useState<any[]>([]);
  const [isLoadingQuests, setIsLoadingQuests] = useState(true);
  const supabase = createClient();

  const fetchQuests = async () => {
    setIsLoadingQuests(true);
    const { data } = await supabase
      .from("quests")
      .select("*")
      .order("created_at", { ascending: false });
    
    if (data) setQuests(data);
    setIsLoadingQuests(false);
  };

  useEffect(() => {
    fetchQuests();
  }, []);

  const handleToggleStatus = async (id: number, currentStatus: boolean) => {
    const res = await toggleQuestStatus(id, currentStatus);
    if (res.success) {
      fetchQuests();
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
    <div className="flex-1 w-full flex flex-col items-center p-8">
      <div className="max-w-6xl w-full grid grid-cols-1 lg:grid-cols-2 gap-8 mt-10">
        
        {/* 📝 ฝั่งสร้างภารกิจ (Form) */}
        <div className="animate-in flex flex-col gap-6 bg-[#EDE9E6] rounded-[2rem] p-8 shadow-lg border-[2px] border-black">
          <Link 
          href="/gm" 
          className="flex items-center gap-2 text-black  transition-colors mb-6 w-fit text-sm font-thai group"
        >
          <div className="p-2 bg-emerald-500 border-[2px] text-black border-black rounded-full shadow-sm group-hover:shadow-md transition-all">
            <ChevronLeft size={16} />
          </div>
          กลับสู่หน้าหลัก
        </Link>
          <form action={formAction} className="flex flex-col gap-4">
            <h1 className="text-[30px] font-daruma text-center text-emerald-500">
              Create Quests
            </h1>
            <p className="text-zinc-500 text-sm font-medium text-center">สร้างภารกิจประจำวันและลายละเอียด</p>

            <div className="flex flex-col gap-4">
              {/* หัวข้อภารกิจ */}
              <div className="flex flex-col gap-2">
                <label className="text-sm font-thai text-black" htmlFor="title">
                  หัวข้อภารกิจ
                </label>
                <input
                  id="title"
                  name="title"
                  className="w-full rounded-xl font-thai px-4 py-3 bg-white border border-black text-black focus:ring-2 focus:ring-black outline-none transition-all"
                  placeholder="เช่น เก็บขยะ"
                  required
                />
              </div>

              {/* รายละเอียด */}
              <div className="flex flex-col gap-2">
                <label
                  className="text-sm font-medium text-black"
                  htmlFor="description"
                >
                  รายละเอียด
                </label>
                <textarea
                  id="description"
                  name="description"
                  rows={3}
                  className="w-full rounded-xl font-thai px-4 py-3 bg-white border border-black text-black focus:ring-2 focus:ring-black outline-none transition-all"
                  placeholder="ระบุรายละเอียดภารกิจ..."
                  required  
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                {/* กำหนดคะแนน */}
                <div className="flex flex-col gap-2">
                  <label className="text-sm font-medium text-black" htmlFor="base_points">
                    กำหนดคะแนน
                  </label>
                  <input
                    id="base_points"
                    name="base_points"
                    type="number"
                    min="1"
                    className="w-full rounded-xl font-thai px-4 py-3 bg-white border border-black text-black focus:ring-2 focus:ring-black outline-none transition-all"
                    placeholder="เช่น 10"
                    required
                  />
                </div>

                {/* ชนิดของกิจกรรม */}
                <div className="flex flex-col gap-2">
                  <label className="text-sm font-medium text-black" htmlFor="type">
                    ชนิด
                  </label>
                  <select
                    id="type"
                    name="type"
                    className="w-full rounded-xl font-thai px-4 py-3 bg-white border border-black text-black focus:ring-2 focus:ring-black outline-none transition-all"
                  >
                    <option value="daily">รายวัน (Daily)</option>
                    <option value="special">พิเศษ (Special)</option>
                  </select>
                </div>
              </div>

              <div className="flex flex-col gap-2">
                <label
                  className="text-sm font-medium text-black"
                  htmlFor="expires_at"
                >
                  ตั้งเวลาปิดภารกิจ
                </label>
                <input
                  id="expires_at"
                  name="expires_at"
                  type="datetime-local"
                  className="w-full rounded-xl font-thai px-4 py-3 bg-white border border-black text-black focus:ring-2 focus:ring-black outline-none transition-all"
                />
              </div>
              
              <button
                type="submit"
                disabled={isPending}
                className="bg-emerald-500 text-white py-4 rounded-xl mt-4 transition-all font-thai font-black uppercase "
              >
                {isPending ? "กำลังบันทึก..." : "ยืนยันการสร้างภารกิจ"}
              </button>

              {state?.message && (
                <div
                  className={`text-sm mt-2 text-center p-3 rounded-xl border-[2px] border-black ${state.success ? "bg-green-500 text-white" : "bg-red-500 text-white"}`}
                >
                  {state.success ? "✅ " : "⚠️ "} {state.message}
                </div>
              )}
            </div>
          </form>
        </div>

        {/* 🛡️ ฝั่งจัดการภารกิจ (Quest Management) */}
        <div className="flex flex-col gap-6">
          <div className="bg-[#EDE9E6] rounded-[2rem] p-8 shadow-lg border-[2px] border-black h-full overflow-hidden flex flex-col">
            <h2 className="text-[30px] font-daruma text-center text-[#E62727] mb-2">
              Manage Quests
            </h2>
            <p className="text-zinc-500 text-sm font-medium text-center mb-6">เปิด-ปิด หรือลบภารกิจในระบบ</p>

            <div className="flex-1 overflow-y-auto pr-2 custom-scrollbar space-y-4 max-h-[600px]">
              {isLoadingQuests ? (
                <div className="text-center py-10 text-zinc-500">กำลังโหลด...</div>
              ) : quests.length === 0 ? (
                <div className="text-center py-10 text-zinc-400 italic">ยังไม่มีภารกิจ</div>
              ) : (
                quests.map((quest) => (
                  <div key={quest.quests_id} className={`bg-white border-[2px] p-5 rounded-2xl transition-all border-black ${quest.is_active ? 'opacity-100' : 'opacity-60 bg-zinc-100'}`}>
                    <div className="flex justify-between items-start gap-4">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <span className={`px-2 py-0.5 rounded text-[9px] font-black uppercase border border-black ${quest.type === 'daily' ? 'bg-blue-100 text-blue-600' : 'bg-purple-100 text-purple-600'}`}>
                            {quest.type}
                          </span>
                          <h3 className="font-bold text-black text-sm line-clamp-1">{quest.title}</h3>
                        </div>
                        <div className="flex flex-wrap gap-3 text-[10px] font-bold text-zinc-500 mt-2">
                          <div className="flex items-center gap-1">
                            <Star size={12} className="text-yellow-500 fill-yellow-500" />
                            {quest.base_points} Pts
                          </div>
                          <div className="flex items-center gap-1">
                            <Calendar size={12} />
                            Exp: {formatThaiDate(quest.expires_at)}
                          </div>
                        </div>
                      </div>

                      <div className="flex flex-col gap-2">
                        <button 
                          onClick={() => handleToggleStatus(quest.quests_id, quest.is_active)}
                          className={`p-2 rounded-lg border-2 border-black transition-all flex items-center justify-center ${quest.is_active ? 'bg-green-500 text-white' : 'bg-zinc-400 text-white'}`}
                          title={quest.is_active ? 'Click to Close' : 'Click to Open'}
                        >
                          <Power size={14} />
                        </button>
                        <button 
                          onClick={() => handleDelete(quest.quests_id)}
                          className="p-2 bg-red-500 text-white border-2 border-black rounded-lg hover:bg-red-600 transition-all flex items-center justify-center"
                          title="Delete"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}

export default function Home() {
  return (
    <main className="min-h-screen flex flex-col items-center bg-[#FDF9F2]">
      <Suspense
        fallback={
          <div className="p-10 text-center animate-pulse text-white">
            กำลังเตรียมระบบ...
          </div>
        }
      >
        <MainContent />
      </Suspense>
    </main>
  );
}
