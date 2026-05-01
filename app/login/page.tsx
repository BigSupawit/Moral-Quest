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
      // 🔍 ตรวจสอบว่ามีแถวที่มี "ชื่อ" และ "รหัส" ตรงกันในตาราง users หรือไม่
      const { data, error: queryError } = await supabase
        .from("users")
        .select("*")
        .eq("student_name", studentName)
        .eq("student_id", studentId) // ตรวจสอบว่าตรงทั้งสองค่า
        .maybeSingle();

      if (queryError) throw queryError;

      if (!data) {
        setError("ไม่พบชื่อนักเรียนหรือรหัสนี้ในระบบ");
      } else {
        // ✅ หากพบข้อมูล ให้เข้าระบบ (ในที่นี้คือส่งไปหน้าผลลัพธ์)
        // หมายเหตุ: วิธีนี้ไม่ได้สร้าง Auth Session แต่เป็นการตรวจสอบ Record พื้นฐาน
        router.push("/user"); 
        router.refresh();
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