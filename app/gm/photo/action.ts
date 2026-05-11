"use server";

import { createClient, createAdminClient } from "@/lib/supabase/server"; // 👈 เพิ่ม createAdminClient มาเพื่อบวกคะแนน
import { v4 as uuidv4 } from "uuid";
import { revalidatePath } from "next/cache";

/**
 * 🚀 ฟังก์ชันสำหรับบันทึกรูปภาพและบวกคะแนนอัตโนมัติ
 * บันทึกการทำงาน:
 * 1. อัปโหลดรูปภาพหลักฐานเข้า Storage
 * 2. บันทึกข้อมูลรูปภาพลงตาราง 'photo'
 * 3. ดึงคะแนนพื้นฐานจากตาราง 'quests'
 * 4. อัปเดตคะแนนให้นักเรียนในตาราง 'users' (ใช้ Admin Client เพื่อข้าม RLS)
 * 5. บันทึกประวัติกิจกรรมลงตาราง 'score_logs'
 */
export async function register(prevState: any, formData: FormData) {
  try {
    const users = formData.get("users");
    const gm_user = formData.get("gm_user");
    const photo_file = formData.get("photo") as File;
    const guild_users = formData.get("guild_users");
    const description = formData.get("description");
    const quests_id = formData.get("quests_id");

    const fileName = uuidv4();
    const supabase = await createClient(); // Client ปกติ
    const supabaseAdmin = await createAdminClient(); // 🔒 Admin Client สำหรับบวกคะแนนโดยเฉพาะ

    // 1. 📤 อัปโหลดไฟล์หลักฐาน
    const { error: uploadError } = await supabase.storage
      .from("attachments")
      .upload(fileName, photo_file);

    if (uploadError) {
      return { success: false, message: "ไม่สามารถอัปโหลดรูปภาพได้" };
    }

    const publicAttachmentUrl = supabase.storage
      .from("attachments")
      .getPublicUrl(fileName);

    // 2. 💾 บันทึกข้อมูลรูปภาพลงตาราง "photo"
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
      .select("photo_id")
      .single(); 

    if (insertError) {
      console.error("Database Error (Photo):", insertError);
      return { success: false, message: "ไม่สามารถบันทึกข้อมูลรูปลงตารางได้" };
    }

    // 3. 🎯 ระบบบวกคะแนนอัตโนมัติ (Auto-Scoring)
    // 3.1 ดึงคะแนนจากภารกิจที่เลือก
    const { data: questData, error: questError } = await supabase
      .from("quests")
      .select("base_points")
      .eq("quests_id", Number(quests_id))
      .single();

    if (questError || !questData) {
      console.error("Fetch Quest Points Error:", questError);
      return { success: false, message: "ไม่พบข้อมูลคะแนนของภารกิจนี้" };
    }

    const pointsToAdd = questData.base_points || 0;

    // 3.2 🔒 อัปเดตคะแนนในตาราง users (ใช้ supabaseAdmin เพื่อข้ามกฎ RLS)
    const { data: userData, error: userFetchError } = await supabaseAdmin
      .from("users")
      .select("personal_points")
      .eq("user_id", Number(users))
      .single();

    if (userFetchError) {
      return { success: false, message: "ไม่สามารถดึงข้อมูลคะแนนเดิมของนักเรียนได้" };
    }

    const newPoints = (userData.personal_points || 0) + pointsToAdd;

    const { error: updatePointsError } = await supabaseAdmin
      .from("users")
      .update({ personal_points: newPoints })
      .eq("user_id", Number(users));

    if (updatePointsError) {
      console.error("Update Points Error:", updatePointsError);
      return { success: false, message: "ไม่สามารถบวกคะแนนให้นักเรียนได้" };
    }

    // 4. 📝 บันทึกประวัติลงตาราง "score_logs"
    const { error: logError } = await supabase
      .from("score_logs")
      .insert([
        {
          user_id: Number(users),
          gm_name: String(gm_user), 
          photo_id: photoData.photo_id,
          quests_id: Number(quests_id),
        }
      ]);

    if (logError) {
      console.error("Database Error (Score Logs):", logError);
      return { success: false, message: "บันทึกรูปสำเร็จแต่ไม่สามารถบันทึกประวัติ (Logs) ได้" };
    }

    // 5. 🔄 สั่งรีเฟรชข้อมูลหน้าจอแบบ Real-time
    revalidatePath("/user"); 
    revalidatePath("/user/history"); // รีเฟรชหน้าประวัติส่วนตัวนักเรียน
    revalidatePath("/admin"); 
    revalidatePath("/gm/score_logs"); 

    return {
      success: true,
      message: `บันทึกภารกิจและบวกคะแนนสำเร็จ! (+${pointsToAdd} แต้ม)`,
    };
  } catch (error) {
    console.error("Server Error:", error);
    return {
      success: false,
      message: "เกิดข้อผิดพลาดภายในเซิร์ฟเวอร์",
    };
  }
}
