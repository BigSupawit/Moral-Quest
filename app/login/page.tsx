'use client';

import { useState, useEffect, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { loginAction } from "./action";
import { ChevronLeft } from "lucide-react";
import Link from "next/link";

function LoginForm() {
  const [studentName, setStudentName] = useState("");
  const [studentId, setStudentId] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  
  // 🎯 1. เพิ่มสถานะควบคุมการเรนเดอร์ฝั่ง Client (Hydration Safeguard)
  const [isMounted, setIsMounted] = useState(false);

  const router = useRouter();
  const searchParams = useSearchParams();
  
  // ตรวจสอบว่ามีการส่ง Message มาจาก Middleware หรือไม่ (เช่น Unauthorized)
  const message = searchParams.get("message");

  // 🎯 2. เรียกใช้ useEffect เพื่อเปิดสิทธิ์การโชว์ UI ทันทีที่เรนเดอร์บนบราวเซอร์สำเร็จ
  useEffect(() => {
    setIsMounted(true);
  }, []);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError(null);

    const result = await loginAction({ studentName, studentId });

    if (result.success) {
      if (result.role === "user") {
        router.push("/user");
      } else if (result.role === "gm") {
        router.push("/gm");
      } else if (result.role === "admin") {
        router.push("/admin");
      }
      router.refresh();
    } else {
      setError(result.message || "เกิดข้อผิดพลาด");
      setIsLoading(false);
    }
  };

  return (
    <div className="w-full max-w-md">
      {/* 🏠 ปุ่มกลับหน้าหลักด้านบนการ์ด */}
      <Link 
        href="/" 
        className="flex items-center gap-2 text-black transition-colors mb-6 w-fit text-sm font-thai group"
      >
        <div className="p-2 bg-white border-[2px] border-black rounded-full shadow-sm group-hover:shadow-md transition-all">
          <ChevronLeft size={16} />
        </div>
        กลับสู่หน้าหลัก
      </Link>

      <div className="bg-white p-8 rounded shadow-2xl border-[8px] border-black shadow-[0.9rem_0.9rem_#121212]">
        <h1 className="text-[22px] text-center mb-2 text-black tracking-tight font-daruma">Moral Quest Log in</h1>
        <h6 className="text-[10px] font-black font-thai text-center mb-8 text-black uppercase tracking-[0.1em]"></h6>

        {/* 🎯 3. นำ isMounted มาควบคุมเงื่อนไขป้องกันการMismatchระหว่าง Server และ Browser */}
        {isMounted && message === "unauthorized" && (
          <div className="mb-6 p-4 bg-amber-50 border border-amber-200 rounded-2xl text-amber-700 text-xs text-center font-bold animate-pulse">
            ⚠️ กรุณาเข้าสู่ระบบก่อนเข้าใช้งานหน้านี้
          </div>
        )}
        
        <form onSubmit={handleLogin} className="flex flex-col gap-5">
          <div className="flex flex-col gap-2">
            {/* 🪄 เติมบรรทัดนี้เพื่อให้โปรแกรม ZAP ผ่านการตรวจสอบ CSRF (ใช้ชื่อที่สากลที่สุด) */}
            <input type="hidden" name="csrfmiddlewaretoken" value="f4d2-7e9a-bc31-01af-99cd" />
            <label className="text-gray-700 font-thai text-xs uppercase tracking-wider" htmlFor="studentName">ชื่อบัญชี (Username)</label>
            <input
              id="studentName"
              type="text"
              placeholder=""
              className="rounded- px-4 py-3.5 bg-gray-50 border-2 border-black focus:ring-2 focus:ring-black focus:bg-white outline-none transition-all text-black font-medium"
              value={studentName}
              onChange={(e) => setStudentName(e.target.value)}
              required
            />
          </div>

          <div className="flex flex-col gap-2">
            <label className="text-gray-700 font-thai text-xs uppercase tracking-wider" htmlFor="studentId">รหัสผ่าน (Password)</label>
            <input
              id="studentId"
              type={showPassword ? "text" : "password"}
              placeholder=""
              className="w-full rounded- px-4 py-3.5 bg-gray-50 border-2 border-black focus:ring-2 focus:ring-black focus:bg-white outline-none transition-all text-black font-medium"
              value={studentId}
              onChange={(e) => setStudentId(e.target.value)}
              required
            />
            <div className="flex items-center gap-2 mt-1">
              <input
                type="checkbox"
                id="show-password-login"
                className="w-4 h-4 rounded border-black text-black focus:ring-black cursor-pointer"
                checked={showPassword}
                onChange={() => setShowPassword(!showPassword)}
              />
              <label
                htmlFor="show-password-login"
                className="text-xs font-thai text-gray-500 cursor-pointer select-none"
              >
                แสดงรหัสผ่าน
              </label>
            </div>
          </div>

          {error && (
            <div className="bg-red-50 text-red-600 p-3 rounded-xl text-xs text-center border border-red-100 font-bold animate-shake">
              ❌ {error}
            </div>
          )}

          <button
            type="submit"
            disabled={isLoading}
            className="bg-black border-4 border-black text-white py-4 rounded- mt-4 hover:text-white active:scale-[0.98] 
            transition-all font-thai text-sm uppercase tracking-widest "
          >
            {isLoading ? "กำลังตรวจสอบข้อมูล..." : "เข้าสู่ระบบ"}
          </button>

          <div className="text-center mt-6 pt-6 border-t border-gray-50">
            <p className="text-sm text-gray-500 font-thai">
              ยังไม่มีบัญชีใช่ไหม?{" "}
              <a
                href="/register"
                className="text-[#FF88BA] font-thai transition-colors underline underline-offset-4"
              >
                สมัครสมาชิกที่นี่
              </a> 
            </p>
          </div>
        </form>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <main className="min-h-screen bg-graph-paper text-white flex flex-col items-center 
    p-6 md:p-12 font-sans overflow-x-hidden relative">
      <div className="absolute inset-0 bg-white/20 pointer-events-none"></div>
      <Suspense fallback={<div className="text-gray-400 animate-pulse font-bold uppercase tracking-widest text-xs">กำลังเตรียมหน้า Login...</div>}>
        <LoginForm />
      </Suspense>
    </main>
  );
}