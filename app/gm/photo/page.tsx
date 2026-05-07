"use client";

import { Suspense, useActionState } from "react"; // เปลี่ยนมาใช้ react โดยตรง
import { register } from "./action";
import { useEffect } from "react";
import { useRouter } from "next/navigation"; // นำเข้า useRouter

const initialState = {
  success: false,
  message: "" as string | null,
};

function MainContent() {
  // ใช้ useActionState เพื่อรับค่า pending (สถานะกำลังโหลด)
  const [state, formAction, isPending] = useActionState(register, initialState);
  const router = useRouter();

  return (
    <div className="flex-1 w-full flex flex-col items-center p-8">
      <div className="animate-in flex-1 flex flex-col gap-6 w-full max-w-md bg-black p-8 rounded-xl shadow-lg border border-gray-100 mt-10">
        <form action={formAction} className="flex flex-col gap-6">
          <h1 className="text-2xl font-bold text-center">อัพโหลดรูป</h1>
          <div className="flex flex-col gap-4">
            <div className="flex flex-col gap-2">
              <label className="text-sm font-medium" htmlFor="studentname">
                ID นักเรียน
              </label>
              <input
                id="users" // เพิ่ม ID ให้ตรงกับ Label
                className="rounded-md px-4 py-2 bg-inherit border focus:ring-2 focus:ring-blue-500 outline-none"
                name="users"
                placeholder=""
                required
              />
            </div>

            <div className="flex flex-col gap-2">
              <label className="text-sm font-medium" htmlFor="studentid">
                ชื่อทีมนักเรียน
              </label>
              <input
                //type="password"
                id="guild_users" // เพิ่ม ID ให้ตรงกับ Label
                className="rounded-md px-4 py-2 bg-inherit border focus:ring-2 focus:ring-blue-500 outline-none"
                name="guild_users"
                placeholder=""
                required
              />
            </div>

            <div className="flex flex-col gap-2">
              <label className="text-sm font-medium" htmlFor="studentfullname">
                รายละเอียดการทำงาน
              </label>
              <input
                id="description" // เพิ่ม ID ให้ตรงกับ Label
                className="rounded-md px-4 py-2 bg-inherit border focus:ring-2 focus:ring-blue-500 outline-none"
                name="description"
                placeholder=""
                required
              />
            </div>

            {/* เลือกระดับช้น */}
           

            <div className="flex flex-col gap-2">
              <label className="text-sm font-medium" htmlFor="guildname">
                ID สภานักเรียน
              </label>
              <input
                id="gm_user" // เพิ่ม ID ให้ตรงกับ Label
                className="rounded-md px-4 py-2 bg-inherit border focus:ring-2 focus:ring-blue-500 outline-none"
                name="gm_user"
                placeholder=""
                required
              />
            </div>

            <div className="flex flex-col gap-2">
              <label className="text-sm font-medium" htmlFor="guildname">
                ID ภารกิจ
              </label>
              <input
                id="quests_id" // เพิ่ม ID ให้ตรงกับ Label
                className="rounded-md px-4 py-2 bg-inherit border focus:ring-2 focus:ring-blue-500 outline-none"
                name="quests_id"
                placeholder=""
                required
              />
            </div>

            {/*สำหรับการอัพโหลดรูป*/}
             <div className="flex flex-col gap-2">
              <label className="text-sm font-medium">รูปถ่ายปฏิบัติงาน</label>
              <input 
                type="file"
                className="rounded-md px-4 py-2 bg-inherit border cursor-pointer"
                name="photo"
                accept="image/*" // กำหนดให้เลือกได้เฉพาะรูปภาพ
                //required
              />
            </div> 
            

            <button
              type="submit"
              disabled={isPending} // ป้องกันการกดซ้ำขณะกำลังโหลด
              className="bg-white text-black py-2 rounded-md mt-4 hover:bg-gray-800 disabled:bg-gray-400 transition-all"
            >
              {isPending ? "กำลังบันทึก..." : "อัปโหลดข้อมูล"}
            </button>

            {/* การแสดงผลสถานะที่อ่านง่ายขึ้น */}
            {state?.message && !state.success && (
              <div className="text-red-500 text-sm mt-2 text-center">
                ⚠️ {state.message}
              </div>
            )}

            {state?.success && (
              <div className="bg-green-100 text-green-700 p-3 rounded-md text-center mt-2 border border-green-200">
                อัปโหลดรูปสำเร็จ !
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
    <main className="min-h-screen flex flex-col items-center bg-red">
      <Suspense
        fallback={
          <div className="p-10 text-center animate-pulse">
            กำลังเตรียมระบบ...
          </div>
        }
      >
        <MainContent />
      </Suspense>
    </main>
  );
}
