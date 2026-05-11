"use server";

import { redirect } from "next/navigation";
import { createClient, createAdminClient } from "@/lib/supabase/server"; // 👈 เพิ่ม createAdminClient มาเพื่อข้าม RLS
import { cookies } from "next/headers";
import { encrypt } from "@/lib/session";
import bcrypt from "bcryptjs";
import { loginSchema } from "@/lib/validations";

/**
 * 🚀 ฟังก์ชันสำหรับ Login (Server Action)
 * บันทึกการทำงาน:
 * 1. ตรวจสอบข้อมูลนำเข้าด้วย Zod
 * 2. ตรวจสอบสิทธิ์ในตาราง 'users' (นักเรียน)
 * 3. ตรวจสอบสิทธิ์ในตาราง 'gm' (สภานักเรียน)
 * 4. ตรวจสอบสิทธิ์ในตาราง 'admin' (คุณครู)
 */
export async function loginAction(formData: {
  studentName: string;
  studentId: string;
}) {
  const { studentName, studentId } = formData;
  const supabase = await createClient(); // สำหรับ User และ GM
  const supabaseAdmin = await createAdminClient();
  const cookieStore = await cookies();

  // 🛡️ 1. Input Validation ด้วย Zod
  const validatedFields = loginSchema.safeParse(formData);
  if (!validatedFields.success) {
    const errorMsg =
      validatedFields.error.flatten().formErrors[0] ||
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
      let isPasswordMatch = false;
      const storedPassword = studentData.student_password || "";

      if (
        storedPassword.startsWith("$2b$") ||
        storedPassword.startsWith("$2a$")
      ) {
        isPasswordMatch = await bcrypt.compare(studentId, storedPassword);
      } else {
        isPasswordMatch = studentId === storedPassword;
      }

      if (isPasswordMatch) {
        const sessionData = {
          id: studentData.user_id || studentData.id,
          role: "user",
          name: studentData.student_fullname,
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

    // 3. 🛡️ ตรวจสอบในตาราง gm (สภานักเรียน)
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

      if (
        storedGMPassword.startsWith("$2b$") ||
        storedGMPassword.startsWith("$2a$")
      ) {
        isGMPasswordMatch = await bcrypt.compare(studentId, storedGMPassword);
      } else {
        isGMPasswordMatch = studentId === storedGMPassword;
      }

      if (isGMPasswordMatch) {
        const sessionData = {
          id: gmData.gm_id,
          role: "gm",
          name: gmData.gm_name || "GM Admin",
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

    // 🛡️ --- 4. เพิ่มใหม่: ตรวจสอบในตาราง admin (คุณครู/ผู้ดูแลระบบ) ---
    const { data: adminData, error: adminError } = await supabaseAdmin
      .from("admin") // ชื่อตารางตามที่คุณให้มา
      .select("*")
      .eq("admin_user", studentName) // เช็คจาก admin_user
      .maybeSingle();

    if (adminError) {
      console.error("Database Admin Error:", adminError);
    }

    if (adminData) {
      let isAdminPasswordMatch = false;
      const storedAdminPassword = adminData.admin_password || "";

      // รองรับทั้ง Bcrypt และ Plain Text (ตามข้อมูลตัวอย่าง '123456')
      if (
        storedAdminPassword.startsWith("$2b$") ||
        storedAdminPassword.startsWith("$2a$")
      ) {
        isAdminPasswordMatch = await bcrypt.compare(
          studentId,
          storedAdminPassword,
        );
      } else {
        isAdminPasswordMatch = studentId === storedAdminPassword;
      }

      if (isAdminPasswordMatch) {
        const sessionData = {
          id: adminData.id,
          role: "admin", // 👈 กำหนด Role เป็น admin
          name: adminData.admin_name || "Admin",
        };
        const encryptedSession = await encrypt(sessionData);

        cookieStore.set("mq-session-v2", encryptedSession, {
          httpOnly: true,
          secure: process.env.NODE_ENV === "production",
          sameSite: "lax",
          maxAge: 60 * 60 * 24,
          path: "/",
        });
        return { success: true, role: "admin" };
      }
    }

    // 🛑 หน่วงเวลาเพื่อความปลอดภัย และส่ง error ถ้าไม่เจอที่ไหนเลย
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
