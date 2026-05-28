"use client";

import { Trash2 } from "lucide-react";
import { useState, useTransition } from "react";
import { undoScoreLog } from "@/app/gm/score_logs/action";

export default function UndoButton({ 
  scoreId, 
  userId, 
  questsId, 
  photoId 
}: { 
  scoreId: number, 
  userId: number, 
  questsId: number, 
  photoId: number 
}) {
  const [isPending, startTransition] = useTransition();

  const handleUndo = () => {
    if (confirm("คุณแน่ใจหรือไม่ที่จะลบรายการนี้? (คะแนนจะถูกหักคืนและรูปภาพจะถูกลบออก)")) {
      startTransition(async () => {
        const res = await undoScoreLog(scoreId, userId, questsId, photoId);
        if (res.success) {
          // แจ้งเตือนสำเร็จ (ในระบบจริงอาจใช้ Toast สวยๆ แทน alert)
          alert("ยกเลิกรายการสำเร็จ!");
        } else {
          alert("เกิดข้อผิดพลาด: " + res.message);
        }
      });
    }
  };

  return (
    <button
      onClick={handleUndo}
      disabled={isPending}
      className="flex items-center gap-1.5 bg-red-500/10 text-red-500 border border-red-500/20 px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest hover:bg-red-600 hover:text-white transition-all disabled:opacity-50 disabled:cursor-not-allowed font-thai"
    >
      <Trash2 size={12} />
      {isPending ? "กำลังลบ..." : "ยกเลิก"}
    </button>
  );
}
