import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/**
 * 🎓 ฟังก์ชันช่วยดึงตัวเลขระดับชั้น
 * รองรับทั้งรูปแบบ "ม.1" และ "1"
 */
export function getGradeNumber(grade: any): number {
  if (grade === null || grade === undefined) return 0;
  
  // ถ้าเป็นตัวเลขอยู่แล้วให้ส่งกลับเลย
  if (typeof grade === 'number') return grade;
  
  // ถ้าเป็นสตริง (เช่น "ม.1/1", "1", "ม.4")
  const gradeStr = String(grade);
  const match = gradeStr.match(/\d+/);
  return match ? parseInt(match[0]) : 0;
}

/**
 * 👶 ตรวจสอบว่าเป็นนักเรียน ม.ต้น (ม.1-3) หรือไม่
 */
export function isJuniorGrade(grade: any): boolean {
  const gradeNum = getGradeNumber(grade);
  if (gradeNum >= 1 && gradeNum <= 3) return true;
  
  // รองรับการเช็คจากสตริงภาษาไทย/อังกฤษ
  const gradeStr = String(grade || "");
  return gradeStr.includes("ม.ต้น") || gradeStr.includes("Junior") || gradeStr.includes("junior");
}

/**
 * 🧑‍🎓 ตรวจสอบว่าเป็นนักเรียน ม.ปลาย (ม.4-6) หรือไม่
 */
export function isSeniorGrade(grade: any): boolean {
  const gradeNum = getGradeNumber(grade);
  if (gradeNum >= 4 && gradeNum <= 6) return true;
  
  // รองรับการเช็คจากสตริงภาษาไทย/อังกฤษ
  const gradeStr = String(grade || "");
  return gradeStr.includes("ม.ปลาย") || gradeStr.includes("Senior") || gradeStr.includes("senior");
}

// This check can be removed, it is just for tutorial purposes
export const hasEnvVars =
  process.env.NEXT_PUBLIC_SUPABASE_URL &&
  process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
