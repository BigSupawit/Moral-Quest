"use server";

import { createClient } from "@/lib/supabase/server";
import { v4 as uuidv4 } from "uuid";
import { revalidatePath } from "next/cache"; // 👈 เพิ่มเข้ามา

export async function register(prevState: any, formData: FormData) {
  try {
    const users = formData.get("users");
    const gm_user = formData.get("gm_user");
    const photo_file = formData.get("photo") as File;
    const guild_users = formData.get("guild_users");
    const description = formData.get("description");
    const quests_id = formData.get("quests_id");

    const fileName = uuidv4();
    const supabase = await createClient();

    // 1. อัปโหลดไฟล์
    const { error: uploadError } = await supabase.storage
      .from("attachments")
      .upload(fileName, photo_file);

    if (uploadError) {
      return { success: false, message: "ไม่สามารถอัปโหลดรูปภาพได้" };
    }

    const publicAttachmentUrl = supabase.storage
      .from("attachments")
      .getPublicUrl(fileName);

    // 2. บันทึกลงตาราง "photo" และดึง ID กลับมาด้วย .select()
    const { data: photoData, error: insertError } = await supabase
      .from("photo")
      .insert([
        {
          users: Number(users), 
          gm_user: Number(gm_user), 
          guild_users: guild_users,
          description: description,
          photo_url: publicAttachmentUrl.data.publicUrl,
        },
      ])
      .select("photo_id") // 👈 สมมติว่า Primary Key ของตาราง photo ชื่อ 'id' (ถ้าชื่อ 'photo_id' ให้เปลี่ยนตรงนี้)
      .single(); 

    if (insertError) {
      console.error("Database Error (Photo):", insertError);
      return { success: false, message: "ไม่สามารถบันทึกข้อมูลรูปลงตารางได้" };
    }

    // 3. 🎯 เพิ่มการบันทึกลงตาราง "score_logs"
    const { error: logError } = await supabase
      .from("score_logs")
      .insert([
        {
          user_id: Number(users),
          gm_name: String(gm_user), // 👈 ในตารางของคุณใช้ชื่อ column ว่า 'gm_name' เก็บ ID
          photo_id: photoData.photo_id,
          quests_id: Number(quests_id),
        }
      ]);

    if (logError) {
      console.error("Database Error (Score Logs):", logError);
      return { success: false, message: "ไม่สามารถบันทึกประวัติ (Logs) ได้" };
    }

    // 4. สั่งรีเฟรชข้อมูลในหน้า Score Logs (เปลี่ยนพาร์ทให้ตรงกับ URL หน้า Log ของคุณ)
    revalidatePath("/score-logs"); // 👈 เช่น ถ้าหน้า log อยู่ที่ localhost:3000/score-logs

    return {
      success: true,
      message: "อัปโหลดรูปภาพและบันทึกประวัติสำเร็จ!",
    };
  } catch (error) {
    console.error("Server Error:", error);
    return {
      success: false,
      message: "เกิดข้อผิดพลาดภายในเซิร์ฟเวอร์",
    };
  }
}