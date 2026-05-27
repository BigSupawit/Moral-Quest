"use server";

import { createAdminClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";
import bcrypt from "bcryptjs";
import { getSession } from "@/lib/session";

/**
 * 👑 ฟังก์ชันจัดการสภานักเรียน (GM) สำหรับคุณครู
 * ปรับปรุงความปลอดภัย: เพิ่มการเช็คสิทธิ์ Admin
 */

export async function addGM(prevState: any, formData: FormData) {
  try {
    const session = await getSession();
    if (!session || session.role !== "admin") {
      return { success: false, message: "ไม่มีสิทธิ์ดำเนินการ" };
    }

    const gm_id = formData.get("gm_id") as string;
    const gm_name = formData.get("gm_name") as string;
    const gm_password = formData.get("gm_password") as string;

    const supabase = await createAdminClient();

    // 🔐 เข้ารหัสผ่านก่อนบันทึก
    const saltRounds = 10;
    const hashedPassword = await bcrypt.hash(gm_password, saltRounds);

    const { error } = await supabase
      .from("gm")
      .insert([
        {
          gm_id,
          gm_name,
          gm_password: hashedPassword,
        },
      ]);

    if (error) {
      if (error.code === '23505') {
        return { success: false, message: "ID สภานี้มีอยู่ในระบบแล้ว" };
      }
      return { success: false, message: "บันทึกไม่สำเร็จ: " + error.message };
    }

    revalidatePath("/admin/gms");
    return { success: true, message: "เพิ่มสภานักเรียนสำเร็จ!" };
  } catch (error) {
    return { success: false, message: "เกิดข้อผิดพลาดภายในเซิร์ฟเวอร์" };
  }
}

export async function deleteGM(id: number) {
  const session = await getSession();
  if (!session || session.role !== "admin") {
    return { success: false, message: "ไม่มีสิทธิ์ดำเนินการ" };
  }

  const supabase = await createAdminClient();
  const { error } = await supabase
    .from("gm")
    .delete()
    .eq("id", id);

  if (!error) {
    revalidatePath("/admin/gms");
    return { success: true };
  }
  return { success: false, message: error.message };
}
