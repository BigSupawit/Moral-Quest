"use server";

import { createClient } from "@/lib/supabase/server";
import bcrypt from "bcryptjs";
import { registerSchema } from "@/lib/validations";

export async function register(prevState: any, formData: FormData) {
  try {
    // 1. ดึงข้อมูลและแปลงเป็น Object
    const rawData = {
      studentname: formData.get("studentname"),
      studentid: formData.get("studentid"),
      grade: formData.get("grade"),
      guildname: formData.get("guildname"),
      studentfullname: formData.get("studentfullname"),
    };

    // 2. ตรวจสอบข้อมูลด้วย Zod (Input Validation)
    const validatedFields = registerSchema.safeParse(rawData);

    if (!validatedFields.success) {
      const errorMsg = validatedFields.error.flatten().formErrors[0] || 
                       Object.values(validatedFields.error.flatten().fieldErrors)[0]?.[0] || 
                       "ข้อมูลไม่ถูกต้อง";
      return {
        success: false,
        message: errorMsg,
      };
    }

    const { studentname, studentid, grade, guildname, studentfullname } = validatedFields.data;

    const supabase = await createClient();

    // 3. ตรวจสอบชื่อซ้ำในระบบ
    const { data: existingUser } = await supabase
      .from("users")
      .select("student_id")
      .eq("student_id", studentname)
      .maybeSingle();

    if (existingUser) {
      return {
        success: false,
        message: "ชื่อบัญชีนี้มีอยู่ในระบบแล้ว",
      };
    }

    // 🛡️ 3.1 ตรวจสอบจำนวนสมาชิกในกิลด์ (จำกัด 10 คน)
    if (guildname) {
      const { count, error: countError } = await supabase
        .from("users")
        .select("*", { count: 'exact', head: true })
        .eq("guild_name", guildname);

      if (countError) {
        console.error("Guild Count Error:", countError);
      } else if (count !== null && count >= 10) {
        return {
          success: false,
          message: `ขออภัย กิลด์ "${guildname}" มีสมาชิกเต็มแล้ว (จำกัด 10 คน)`,
        };
      }
    }

    // 🔐 4. เข้ารหัสรหัสผ่านก่อนบันทึก
    const saltRounds = 10;
    const hashedPassword = await bcrypt.hash(studentid, saltRounds);

    // 5. บันทึกข้อมูลลงตาราง users
    const { error: insertError } = await supabase.from("users").insert([
      {
        student_id: studentname,
        student_password: hashedPassword,
        student_fullname: studentfullname,
        grade: grade,
        guild_name: guildname,
        personal_points: 0, // ⭐️ กำหนดให้เริ่มที่ 0 คะแนน
      },
    ]);

    if (insertError) {
      console.error("Database Insert Error:", insertError);
      return {
        success: false,
        message: "ไม่สามารถบันทึกข้อมูลได้",
      };
    }

    return {
      success: true,
      message: "สมัครสมาชิกสำเร็จ!",
    };

  } catch (error) {
    console.error("Server-side Error:", error);
    return {
      success: false,
      message: "เกิดข้อผิดพลาดภายในเซิร์ฟเวอร์",
    };
  }
}
