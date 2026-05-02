'use client';

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

export default function LoginPage() {
  const [studentName, setStudentName] = useState(""); // รับชื่อนักเรียน
  const [studentId, setStudentId] = useState("");     // รับรหัสนักเรียน
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const router = useRouter();

  const handleLogin = async (e: React.FormEvent) => {
  e.preventDefault();
  const supabase = createClient();
  setIsLoading(true);
  setError(null);

  try {
    // 1. 🔍 ด่านแรก: ตรวจสอบในตาราง users สำหรับนักเรียนก่อน
    const { data: studentData, error: studentError } = await supabase
      .from("users")
      .select("*")
      .eq("student_id", studentName)
      .eq("student_password", studentId)
      .maybeSingle();

    if (studentError) throw studentError;

    if (studentData) {
      // ✅ พบข้อมูลนักเรียน -> ไปหน้า user
      router.push("/user");
      router.refresh();
      return; // ออกจากฟังก์ชันทันทีเมื่อพบนักเรียน
    }

    // 2. 🛡️ ด่านที่สอง: หากไม่พบนักเรียน ให้ตรวจสอบในตาราง gm
    // โดยใช้ studentName เทียบกับ gm_id และ studentId เทียบกับ gm_password
    const { data: gmData, error: gmError } = await supabase
      .from("gm")
      .select("*")
      .eq("gm_id", studentName) // ใช้ช่องชื่อในการกรอก ID ของ GM
      .eq("gm_password", studentId) // ใช้ช่องรหัสในการกรอกรหัสของ GM
      .maybeSingle();

    if (gmError) throw gmError;

    if (gmData) {
      // ✅ พบข้อมูล GM -> ไปหน้า gm
      router.push("/gm/photo");
      router.refresh();
    } else {
      // ❌ ไม่พบทั้งคู่
      setError("ชื่อผู้ใช้หรือรหัสผ่านไม่ถูกต้อง");
    }

  } catch (err: any) {
    setError("เกิดข้อผิดพลาดในการเชื่อมต่อระบบ");
  } finally {
    setIsLoading(false);
  }
};

  return (
    <main className="min-h-screen flex items-center justify-center bg-black p-4">
      <div className="w-full max-w-md bg-white p-8 rounded-2xl shadow-xl border border-gray-100">
        <h1 className="text-2xl font-bold text-center mb-2 text-gray-800">Moral Quest Login</h1>
        <h6 className="text-2xl font-bold text-center mb-6 text-gray-800">ดูคะแนนและอับดับ</h6>

        
        <form onSubmit={handleLogin} className="flex flex-col gap-4">
          {/* ช่องกรอกชื่อนักเรียน */}
          <div className="flex flex-col gap-2">
            <label className="text-black font-medium" htmlFor="studentName">ชื่อนักเรียน</label>
            <input
              id="studentName"
              type="text"
              placeholder=""
              className="rounded-md px-4 py-2 border focus:ring-2 focus:ring-blue-500 outline-none"
              value={studentName}
              onChange={(e) => setStudentName(e.target.value)}
              required
            />
          </div>

          {/* ช่องกรอกรหัสนักเรียน */}
          <div className="flex flex-col gap-2">
            <label className="text-black font-medium" htmlFor="studentId">รหัสนักเรียน</label>
            <input
              id="studentId"
              type="text"
              placeholder=""
              className="rounded-md px-4 py-2 border focus:ring-2 focus:ring-blue-500 outline-none"
              value={studentId}
              onChange={(e) => setStudentId(e.target.value)}
              required
            />
          </div>

          {error && <p className="text-sm text-red-500 text-center font-medium">⚠️ {error}</p>}

          <button
            type="submit"
            disabled={isLoading}
            className="bg-black text-white py-2 rounded-md mt-2 hover:bg-gray-800 transition-all disabled:bg-gray-400 font-bold"
          >
            {isLoading ? "กำลังตรวจสอบข้อมูล..." : "เข้าสู่ระบบ"}
          </button>
        <div className="text-center mt-4">
            <p className="text-sm text-black">
              ยังไม่มีบัญชีใช่ไหม {" "}
              <a
                href="/register"
                className="text-black hover:text-blue-400 underline transition-colors font-medium"
              > สมัครสมาชิก
              </a> 
            </p>
          </div>
        </form>
      </div>
    </main>
  );
}