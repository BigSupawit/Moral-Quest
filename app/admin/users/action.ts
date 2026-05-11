"use server";

import { createAdminClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";

/**
 * 🛠️ ฟังก์ชันจัดการข้อมูลนักเรียน (User Management) สำหรับคุณครู
 * บันทึกการทำงาน:
 * 1. updateUser: อนุญาตให้ครูแก้ไข "ชื่อกิลด์" และ "คะแนน" ของนักเรียนได้ในกรณีฉุกเฉิน
 * 2. deleteUser: ลบนักเรียนออกจากระบบ
 */

export async function updateUser(userId: number, newPoints: number, newGuild: string) {
  const supabase = await createAdminClient();
  
  const { error } = await supabase
    .from("users")
    .update({ 
      personal_points: newPoints, 
      guild_name: newGuild 
    })
    .eq("user_id", userId);

  if (error) {
    return { success: false, message: error.message };
  }

  // รีเฟรชหน้ากระดานคะแนนให้สะท้อนค่าใหม่
  revalidatePath("/admin/users");
  revalidatePath("/user"); 
  return { success: true, message: "อัปเดตข้อมูลนักเรียนสำเร็จ!" };
}

export async function deleteUser(userId: number) {
  const supabase = await createAdminClient();
  const { error } = await supabase
    .from("users")
    .delete()
    .eq("user_id", userId);

  if (!error) {
    revalidatePath("/admin/users");
    revalidatePath("/user");
    return { success: true };
  }
  return { success: false, message: error.message };
}
