"use server";

import { createClient } from "@/lib/supabase/server";

export async function createQuest(prevState: any, formData: FormData) {
  try {
    const title = formData.get("title") as string;
    const description = formData.get("description") as string;
    const base_points = parseInt(formData.get("base_points") as string);
    const type = formData.get("type") as string;

    const supabase = await createClient();

    // บันทึกลงตาราง quests
    const { error } = await supabase
      .from("quests")
      .insert([
        {
          title,
          description,
          base_points,
          type,
          is_active: true, // ตั้งค่าให้เปิดใช้งานทันที
        },
      ]);

    if (error) {
      console.error("Quest Insert Error:", error);
      return { success: false, message: "ไม่สามารถบันทึกภารกิจได้" };
    }

    return { success: true, message: "สร้างภารกิจใหม่สำเร็จ!" };

  } catch (error) {
    return { success: false, message: "เกิดข้อผิดพลาดภายในเซิร์ฟเวอร์" };
  }
}