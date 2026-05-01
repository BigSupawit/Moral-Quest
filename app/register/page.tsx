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

  useEffect(() => {
    // 🔍 ถ้าสมัครสำเร็จ (state.success เป็น true) ให้รอ 2 วินาทีแล้วเด้งไปหน้า login
    if (state?.success) {
      const timer = setTimeout(() => {
        router.push("/login");
      }, 2000); // 2000ms = 2 วินาที (เพื่อให้เด็กๆ ได้อ่านข้อความ "สมัครสำเร็จ" ก่อน)

      return () => clearTimeout(timer);
    }
  }, [state?.success, router]);

  return (
    <div className="flex-1 w-full flex flex-col items-center p-8">
      <div className="animate-in flex-1 flex flex-col gap-6 w-full max-w-md bg-black p-8 rounded-xl shadow-lg border border-gray-100 mt-10">
        <form action={formAction} className="flex flex-col gap-6">
          <h1 className="text-2xl font-bold text-center">สมัครสมาชิก</h1>
          <div className="flex flex-col gap-4">
            <div className="flex flex-col gap-2">
              <label className="text-sm font-medium" htmlFor="studentname">
                ตั้งชื่อบัญชี
              </label>
              <input
                id="studentname" // เพิ่ม ID ให้ตรงกับ Label
                className="rounded-md px-4 py-2 bg-inherit border focus:ring-2 focus:ring-blue-500 outline-none"
                name="studentname"
                placeholder=""
                required
              />
            </div>

            <div className="flex flex-col gap-2">
              <label className="text-sm font-medium" htmlFor="studentid">
                สร้างรหัสผ่าน
              </label>
              <input
                //type="password"
                id="studentid" // เพิ่ม ID ให้ตรงกับ Label
                className="rounded-md px-4 py-2 bg-inherit border focus:ring-2 focus:ring-blue-500 outline-none"
                name="studentid"
                placeholder="แนะนำให้ตั้งรหัสผ่านจำนวน 6 ขึ้นไป"
                required
              />
            </div>

            <div className="flex flex-col gap-2">
              <label className="text-sm font-medium" htmlFor="studentfullname">
                ชื่อ-นามสกุล
              </label>
              <input
                id="studentfullname" // เพิ่ม ID ให้ตรงกับ Label
                className="rounded-md px-4 py-2 bg-inherit border focus:ring-2 focus:ring-blue-500 outline-none"
                name="studentfullname"
                placeholder="กรอกชื่อนักเรียน"
                required
              />
            </div>

            {/* เลือกระดับช้น */}
            <div className="flex flex-col gap-2">
              <label className="text-sm font-medium" htmlFor="grade">
                ระดับชั้น
              </label>
              <select
                id="grade"
                name="grade"
                className="rounded-md px-4 py-2 bg-inherit border focus:ring-2 focus:ring-blue-500 outline-none appearance-none cursor-pointer"
                required
              >
                <option value="" disabled selected className="text-gray-400">
                  -- เลือกระดับชั้น --
                </option>

                {/* วนลูปสร้างตัวเลือก ม.1 - ม.6 */}
                {[1, 2, 3, 4, 5, 6].map((level) => (
                  <option
                    key={level}
                    value={`ม.${level}`}
                    className="text-black"
                  >
                    มัธยมศึกษาปีที่ {level}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex flex-col gap-2">
              <label className="text-sm font-medium" htmlFor="guildname">
                ชื่อทีมของนักเรียน
              </label>
              <input
                id="guildname" // เพิ่ม ID ให้ตรงกับ Label
                className="rounded-md px-4 py-2 bg-inherit border focus:ring-2 focus:ring-blue-500 outline-none"
                name="guildname"
                placeholder="กรอกชื่อทีมของนักเรียน"
                required
              />
            </div>

            {/*สำหรับการอัพโหลดรูป*/}
            {/* <div className="flex flex-col gap-2">
              <label className="text-sm font-medium">รูปถ่ายนักเรียน</label>
              <input 
                type="file"
                className="rounded-md px-4 py-2 bg-inherit border cursor-pointer"
                name="photo"
                accept="image/*" // กำหนดให้เลือกได้เฉพาะรูปภาพ
                //required
              />
            </div> 
            */}

            <button
              type="submit"
              disabled={isPending} // ป้องกันการกดซ้ำขณะกำลังโหลด
              className="bg-white text-black py-2 rounded-md mt-4 hover:bg-gray-800 disabled:bg-gray-400 transition-all"
            >
              {isPending ? "กำลังบันทึก..." : "สมัครสมาชิก"}
            </button>

            {/* การแสดงผลสถานะที่อ่านง่ายขึ้น */}
            {state?.message && !state.success && (
              <div className="text-red-500 text-sm mt-2 text-center">
                ⚠️ {state.message}
              </div>
            )}

            {state?.success && (
              <div className="bg-green-100 text-green-700 p-3 rounded-md text-center mt-2 border border-green-200">
                สมัครสมาชิกสำเร็จ !
              </div>
            )}
          </div>
          {/* 🛠️ ส่วนที่เพิ่มใหม่: ปุ่มกลับหน้า Login */}
          <div className="text-center mt-4">
            <p className="text-sm text-gray-400">
              มีบัญชีอยู่แล้วใช่ไหม?{" "}
              <a
                href="/login"
                className="text-white hover:text-blue-400 underline transition-colors font-medium"
              >
                เข้าสู่ระบบที่นี่
              </a>
            </p>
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
