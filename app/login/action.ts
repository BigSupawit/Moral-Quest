"use server";

import { redirect } from "next/navigation";
import { createClient, createAdminClient } from "@/lib/supabase/server";
import { cookies, headers } from "next/headers";  // เพิ่ม headers
import { encrypt } from "@/lib/session";
import bcrypt from "bcryptjs";
import { loginSchema } from "@/lib/validations";

// Rate limit store
const ipAttempts = new Map<string, { count: number; resetAt: number }>();

function checkIpRateLimit(ip: string): boolean {
  const now = Date.now();
  const record = ipAttempts.get(ip);
  if (!record || now > record.resetAt) {
    ipAttempts.set(ip, { count: 1, resetAt: now + 60_000 });
    return true;
  }
  if (record.count >= 10) return false;
  record.count++;
  return true;
}

// Cookie options รวมไว้ที่เดียว แก้ง่าย
const cookieOptions = {
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "lax" as const,   // เปลี่ยนกลับเป็น lax — strict ทำให้ redirect พัง
  maxAge: 60 * 60 * 8,
  path: "/",
};

export async function loginAction(formData: {
  studentName: string;
  studentId: string;
}) {
  const { studentName, studentId } = formData;

  // ตรวจ Rate Limit ก่อนเลย
  const headersList = await headers();
  const ip =
    headersList.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    headersList.get("x-real-ip") ||
    "unknown";

  if (!checkIpRateLimit(ip)) {
    return {
      success: false,
      message: "ลองเข้าสู่ระบบบ่อยเกินไป กรุณารอ 1 นาทีแล้วลองใหม่",
    };
  }

  // ตรวจ Origin (ป้องกัน CSRF)
  const origin = headersList.get("origin");
  const host = headersList.get("host");
  if (origin && host && !origin.includes(host)) {
    return { success: false, message: "คำขอไม่ถูกต้อง" };
  }

  const supabase = await createClient();
  const supabaseAdmin = await createAdminClient();
  const cookieStore = await cookies();

  const validatedFields = loginSchema.safeParse(formData);
  if (!validatedFields.success) {
    const errorMsg =
      validatedFields.error.flatten().formErrors[0] ||
      Object.values(validatedFields.error.flatten().fieldErrors)[0]?.[0] ||
      "ข้อมูลไม่ถูกต้อง";
    return { success: false, message: errorMsg };
  }

  try {
    // ตรวจสอบ users
    const { data: studentData } = await supabase
      .from("users")
      .select("*")
      .eq("student_id", studentName)
      .maybeSingle();

    if (studentData) {
      if (
        studentData.locked_until &&
        new Date(studentData.locked_until).getTime() > Date.now()
      ) {
        const remainingMinutes = Math.ceil(
          (new Date(studentData.locked_until).getTime() - Date.now()) / 60000
        );
        return {
          success: false,
          message: `บัญชีถูกระงับชั่วคราว ลองใหม่ในอีก ${remainingMinutes} นาที`,
        };
      }

      let isPasswordMatch = false;
      let shouldMigrate = false;
      const storedPassword = studentData.student_password || "";

      if (storedPassword.startsWith("$2b$") || storedPassword.startsWith("$2a$")) {
        isPasswordMatch = await bcrypt.compare(studentId, storedPassword);
      } else {
        isPasswordMatch = studentId === storedPassword;
        shouldMigrate = isPasswordMatch;
      }

      if (isPasswordMatch) {
        let updateData: any = { failed_attempts: 0, locked_until: null };
        if (shouldMigrate) {
          updateData.student_password = await bcrypt.hash(studentId, 10);
        }
        await supabaseAdmin
          .from("users")
          .update(updateData)
          .eq("user_id", studentData.user_id);

        const sessionData = {
          id: studentData.user_id,
          role: "user",
          name: studentData.student_fullname,
        };
        const encryptedSession = await encrypt(sessionData);
        cookieStore.set("mq-session-v2", encryptedSession, cookieOptions);
        return { success: true, role: "user" };
      } else {
        const newAttempts = (studentData.failed_attempts || 0) + 1;
        let failUpdate: any = { failed_attempts: newAttempts };
        if (newAttempts >= 5) {
          const lockUntil = new Date();
          lockUntil.setMinutes(lockUntil.getMinutes() + 5);
          failUpdate.locked_until = lockUntil.toISOString();
        }
        await supabaseAdmin
          .from("users")
          .update(failUpdate)
          .eq("user_id", studentData.user_id);
        return {
          success: false,
          message:
            newAttempts >= 5
              ? "บัญชีถูกระงับ 5 นาที"
              : `รหัสผ่านไม่ถูกต้อง (เหลืออีก ${5 - newAttempts} ครั้ง)`,
        };
      }
    }

    // ตรวจสอบ gm
    const { data: gmData } = await supabase
      .from("gm")
      .select("*")
      .eq("gm_id", studentName)
      .maybeSingle();

    if (gmData) {
      if (
        gmData.locked_until &&
        new Date(gmData.locked_until).getTime() > Date.now()
      ) {
        return { success: false, message: "บัญชี GM ถูกระงับชั่วคราว" };
      }

      let isPasswordMatch = false;
      let shouldMigrate = false;
      const storedPassword = gmData.gm_password || "";

      if (storedPassword.startsWith("$2b$") || storedPassword.startsWith("$2a$")) {
        isPasswordMatch = await bcrypt.compare(studentId, storedPassword);
      } else {
        isPasswordMatch = studentId === storedPassword;
        shouldMigrate = isPasswordMatch;
      }

      if (isPasswordMatch) {
        let updateData: any = { failed_attempts: 0, locked_until: null };
        if (shouldMigrate) {
          updateData.gm_password = await bcrypt.hash(studentId, 10);
        }
        await supabaseAdmin
          .from("gm")
          .update(updateData)
          .eq("gm_id", gmData.gm_id);

        const sessionData = {
          id: gmData.gm_id,
          role: "gm",
          name: gmData.gm_name || "GM Admin",
        };
        const encryptedSession = await encrypt(sessionData);
        cookieStore.set("mq-session-v2", encryptedSession, cookieOptions);
        return { success: true, role: "gm" };
      } else {
        const newAttempts = (gmData.failed_attempts || 0) + 1;
        let failUpdate: any = { failed_attempts: newAttempts };
        if (newAttempts >= 5) {
          const lockUntil = new Date();
          lockUntil.setMinutes(lockUntil.getMinutes() + 15);
          failUpdate.locked_until = lockUntil.toISOString();
        }
        await supabaseAdmin
          .from("gm")
          .update(failUpdate)
          .eq("gm_id", gmData.gm_id);
        return { success: false, message: "รหัสผ่าน GM ไม่ถูกต้อง" };
      }
    }

    // ตรวจสอบ admin
    const { data: adminData } = await supabaseAdmin
      .from("admin")
      .select("*")
      .eq("admin_user", studentName)
      .maybeSingle();

    if (adminData) {
      if (
        adminData.locked_until &&
        new Date(adminData.locked_until).getTime() > Date.now()
      ) {
        return { success: false, message: "บัญชี Admin ถูกระงับชั่วคราว" };
      }

      let isAdminPasswordMatch = false;
      let shouldMigrate = false;
      const storedAdminPassword = adminData.admin_password || "";

      if (
        storedAdminPassword.startsWith("$2b$") ||
        storedAdminPassword.startsWith("$2a$")
      ) {
        isAdminPasswordMatch = await bcrypt.compare(studentId, storedAdminPassword);
      } else {
        isAdminPasswordMatch = studentId === storedAdminPassword;
        shouldMigrate = isAdminPasswordMatch;
      }

      if (isAdminPasswordMatch) {
        let updateData: any = { failed_attempts: 0, locked_until: null };
        if (shouldMigrate) {
          updateData.admin_password = await bcrypt.hash(studentId, 10);
        }
        await supabaseAdmin
          .from("admin")
          .update(updateData)
          .eq("id", adminData.id);

        const sessionData = {
          id: adminData.id,
          role: "admin",
          name: adminData.admin_name || "Admin",
        };
        const encryptedSession = await encrypt(sessionData);
        cookieStore.set("mq-session-v2", encryptedSession, cookieOptions);
        return { success: true, role: "admin" };
      } else {
        const newAttempts = (adminData.failed_attempts || 0) + 1;
        let failUpdate: any = { failed_attempts: newAttempts };
        if (newAttempts >= 5) {
          const lockUntil = new Date();
          lockUntil.setMinutes(lockUntil.getMinutes() + 15);
          failUpdate.locked_until = lockUntil.toISOString();
        }
        await supabaseAdmin
          .from("admin")
          .update(failUpdate)
          .eq("id", adminData.id);
        return { success: false, message: "รหัสผ่าน Admin ไม่ถูกต้อง" };
      }
    }

    await new Promise((resolve) => setTimeout(resolve, 1000));
    return { success: false, message: "ชื่อบัญชีหรือรหัสผ่านไม่ถูกต้อง" };
  } catch {
    return { success: false, message: "เกิดข้อผิดพลาดในการเชื่อมต่อระบบ" };
  }
}

export async function signOutAction() {
  const cookieStore = await cookies();
  cookieStore.delete("mq-session-v2");
  return redirect("/login");
}