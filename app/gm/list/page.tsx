import { createClient } from "@/lib/supabase/server";
import Link from "next/link";
import { ChevronLeft } from "lucide-react";

export default async function QuestListPage() {
  const supabase = await createClient();

  // 🎯 1. เพิ่ม description เข้าไปใน select query
  const { data: quests } = await supabase
    .from("quests")
    .select("quests_id, title, description, is_active, created_at, expires_at")
    .order("quests_id", { ascending: true });

  if (!quests)
    return (
      <div className="text-white p-10 text-center">ไม่พบข้อมูลภารกิจในระบบ</div>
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
    <div className="p-8 bg-black min-h-screen">
      
      <div className="max-w-4xl mx-auto">
        <h1 className="text-2xl font-thai text-[#F25912] mb-8 flex items-center gap-3">
          <span className="w-2 h-8 bg-white  rounded-full"></span>
          รายการภารกิจและรายละเอียด
        </h1>
          <Link
                    href="/gm"
                    className="flex items-center gap-2 text-white  transition-colors mb-6 w-fit text-sm font-thai group"
                  >
                    <div className="p-2 bg-[#F25912] border-[2px] text-white border-black rounded-full shadow-sm group-hover:shadow-md transition-all">
                      <ChevronLeft size={16} />
                    </div>
                    กลับสู่หน้าหลัก
                  </Link>

        <div className="grid gap-4">
          {quests.map((quest) => {
            const isExpired =
              quest.expires_at && new Date(quest.expires_at) < new Date();
            const displayActive = quest.is_active && !isExpired;

            return (
              
              <div
                key={quest.quests_id}
                className="bg-[#FDF9F2] p-6 rounded-2xl border border-zinc-800 flex flex-col gap-4"
              >
                
                <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
                
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-1">
                      <span
                        className={`w-2.5 h-2.5 rounded-full ${displayActive ? "bg-green-500 shadow-[0_0_8px_rgba(34,197,94,0.6)]" : "bg-red-500"}`}
                      ></span>
                      <h3 className="text-[#F25912] font-thai text-lg">
                        {quest.title}
                      </h3>
                    </div>

                    {/* 🎯 2. แสดงรายละเอียดภารกิจ */}
                    <p className="text-black font-jersey mt-2 mb-4 leading-relaxed">
                      {quest.description || "ไม่มีคำอธิบายเพิ่มเติม"}
                    </p>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs border-t border-zinc-800/50 pt-4">
                      <div>
                        <span className="text-black block mb-1 uppercase tracking-tighter">
                          วันเริ่มสร้าง
                        </span>
                        <span className="text-black">
                          {formatThaiDate(quest.created_at)}
                        </span>
                      </div>
                      <div>
                        <span className="text-black block mb-1 uppercase tracking-tighter">
                          กำหนดปิดรับ
                        </span>
                        <span
                          className={
                            isExpired ? "text-red-400" : "text-red-400"
                          }
                        >
                          {formatThaiDate(quest.expires_at)}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center">
                    <div
                      className={`px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest ${
                        displayActive
                          ? "bg-green-500/10 text-green-500 border border-green-500/20"
                          : "bg-red-500/10 text-red-500 border border-red-500/20"
                      }`}
                    >
                      {displayActive ? "ยังไม่หมดเวลา" : "หมดเวลา"}
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
