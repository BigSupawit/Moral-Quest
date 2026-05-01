import { redirect } from "next/navigation";

import { createClient } from "@/lib/supabase/server";
import { InfoIcon } from "lucide-react";
import { FetchDataSteps } from "@/components/tutorial/fetch-data-steps";
import { Suspense } from "react";

async function UserDetails() {
  const supabase = await createClient();
  const { data, error } = await supabase.auth.getClaims();

  // แทนที่จะ redirect ให้ส่งค่า null ไปบอกหน้าหลักว่า "ยังไม่ได้ล็อกอิน"
  if (error || !data?.claims) {
    return null;
  }

  return JSON.stringify(data.claims, null, 2);
}
import Link from "next/link"; // นำเข้า Link สำหรับการนำทาง

export default function ProtectedPage() {
  return (
    <div className="flex-1 w-full flex flex-col gap-12 p-8">
      <div className="w-full"></div>

      <div className="flex flex-col items-center justify-center py-10 border-2 border-dashed rounded-2xl bg-black">
        <h2 className="font-bold text-2xl mb-6 text-white">
          ยินตอนรับสู่ Moral Quest
        </h2>

        {/* ส่วนแสดงผลข้อมูล หรือ ปุ่มกด */}
        <Suspense fallback={<p>กำลังตรวจสอบสิทธิ์...</p>}>
          {/* หาก UserDetails คืนค่า null (ยังไม่ได้ล็อกอิน) ให้แสดงปุ่มนี้ */}
          <div className="mt-4">
            <Link
              href="/login"
              className="px-8 py-3 bg-white text-black rounded-xl font-bold hover:bg-gray-800 transition-all shadow-lg"
            >
              ไปหน้าเข้าสู่ระบบสำหรับนักเรียน
            </Link>
          </div>
        </Suspense>
      </div>
    </div>
  );
}
