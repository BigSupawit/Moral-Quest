"use client";

import { useState, useEffect } from "react";
import { createClient } from "@/lib/supabase/client";
import { 
  ArrowLeft, Users, Shield, Star, Activity, Info, Search,
  Sword, Swords, Flame, Zap, Target, Heart, Feather, Flag, 
  Gem, Ghost, Skull, Moon, Sun, Cloud, Anchor, Compass, Key, Trophy, Medal, Rocket, GraduationCap, Book, Crown
} from "lucide-react";
import Link from "next/link";
import { isJuniorGrade, isSeniorGrade } from "@/lib/utils";

const ICONS = {
  Shield, Sword, Swords, Flame, Zap, Target, Star, Crown, Heart, Feather, Flag,
  Gem, Ghost, Skull, Moon, Sun, Cloud, Anchor, Compass, Key, Trophy, Medal, Rocket, GraduationCap, Book
} as const;
type IconName = keyof typeof ICONS;

export default function AdminGuildsPage() {
  const [guilds, setGuilds] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const supabase = createClient();

  const fetchGuildData = async () => {
    setIsLoading(true);

    // 1. ดึงข้อมูลกิลด์ทั้งหมด (เพื่อเอาสีและไอคอน)
    const { data: guildsMeta } = await supabase
      .from("guilds")
      .select("guilds_name, guild_color, guild_image, guild_logo_color");

    const metaMap: Record<string, any> = {};
    guildsMeta?.forEach(g => {
      metaMap[g.guilds_name] = g;
    });

    // 2. ดึงข้อมูลนักเรียนทุกคนเพื่อมาคำนวณสถิติกิลด์
    const { data: users, error } = await supabase
      .from("users")
      .select("student_fullname, grade, guild_name, personal_points");

    if (error) {
      console.error("Error fetching users for guilds:", error);
      setIsLoading(false);
      return;
    }

    // กลุ่มข้อมูลตามชื่อกิลด์
    const guildMap: Record<string, any> = {};

    users?.forEach((user) => {
      const gName = user.guild_name || "ไม่มีสังกัด";
      if (!guildMap[gName]) {
        guildMap[gName] = {
          name: gName,
          totalMembers: 0,
          juniorCount: 0,
          seniorCount: 0,
          totalPoints: 0,
          members: []
        };
      }

      guildMap[gName].totalMembers += 1;
      guildMap[gName].totalPoints += (user.personal_points || 0);
      guildMap[gName].members.push(user);

      // ใช้ Helper Function ที่เราสร้างเพื่อเช็คระดับชั้น (รองรับ ม.1, ม.4 ฯลฯ)
      if (isJuniorGrade(user.grade)) {
        guildMap[gName].juniorCount += 1;
      } else if (isSeniorGrade(user.grade)) {
        guildMap[gName].seniorCount += 1;
      }
    });

    // แปลงเป็น Array และคำนวณสถานะ
    const guildList = Object.values(guildMap).map((guild: any) => {
      let status = "Forming";
      let statusColor = "text-zinc-500";
      let bgColor = "bg-zinc-500/10";

      if (guild.totalMembers >= 9) {
        status = "Active";
        statusColor = "text-green-500";
        bgColor = "bg-green-500/10";
      } else if (guild.totalMembers === 8) {
        status = "Frozen";
        statusColor = "text-red-500";
        bgColor = "bg-red-500/10";
      }

      const meta = metaMap[guild.name] || {};
      return { 
        ...guild, 
        status, 
        statusColor, 
        bgColor,
        color: meta.guild_color || "#DA0037",
        logoColor: meta.guild_logo_color || "#FFFFFF",
        icon: meta.guild_image || "Shield"
      };
    });

    // เรียงตามคะแนน
    setGuilds(guildList.sort((a, b) => b.totalPoints - a.totalPoints));
    setIsLoading(false);
  };

  useEffect(() => {
    fetchGuildData();
  }, []);

  const filteredGuilds = guilds.filter(g => 
    g.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-[#050505] text-zinc-100 p-6 md:p-10">
      {/* 🧭 Header */}
      <div className="max-w-6xl mx-auto flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-10">
        <div className="flex items-center gap-4">
          <Link href="/admin" className="p-2 bg-zinc-900 border border-zinc-800 rounded-lg hover:bg-zinc-800 transition-all">
            <ArrowLeft size={20} />
          </Link>
          <div>
            <h1 className="text-3xl font-black tracking-tight text-white mb-1 uppercase">Guild Management</h1>
            <p className="text-zinc-500 font-medium text-sm">ตรวจสอบสถานะและกฎ 10-9-8 ของแต่ละกิลด์</p>
          </div>
        </div>
      </div>

      <div className="max-w-6xl mx-auto">
        {/* Search & Info */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
          <div className="lg:col-span-2 relative">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-500" size={18} />
            <input 
              type="text" 
              className="w-full bg-zinc-900 border border-zinc-800 rounded-2xl py-4 pl-12 pr-4 text-white focus:border-blue-500 outline-none transition-all"
              placeholder="ค้นหาชื่อกิลด์..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <div className="bg-blue-600/10 border border-blue-500/20 p-4 rounded-2xl flex items-center gap-3">
             <Info className="text-blue-500" size={20} />
             <p className="text-xs text-blue-200 font-medium">
                กฎ 10-9-8: กิลด์ต้องมี 9-10 คนเพื่อ Active หากเหลือ 8 คนจะถูก Frozen ทันที
             </p>
          </div>
        </div>

        {/* Guild Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
          {isLoading ? (
            <div className="col-span-full text-center py-20 text-zinc-500">กำลังประมวลผลข้อมูลกิลด์...</div>
          ) : filteredGuilds.length === 0 ? (
            <div className="col-span-full text-center py-20 text-zinc-600 italic">ไม่พบข้อมูลกิลด์</div>
          ) : (
            filteredGuilds.map((guild) => (
              <div key={guild.name} className="bg-zinc-900/40 border border-zinc-800 rounded-[2.5rem] p-6 hover:border-zinc-700 transition-all group relative overflow-hidden">
                {/* Status Badge */}
                <div className={`absolute top-6 right-6 px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest ${guild.bgColor} ${guild.statusColor}`}>
                  {guild.status}
                </div>

                <div className="mb-6 flex items-center gap-4">
                  <div 
                    className="w-12 h-12 rounded-2xl border border-white/10 flex items-center justify-center shrink-0 shadow-lg"
                    style={{ backgroundColor: guild.color, color: guild.logoColor }}
                  >
                    {(() => {
                      const IconComp = ICONS[guild.icon as IconName] || Shield;
                      return <IconComp size={24} />;
                    })()}
                  </div>
                  <div>
                    <h3 className="text-xl font-black text-white uppercase tracking-tight group-hover:text-blue-400 transition-colors leading-tight">
                      {guild.name}
                    </h3>
                    <div className="flex items-center gap-2 text-zinc-500 text-[10px] font-bold uppercase tracking-widest mt-1">
                      <Star size={10} className="text-yellow-500" />
                      {guild.totalPoints.toLocaleString()} Points
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4 mb-6">
                  <div className="bg-zinc-950/50 p-3 rounded-2xl border border-zinc-800/50">
                    <p className="text-[10px] text-zinc-500 font-bold uppercase mb-1">ม.ต้น (Junior)</p>
                    <p className="text-lg font-black text-white">{guild.juniorCount} <span className="text-xs text-zinc-600 font-medium">คน</span></p>
                  </div>
                  <div className="bg-zinc-950/50 p-3 rounded-2xl border border-zinc-800/50">
                    <p className="text-[10px] text-zinc-500 font-bold uppercase mb-1">ม.ปลาย (Senior)</p>
                    <p className="text-lg font-black text-white">{guild.seniorCount} <span className="text-xs text-zinc-600 font-medium">คน</span></p>
                  </div>
                </div>

                <div className="flex items-center justify-between pt-4 border-t border-zinc-800/50 mb-4">
                  <div className="flex -space-x-2">
                    {[...Array(Math.min(guild.totalMembers, 5))].map((_, i) => (
                      <div key={i} className="w-7 h-7 rounded-full bg-zinc-800 border-2 border-[#050505] flex items-center justify-center">
                        <Users size={12} className="text-zinc-500" />
                      </div>
                    ))}
                    {guild.totalMembers > 5 && (
                      <div className="w-7 h-7 rounded-full bg-zinc-800 border-2 border-[#050505] flex items-center justify-center text-[10px] font-bold text-zinc-400">
                        +{guild.totalMembers - 5}
                      </div>
                    )}
                  </div>
                  <div className="text-[10px] font-black uppercase tracking-widest text-zinc-500">
                    Total: {guild.totalMembers} / 10
                  </div>
                </div>

                {/* 📋 รายชื่อสมาชิกในกิลด์ */}
                <div className="space-y-2 mt-4 max-h-48 overflow-y-auto pr-2 custom-scrollbar">
                  <p className="text-[10px] font-bold text-zinc-600 uppercase tracking-widest mb-2 px-1">รายชื่อผู้กล้าในกิลด์</p>
                  {guild.members.map((member: any, idx: number) => (
                    <div key={idx} className="flex justify-between items-center bg-zinc-950/30 p-2 rounded-xl border border-zinc-800/30 text-xs hover:border-blue-500/20 transition-all">
                      <span className="text-zinc-300 font-medium">{member.student_fullname}</span>
                      <span className={`px-2 py-0.5 rounded-md text-[9px] font-bold ${isJuniorGrade(member.grade) ? 'bg-blue-500/10 text-blue-400' : 'bg-purple-500/10 text-purple-400'}`}>
                        {member.grade}  
                      </span>

                      
                     
                      <span className="text-[9px] font-black text-yellow-500">
                                 {member.personal_points.toLocaleString()}
                      </span>
                    </div>
                  ))}
                </div>
                
                   

                {/* Warning for 10-9-8 Rule */}
                {guild.totalMembers === 8 && (
                  <div className="mt-4 p-2 bg-red-500/10 border border-red-500/20 rounded-xl text-[10px] text-red-400 font-bold text-center uppercase tracking-tighter">
                    ⚠️ กิลด์ถูกแช่แข็งเนื่องจากสมาชิกไม่ครบตามกฎ
                  </div>
                )}
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
