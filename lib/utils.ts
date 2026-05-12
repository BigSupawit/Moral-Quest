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
  if (!grade) return 0;
  const gradeStr = String(grade);
  const match = gradeStr.match(/\d+/);
  return match ? parseInt(match[0]) : 0;
}

/**
 * 👶 ตรวจสอบว่าเป็นนักเรียน ม.ต้น (ม.1-3) หรือไม่
 */
export function isJuniorGrade(grade: any): boolean {
  const gradeNum = getGradeNumber(grade);
  return gradeNum >= 1 && gradeNum <= 3;
}

// This check can be removed, it is just for tutorial purposes
export const hasEnvVars =
  process.env.NEXT_PUBLIC_SUPABASE_URL &&
  process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
