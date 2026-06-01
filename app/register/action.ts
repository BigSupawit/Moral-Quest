"use server";

import { createClient, createAdminClient } from "@/lib/supabase/server";
import bcrypt from "bcryptjs";
import { registerSchema } from "@/lib/validations";
import { isJuniorGrade, isSeniorGrade, getGradeNumber } from "@/lib/utils";

// 🛡️ 1. สร้าง In-Memory Store สำหรับดักจับการสแปมสมัครสมาชิกรัวๆ
const regRateLimitStore = new Map<string, { count: number; resetTime: number }>();

/**
 * 📝 ระบบสมัครสมาชิกพร้อมจัดการกิลด์และหัวหน้า (Version Robust & Secured - Fully Hardened)
 */
export async function register(prevState: any, formData: FormData) {
  try {
    // 📦 1. ดึงค่าดิบจากฟอร์มหน้าบ้าน (ต้องใช้พิมพ์เล็กล้วนตามชื่อใน attribute 'name' ของ input เสมอ)
    const formStudentName = formData.get("studentname");
    const formStudentId = formData.get("studentid");
    const formGrade = formData.get("grade");
    const formGuildName = formData.get("guildname");
    const formStudentFullName = formData.get("studentfullname");

    // 🛡️ 2. ตรวจสอบระบบจำกัดความเร็ว (Rate Limit) คัดกรองจากชื่อผู้สมัคร
    const currentTime = Date.now();
    const targetUserKey = String(formStudentName || "").trim().toLowerCase();
    
    if (targetUserKey) {
      const limitData = regRateLimitStore.get(targetUserKey);
      if (limitData) {
        if (currentTime < limitData.resetTime) {
          if (limitData.count >= 3) {
            return { 
              success: false, 
              message: "ระบบตรวจพบการทำรายการถี่เกินไป กรุณารออีก 1 นาทีเพื่อความปลอดภัย" 
            };
          }
          limitData.count += 1;
        } else {
          regRateLimitStore.set(targetUserKey, { count: 1, resetTime: currentTime + 60000 });
        }
      } else {
        regRateLimitStore.set(targetUserKey, { count: 1, resetTime: currentTime + 60000 });
      }
    }

    // 🎯 3. สร้างก้อนข้อมูลรองรับโครงสร้างแบบคู่ขนาน (Dual-Key Object) ส่งเข้า Zod
    // วิธีนี้จะทำให้ Zod Schema อ่านคีย์ผ่านฉลุย ไม่ว่าไฟล์ validations.ts จะเขียนเป็นพิมพ์เล็กหรือ CamelCase ก็ตาม
    const rawDataForValidation = {
      // กลุ่มพิมพ์เล็กล้วน
      studentname: formStudentName,
      studentid: formStudentId,
      grade: formGrade,
      guildname: formGuildName || "",
      studentfullname: formStudentFullName,
      
      // กลุ่ม CamelCase (ตัวอูฐ)
      studentName: formStudentName,
      studentId: formStudentId,
      guildName: formGuildName || "",
      studentFullName: formStudentFullName,
    };

    // ส่งเข้าด่านตรวจ Zod ป้องกันแฮกเกอร์ฝังโค้ดอันตราย
    const validatedFields = registerSchema.safeParse(rawDataForValidation);
    if (!validatedFields.success) {
      console.error("Zod Validation Failed Detailed Info:", validatedFields.error.flatten());
      return { success: false, message: "ข้อมูลไม่ถูกต้องตามรูปแบบที่กำหนด" };
    }

    // 🎯 4. แกะข้อมูลหลังผ่านด่าน Zod ออกมาสวมเข้าตัวแปรตัวเล็กเพื่อใช้คุยกับฐานข้อมูล Supabase
    const vData = validatedFields.data as any;
    const studentname = vData.studentname || vData.studentName;
    const studentid = vData.studentid || vData.studentId;
    const grade = vData.grade;
    const guildname = vData.guildname || vData.guildName || null;
    const studentfullname = vData.studentfullname || vData.studentFullName;

    const supabase = await createAdminClient();

    // 1. ตรวจสอบ Username ซ้ำ
    const { data: existingUser } = await supabase
      .from("users")
      .select("student_id")
      .eq("student_id", studentname)
      .maybeSingle();

    if (existingUser) {
      // 🛡️ 4. หน่วงเวลาแบบสุ่ม (Dynamic Delay) เพื่อเบี่ยงเบนบอทสแกนและป้องกัน Timing Attack
      const timingDelay = Math.floor(Math.random() * 400) + 300;
      await new Promise((resolve) => setTimeout(resolve, timingDelay));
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
        guild_name: guildname || null,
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

    // เคลียร์รอบเมื่อสมัครสำเร็จ
    if (targetUserKey) regRateLimitStore.delete(targetUserKey);

    return { success: true, message: "สมัครสมาชิกสำเร็จ! กำลังไปหน้าเข้าสู่ระบบ..." };

  } catch (error) {
    console.error("Fatal Error during registration:", error);
    return { success: false, message: "เกิดข้อผิดพลาดรุนแรงภายในระบบ" };
  }
}