"use server";

import { redirect } from "next/navigation";
// import { createClient } from "@/lib/supabase/server"; // 👈 คอมเมนต์ไว้ก่อนถ้าไม่ได้ใช้ Auth จริง

export async function signOutAction() {
  // หากนักเรียนไม่ได้ใช้ระบบ Supabase Auth จริงๆ 
  // เราไม่ต้องสั่ง signOut() เพราะมันจะไปเตะ Admin ออกด้วย
  
  // 1. (Optional) ล้างเฉพาะ Cookie ที่เราสร้างเองสำหรับนักเรียน (ถ้ามี)
  
  // 2. ดีดกลับไปหน้า Login ของนักเรียนทันที
  return redirect("/login");
}