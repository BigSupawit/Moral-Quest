"use server";

import { createClient, createAdminClient } from "@/lib/supabase/server"; // 👈 เพิ่ม createAdminClient มาเพื่อบวกคะแนน
import { v4 as uuidv4 } from "uuid";
import { revalidatePath } from "next/cache";
import { getSession } from "@/lib/session";

/**
 * 🚀 ฟังก์ชันสำหรับบันทึกรูปภาพและบวกคะแนนอัตโนมัติ
 * บันทึกการทำงาน:
 * 1. ตรวจสอบสิทธิ์ (Authorization)
 * 2. อัปโหลดรูปภาพหลักฐานเข้า Storage
 * 3. บันทึกข้อมูลรูปภาพลงตาราง 'photo'
 * 4. ดึงคะแนนพื้นฐานจากตาราง 'quests'
 * 5. อัปเดตคะแนนให้นักเรียนในตาราง 'users' (ใช้ Admin Client เพื่อข้าม RLS)
 * 6. บันทึกประวัติกิจกรรมลงตาราง 'score_logs'
 */
export async function register(prevState: any, formData: FormData) {
  try {
    // 👮‍♂️ 1. ด่านตรวจสิทธิ์ GM/Admin
    const session = await getSession();
    if (!session || (session.role !== "gm" && session.role !== "admin")) {
      return { success: false, message: "สิทธิ์การเข้าถึงไม่ถูกต้อง กรุณาล็อกอินในฐานะ GM หรือ Admin" };
    }

    const users = formData.get("users");
    const photo_file = formData.get("photo") as File;
    const guild_users = formData.get("guild_users");
    const description = formData.get("description");
    const quests_id = formData.get("quests_id");

    console.log("--- Upload Debug ---");
    console.log("Users:", users);
    console.log("Photo File:", photo_file?.name, "Size:", photo_file?.size, "Type:", photo_file?.type);
    console.log("Quests ID:", quests_id);

    // 🛡️ เช็คความปลอดภัยถ้าไม่มีไฟล์ส่งมา
    if (!photo_file || photo_file.size === 0) {
      console.log("Error: No photo file");
      return { success: false, message: "กรุณาเลือกรูปภาพหลักฐาน" };
    }

    // สร้างชื่อไฟล์พร้อมนามสกุลเดิม
    const fileExt = photo_file.name ? photo_file.name.split('.').pop() : 'jpg';
    const fileName = `${uuidv4()}.${fileExt}`;
    
    const supabase = await createClient(); // Client ปกติ
    const supabaseAdmin = await createAdminClient(); // 🔒 Admin Client สำหรับบวกคะแนนโดยเฉพาะ

    // --- ดึงข้อมูล GM จาก Session (Security Fix: ป้องกันการสวมรอย) ---
    const { data: gmData, error: gmError } = await supabase
      .from("gm")
      .select("id, gm_name")
      .eq("gm_id", session.id)
      .single();

    if (gmError || !gmData) {
      return { success: false, message: "ไม่พบข้อมูล GM ในระบบ" };
    }

    const gmInternalId = gmData.id;
    const gmDisplayName = gmData.gm_name || "Unknown GM";

    // 1. 📤 อัปโหลดไฟล์หลักฐาน
    // 💡 ใช้ supabaseAdmin เพื่อข้ามกฎ RLS ในการอัปโหลดไฟล์ (เพราะเป็น Server Action ที่เราคัดกรองสิทธิ์แล้ว)
    const { error: uploadError } = await supabaseAdmin.storage
      .from("attachments")
      .upload(fileName, photo_file, {
        contentType: photo_file.type,
        upsert: true
      });

    if (uploadError) {
      console.error("Upload Error:", uploadError);
      return { success: false, message: "ไม่สามารถอัปโหลดรูปภาพได้: " + uploadError.message };
    }

    const publicAttachmentUrl = supabase.storage
      .from("attachments")
      .getPublicUrl(fileName);

    // 2. 💾 บันทึกข้อมูลรูปภาพลงตาราง "photo"
    // 💡 ใช้ supabase (Client ปกติ) เพราะฐานข้อมูลคุณตั้งค่าให้ service_role เข้าถึงไม่ได้ แต่ Anon เข้าได้
    const { data: photoData, error: insertError } = await supabase
      .from("photo")
      .insert([
        {
          users: Number(users), 
          gm_user: gmInternalId, // ใช้ Internal ID จากฐานข้อมูล
          guild_users: guild_users,
          description: description,
          photo_url: publicAttachmentUrl.data.publicUrl,
        },
      ])
      .select("photo_id")
      .single(); 

    if (insertError) {
      console.error("Database Error (Photo):", insertError);
      return { success: false, message: "ไม่สามารถบันทึกข้อมูลรูปลงตารางได้: " + insertError.message };
    }

    // 3. 🎯 ระบบบวกคะแนนอัตโนมัติ (Auto-Scoring)
    // 3.1 ดึงคะแนนจากภารกิจที่เลือก และตรวจสอบความถูกต้อง (Security Fix: ตรวจสอบสถานะ Quest)
    const { data: questData, error: questError } = await supabase
      .from("quests")
      .select("base_points, is_active")
      .eq("quests_id", Number(quests_id))
      .single();

    if (questError || !questData) {
      console.error("Fetch Quest Points Error:", questError);
      return { success: false, message: "ไม่พบข้อมูลภารกิจนี้" };
    }

    if (!questData.is_active) {
      return { success: false, message: "ภารกิจนี้ถูกปิดใช้งานแล้ว ไม่สามารถรับคะแนนได้" };
    }

    const pointsToAdd = questData.base_points || 0;

    // 3.2 🔒 อัปเดตคะแนนในตาราง users โดยใช้ RPC (Database-side Addition)
    // 💡 ขั้นตอนนี้ต้องใช้ supabaseAdmin เท่านั้น
    const { error: updatePointsError } = await supabaseAdmin.rpc("increment_user_points", {
      target_user_id: Number(users),
      points_to_add: pointsToAdd,
    });

    if (updatePointsError) {
      console.error("Update Points Error (RPC):", updatePointsError);
      return { success: false, message: "ไม่สามารถบวกคะแนนให้นักเรียนได้ (Admin Client)" };
    }

    // 4. 📝 บันทึกประวัติลงตาราง "score_logs"
    const { error: logError } = await supabase
      .from("score_logs")
      .insert([
        {
          user_id: Number(users),
          gm_name: gmDisplayName, // ใช้ชื่อ GM ที่ดึงมา
          photo_id: photoData.photo_id,
          quests_id: Number(quests_id),
        }
      ]);

    if (logError) {
      console.error("Database Error (Score Logs):", logError);
      return { success: false, message: "บันทึกรูปสำเร็จแต่ไม่สามารถบันทึกประวัติ (Logs) ได้ (Anon Client): " + logError.message };
    }

    // 5. 🔄 สั่งรีเฟรชข้อมูลหน้าจอแบบ Real-time
    revalidatePath("/user"); 
    revalidatePath("/user/history"); 
    revalidatePath("/admin"); 
    revalidatePath("/gm/score_logs"); 

    return {
      success: true,
      message: `บันทึกภารกิจและบวกคะแนนสำเร็จ! (+${pointsToAdd} แต้ม)`,
    };
  } catch (error: any) {
    console.error("Server Error:", error);
    return {
      success: false,
      message: "เกิดข้อผิดพลาดภายในเซิร์ฟเวอร์: " + (error.message || "Unknown error"),
    };
  }
}
