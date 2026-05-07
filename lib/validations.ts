import { z } from "zod";

// 📋 Schema สำหรับการสมัครสมาชิก
export const registerSchema = z.object({
  studentname: z
    .string()
    .min(3, "ชื่อบัญชีต้องมีอย่างน้อย 3 ตัวอักษร")
    .max(20, "ชื่อบัญชีต้องไม่เกิน 20 ตัวอักษร")
    .regex(/^[a-zA-Z0-9_]+$/, "ชื่อบัญชีต้องเป็นภาษาอังกฤษหรือตัวเลขเท่านั้น"),
  studentid: z
    .string()
    .min(4, "รหัสผ่านต้องมีอย่างน้อย 4 ตัวอักษร")
    .max(20, "รหัสผ่านต้องไม่เกิน 20 ตัวอักษร"),
  studentfullname: z
    .string()
    .min(3, "ชื่อ-นามสกุล ต้องมีอย่างน้อย 3 ตัวอักษร")
    .max(100, "ชื่อ-นามสกุล ยาวเกินไป"),
  grade: z.string().min(1, "กรุณาเลือกชั้นเรียน"),
  guildname: z.string().min(1, "กรุณาเลือกกิลด์/กลุ่ม"),
});

// 🔑 Schema สำหรับการ Login
export const loginSchema = z.object({
  studentName: z.string().min(1, "กรุณากรอกชื่อบัญชี"),
  studentId: z.string().min(1, "กรุณากรอกรหัสผ่าน"),
});
