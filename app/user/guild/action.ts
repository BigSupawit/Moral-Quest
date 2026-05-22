"use server";

import { createAdminClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";
import { isJuniorGrade, isSeniorGrade } from "@/lib/utils";
import { getSession } from "@/lib/session";

/**
 * 🛡️ Server Actions สำหรับจัดการระบบกิลด์ฝั่งนักเรียน
 * บันทึกการทำงาน:
 * 1. joinGuild: ตรวจสอบโควตา ม.ต้น/ปลาย (5:5) ก่อนอนุญาตให้เข้ากิลด์
 * 2. leaveGuild: ออกจากกิลด์ปัจจุบัน
 */

export async function createGuild(userId: number, guildName: string, grade: string) {
  const supabase = await createAdminClient();
  const isSenior = isSeniorGrade(grade);

  if (!isSenior) {
    return { success: false, message: "ขออภัย เฉพาะนักเรียนระดับชั้น ม.ปลาย เท่านั้นที่สามารถสร้างกิลด์ได้" };
  }

  // 1. ตรวจสอบว่าชื่อกิลด์ซ้ำหรือไม่
  const { data: existingGuild } = await supabase
    .from("guilds")
    .select("guilds_name")
    .eq("guilds_name", guildName)
    .maybeSingle();

  if (existingGuild) {
    return { success: false, message: "ชื่อกิลด์นี้ถูกใช้งานแล้ว กรุณาใช้ชื่ออื่น" };
  }

  // 2. สร้างกิลด์ใหม่
  const { error: createError } = await supabase
    .from("guilds")
    .insert([{ 
      guilds_name: guildName, 
      leader_id: isSenior ? userId : null,
      guild_color: "#DA0037", // สีเริ่มต้น
      guild_image: "Shield" // ไอคอนเริ่มต้น
    }]);

  if (createError) {
    console.error("Guild Creation Error:", createError);
    return { success: false, message: `ไม่สามารถสร้างกิลด์ได้: ${createError.message}` };
  }

  // 3. อัปเดตข้อมูลผู้สร้าง
  const { error: updateError } = await supabase
    .from("users")
    .update({ 
      guild_name: guildName,
      is_guild_approved: true // ผู้สร้างเข้าได้ทันที
    })
    .eq("user_id", userId);

  if (updateError) return { success: false, message: "สร้างกิลด์สำเร็จแต่ไม่สามารถเข้ากิลด์ได้" };

  revalidatePath("/user/guild");
  revalidatePath("/admin/guilds");

  return { 
    success: true, 
    message: isSenior ? `ยินดีด้วย! คุณคือหัวหน้ากิลด์ ${guildName}` : `สร้างกิลด์ ${guildName} สำเร็จ! กรุณารอหัวหน้ากิลด์มาเข้าร่วม`
  };
}

export async function joinGuild(userId: number, guildName: string, grade: string) {
  const supabase = await createAdminClient();
  const isSenior = isSeniorGrade(grade);

  // 1. ตรวจสอบข้อมูลกิลด์จากตาราง guilds
  let { data: guild } = await supabase
    .from("guilds")
    .select("*")
    .eq("guilds_name", guildName)
    .maybeSingle();

  if (!guild) {
    return { success: false, message: "ไม่พบข้อมูลกิลด์นี้" };
  }

  // 2. ตรวจสอบจำนวนสมาชิกในกิลด์ปัจจุบัน (จากตาราง users)
  const { count: memberCount } = await supabase
    .from("users")
    .select("*", { count: "exact", head: true })
    .eq("guild_name", guildName);

  if ((memberCount || 0) >= 10) {
    return { success: false, message: "ขออภัย กิลด์นี้มีสมาชิกเต็มแล้ว (จำกัด 10 คน)" };
  }

  let isApproved = false;
  let shouldBeLeader = false;

  // 🦅 มีกิลด์อยู่แล้ว
  if (!guild.leader_id && isSenior) {
    // ถ้าไม่มีหัวหน้า และเราเป็น ม.ปลาย -> ชิงตำแหน่งหัวหน้า
    await supabase.from("guilds").update({ leader_id: userId }).eq("guilds_name", guildName);
    isApproved = true;
    shouldBeLeader = true;
  } else {
    // ถ้ามีหัวหน้าแล้ว หรือเราเป็น ม.ต้น -> รออนุมัติ
    isApproved = false;
  }

  // 3. อัปเดตข้อมูลนักเรียน
  const { error: updateError } = await supabase
    .from("users")
    .update({ 
      guild_name: guildName,
      is_guild_approved: isApproved 
    })
    .eq("user_id", userId);

  if (updateError) return { success: false, message: `ไม่สามารถเข้าร่วมกิลด์ได้: ${updateError.message}` };

  revalidatePath("/user/guild");
  revalidatePath("/admin/guilds");
  
  const msg = shouldBeLeader 
    ? `ยินดีด้วย! คุณคือหัวหน้ากิลด์ ${guildName}`
    : isApproved 
      ? `เข้าร่วมกิลด์ ${guildName} สำเร็จ!` 
      : `ส่งคำขอเข้าร่วมกิลด์ ${guildName} แล้ว กรุณารอการอนุมัติ`;

  return { success: true, message: msg };
}

export async function leaveGuild(userId: number) {
  const supabase = await createAdminClient();

  // 1. ตรวจสอบก่อนว่าคนที่ออกเป็นหัวหน้ากิลด์หรือไม่
  const { data: user } = await supabase
    .from("users")
    .select("guild_name")
    .eq("user_id", userId)
    .single();

  if (user?.guild_name) {
    const { data: guild } = await supabase
      .from("guilds")
      .select("*")
      .eq("guilds_name", user.guild_name)
      .single();

    if (guild && String(guild.leader_id) === String(userId)) {
      // 👑 กรณีที่เป็นหัวหน้ากิลด์: หา ม.ปลาย คนใหม่ที่คะแนนสูงสุด
      const { data: nextLeader } = await supabase
        .from("users")
        .select("user_id, grade")
        .eq("guild_name", user.guild_name)
        .eq("is_guild_approved", true)
        .neq("user_id", userId) // ไม่รวมตัวเอง
        .order("personal_points", { ascending: false });

      // กรองหา ม.ปลาย คนแรกในลิสต์ (คนที่มีคะแนนสูงสุด)
      const potentialLeader = nextLeader?.find(m => isSeniorGrade(m.grade));

      if (potentialLeader) {
        // ส่งไม้ต่อให้ ม.ปลาย คนถัดไป
        await supabase
          .from("guilds")
          .update({ leader_id: potentialLeader.user_id })
          .eq("guilds_name", user.guild_name);
      } else {
        // ถ้าไม่มี ม.ปลาย เหลือเลย ให้ตำแหน่งว่างไว้
        await supabase
          .from("guilds")
          .update({ leader_id: null })
          .eq("guilds_name", user.guild_name);
      }
    }
  }

  // 2. อัปเดตสถานะของคนที่ออก
  const { error } = await supabase
    .from("users")
    .update({ 
      guild_name: null,
      is_guild_approved: false 
    })
    .eq("user_id", userId);

  if (error) return { success: false, message: "ไม่สามารถออกจากกิลด์ได้" };

  revalidatePath("/user/guild");
  revalidatePath("/admin/guilds");
  return { success: true, message: "คุณออกจากกิลด์เรียบร้อยแล้ว" };
}

/**
 * 👤 ดึงข้อมูลนักเรียนที่ล็อกอินอยู่ปัจจุบัน
 */
export async function getCurrentUserAction() {
  const session = await getSession();
  if (!session || !session.id) return null;

  const supabase = await createAdminClient();
  const { data: user } = await supabase
    .from("users")
    .select("*")
    .eq("user_id", session.id)
    .single();

  return user;
}

/**
 * 👑 ดึงข้อมูลรายละเอียดของกิลด์ (เช่น ใครเป็นหัวหน้า)
 */
export async function getGuildDetails(guildName: string) {
  const supabase = await createAdminClient();
  const { data } = await supabase
    .from("guilds")
    .select("*")
    .eq("guilds_name", guildName)
    .maybeSingle();
  return data;
}

/**
 * 🎨 อัปเดตการตั้งค่ากิลด์ (เฉพาะหัวหน้ากิลด์)
 */
export async function updateGuildSettings(guildName: string, color: string, iconName: string, logoColor: string, announcement?: string) {
  const supabase = await createAdminClient();

  const { error } = await supabase
    .from("guilds")
    .update({ 
      guild_color: color, 
      guild_image: iconName,
      guild_logo_color: logoColor,
      guild_announcement: announcement || null
    })
    .eq("guilds_name", guildName);

  if (error) return { success: false, message: "ไม่สามารถบันทึกการตั้งค่าได้" };

  revalidatePath("/user/guild");
  revalidatePath("/admin/guilds");
  return { success: true, message: "บันทึกการตั้งค่ากิลด์เรียบร้อยแล้ว" };
}
export async function approveMember(userId: number) {
  const supabase = await createAdminClient();
  const { error } = await supabase
    .from("users")
    .update({ is_guild_approved: true })
    .eq("user_id", userId);

  if (error) return { success: false, message: "ไม่สามารถอนุมัติได้" };
  revalidatePath("/user/guild");
  return { success: true };
}

/**
 * ❌ ปฏิเสธหรือเชิญสมาชิกออกจากกิลด์
 */
export async function rejectMember(userId: number) {
  const supabase = await createAdminClient();
  const { error } = await supabase
    .from("users")
    .update({ 
      guild_name: null, 
      is_guild_approved: false 
    })
    .eq("user_id", userId);

  if (error) return { success: false, message: "ไม่สามารถดำเนินการได้" };
  revalidatePath("/user/guild");
  return { success: true };
}
