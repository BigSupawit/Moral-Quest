"use server";

import { createClient } from "@/lib/supabase/server";
import { v4 as uuidv4 } from "uuid";

export async function register(prevState: any, formData: FormData) {
  try {
    // รับข้อมูลจาก FormData
    const users = formData.get("users"); // ID นักเรียน
    const gm_user = formData.get("gm_user"); // ID GM
    const photo_file = formData.get("photo") as File; // ตัวไฟล์รูปภาพ
    const guild_users = formData.get("guild_users"); // ชื่อทีม/สภา
    const description = formData.get("description");

    const fileName = uuidv4(); // สร้างชื่อไฟล์สุ่ม
    const supabase = await createClient();

    // 1. แก้ไข: อัปโหลดตัวไฟล์ (photo_file) ไม่ใช่ชื่อไฟล์
    const { error: uploadError } = await supabase.storage
      .from("attachments")
      .upload(fileName, photo_file);

    if (uploadError) {
      return {
        success: false,
        message: "ไม่สามารถอัปโหลดรูปภาพได้",
      };
    }

    const publicAttachmentUrl = supabase.storage
      .from("attachments")
      .getPublicUrl(fileName);

    console.log("=== Data", users, gm_user);

    // 2. แก้ไข: เปลี่ยนเป็นตาราง "photo" และแก้ Syntax ตรง publicUrl
    const { data, error: insertError } = await supabase.from("photo").insert([
      {
        users: Number(users), // แปลงเป็นตัวเลขให้ตรงกับ int8 ใน DB
        gm_user: Number(gm_user), // แปลงเป็นตัวเลขให้ตรงกับ int8 ใน DB
        guild_users: guild_users,
        description: description,
        photo_url: publicAttachmentUrl.data.publicUrl,
      },
    ]);

    if (insertError) {
      console.error("Database Error:", insertError);
      return {
        success: false,
        message: "ไม่สามารถบันทึกข้อมูลลงตารางได้",
      };
    }

    return {
      success: true,
      message: "อัปโหลดรูปภาพสำเร็จ!", // ปรับข้อความให้ตรงกับหน้าที่
    };
  } catch (error) {
    return {
      success: false,
      message: "เกิดข้อผิดพลาดภายในเซิร์ฟเวอร์",
    };
  }
}
