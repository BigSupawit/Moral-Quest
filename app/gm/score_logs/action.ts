"use server";

import { createAdminClient } from "@/lib/supabase/server";
import { createClient } from "@supabase/supabase-js"; // 👈 เพิ่มการนำเข้าตรง
import { getSession } from "@/lib/session";
import { revalidatePath } from "next/cache";

/**
 * 🗑️ ฟังก์ชันสำหรับยกเลิกการให้คะแนนและลบข้อมูล
 */
export async function undoScoreLog(
  scoreId: number,
  userId: number,
  questsId: number,
  photoId: number
) {
  try {
    // 👮‍♂️ 1. ตรวจสอบสิทธิ์
    const session = await getSession();
    if (!session || (session.role !== "gm" && session.role !== "admin")) {
      return { success: false, message: "สิทธิ์ไม่ถูกต้อง" };
    }

    // 🔒 สร้าง Admin Client แบบตรงเพื่อข้ามปัญหา SSR Helper
    const supabaseAdmin = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.SUPABASE_SERVICE_ROLE_KEY!, // ตรวจสอบชื่อตัวแปรนี้ใน .env.local ด้วยนะครับ
      {
        auth: {
          autoRefreshToken: false,
          persistSession: false
        }
      }
    );

    // 2. 🎯 ดึงคะแนนของภารกิจเพื่อนำมาหักออก
    const { data: questData, error: questError } = await supabaseAdmin
      .from("quests")
      .select("base_points")
      .eq("quests_id", questsId)
      .single();

    if (questError || !questData) {
      return { success: false, message: "ไม่พบข้อมูลภารกิจ" };
    }

    const pointsToDeduct = (questData.base_points || 0) * -1; // ค่าติดลบเพื่อหักออก

    // 3. 🔒 หักคะแนนคืนจากนักเรียน (ใช้ RPC เดิมแต่ส่งค่าติดลบ)
    const { error: updatePointsError } = await supabaseAdmin.rpc("increment_user_points", {
      target_user_id: userId,
      points_to_add: pointsToDeduct,
    });

    if (updatePointsError) {
      console.error("Deduct Points Error:", updatePointsError);
      return { success: false, message: "ไม่สามารถหักคะแนนคืนได้" };
    }

    // 4. 🗑️ ลบข้อมูล (ลบ score_logs ก่อน)
    const { error: deleteLogError } = await supabaseAdmin
      .from("score_logs")
      .delete()
      .eq("score_id", scoreId);

    if (deleteLogError) {
      console.error("Delete Log Error:", deleteLogError);
      return { success: false, message: "ไม่สามารถลบประวัติได้: " + deleteLogError.message };
    }

    // 5. 🗑️ ลบข้อมูลในตาราง photo (ถ้ายังเหลืออยู่)
    // เราไม่เช็ค Error แบบซีเรียสที่นี่ เพราะบางที Database อาจจะลบแบบ Cascade ให้เราแล้ว
    await supabaseAdmin
      .from("photo")
      .delete()
      .eq("photo_id", photoId);

    // 6. 🔄 รีเฟรชข้อมูล
    revalidatePath("/gm/score_logs");
    revalidatePath("/admin");
    revalidatePath("/user");
    revalidatePath("/user/history");

    return { success: true, message: "ยกเลิกรายการและคืนคะแนนสำเร็จแล้ว" };
  } catch (error: any) {
    console.error("Undo Error:", error);
    return { success: false, message: "เกิดข้อผิดพลาดภายในเซิร์ฟเวอร์" };
  }
}
