'use client';

import { useState, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { loginAction } from "./action";
import { ChevronLeft, Home } from "lucide-react";
import Link from "next/link";

function LoginForm() {
  const [studentName, setStudentName] = useState("");
  const [studentId, setStudentId] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const router = useRouter();
  const searchParams = useSearchParams();
  
  // ตรวจสอบว่ามีการส่ง Message มาจาก Middleware หรือไม่ (เช่น Unauthorized)
  const message = searchParams.get("message");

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
      }else if (result.role === "admin"){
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
        className="flex items-center gap-2 text-gray-500 hover:text-blue-600 transition-colors mb-6 w-fit text-sm font-bold group"
      >
        <div className="p-2 bg-white rounded-full shadow-sm group-hover:shadow-md transition-all">
          <ChevronLeft size={16} />
        </div>
        กลับสู่หน้าหลัก
      </Link>

      <div className="bg-white p-8 rounded-3xl shadow-2xl border border-gray-100">
        <h1 className="text-2xl font-black text-center mb-2 text-gray-800 tracking-tight">Moral Quest Login</h1>
        <h6 className="text-[10px] font-black text-center mb-8 text-gray-400 uppercase tracking-[0.2em]">ระบบจัดการภารกิจคุณธรรม</h6>

        {/* แสดงข้อความแจ้งเตือนจากระบบ (ถ้ามี) */}
        {message === "unauthorized" && (
          <div className="mb-6 p-4 bg-amber-50 border border-amber-200 rounded-2xl text-amber-700 text-xs text-center font-bold animate-pulse">
            ⚠️ กรุณาเข้าสู่ระบบก่อนเข้าใช้งานหน้านี้
          </div>
        )}
        
        <form onSubmit={handleLogin} className="flex flex-col gap-5">
          <div className="flex flex-col gap-2">
            <label className="text-gray-700 font-bold text-xs uppercase tracking-wider" htmlFor="studentName">ชื่อบัญชี (Username)</label>
            <input
              id="studentName"
              type="text"
              placeholder="ใส่ชื่อบัญชีของคุณ"
              className="rounded-xl px-4 py-3.5 bg-gray-50 border border-gray-100 focus:ring-2 focus:ring-blue-500 focus:bg-white outline-none transition-all text-black font-medium"
              value={studentName}
              onChange={(e) => setStudentName(e.target.value)}
              required
            />
          </div>

          <div className="flex flex-col gap-2">
            <label className="text-gray-700 font-bold text-xs uppercase tracking-wider" htmlFor="studentId">รหัสผ่าน (Password)</label>
            <input
              id="studentId"
              //type="password"
              placeholder="ใส่รหัสผ่านของคุณ"
              className="rounded-xl px-4 py-3.5 bg-gray-50 border border-gray-100 focus:ring-2 focus:ring-blue-500 focus:bg-white outline-none transition-all text-black font-medium"
              value={studentId}
              onChange={(e) => setStudentId(e.target.value)}
              required
            />
          </div>

          {error && (
            <div className="bg-red-50 text-red-600 p-3 rounded-xl text-xs text-center border border-red-100 font-bold animate-shake">
              ❌ {error}
            </div>
          )}

          <button
            type="submit"
            disabled={isLoading}
            className="bg-blue-600 text-white py-4 rounded-2xl mt-4 hover:bg-blue-700 active:scale-[0.98] transition-all disabled:bg-gray-400 font-black text-sm uppercase tracking-widest shadow-lg shadow-blue-100"
          >
            {isLoading ? "กำลังตรวจสอบข้อมูล..." : "เข้าสู่ระบบ"}
          </button>

          <div className="text-center mt-6 pt-6 border-t border-gray-50">
            <p className="text-sm text-gray-500 font-medium">
              ยังไม่มีบัญชีใช่ไหม?{" "}
              <a
                href="/register"
                className="text-blue-600 hover:text-blue-800 font-bold transition-colors underline underline-offset-4"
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
    <main className="min-h-screen flex items-center justify-center bg-[#fdfdfd] p-6 font-sans">
      <Suspense fallback={<div className="text-gray-400 animate-pulse font-bold uppercase tracking-widest text-xs">กำลังเตรียมหน้า Login...</div>}>
        <LoginForm />
      </Suspense>
    </main>
  );
}
