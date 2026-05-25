"use server";

import { createAdminClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";

/**
 * 🎨 บันทึกการตั้งค่าสมุดบันทึก (Scrapbook) ของนักเรียน
 * @param userId - ID ของนักเรียน
 * @param color - รหัสสี HEX ของหน้าปก
 * @param title - ชื่อหัวข้อสมุด
 * @param theme - รูปแบบกระดาษด้านใน
 * @param titleColor - สีตัวหนังสือหน้าปก
 */
export async function updateBookSettings(userId: number, color: string, title: string, theme: string, titleColor: string) {
  const supabase = await createAdminClient();

  const { error } = await supabase
    .from("users")
    .update({ 
      book_color: color, 
      book_title: title,
      book_theme: theme,
      book_title_color: titleColor
    })
    .eq("user_id", userId);

  if (error) {
    console.error("Error updating book settings:", error);
    return { success: false, message: "ไม่สามารถบันทึกการตั้งค่าได้" };
  }

  // รีเฟรชข้อมูลในหน้าประวัติเพื่อให้เห็นการเปลี่ยนแปลงทันที
  revalidatePath("/user/history");
  
  return { success: true, message: "บันทึกดีไซน์สมุดของคุณเรียบร้อยแล้ว!" };
}

/**
 * 🎨 อัปเดตสไตล์ของรูปภาพรายบุคคล (กรอบและสติ๊กเกอร์)
 */
export async function updateLogPhotoStyle(logId: number, frame: string, sticker: string) {
  const supabase = await createAdminClient();

  const { error } = await supabase
    .from("score_logs")
    .update({ 
      frame_style: frame, 
      sticker_id: sticker 
    })
    .eq("score_id", logId);

  if (error) {
    console.error("Error updating photo style:", error);
    return { success: false, message: "ไม่สามารถบันทึกสไตล์รูปได้" };
  }

  revalidatePath("/user/history");
  return { success: true, message: "ตกแต่งรูปภาพเรียบร้อยแล้ว!" };
}
