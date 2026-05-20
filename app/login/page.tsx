'use client';

import { useState, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { loginAction } from "./action";
import { ChevronLeft, Home } from "lucide-react";
import Link from "next/link";

function LoginForm() {
  const [studentName, setStudentName] = useState("");
  const [studentId, setStudentId] = useState("");
  const [showPassword, setShowPassword] = useState(false);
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
        className="flex items-center gap-2 text-black  transition-colors mb-6 w-fit text-sm font-thai group"
      >
        <div className="p-2 bg-white border-[2px] border-black rounded-full shadow-sm group-hover:shadow-md transition-all">
          <ChevronLeft size={16} />
        </div>
        กลับสู่หน้าหลัก
      </Link>

      <div className="bg-white p-8 rounded-3xl shadow-2xl border-[2px] border-black">
        <h1 className="text-[30px] font-[#FFA5DA] text-center mb-2 text-[#000080] tracking-tight font-daruma">Moral Quest Log in</h1>
        <h6 className="text-[10px] font-black font-thai text-center mb-8 text-black uppercase tracking-[0.1em]"></h6>

        {/* แสดงข้อความแจ้งเตือนจากระบบ (ถ้ามี) */}
        {message === "unauthorized" && (
          <div className="mb-6 p-4 bg-amber-50 border border-amber-200 rounded-2xl text-amber-700 text-xs text-center font-bold animate-pulse">
            ⚠️ กรุณาเข้าสู่ระบบก่อนเข้าใช้งานหน้านี้
          </div>
        )}
        
        <form onSubmit={handleLogin} className="flex flex-col gap-5">
          <div className="flex flex-col gap-2">
            <label className="text-gray-700 font-thai text-xs uppercase tracking-wider" htmlFor="studentName">ชื่อบัญชี (Username)</label>
            <input
              id="studentName"
              type="text"
              placeholder=""
              className="rounded-xl px-4 py-3.5 bg-gray-50 border border-black focus:ring-2 focus:ring-black focus:bg-white outline-none transition-all text-black font-medium"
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
              className="w-full rounded-xl px-4 py-3.5 bg-gray-50 border border-black focus:ring-2 focus:ring-black focus:bg-white outline-none transition-all text-black font-medium"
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
            className="bg-[#000080] text-white py-4 rounded-2xl mt-4  hover:text-white active:scale-[0.98] 
            transition-all disabled:bg-[#000080] font-thai text-sm uppercase tracking-widest shadow-lg shadow-blue-100"
          >
            {isLoading ? "กำลังตรวจสอบข้อมูล..." : "เข้าสู่ระบบ"}
          </button>

          <div className="text-center mt-6 pt-6 border-t border-gray-50">
            <p className="text-sm text-gray-500 font-thai">
              ยังไม่มีบัญชีใช่ไหม?{" "}
              <a
                href="/register"
                className="text-[#FF0000] font-thai transition-colors underline underline-offset-4"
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
    <main className="min-h-screen bg-[url('/photo-22.jpg')] bg-cover bg-center bg-no-repeat text-white flex flex-col items-center 
    p-6 md:p-12 font-sans overflow-hidden">
      <Suspense fallback={<div className="text-gray-400 animate-pulse font-bold uppercase tracking-widest text-xs">กำลังเตรียมหน้า Login...</div>}>
        <LoginForm />
      </Suspense>
    </main>
  );
}
