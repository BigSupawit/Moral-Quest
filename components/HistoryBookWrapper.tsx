"use client";

import dynamic from "next/dynamic";

/**
 * 🛠️ Client-side Wrapper สำหรับสมุดพลิกหน้า
 * เนื่องจากไลบรารี react-pageflip เรียกใช้ window/document ทันทีที่โหลด
 * เราจึงต้องใช้ dynamic import พร้อมปิด ssr: false ภายในคอมโพเนนต์ที่เป็น "use client" เท่านั้น
 */
const HistoryBook = dynamic(() => import("./HistoryBook"), { 
  ssr: false,
  loading: () => (
    <div className="flex flex-col items-center justify-center py-40 gap-4 text-white animate-pulse">
       <div className="w-12 h-12 border-4 border-white/20 border-t-white rounded-full animate-spin"></div>
       <p className="font-thai">กำลังกางสมุดบันทึกความดี...</p>
    </div>
  )
});

interface HistoryBookWrapperProps {
  logs: any[];
  studentName: string;
  userId: number;
  initialColor: string;
  initialTitle: string;
  initialTheme: string;
  initialTitleColor: string;
}

export default function HistoryBookWrapper({ logs, studentName, userId, initialColor, initialTitle, initialTheme, initialTitleColor }: HistoryBookWrapperProps) {
  return <HistoryBook 
    logs={logs} 
    studentName={studentName} 
    userId={userId} 
    initialColor={initialColor} 
    initialTitle={initialTitle}
    initialTheme={initialTheme}
    initialTitleColor={initialTitleColor}
  />;
}
