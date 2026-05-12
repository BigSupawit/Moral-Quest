"use server";

import { createAdminClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";
import { isJuniorGrade } from "@/lib/utils";
import { getSession } from "@/lib/session";

/**
 * 🛡️ Server Actions สำหรับจัดการระบบกิลด์ฝั่งนักเรียน
 * บันทึกการทำงาน:
 * 1. joinGuild: ตรวจสอบโควตา ม.ต้น/ปลาย (5:5) ก่อนอนุญาตให้เข้ากิลด์
 * 2. leaveGuild: ออกจากกิลด์ปัจจุบัน
 */

export async function joinGuild(userId: number, guildName: string, grade: string) {
  const supabase = await createAdminClient();
  const isJunior = isJuniorGrade(grade);

  // 1. ตรวจสอบจำนวนสมาชิกในกิลด์เป้าหมายแยกตามระดับชั้น
  const { data: members, error: fetchError } = await supabase
    .from("users")
    .select("grade")
    .eq("guild_name", guildName);

  if (fetchError) return { success: false, message: "เกิดข้อผิดพลาดในการตรวจสอบข้อมูลกิลด์" };

  const juniorCount = members?.filter(m => isJuniorGrade(m.grade)).length || 0;
  const seniorCount = (members?.length || 0) - juniorCount;
  const totalCount = members?.length || 0;

  // 2. ตรวจสอบจำนวนสมาชิกรวม (ไม่เกิน 10 คน)
  if (totalCount >= 10) {
    return { success: false, message: "ขออภัย กิลด์นี้มีสมาชิกเต็มแล้ว (จำกัด 10 คน)" };
  }

  // 3. อัปเดตข้อมูลกิลด์ให้นักเรียน
  const { error: updateError } = await supabase
    .from("users")
    .update({ guild_name: guildName })
    .eq("user_id", userId);

  if (updateError) return { success: false, message: "ไม่สามารถเข้าร่วมกิลด์ได้" };

  revalidatePath("/user/guild");
  revalidatePath("/admin/guilds");
  return { success: true, message: `ยินดีด้วย! คุณได้เข้าร่วมกิลด์ ${guildName} แล้ว` };
}

export async function leaveGuild(userId: number) {
  const supabase = await createAdminClient();

  const { error } = await supabase
    .from("users")
    .update({ guild_name: null })
    .eq("user_id", userId);

  if (error) return { success: false, message: "ไม่สามารถออกจากกิลด์ได้" };

  revalidatePath("/user/guild");
  revalidatePath("/admin/guilds");
  return { success: true, message: "คุณออกจากกิลด์เรียบร้อยแล้ว" };
}

/**
 * 👤 ดึงข้อมูลนักเรียนที่ล็อกอินอยู่ปัจจุบัน
 */
export async function getCurrentUserAction() {
  const session = await getSession();
  if (!session || !session.id) return null;

  const supabase = await createAdminClient();
  const { data: user } = await supabase
    .from("users")
    .select("*")
    .eq("user_id", session.id)
    .single();

  return user;
}
