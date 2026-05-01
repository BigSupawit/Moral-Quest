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
  const studentfullname = formData.get("studentfullname");  
  const fileName = uuidv4();

  const supabase = await createClient();

  // ตรวจสอบชื่อซ้ำ
  const { data: existingUser } = await supabase
    .from("users")
    .select("student_name")
    .eq("student_name", studentname)
    .maybeSingle();

  if (existingUser) {
      return { 
        success: false, 
        message: "ชื่อนักเรียนนี้มีอยู่ในระบบแล้ว" 
      };
    }

  const { error } = await supabase.storage
    .from('attachments')
    .upload(fileName, photo);

  if (error) {
      return { 
        success: false, 
        message: "ไม่สามารถอัปโหลดรูปภาพได้" 
      };
    } 

  const publicAttachmentUrl = supabase.storage
    .from('attachments')
    .getPublicUrl(fileName);

  
  console.log('=== Data', studentname, studentid);

  const { data, error: insertError } = await supabase
    .from("users")
    .insert([{ 
        student_name: studentname, 
        student_id: studentid,    
        student_fullname: studentfullname,
        grade: grade,
        guild_name: guildname,
        //photo: publicAttachmentUrl.data.publicUrl. // ถ้าเปิดใช้งานรูปภาพ
     }
    ]);

    if (insertError) {
      return { 
        success: false, 
        message: "ไม่สามารถบันทึกข้อมูลนักเรียนได้" 
      };
    }

    
    return { 
      success: true, 
      message: "สมัครสมาชิกสำเร็จ!" 
    }; 

  } catch (error) {
    // 5. กรณี Error อื่นๆ
    return { 
      success: false, 
      message: "เกิดข้อผิดพลาดภายในเซิร์ฟเวอร์" 
    };
  }
}
