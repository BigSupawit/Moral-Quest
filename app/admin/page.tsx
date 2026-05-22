import { createClient } from "@/lib/supabase/server";
import { 
  Trophy, Users, Star, Activity, Shield, Award, Sword, Trash2, Plus,
  Swords, Flame, Zap, Target, Heart, Feather, Flag, 
  Gem, Ghost, Skull, Moon, Sun, Cloud, Anchor, Compass, Key, Medal, Rocket, GraduationCap, Book, Crown
} from "lucide-react";
import Link from "next/link";

const ICONS = {
  Shield, Sword, Swords, Flame, Zap, Target, Star, Crown, Heart, Feather, Flag,
  Gem, Ghost, Skull, Moon, Sun, Cloud, Anchor, Compass, Key, Trophy, Medal, Rocket, GraduationCap, Book
} as const;
type IconName = keyof typeof ICONS;

export default async function AdminDashboard() {
  const supabase = await createClient();

  // 1. ดึงสถิติภาพรวมแบบรวดเร็ว
  const { count: totalUsers } = await supabase.from("users").select("*", { count: 'exact', head: true });
  
  // 2. คำนวณคะแนนรวมทั้งโรงเรียน
  const { data: pointsData } = await supabase.from("users").select("personal_points");
  const totalPoints = pointsData?.reduce((sum, user) => sum + (user.personal_points || 0), 0) || 0;

  // 3. ดึงจำนวนภารกิจที่สำเร็จจริงจาก score_logs
  const { count: completedQuests } = await supabase
    .from("score_logs")
    .select("*", { count: 'exact', head: true });

  // 4. ดึงข้อมูลสไตล์กิลด์ทั้งหมดเพื่อใช้แสดงโลโก้
  const { data: guildsMeta } = await supabase
    .from("guilds")
    .select("guilds_name, guild_color, guild_image, guild_logo_color");
  
  const metaMap: Record<string, any> = {};
  guildsMeta?.forEach(g => {
    metaMap[g.guilds_name] = g;
  });

  // 5. ดึงอันดับกิลด์ Top 3 (ใช้ View ที่เราสร้างไว้)
  const { data: topGuilds } = await supabase
    .from("guild_scores")
    .select("*")
    .order("total_points", { ascending: false })
    .limit(3);

  // 6. ดึงข้อมูลนักเรียนดีเด่น Top 5
  const { data: topStudents } = await supabase
    .from("users")
    .select("student_fullname, guild_name, personal_points")
    .order("personal_points", { ascending: false })
    .limit(5);

  // 6. ดึงประวัติกิจกรรมล่าสุด 10 รายการ พร้อมชื่อนักเรียน
  const { data: recentLogs } = await supabase
    .from("score_logs")
    .select(`
      score_id,
      user_id,
      gm_name,
      created_at,
      users (
        student_fullname
      ),
      photo (
        description
      )
    `)
    .order("score_id", { ascending: false })
    .limit(10);

  const formatThaiDate = (dateString: string | null) => {
    if (!dateString) return "-";
    return new Date(dateString).toLocaleDateString('th-TH', {
      day: '2-digit',
      month: 'short',
      year: '2-digit',
      hour: '2-digit',
      minute: '2-digit'
    }) + " น.";
  };

  return (
    <div className="min-h-screen bg-[#050505] text-zinc-100 p-6 md:p-10">
      {/* 
        📝 อธิบาย Tailwind (โครงสร้างหลัก):
        - bg-[#050505]: พื้นหลังสีดำเข้มพิเศษ
        - p-6 md:p-10: ระยะห่างขอบ 6 (มือถือ) และ 10 (หน้าจอคอม)
      */}
      {/* 🧭 Header */}
      <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-10">
        <div>
          <h1 className="text-3xl font-black font-daruma tracking-tight text-[#FF0000] mb-1">ADMIN DASHBOARD</h1>
          <p className="text-white font-medium">ภาพรวมสถิติและการจัดการระบบสำหรับคุณครู</p>
        </div>
        <div className="flex flex-wrap gap-3">
          <Link href="/admin/users" className="px-4 py-2 bg-zinc-800 border border-zinc-700 rounded-xl text-sm font-bold hover:bg-zinc-700 transition-all flex items-center gap-2 text-zinc-300">
            <Users size={16} className="text-purple-400" /> จัดการนักเรียน
          </Link>
          <Link href="/admin/gms" className="px-4 py-2 bg-zinc-800 border border-zinc-700 rounded-xl text-sm font-bold hover:bg-zinc-700 transition-all flex items-center gap-2 text-zinc-300">
            <Shield size={16} className="text-green-400" /> จัดการสภา (GM)
          </Link>
          <Link href="/admin/guilds" className="px-4 py-2 bg-zinc-800 border border-zinc-700 rounded-xl text-sm font-bold hover:bg-zinc-700 transition-all flex items-center gap-2 text-zinc-300">
            <Users size={16} className="text-blue-400" /> จัดการกิลด์
          </Link>
          <Link href="/admin/quests" className="px-4 py-2 bg-blue-600 rounded-xl text-sm font-bold shadow-lg shadow-blue-900/40 hover:bg-blue-500 transition-all flex items-center gap-2">
            <Sword size={16} /> จัดการภารกิจ
          </Link>
          <Link href="/user" className="px-4 py-2 bg-zinc-900 border border-zinc-800 rounded-xl text-sm font-bold hover:bg-zinc-800 transition-all text-zinc-500">
            หน้าฝั่งนักเรียน
          </Link>
        </div>
      </div>

      {/* 📊 Main Stats Grid */}
      {/* 
        📝 อธิบาย Tailwind (ตารางสถิติ):
        - lg:grid-cols-4: บนจอคอมใหญ่จะแบ่งเป็น 4 คอลัมน์เท่าๆ กัน
        - gap-6: ช่องว่างระหว่างกล่องสถิติ
      */}
      <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-10">
        <div className="bg-zinc-900/50 border border-zinc-800 p-6 rounded-[2rem] relative overflow-hidden group">
          {/* absolute -right-4 -top-4: วางไอคอนขนาดใหญ่ไว้มุมขวาบนแบบกินขอบออกไปเล็กน้อย */}
          <div className="absolute -right-4 -top-4 text-blue-500/10 group-hover:scale-110 transition-transform duration-500">
            <Star size={120} />
          </div>
          <div className="relative z-10">
            <div className="p-3 bg-blue-500/10 w-fit rounded-2xl mb-4 border border-blue-500/20">
              <Star size={24} className="text-blue-500" />
            </div>
            <p className="text-zinc-500 text-sm font-bold uppercase tracking-wider mb-1">คะแนนรวมทั้งโรงเรียน</p>
            <h3 className="text-4xl font-black text-white">{totalPoints.toLocaleString()}</h3>
          </div>
        </div>

        <div className="bg-zinc-900/50 border border-zinc-800 p-6 rounded-[2rem] relative overflow-hidden group">
          <div className="absolute -right-4 -top-4 text-purple-500/10 group-hover:scale-110 transition-transform duration-500">
            <Users size={120} />
          </div>
          <div className="relative z-10">
            <div className="p-3 bg-purple-500/10 w-fit rounded-2xl mb-4 border border-purple-500/20">
              <Users size={24} className="text-purple-500" />
            </div>
            <p className="text-zinc-500 text-sm font-bold uppercase tracking-wider mb-1">ผู้กล้าที่เข้าร่วม</p>
            <h3 className="text-4xl font-black text-white">{totalUsers || 0} คน</h3>
          </div>
        </div>

        <div className="bg-zinc-900/50 border border-zinc-800 p-6 rounded-[2rem] relative overflow-hidden group">
          <div className="absolute -right-4 -top-4 text-green-500/10 group-hover:scale-110 transition-transform duration-500">
            <Activity size={120} />
          </div>
          <div className="relative z-10">
            <div className="p-3 bg-green-500/10 w-fit rounded-2xl mb-4 border border-green-500/20">
              <Activity size={24} className="text-green-500" />
            </div>
            <p className="text-zinc-500 text-sm font-bold uppercase tracking-wider mb-1">ภารกิจที่สำเร็จแล้ว</p>
            <h3 className="text-4xl font-black text-white">{completedQuests || 0} ครั้ง</h3>
          </div>
        </div>

        <div className="bg-zinc-900/50 border border-zinc-800 p-6 rounded-[2rem] relative overflow-hidden group">
          <div className="absolute -right-4 -top-4 text-yellow-500/10 group-hover:scale-110 transition-transform duration-500">
            <Trophy size={120} />
          </div>
          <div className="relative z-10">
            <div className="p-3 bg-yellow-500/10 w-fit rounded-2xl mb-4 border border-yellow-500/20">
              <Trophy size={24} className="text-yellow-500" />
            </div>
            <p className="text-zinc-500 text-sm font-bold uppercase tracking-wider mb-1">กิลด์อันดับหนึ่ง</p>
            <h3 className="text-2xl font-black text-white truncate uppercase">{topGuilds?.[0]?.guild_name || "ไม่มีข้อมูล"}</h3>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-3 gap-10 mb-10">
        <div className="lg:col-span-1">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-bold flex items-center gap-2">
              <Shield size={20} className="text-blue-500" />
              Guild Standing
            </h2>
          </div>
          <div className="space-y-4">
            {topGuilds?.map((guild, index) => {
              const meta = metaMap[guild.guild_name] || {};
              const IconComp = ICONS[meta.guild_image as IconName] || Shield;

              return (
                <div key={guild.guild_name} className="bg-zinc-900/30 border border-zinc-800 p-4 rounded-2xl flex items-center justify-between group hover:border-blue-500/30 transition-all">
                  <div className="flex items-center gap-4">
                    <div className={`w-8 h-8 rounded-lg flex items-center justify-center font-black ${index === 0 ? 'bg-yellow-500 text-black' : 'bg-zinc-800 text-zinc-500'}`}>
                      {index + 1}
                    </div>
                    <div 
                      className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0 border border-white/5 shadow-inner"
                      style={{ backgroundColor: meta.guild_color || "#333", color: meta.guild_logo_color || "#FFF" }}
                    >
                      <IconComp size={20} />
                    </div>
                    <div>
                      <h4 className="font-bold uppercase tracking-tight text-sm">{guild.guild_name}</h4>
                      <p className="text-[10px] text-zinc-600 font-bold uppercase tracking-widest">{guild.member_count} Members</p>
                    </div>
                  </div>
                  <div className="text-right">
                    {guild.member_count < 8 ? (
                      <span className="text-[10px] font-black uppercase tracking-widest text-red-400 bg-red-500/10 px-2 py-1 rounded-md border border-red-500/20">
                        ❄️ กิลด์ถูกแช่แข็ง
                      </span>
                    ) : (
                      <span className="text-blue-400 font-black tracking-tighter">
                        {guild.total_points.toLocaleString()}
                      </span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="lg:col-span-2">
           <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-bold flex items-center gap-2">
              <Award size={20} className="text-yellow-500" />
              Hall of Fame (Top 5)
            </h2>
          </div>
          <div className="bg-zinc-900/30 border border-zinc-800 rounded-[2rem] overflow-hidden">
            <table className="w-full text-left">
              <thead>
                <tr className="border-b border-zinc-800 bg-zinc-900/50">
                  <th className="px-6 py-4 text-xs font-bold text-zinc-500 uppercase tracking-widest">ชื่อนักเรียน</th>
                  <th className="px-6 py-4 text-xs font-bold text-zinc-500 uppercase tracking-widest">ชื่อกิลด์</th>
                  <th className="px-6 py-4 text-xs font-bold text-zinc-500 uppercase tracking-widest text-right">คะแนน</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-800/50">
                {topStudents?.map((student) => {
                  const meta = student.guild_name ? metaMap[student.guild_name] : null;
                  const IconComp = meta ? ICONS[meta.guild_image as IconName] : null;

                  return (
                    <tr key={student.student_fullname} className="hover:bg-white/[0.02] transition-colors">
                      <td className="px-6 py-4 font-bold">{student.student_fullname}</td>
                      <td className="px-6 py-4 italic text-zinc-500">
                        {student.guild_name ? (
                          <div className="flex items-center gap-2 not-italic">
                            <div 
                              className="w-5 h-5 rounded-md flex items-center justify-center shrink-0"
                              style={{ 
                                backgroundColor: meta?.guild_color || "#333", 
                                color: meta?.guild_logo_color || "#FFF" 
                              }}
                            >
                              {IconComp ? <IconComp size={12} /> : <Shield size={12} />}
                            </div>
                            <span className="text-zinc-400 font-medium text-xs">{student.guild_name}</span>
                          </div>
                        ) : (
                          "-"
                        )}
                      </td>
                      <td className="px-6 py-4 text-right text-blue-400 font-black">{student.personal_points.toLocaleString()}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* 📋 Recent Activity Table */}
      <div className="max-w-7xl mx-auto">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-bold flex items-center gap-2">
            <Activity size={20} className="text-green-500" />
            ประวัติกิจกรรมล่าสุด (Audit Logs)
          </h2>
          <Link href="/gm/score_logs" className="text-xs text-zinc-500 font-bold hover:underline">ดูประวัติทั้งหมด</Link>
        </div>
        <div className="bg-zinc-900/30 border border-zinc-800 rounded-[2rem] overflow-hidden">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-zinc-800 bg-zinc-900/50">
                <th className="px-6 py-4 text-xs font-bold text-zinc-500 uppercase tracking-widest">ID</th>
                <th className="px-6 py-4 text-xs font-bold text-zinc-500 uppercase tracking-widest">ผู้รับแต้ม</th>
                <th className="px-6 py-4 text-xs font-bold text-zinc-500 uppercase tracking-widest">ผู้ให้แต้ม (GM)</th>
                <th className="px-6 py-4 text-xs font-bold text-zinc-500 uppercase tracking-widest">รายละเอียด</th>
                <th className="px-6 py-4 text-xs font-bold text-zinc-500 uppercase tracking-widest text-right">เวลา</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-800/50">
              {recentLogs?.map((log: any) => (
                <tr key={log.score_id} className="hover:bg-white/[0.02] transition-colors">
                  <td className="px-6 py-4 text-zinc-500 font-mono text-xs">#{log.score_id}</td>
                  <td className="px-6 py-4 font-bold text-zinc-200">
                    {log.users?.student_fullname || `ID: ${log.user_id}`}
                  </td>
                  <td className="px-6 py-4 text-blue-400 font-medium">
                    {log.gm_name || "ไม่ระบุ"}
                  </td>
                  <td className="px-6 py-4 text-zinc-500 italic truncate max-w-[300px]">
                    {log.photo?.description || "ไม่มีรายละเอียด"}
                  </td>
                  <td className="px-6 py-4 text-right text-zinc-500">
                    {formatThaiDate(log.created_at)}
                  </td>
                </tr>
              ))}
              {recentLogs?.length === 0 && (
                <tr>
                  <td colSpan={5} className="px-6 py-10 text-center text-zinc-600 italic">
                    ยังไม่มีข้อมูลกิจกรรม
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
