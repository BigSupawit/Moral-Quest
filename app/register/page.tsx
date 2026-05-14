"use client";

import { Suspense, useActionState, useState } from "react";
import { register } from "./action";
import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { User, Lock, UserCircle, School, Users, Info } from "lucide-react";

const initialState = {
  success: false,
  message: "" as string | null,
};

function MainContent() {
  const [state, formAction, isPending] = useActionState(register, initialState);
  const [showPassword, setShowPassword] = useState(false);
  const router = useRouter();

  useEffect(() => {
    if (state?.success) {
      const timer = setTimeout(() => {
        router.push("/login");
      }, 2000);
      return () => clearTimeout(timer);
    }
  }, [state?.success, router]);

  return (
    <div className="flex-1 w-full flex flex-col items-center p-4 md:p-8">
      <div className="animate-in flex-1 flex flex-col gap-6 w-full max-w-md bg-white p-8 rounded-2xl shadow-2xl border border-gray-100 mt-4 md:mt-10">
        <form action={formAction} className="flex flex-col gap-6">
          <div className="text-center">
            <h1 className="text-3xl font-extrabold text-gray-900 font-thai">
              สร้างบัญชีใหม่
            </h1>
            <p className="text-gray-500 mt-2 text-sm font-thai">
              เพื่อเข้าร่วมกิจกรรม Moral Quest
            </p>
          </div>

          <div className="flex flex-col gap-5">
            {/* ส่วนแนะนำชื่อบัญชี */}
            <div className="flex flex-col gap-2">
              <label
                className="text-sm font-thai text-gray-700 flex items-center gap-2"
                htmlFor="studentname"
              >
                <User size={16} className="text-[#AB60B2]" /> ตั้งชื่อบัญชี
                (Username)
              </label>
              <input
                id="studentname"
                className="rounded-lg px-4 py-3 bg-gray-50 border border-black focus:ring-2 focus:ring-black focus:bg-white outline-none transition-all text-black"
                name="studentname"
                placeholder="เช่น student01"
                required
              />
              <p className="text-[11px] text-gray-400 flex items-center gap-1 px-1 font-thai">
                <Info size={10} /> ใช้ภาษาอังกฤษหรือตัวเลข 3-20 ตัวอักษร
              </p>
            </div>

            {/* ส่วนแนะนำรหัสผ่าน */}
            <div className="flex flex-col gap-2">
              <label
                className="text-sm font-thai text-gray-700 flex items-center gap-2"
                htmlFor="studentid"
              >
                <Lock size={16} className="text-[#AB60B2]" /> สร้างรหัสผ่าน
                (Password)
              </label>
              <div className="relative">
                <input
                  type={showPassword ? "text" : "password"}
                  id="studentid"
                  className="w-full rounded-lg px-4 py-3 bg-gray-50 border border-black focus:ring-2 focus:ring-black focus:bg-white outline-none transition-all text-black"
                  name="studentid"
                  placeholder="รหัสผ่านที่คุณจำได้"
                  required
                />
              </div>
              <div className="flex items-center gap-2 px-1">
                <input
                  type="checkbox"
                  id="show-password-reg"
                  className="w-4 h-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500 cursor-pointer"
                  checked={showPassword}
                  onChange={() => setShowPassword(!showPassword)}
                />
                <label
                  htmlFor="show-password-reg"
                  className="text-xs font-thai text-gray-500 cursor-pointer select-none"
                >
                  แสดงรหัสผ่าน
                </label>
              </div>
              <p className="text-[11px] font-thai text-gray-400 flex items-center gap-1 px-1">
                <Info size={10} /> แนะนำ 6 ตัวอักษรขึ้นไปเพื่อความปลอดภัย
              </p>
            </div>

            <hr className="my-1 border-gray-100" />

            {/* ข้อมูลนักเรียน */}
            <div className="flex flex-col gap-2">
              <label
                className="text-sm font-thai text-gray-700 flex items-center gap-2"
                htmlFor="studentfullname"
              >
                <UserCircle size={16} className="text-[#AB60B2] " />{" "}
                ชื่อ-นามสกุลจริง
              </label>
              <input
                id="studentfullname"
                className="rounded-lg px-4 py-3 bg-gray-50 border border-black focus:ring-2 focus:ring-black focus:bg-white outline-none transition-all text-black"
                name="studentfullname"
                placeholder="ด.ช. สมชาย รักดี"
                required
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="flex flex-col gap-2">
                <label
                  className="text-sm font-thai text-gray-700 flex items-center gap-2"
                  htmlFor="grade"
                >
                  <School size={16} className="text-[#AB60B2]" /> ระดับชั้น
                </label>
                <select
                  id="grade"
                  name="grade"
                  defaultValue=""
                  className="rounded-lg px-4 py-3 bg-gray-50 border border-black focus:ring-2 focus:ring-black outline-none cursor-pointer text-black"
                  required
                >
                  <option value="" disabled>
                    เลือกชั้น
                  </option>
                  {[1, 2, 3, 4, 5, 6].map((level) => {
                    // กำหนดเงื่อนไข: ม.1-3 มี 5 ห้อง, อื่นๆ (ม.4-6) มี 2 ห้อง
                    const roomCount = level <= 3 ? 5 : 2;

                    // สร้าง Array ตามจำนวนห้องที่กำหนด แล้ว map ออกมา
                    return Array.from(
                      { length: roomCount },
                      (_, i) => i + 1,
                    ).map((room) => (
                      <option
                        key={`${level}-${room}`}
                        value={`ม.${level}/${room}`}
                      >
                        มัธยมศึกษาปีที่ {level}/{room}
                      </option>
                    ));
                  })}
                </select>
              </div>

              <div className="flex flex-col gap-2">
                <label
                  className="text-sm font-thai text-gray-700 flex items-center gap-2"
                  htmlFor="guildname"
                >
                  <Users size={16} className="text-[#AB60B2]" /> ชื่อกิลด์/ทีม
                </label>
                <input
                  id="guildname"
                  className="rounded-lg px-4 py-3 bg-gray-50 border border-black focus:ring-2 focus:ring-blue-500 focus:bg-white outline-none transition-all text-black"
                  name="guildname"
                  placeholder="เช่น ทีมเมตตา"
                  required
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={isPending}
              className="bg-[#AB60B2] text-white py-4 rounded-xl mt-4 hover:bg-[#E1B71E] active:scale-[0.98] disabled:bg-gray-300 disabled:scale-100 transition-all font-thai shadow-lg shadow-blue-100"
            >
              {isPending ? "กำลังบันทึกข้อมูล..." : "สมัครสมาชิกเลย"}
            </button>

            {state?.message && !state.success && (
              <div className="bg-red-50 text-red-600 p-3 rounded-lg text-xs text-center border border-red-100 font-thai animate-shake">
                ❌ {state.message}
              </div>
            )}

            {state?.success && (
              <div className="bg-green-50 text-green-600 p-4 rounded-lg text-center border border-green-100 font-thai">
                🎉 สมัครสมาชิกสำเร็จ! กำลังไปหน้า Login...
              </div>
            )}
          </div>

          <div className="text-center mt-2 pb-2">
            <p className="text-sm text-gray-500">
              มีบัญชีอยู่แล้ว?{" "}
              <a
                href="/login"
                className="text-[#AB60B2] hover:text-[#E1B71E] font-thai transition-colors underline underline-offset-4"
              >
                เข้าสู่ระบบ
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
    <main className="min-h-screen flex flex-col items-center bg-[#F0F0F0]">
      <Suspense
        fallback={
          <div className="p-10 text-center animate-pulse text-gray-400">
            กำลังเตรียมระบบ...
          </div>
        }
      >
        <MainContent />
      </Suspense>
    </main>
  );
}
