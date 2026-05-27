"use server";

import { createAdminClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";
import { getSession } from "@/lib/session";

/**
 * 🛠️ ฟังก์ชันจัดการข้อมูลนักเรียน (User Management) สำหรับคุณครู
 * เพิ่มระบบความปลอดภัย: ตรวจสอบสิทธิ์ Admin ก่อนทำงานทุกครั้ง
 */

export async function updateUser(userId: number, newPoints: number, newGuild: string) {
  // 👮‍♂️ ด่านตรวจสิทธิ์
  const session = await getSession();
  if (!session || session.role !== "admin") {
    return { success: false, message: "สิทธิ์การเข้าถึงไม่ถูกต้อง" };
  }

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
  // 👮‍♂️ ด่านตรวจสิทธิ์
  const session = await getSession();
  if (!session || session.role !== "admin") {
    return { success: false, message: "สิทธิ์การเข้าถึงไม่ถูกต้อง" };
  }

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
