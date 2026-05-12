"use server";

import { createAdminClient } from "@/lib/supabase/server";

export async function createQuest(prevState: any, formData: FormData) {
  try {
    const title = formData.get("title") as string;
    const description = formData.get("description") as string;
    const base_points = parseInt(formData.get("base_points") as string);
    const type = formData.get("type") as string;
    const expiresAtRaw = formData.get("expires_at") as string; // 🎯 รับค่าเวลา

    const supabase = await createAdminClient();

    const { error } = await supabase
      .from("quests")
      .insert([
        {
          title,
          description,
          base_points,
          type,
          is_active: true,
          expires_at: expiresAtRaw ? new Date(expiresAtRaw).toISOString() : null, // 🎯 บันทึกเวลา
        },
      ]);

    if (error) {
      console.error("Quest Insert Error:", error.message);
      return { success: false, message: "บันทึกไม่สำเร็จ: " + error.message };
    }

    return { success: true, message: "สร้างภารกิจใหม่สำเร็จ!" };
  } catch (error) {
    return { success: false, message: "เกิดข้อผิดพลาดภายในเซิร์ฟเวอร์" };
  }
}