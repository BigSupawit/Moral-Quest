"use client";

import { useState, useEffect } from "react";
import { createClient } from "@/lib/supabase/client";
import { joinGuild, leaveGuild, getCurrentUserAction } from "./action";
import { ChevronLeft, Users, Shield, Star, Info, CheckCircle2, AlertCircle } from "lucide-react";
import Link from "next/link";
import { isJuniorGrade } from "@/lib/utils";

/**
 * 🛡️ หน้าจัดการกิลด์สำหรับนักเรียน (User Guild Management)
 * บันทึกการแก้ไข:
 * 1. ดึงข้อมูลส่วนตัวเพื่อเช็คว่าอยู่กิลด์ไหน
 * 2. แสดงรายชื่อเพื่อนร่วมทีมและสถานะ 10-9-8
 * 3. ระบบสมัครเข้ากิลด์ (เช็คโควตา ม.ต้น/ปลาย 5:5)
 */

export default function UserGuildPage() {
  const [user, setUser] = useState<any>(null);
  const [guildMembers, setGuildMembers] = useState<any[]>([]);
  const [availableGuilds, setAvailableGuilds] = useState<{ name: string; count: number }[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isActionPending, setIsActionPending] = useState(false);
  const supabase = createClient();

  const fetchData = async () => {
    setIsLoading(true);
    
    // 1. ดึงข้อมูล User ปัจจุบันจาก Session จริงๆ
    const userData = await getCurrentUserAction();
    setUser(userData);

    if (userData?.guild_name) {
      // 2. ดึงสมาชิกในกิลด์เดียวกัน
      const { data: members } = await supabase
        .from("users")
        .select("student_fullname, grade, personal_points")
        .eq("guild_name", userData.guild_name)
        .order("personal_points", { ascending: false });
      setGuildMembers(members || []);
    } else {
      // 3. ถ้ายังไม่มีกิลด์ ให้ดึงข้อมูลมานับจำนวนสมาชิกแต่ละกิลด์
      const { data: usersWithGuilds } = await supabase
        .from("users")
        .select("guild_name")
        .not("guild_name", "is", null);
      
      const counts: Record<string, number> = {};
      usersWithGuilds?.forEach((u) => {
        if (u.guild_name) {
          counts[u.guild_name] = (counts[u.guild_name] || 0) + 1;
        }
      });

      const guildsArray = Object.keys(counts).map((name) => ({
        name,
        count: counts[name],
      }));
      
      setAvailableGuilds(guildsArray);
    }
    
    setIsLoading(false);
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleJoin = async (gName: string) => {
    if (!user) return;
    setIsActionPending(true);
    const res = await joinGuild(user.user_id, gName, user.grade);
    if (res.success) {
      alert(res.message);
      fetchData();
    } else {
      alert(res.message);
    }
    setIsActionPending(false);
  };

  const handleLeave = async () => {
    if (!user || !confirm("คุณแน่ใจหรือไม่ที่จะออกจากกิลด์นี้? คะแนนกิลด์จะหายไปตามคุณด้วยนะ")) return;
    setIsActionPending(true);
    const res = await leaveGuild(user.user_id);
    if (res.success) {
      fetchData();
    }
    setIsActionPending(false);
  };

  if (isLoading) return <div className="min-h-screen bg-black text-white flex items-center justify-center">กำลังโหลดข้อมูลกิลด์...</div>;

  const juniorCount = guildMembers.filter(m => isJuniorGrade(m.grade)).length;
  const seniorCount = guildMembers.length - juniorCount;
  const totalPoints = guildMembers.reduce((sum, m) => sum + (m.personal_points || 0), 0);

  return (
    <div className="min-h-screen bg-[url('/photo-20.jpg')] bg-cover bg-center bg-no-repeat text-white flex flex-col items-center 
    p-6 md:p-12 font-sans overflow-hidden">
      {/* 
        📝 อธิบาย Tailwind (โครงสร้างหน้ากิลด์):
        - bg-[#050505]: พื้นหลังดำสนิท
        - p-6 md:p-10: Padding 6 (มือถือ) / 10 (จอคอม)
      */}
      <div className="max-w-4xl mx-auto mb-10">
        <Link href="/user" className="inline-flex items-center gap-2 font-thai text-black transition-colors mb-6">
          <ChevronLeft size={20} /> กลับหน้าดูคะแนน
        </Link>
        
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 bg-[#DDD9] p-8 rounded-[2.5rem] border-[2px] border-black">
          <div>
            <h1 className="text-3xl font-thai text-black uppercase tracking-tight mb-2 ">
              {user?.guild_name ? ` ${user.guild_name}` : "คุณยังไม่มีกิลด์"}
            </h1>
            <p className="text-black font-thai">
              {user?.guild_name ? "ร่วมมือกับเพื่อนในทีมเพื่อเป็นที่หนึ่ง!" : "เลือกกิลด์ที่ชอบเพื่อเริ่มสะสมคะแนนทีม"}
            </p>
          </div>
          {user?.guild_name && (
            <button 
              onClick={handleLeave}
              disabled={isActionPending}
              className="px-6 py-3 bg-red-500/10 text-red-500 border border-red-500/20 rounded-2xl font-thai hover:bg-red-500/20 transition-all text-sm"
            >
              ออกจากกิลด์
            </button>
          )}
        </div>
      </div>

      <div className="max-w-4xl mx-auto grid grid-cols-1 lg:grid-cols-3 gap-8">
        {user?.guild_name ? (
          <>
            {/* สถิติกิลด์ */}
            <div className="lg:col-span-1 space-y-6">
              {/* shadow-blue-900/20: การใส่เงาสีน้ำเงินแบบจางๆ ให้กล่องดูโดดเด่น */}
              <div className="bg-[#DDD9] p-6 rounded-[2.5rem] border-[2px] border-black">
                <p className="text-black text-xs font-thai uppercase tracking-widest mb-1">คะแนนรวมกิลด์</p>
                <h3 className="text-4xl font-black text-[#DA0037]">{totalPoints.toLocaleString()}</h3>
              </div>

              <div className="bg-[#DDD9] p-6 rounded-[2.5rem] border-[2px] border-black">
                <h4 className="text-sm font-thai uppercase tracking-widest text-black mb-4 flex items-center gap-2">
                  <Users size={16} /> สมาชิก ({guildMembers.length}/10)
                </h4>
                <div className="space-y-4">
                  {/* h-2 w-full bg-zinc-800: แถบสีพื้นหลังของ Progress Bar */}
                  <div className="h-2 w-full bg-zinc-800 rounded-full overflow-hidden">
                    {/* transition-all: ทำให้แถบสีวิ่งเลื่อนแบบนุ่มนวลเวลาข้อมูลเปลี่ยน */}
                    <div className="h-full bg-[#DA0037] transition-all" style={{ width: `${(guildMembers.length/10)*100}%` }}></div>
                  </div>
                  <div className="flex justify-between items-center gap-4">
                    <div className="flex-1 bg-[#DDD9] p-3 rounded-2xl border-[2px] border-black">
                       <p className="text-[10px] text-black font-thai uppercase mb-1">ม.ต้น</p>
                       <p className="text-sm font-black text-black font-thai">{juniorCount} คน</p>
                    </div>
                    <div className="flex-1 bg-[#DDD9] p-3 rounded-2xl border-[2px] border-black">
                       <p className="text-[10px] text-black font-thai uppercase mb-1">ม.ปลาย</p>
                       <p className="text-sm font-black text-black font-thai">{seniorCount} คน</p>
                    </div>
                  </div>
                </div>
...
                
                {/* Rule Warning */}
                <div className={`mt-6 p-4 rounded-2xl border text-[12px] font-thai uppercase tracking-tight flex gap-3 ${guildMembers.length >= 9 ? 
                  'bg-green-500/10 border-green-500/20 text-green-500' : 'bg-red-500/10 border-red-500/20 text-[#DA0037]'}`}>
                  {guildMembers.length >= 9 ? <CheckCircle2 size={16} /> : <AlertCircle size={16} />}
                  <span>{guildMembers.length >= 9 ? "กิลด์พร้อมรบ (Active Status)" : "คะแนนกิลด์ถูกแช่แข็ง (Frozen)"}</span>
                </div>
              </div>
            </div>

            {/* รายชื่อสมาชิก */}
            <div className="lg:col-span-2">
              <div className="bg-[#DDD9] border-[2px] border-black rounded-[1.5rem] overflow-hidden">
                <table className="w-full text-left">
                  <thead>
                    <tr className="border-b border-zinc-800 bg-zinc-white text-[10px] font-thai text-black uppercase tracking-widest">
                      <th className="px-6 py-4 ">รายชื่อสมาชิก</th>
                      <th className="px-6 py-4 ">ระดับชั้น</th>
                      <th className="px-6 py-4 text-right">คะแนน</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-black">
                    {guildMembers.map((member, idx) => (
                      <tr key={idx} className="hover:bg-white/[0.02] transition-colors">
                        <td className="px-6 py-4 font-thai text-black">{member.student_fullname}</td>
                        <td className="px-6 py-4">
                          <span className={`px-2 py-0.5 rounded text-[15px] font-thai ${isJuniorGrade(member.grade) ? 
                            'bg-[#DDD9] font-black text-black' : 'bg-[#DDD9] font-black text-black'}`}>
                            {member.grade}
                          </span>
                        </td>
                        <td className="px-6 py-4 text-right font-black text-[#DA0037]">{member.personal_points.toLocaleString()}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </>
        ) : (
          /* ส่วนของการเลือกกิลด์กรณีที่ยังไม่มี */
          <div className="col-span-full">
            <h2 className="text-xl font-thai mb-6 flex text-black items-center gap-2">
              <Shield size={20} className="text-black" />
              กิลด์ที่กำลังเปิดรับสมาชิก
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {availableGuilds.map(guild => (
                <div key={guild.name} className="bg-[#DDD9] border-[2px] border-black p-6 rounded-[2.5rem] transition-all group">
                  <h3 className="text-xl font-black text-black mb-4 uppercase">{guild.name}</h3>
                  <div className="text-sm font-thai uppercase tracking-widest text-black mb-4 flex items-center gap-2">
                    <Users size={16} /> สมาชิก ({guild.count}/10)
                  </div>
                  <button 
                    onClick={() => handleJoin(guild.name)}
                    disabled={isActionPending || guild.count >= 10}
                    className="w-full py-3 bg-[#FAFAFA] text-black rounded-2xl font-thai font-black uppercase tracking-widest text-xs transition-all disabled:bg-zinc-300 disabled:text-zinc-500"
                  >
                    {guild.count >= 10 ? "กิลด์เต็มแล้ว" : "เข้าร่วมกิลด์"}
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
