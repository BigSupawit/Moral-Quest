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
      // 🛡️ ตรวจสอบการโดนล็อกบัญชี (Brute-force Protection)
      if (studentData.locked_until) {
        const lockTime = new Date(studentData.locked_until).getTime();
        const now = new Date().getTime();
        if (lockTime > now) {
          const remainingMinutes = Math.ceil((lockTime - now) / (1000 * 60));
          return { 
            success: false, 
            message: `บัญชีถูกระงับชั่วคราว กรุณาลองใหม่ในอีก ${remainingMinutes} นาที` 
          };
        }
      }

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
        // ✅ ล็อกอินสำเร็จ: รีเซ็ตสถานะการล็อก
        await supabaseAdmin
          .from("users")
          .update({ failed_attempts: 0, locked_until: null })
          .eq("user_id", studentData.user_id);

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
      } else {
        // ❌ รหัสผ่านผิด: บันทึกประวัติการพลาด
        const newAttempts = (studentData.failed_attempts || 0) + 1;
        let updateData: any = { failed_attempts: newAttempts };

        if (newAttempts >= 5) {
          const lockUntil = new Date();
          lockUntil.setMinutes(lockUntil.getMinutes() + 5); // ล็อก 15 นาที
          updateData.locked_until = lockUntil.toISOString();
        }

        await supabaseAdmin
          .from("users")
          .update(updateData)
          .eq("user_id", studentData.user_id);

        const remaining = 5 - newAttempts;
        const errorMsg = newAttempts >= 5 
          ? "คุณระบุรหัสผ่านผิดเกิน 5 ครั้ง บัญชีถูกระงับ 5 นาที" 
          : `รหัสผ่านไม่ถูกต้อง (เหลือโอกาสอีก ${remaining} ครั้ง)`;
          
        return { success: false, message: errorMsg };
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
      // 🛡️ ตรวจสอบการโดนล็อกบัญชี (GM Brute-force Protection)
      if (gmData.locked_until) {
        const lockTime = new Date(gmData.locked_until).getTime();
        const now = new Date().getTime();
        if (lockTime > now) {
          const remainingMinutes = Math.ceil((lockTime - now) / (1000 * 60));
          return { 
            success: false, 
            message: `บัญชี GM ถูกระงับชั่วคราว กรุณาลองใหม่ในอีก ${remainingMinutes} นาที` 
          };
        }
      }

      let isPasswordMatch = false;
      const storedPassword = gmData.gm_password || "";

      if (
        storedPassword.startsWith("$2b$") ||
        storedPassword.startsWith("$2a$")
      ) {
        isPasswordMatch = await bcrypt.compare(studentId, storedPassword);
      } else {
        isPasswordMatch = studentId === storedPassword;
      }

      if (isPasswordMatch) {
        // ✅ ล็อกอินสำเร็จ: รีเซ็ตสถานะการล็อก
        await supabaseAdmin
          .from("gm")
          .update({ failed_attempts: 0, locked_until: null })
          .eq("gm_id", gmData.gm_id);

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
      } else {
        // ❌ รหัสผ่านผิด: บันทึกประวัติการพลาด
        const newAttempts = (gmData.failed_attempts || 0) + 1;
        let updateData: any = { failed_attempts: newAttempts };

        if (newAttempts >= 5) {
          const lockUntil = new Date();
          lockUntil.setMinutes(lockUntil.getMinutes() + 15);
          updateData.locked_until = lockUntil.toISOString();
        }

        await supabaseAdmin
          .from("gm")
          .update(updateData)
          .eq("gm_id", gmData.gm_id);

        const remaining = 5 - newAttempts;
        const errorMsg = newAttempts >= 5 
          ? "GM ระบุรหัสผ่านผิดเกิน 5 ครั้ง บัญชีถูกระงับ 15 นาที" 
          : `รหัสผ่าน GM ไม่ถูกต้อง (เหลือโอกาสอีก ${remaining} ครั้ง)`;
          
        return { success: false, message: errorMsg };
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
      // 🛡️ ตรวจสอบการโดนล็อกบัญชี (Admin Brute-force Protection)
      if (adminData.locked_until) {
        const lockTime = new Date(adminData.locked_until).getTime();
        const now = new Date().getTime();
        if (lockTime > now) {
          const remainingMinutes = Math.ceil((lockTime - now) / (1000 * 60));
          return { 
            success: false, 
            message: `บัญชี Admin ถูกระงับชั่วคราว กรุณาลองใหม่ในอีก ${remainingMinutes} นาที` 
          };
        }
      }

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
        // ✅ ล็อกอินสำเร็จ: รีเซ็ตสถานะการล็อก
        await supabaseAdmin
          .from("admin")
          .update({ failed_attempts: 0, locked_until: null })
          .eq("id", adminData.id);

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
      } else {
        // ❌ รหัสผ่านผิด: บันทึกประวัติการพลาด
        const newAttempts = (adminData.failed_attempts || 0) + 1;
        let updateData: any = { failed_attempts: newAttempts };

        if (newAttempts >= 5) {
          const lockUntil = new Date();
          lockUntil.setMinutes(lockUntil.getMinutes() + 15);
          updateData.locked_until = lockUntil.toISOString();
        }

        await supabaseAdmin
          .from("admin")
          .update(updateData)
          .eq("id", adminData.id);

        const remaining = 5 - newAttempts;
        const errorMsg = newAttempts >= 5 
          ? "Admin ระบุรหัสผ่านผิดเกิน 5 ครั้ง บัญชีถูกระงับ 15 นาที" 
          : `รหัสผ่าน Admin ไม่ถูกต้อง (เหลือโอกาสอีก ${remaining} ครั้ง)`;
          
        return { success: false, message: errorMsg };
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
