"use server";

import { createAdminClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";
import { getSession } from "@/lib/session";

/**
 * 🎨 บันทึกการตั้งค่าสมุดบันทึก (Scrapbook) ของนักเรียน
 * ป้องกัน ID Spoofing โดยใช้ ID จาก Session เท่านั้น
 */
export async function updateBookSettings(color: string, title: string, theme: string, titleColor: string) {
  // 👮‍♂️ ด่านตรวจ: ใช้ ID จาก Server Session เท่านั้น
  const session = await getSession();
  if (!session) {
    return { success: false, message: "กรุณาล็อกอินใหม่" };
  }

  const userId = session.id;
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

  revalidatePath("/user/history");
  return { success: true, message: "บันทึกดีไซน์สมุดของคุณเรียบร้อยแล้ว!" };
}

/**
 * 🎨 อัปเดตสไตล์ของรูปภาพรายบุคคล (กรอบและสติ๊กเกอร์)
 */
export async function updateLogPhotoStyle(logId: number, frame: string, sticker: string) {
  const session = await getSession();
  if (!session) return { success: false, message: "Unauthorized" };

  const supabase = await createAdminClient();

  // 🛡️ ตรวจสอบว่า Log นี้เป็นของนักเรียนคนนี้จริงๆ หรือไม่
  const { data: logEntry } = await supabase
    .from("score_logs")
    .select("user_id")
    .eq("score_id", logId)
    .single();

  if (!logEntry || logEntry.user_id !== session.id) {
    return { success: false, message: "คุณไม่มีสิทธิ์แก้ไขรูปภาพนี้" };
  }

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
