"use client";

import { Suspense, useActionState } from "react";
import { createQuest } from "./action"; // เปลี่ยนชื่อให้สื่อความหมาย
import { useRouter } from "next/navigation";
import { User, Users, Shield, Sword, Camera, Info, ChevronLeft } from "lucide-react";
import Link from "next/link";

const initialState = { success: false, message: "" as string | null };

function MainContent() {
  const [state, formAction, isPending] = useActionState(
    createQuest,
    initialState,
  );

  return (
    <div className="flex-1 w-full flex flex-col items-center p-8">
      <div className="animate-in flex-1 flex flex-col gap-6 w-full max-w-md bg-black p-8 rounded-xl shadow-lg border border-gray-100 mt-10">
        <Link 
        href="/gm" 
        className="flex items-center gap-2 text-white  transition-colors mb-6 w-fit text-sm font-thai group"
      >
        <div className="p-2 bg-white border-[2px] text-black border-black rounded-full shadow-sm group-hover:shadow-md transition-all">
          <ChevronLeft size={16} />
        </div>
        กลับสู่หน้าหลัก
      </Link>
        <form action={formAction} className="flex flex-col gap-6">
          <h1 className="text-2xl font-bold text-center text-white">
            สร้างภารกิจใหม่ (Quest)
          </h1>

          <div className="flex flex-col gap-4">
            {/* หัวข้อภารกิจ */}
            <div className="flex flex-col gap-2">
              <label className="text-sm font-medium text-white" htmlFor="title">
                หัวข้อ
              </label>
              <input
                id="title"
                name="title"
                className="rounded-md px-4 py-2 bg-zinc-900 border border-zinc-700 text-white focus:ring-2 focus:ring-blue-500 outline-none"
                placeholder="เช่น กวาดลานวัด"
                required
              />
            </div>

            {/* รายละเอียด */}
            <div className="flex flex-col gap-2">
              <label
                className="text-sm font-medium text-white"
                htmlFor="description"
              >
                รายละเอียด
              </label>
              <textarea
                id="description"
                name="description"
                rows={3}
                className="rounded-md px-4 py-2 bg-zinc-900 border border-zinc-700 text-white focus:ring-2 focus:ring-blue-500 outline-none"
                placeholder="ระบุรายละเอียดภารกิจ..."
                required
              />
            </div>

            {/* กำหนดคะแนน */}
            <div className="flex flex-col gap-2">
              <label
                className="text-sm font-medium text-white"
                htmlFor="base_points"
              >
                กำหนดคะแนน
              </label>
              <input
                id="base_points"
                name="base_points"
                type="number"
                min="1"
                className="rounded-md px-4 py-2 bg-zinc-900 border border-zinc-700 text-white focus:ring-2 focus:ring-blue-500 outline-none"
                placeholder="เช่น 10"
                required
              />
            </div>

            {/* ชนิดของกิจกรรม */}
            <div className="flex flex-col gap-2">
              <label className="text-sm font-medium text-white" htmlFor="type">
                ชนิดของกิจกรรม
              </label>
              <select
                id="type"
                name="type"
                className="rounded-md px-4 py-2 bg-zinc-900 border border-zinc-700 text-white focus:ring-2 focus:ring-blue-500 outline-none"
                required
              >
                <option value="daily">รายวัน (Daily)</option>
                <option value="special">พิเศษ (Special)</option>
              </select>
            </div>

            <div className="flex flex-col gap-2">
              <label
                className="text-sm font-medium text-white"
                htmlFor="expires_at"
              >
                ตั้งเวลาปิดภารกิจอัตโนมัติ (ไม่บังคับ)
              </label>
              <input
                id="expires_at"
                name="expires_at"
                type="datetime-local"
                className="rounded-md px-4 py-2 bg-zinc-900 border border-zinc-700 text-white focus:ring-2 focus:ring-blue-500 outline-none"
              />
              <p className="text-[10px] text-zinc-500">
                * หากไม่ระบุ ภารกิจจะเปิดค้างไว้ตลอดจนกว่าจะมาปิดเอง
              </p>
            </div>
            
            <button
              type="submit"
              disabled={isPending}
              className="bg-white text-black py-2 rounded-md mt-4 hover:bg-gray-200 disabled:bg-gray-400 transition-all font-bold"
            >
              {isPending ? "กำลังบันทึก..." : "ยืนยันการสร้างภารกิจ"}
            </button>

            {state?.message && (
              <div
                className={`text-sm mt-2 text-center p-2 rounded-md ${state.success ? "bg-green-900/30 text-green-400" : "bg-red-900/30 text-red-400"}`}
              >
                {state.success ? "✅ " : "⚠️ "} {state.message}
              </div>
            )}
          </div>
        </form>
      </div>
    </div>
  );
}

export default function Home() {
  return (
    <main className="min-h-screen flex flex-col items-center bg-black">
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
