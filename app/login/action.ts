"use server";

import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { cookies } from "next/headers";
import { encrypt } from "@/lib/session";
import bcrypt from "bcryptjs";
import { loginSchema } from "@/lib/validations";

/**
 * 🚀 ฟังก์ชันสำหรับ Login (Server Action)
 */
export async function loginAction(formData: { studentName: string; studentId: string }) {
  const { studentName, studentId } = formData;
  const supabase = await createClient();
  const cookieStore = await cookies();

  // 🛡️ 1. Input Validation ด้วย Zod
  const validatedFields = loginSchema.safeParse(formData);
  if (!validatedFields.success) {
    // ใช้ flatten() เพื่อดึงข้อความ Error ออกมาอย่างปลอดภัย
    const errorMsg = validatedFields.error.flatten().formErrors[0] || 
                     Object.values(validatedFields.error.flatten().fieldErrors)[0]?.[0] || 
                     "ข้อมูลไม่ถูกต้อง";
    return { success: false, message: errorMsg };
  }

  try {
    // 2. 🔍 ตรวจสอบในตาราง users (นักเรียน)
    const { data: studentData, error: studentError } = await supabase
      .from("users")
      .select("*")
      .eq("student_id", studentName) 
      .maybeSingle();

    if (studentError) {
      console.error("Database Student Error:", studentError);
      throw studentError;
    }

    if (studentData) {
      // 🔐 ตรวจสอบรหัสผ่าน (รองรับทั้ง Hash และ Plain Text ชั่วคราว)
      let isPasswordMatch = false;
      const storedPassword = studentData.student_password || "";
      
      if (storedPassword.startsWith("$2b$") || storedPassword.startsWith("$2a$")) {
        isPasswordMatch = await bcrypt.compare(studentId, storedPassword);
      } else {
        // ⚠️ หมายเหตุ: ควรย้ายไปใช้ Hash ทั้งหมดในอนาคต
        isPasswordMatch = studentId === storedPassword;
      }

      if (isPasswordMatch) {
        const sessionData = {
          id: studentData.user_id || studentData.id,
          role: "user",
          name: studentData.student_fullname
        };
        const encryptedSession = await encrypt(sessionData);

        cookieStore.set("mq-session-v2", encryptedSession, {
          httpOnly: true,
          secure: process.env.NODE_ENV === "production", 
          sameSite: "lax",
          maxAge: 60 * 60 * 24,
          path: "/",
        });
        return { success: true, role: "user" };
      }
    }

    // 3. 🛡️ ตรวจสอบในตาราง gm
    const { data: gmData, error: gmError } = await supabase
      .from("gm")
      .select("*")
      .eq("gm_id", studentName)
      .maybeSingle();

    if (gmError) {
      console.error("Database GM Error:", gmError);
      throw gmError;
    }

    if (gmData) {
      let isGMPasswordMatch = false;
      const storedGMPassword = gmData.gm_password || "";

      if (storedGMPassword.startsWith("$2b$") || storedGMPassword.startsWith("$2a$")) {
        isGMPasswordMatch = await bcrypt.compare(studentId, storedGMPassword);
      } else {
        // ⚠️ หมายเหตุ: ควรย้ายไปใช้ Hash ทั้งหมดในอนาคต
        isGMPasswordMatch = studentId === storedGMPassword;
      }

      if (isGMPasswordMatch) {
        const sessionData = {
          id: gmData.gm_id,
          role: "gm",
          name: "GM Admin"
        };
        const encryptedSession = await encrypt(sessionData);

        cookieStore.set("mq-session-v2", encryptedSession, {
          httpOnly: true,
          secure: process.env.NODE_ENV === "production",
          sameSite: "lax",
          maxAge: 60 * 60 * 24,
          path: "/",
        });
        return { success: true, role: "gm" };
      }
    }

    // 🛑 หน่วงเวลาเพื่อความปลอดภัย
    await new Promise((resolve) => setTimeout(resolve, 1000));

    return { success: false, message: "ชื่อบัญชีหรือรหัสผ่านไม่ถูกต้อง" };

  } catch (err) {
    console.error("Login Error Details:", err);
    return { success: false, message: "เกิดข้อผิดพลาดในการเชื่อมต่อระบบ" };
  }
}

/**
 * 🚪 ฟังก์ชันสำหรับออกจากระบบ
 */
export async function signOutAction() {
  const cookieStore = await cookies();
  cookieStore.delete("mq-session-v2");
  return redirect("/login");
}
