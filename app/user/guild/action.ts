"use server";

import { createAdminClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";
import { isJuniorGrade, isSeniorGrade } from "@/lib/utils";
import { getSession } from "@/lib/session";

/**
 * 🛡️ Server Actions สำหรับจัดการระบบกิลด์ฝั่งนักเรียน (Security Enhanced)
 */

export async function createGuild(userId: number, guildName: string, grade: string) {
  const session = await getSession();
  if (!session || String(session.id) !== String(userId)) {
    return { success: false, message: "สิทธิ์การเข้าถึงไม่ถูกต้อง" };
  }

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
      leader_id: userId,
      guild_color: "#DA0037", 
      guild_image: "Shield" 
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
      is_guild_approved: true 
    })
    .eq("user_id", userId);

  if (updateError) return { success: false, message: "สร้างกิลด์สำเร็จแต่ไม่สามารถเข้ากิลด์ได้" };

  revalidatePath("/user/guild");
  revalidatePath("/admin/guilds");

  return { 
    success: true, 
    message: `ยินดีด้วย! คุณคือหัวหน้ากิลด์ ${guildName}`
  };
}

export async function joinGuild(userId: number, guildName: string, grade: string) {
  const session = await getSession();
  if (!session || String(session.id) !== String(userId)) {
    return { success: false, message: "สิทธิ์การเข้าถึงไม่ถูกต้อง" };
  }

  const supabase = await createAdminClient();
  const isSenior = isSeniorGrade(grade);

  let { data: guild } = await supabase
    .from("guilds")
    .select("*")
    .eq("guilds_name", guildName)
    .maybeSingle();

  if (!guild) {
    return { success: false, message: "ไม่พบข้อมูลกิลด์นี้" };
  }

  const { count: memberCount } = await supabase
    .from("users")
    .select("*", { count: "exact", head: true })
    .eq("guild_name", guildName);

  if ((memberCount || 0) >= 10) {
    return { success: false, message: "ขออภัย กิลด์นี้มีสมาชิกเต็มแล้ว (จำกัด 10 คน)" };
  }

  let isApproved = false;
  let shouldBeLeader = false;

  if (!guild.leader_id && isSenior) {
    await supabase.from("guilds").update({ leader_id: userId }).eq("guilds_name", guildName);
    isApproved = true;
    shouldBeLeader = true;
  }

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
      : `ส่งคำขอเข้าร่วมกิลด์ ${guildName} แล้ว กรุณารอการอนุมัติจากหัวหน้ากิลด์`;

  return { success: true, message: msg };
}

export async function leaveGuild(userId: number) {
  const session = await getSession();
  if (!session || String(session.id) !== String(userId)) {
    return { success: false, message: "สิทธิ์การเข้าถึงไม่ถูกต้อง" };
  }

  const supabase = await createAdminClient();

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
      const { data: nextLeader } = await supabase
        .from("users")
        .select("user_id, grade")
        .eq("guild_name", user.guild_name)
        .eq("is_guild_approved", true)
        .neq("user_id", userId)
        .order("personal_points", { ascending: false });

      const potentialLeader = nextLeader?.find(m => isSeniorGrade(m.grade));

      if (potentialLeader) {
        await supabase
          .from("guilds")
          .update({ leader_id: potentialLeader.user_id })
          .eq("guilds_name", user.guild_name);
      } else {
        await supabase
          .from("guilds")
          .update({ leader_id: null })
          .eq("guilds_name", user.guild_name);
      }
    }
  }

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

export async function getGuildDetails(guildName: string) {
  const session = await getSession();
  if (!session) return null;

  const supabase = await createAdminClient();
  const { data } = await supabase
    .from("guilds")
    .select("*")
    .eq("guilds_name", guildName)
    .maybeSingle();
  return data;
}

export async function updateGuildSettings(guildName: string, color: string, iconName: string, logoColor: string, announcement?: string) {
  const session = await getSession();
  if (!session) return { success: false, message: "กรุณาเข้าสู่ระบบ" };

  const supabase = await createAdminClient();

  const { data: guild } = await supabase
    .from("guilds")
    .select("leader_id")
    .eq("guilds_name", guildName)
    .single();

  if (!guild || String(guild.leader_id) !== String(session.id)) {
    return { success: false, message: "เฉพาะหัวหน้ากิลด์เท่านั้นที่จัดการส่วนนี้ได้" };
  }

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
  const session = await getSession();
  if (!session) return { success: false, message: "กรุณาเข้าสู่ระบบ" };

  const supabase = await createAdminClient();

  const { data: targetUser } = await supabase.from("users").select("guild_name").eq("user_id", userId).single();
  if (!targetUser?.guild_name) return { success: false, message: "ไม่พบข้อมูลสมาชิก" };

  const { data: guild } = await supabase.from("guilds").select("leader_id").eq("guilds_name", targetUser.guild_name).single();
  if (!guild || String(guild.leader_id) !== String(session.id)) {
    return { success: false, message: "คุณไม่มีสิทธิ์อนุมัติสมาชิก" };
  }

  const { error } = await supabase
    .from("users")
    .update({ is_guild_approved: true })
    .eq("user_id", userId);

  if (error) return { success: false, message: "ไม่สามารถอนุมัติได้" };
  revalidatePath("/user/guild");
  return { success: true };
}

export async function rejectMember(userId: number) {
  const session = await getSession();
  if (!session) return { success: false, message: "กรุณาเข้าสู่ระบบ" };

  const supabase = await createAdminClient();

  const isSelf = String(session.id) === String(userId);
  
  if (!isSelf) {
    const { data: targetUser } = await supabase.from("users").select("guild_name").eq("user_id", userId).single();
    if (!targetUser?.guild_name) return { success: false, message: "ไม่พบข้อมูลสมาชิก" };

    const { data: guild } = await supabase.from("guilds").select("leader_id").eq("guilds_name", targetUser.guild_name).single();
    
    if (!guild || String(guild.leader_id) !== String(session.id)) {
      return { success: false, message: "คุณไม่มีสิทธิ์ดำเนินการนี้" };
    }
  }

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
