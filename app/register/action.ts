"use server";

import { createClient } from "@/lib/supabase/server";
import { v4 as uuidv4 } from "uuid";

export async function register(prevState: any, formData: FormData) {
try{
  const studentname = formData.get("studentname");
  const studentid = formData.get("studentid");
  const photo = formData.get("photo") as File;
  const grade = formData.get("grade");
  const guildname = formData.get("guildname");  
  const fileName = uuidv4();

  const supabase = await createClient();

  // ตรวจสอบชื่อซ้ำ
  const { data: existingUser } = await supabase
    .from("users")
    .select("student_name")
    .eq("student_name", studentname)
    .maybeSingle();

  if (existingUser) {
    return { message: "ชื่อนักเรียนนี้มีอยู่ในระบบแล้ว" };
  }

  const { error } = await supabase.storage
    .from('attachments')
    .upload(fileName, photo);

  if (error) {
    console.log('error', error);
    return { message: "upload error"};
  }  

  const publicAttachmentUrl = supabase.storage
    .from('attachments')
    .getPublicUrl(fileName);

  
  console.log('=== Data', studentname, studentid);

  const { data, error: insertError } = await supabase
    .from("users")
    .insert([{ 
        student_name: studentname, 
        student_id: studentid,      // แก้ให้ตรงกับฐานข้อมูล (มี _)
        grade: grade,
        guild_name: guildname,
        //photo: publicAttachmentUrl.data.publicUrl. // ถ้าเปิดใช้งานรูปภาพ
     }
    ]);

    if (insertError) {
        console.log('found some error', insertError);
        return { message: "register failed"};
    }

    
    return {success: true}; 
    }catch (error) {
        console.log('error', error)
        return { message: 'internal server error' }
    }
}
