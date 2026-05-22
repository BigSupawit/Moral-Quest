"use server";

import { createClient, createAdminClient } from "@/lib/supabase/server";
import bcrypt from "bcryptjs";
import { registerSchema } from "@/lib/validations";
import { isJuniorGrade, isSeniorGrade, getGradeNumber } from "@/lib/utils";

/**
 * 📝 ระบบสมัครสมาชิกพร้อมจัดการกิลด์และหัวหน้า (Version Robust)
 */
export async function register(prevState: any, formData: FormData) {
  try {
    const rawData = {
      studentname: formData.get("studentname"),
      studentid: formData.get("studentid"),
      grade: formData.get("grade"),
      guildname: formData.get("guildname"),
      studentfullname: formData.get("studentfullname"),
    };

    const validatedFields = registerSchema.safeParse(rawData);
    if (!validatedFields.success) {
      return { success: false, message: "ข้อมูลไม่ถูกต้องตามรูปแบบที่กำหนด" };
    }

    const { studentname, studentid, grade, guildname, studentfullname } = validatedFields.data;
    const supabase = await createAdminClient();

    // 1. ตรวจสอบ Username ซ้ำ
    const { data: existingUser } = await supabase
      .from("users")
      .select("student_id")
      .eq("student_id", studentname)
      .maybeSingle();

    if (existingUser) {
      return { success: false, message: "ชื่อบัญชีนี้มีอยู่ในระบบแล้ว" };
    }

    // 2. ตรวจสอบโควตากิลด์ (จำกัด 10 คน)
    if (guildname) {
      const { count } = await supabase
        .from("users")
        .select("*", { count: 'exact', head: true })
        .eq("guild_name", guildname);

      if (count !== null && count >= 10) {
        return { success: false, message: `ขออภัย กิลด์ "${guildname}" เต็มแล้ว (จำกัด 10 คน)` };
      }
    }

    // 3. เข้ารหัสรหัสผ่าน
    const hashedPassword = await bcrypt.hash(studentid, 10);

    // 4. บันทึกข้อมูลลงตาราง users
    const { data: newUser, error: insertError } = await supabase.from("users").insert([
      {
        student_id: studentname,
        student_password: hashedPassword,
        student_fullname: studentfullname,
        grade: grade,
        guild_name: null,
        personal_points: 0,
        is_guild_approved: false,
      },
    ])
    .select("user_id")
    .single();

    if (insertError || !newUser) {
      console.error("User Registration Error:", insertError);
      return { success: false, message: "สมัครสมาชิกไม่สำเร็จ กรุณาลองใหม่อีกครั้ง" };
    }

    return { success: true, message: "สมัครสมาชิกสำเร็จ! กำลังไปหน้าเข้าสู่ระบบ..." };

  } catch (error) {
    console.error("Fatal Error during registration:", error);
    return { success: false, message: "เกิดข้อผิดพลาดรุนแรงภายในระบบ" };
  }
}
