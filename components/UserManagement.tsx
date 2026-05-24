"use client";
import { useState, useEffect } from "react";
import { createClient } from "@/lib/supabase/client";
import { 
  Search, Trophy, Medal, Crown, Star, ChevronLeft, ChevronRight, User, Users, Shield,
  Sword, Swords, Flame, Zap, Target, Heart, Feather, Flag, 
  Gem, Ghost, Skull, Moon, Sun, Cloud, Anchor, Compass, Key, Rocket, GraduationCap, Book, Palette
} from "lucide-react";

const ICONS = {
  Shield, Sword, Swords, Flame, Zap, Target, Star, Crown, Heart, Feather, Flag,
  Gem, Ghost, Skull, Moon, Sun, Cloud, Anchor, Compass, Key, Trophy, Medal, Rocket, GraduationCap, Book
} as const;
type IconName = keyof typeof ICONS;

export default function UserManagement() {
  const supabase = createClient();
  const [activeTab, setActiveTab] = useState<"individual" | "guild">("individual");
  const [users, setUsers] = useState<any>([]);
  const [guilds, setGuilds] = useState<any>([]);
  const [guildMeta, setGuildMeta] = useState<Record<string, any>>({});
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [itemsPerPage] = useState(5);
  const [numberOfUsers, setNumberOfUsers] = useState(0);
  const [isLoading, setIsLoading] = useState(true);

  const fetchGuildMeta = async () => {
    const { data } = await supabase.from("guilds").select("*");
    const meta: Record<string, any> = {};
    data?.forEach(g => {
      meta[g.guilds_name] = g;
    });
    setGuildMeta(meta);
  };

  const fetchUsers = async () => {
    setIsLoading(true);
    let query = supabase
      .from("users")
      .select("*", { count: "exact" })
      .order("personal_points", { ascending: false, nullsFirst: false });

    if (search) {
      query = query.ilike("student_fullname", `%${search}%`);
    }

    const { data, error, count } = await query.range(
      (page - 1) * itemsPerPage,
      page * itemsPerPage - 1,
    );

    if (error) {
      console.error("error", error);
      setIsLoading(false);
      return;
    }

    setUsers(data || []);
    setNumberOfUsers(count || 0);
    setIsLoading(false);
  };

  const fetchGuilds = async () => {
    setIsLoading(true);
    const { data, error } = await supabase
      .from("guild_scores")
      .select("*")
      .order("total_points", { ascending: false });

    if (error) {
      console.error("error", error);
      setIsLoading(false);
      return;
    }

    setGuilds(data || []);
    setIsLoading(false);
  };

  useEffect(() => {
    fetchGuildMeta();
    if (activeTab === "individual") {
      fetchUsers();
    } else {
      fetchGuilds();
    }
  }, [page, activeTab]);

  // 🔔 ระบบ Real-time Leaderboard:
  // ส่วนนี้จะทำการสร้าง "สายตรง" (Subscription) ไปยังฐานข้อมูล Supabase
  // เพื่อคอยเฝ้าดูว่าถ้ามีการ Update ข้อมูลในตาราง 'users' (เช่น GM ให้คะแนน)
  // ให้หน้าเว็บทำการโหลดข้อมูลใหม่ (Fetch) ทันทีโดยไม่ต้องกด Refresh
  useEffect(() => {
    const channel = supabase
      .channel("realtime-updates")
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "users" },
        () => {
          console.log("คะแนนมีการเปลี่ยนแปลง! กำลังอัปเดตตารางสรุปผล...");
          if (activeTab === "individual") {
            fetchUsers();
          } else {
            fetchGuilds();
          }
        }
      )
      .subscribe();

    // 🧹 ล้างการเชื่อมต่อเมื่อ Component ถูกปิด
    return () => {
      supabase.removeChannel(channel);
    };
  }, [activeTab, page, search]); // ติดตามค่าเหล่านี้เพื่อให้การ Fetch ข้อมูลใหม่ถูกต้องตามฟิลเตอร์ปัจจุบัน

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearch(e.target.value);
  };

  const searchUser = () => {
    setPage(1);
    fetchUsers();
  };

  const totalPages = Math.max(1, Math.ceil(numberOfUsers / itemsPerPage));

  // ฟังก์ชันช่วยเลือกสีและไอคอนตามอันดับ
  const getRankStyle = (rank: number) => {
    if (rank === 1) return {
      container: "bg-gradient-to-r from-yellow-500/20 to-transparent border-yellow-500/50 shadow-[0_0_15px_-5px_rgba(234,179,8,0.3)]",
      icon: <Crown className="text-yellow-500 fill-yellow-100" size={24} />,
      rankText: "text-yellow-500 font-daruma  text-2xl"
    };
    if (rank === 2) return {
      container: "bg-gradient-to-r from-gray-400/20 to-transparent border-gray-400/50",
      icon: <Medal className="text-gray-400 fill-gray-400" size={24} />,
      rankText: "text-gray-400 font-daruma  text-xl"
    };
    if (rank === 3) return {
      container: "bg-gradient-to-r from-amber-600/40 to-transparent border-amber-600/50",
      icon: <Medal className="text-amber-600 fill-amber-600" size={24} />,
      rankText: "text-amber-600 font-daruma text-xl"
    };
    return {
      container: "bg-[#DDD9] border-zinc-500 hover:border-zinc-1",
      icon: <Star className="text-black" size={20} />,
      rankText: "text-black font-daruma text-lg"
    };
  };

  return (
    <div className="w-full flex flex-col gap-8 opacity-100">
      {/* 📱 Tab Switcher - Mobile Optimized */}
      <div className="flex p-1.5 bg-[#FDF9F2] border-[#346739] border rounded-2xl max-w-md mx-auto w-full ">
        <button
          onClick={() => setActiveTab("individual")}
          className={`flex-1 flex items-center justify-center gap-2 py-3 rounded-xl text-sm font-thai transition-all ${
            activeTab === "individual"
              ? "bg-[#346739] text-white"
              : "text-black"
          }`}
        >
          <User size={18} />
          อันดับนักเรียน
        </button>
        <button
          onClick={() => setActiveTab("guild")}
          className={`flex-1 flex items-center justify-center gap-2 py-3 rounded-xl text-sm font-thai transition-all ${
            activeTab === "guild"
              ? "bg-[#346739] text-white"
              : "text-black"
          }`}
        >
          <Shield size={18} />
          คะแนนกิลด์
        </button>
      </div>

      {/* 🔍 Search Bar - Only show on Individual Tab */}
      {activeTab === "individual" && (
        <div className="relative group max-w-2xl mx-auto w-full px-2 md:px-0">
          <div className="absolute inset-0 blur-xl opacity-0 group-focus-within:opacity-100 transition-opacity rounded-full"></div>
          <div className="relative flex gap-2 p-1.5 bg-[#FDF9F2] border border-[#346739] rounded-full items-center pl-5 pr-1.5 shadow-lg">
            <Search className="text-zinc-500 shrink-0" size={18} />
            <input
              className="flex-1 bg-transparent border-none font-thai outline-none text-black placeholder:text-zinc-600 py-2.5 text-base"
              type="text"
              placeholder="ค้นหาชื่อ..."
              value={search}
              onChange={handleSearchChange}
              onKeyDown={(e) => e.key === 'Enter' && searchUser()}
            />
            <button 
              onClick={searchUser}
              className="bg-[#346739] text-white px-1.5 py-2 rounded-full 
              font-thai text-sm transition-all active:scale-95 shrink-0 shadow-md"
            >
              ค้นหา
            </button>
    
          </div>
        </div>
      )}

      <div className="flex items-center gap-3 mb-2">
        <Trophy className="text-yellow-500" size={28} />
        <h2 className="text-2xl font-black text-[#004250] tracking-wider uppercase">
          {activeTab === "individual" ? "Hall of Fame" : "Guild Ranking"}
        </h2>
        <div className="h-px flex-1 bg-gradient-to-r from-zinc-800 to-transparent"></div>
      </div>

      {/* 🏆 Leaderboard Cards */}
      <main className="flex-1 flex flex-col gap-3 min-h-[500px]">
        {isLoading ? (
          <div className="flex-1 flex flex-col items-center justify-center gap-4 text-black">
            <div className="w-12 h-12 border-4 border-blue-500/20 border-t-blue-500  rounded-full animate-spin"></div>
            <p className="animate-pulse font-thai ">กำลังเรียกข้อมูล...</p>
          </div>
        ) : (
          <>
            {activeTab === "individual" ? (
              <>
                {users.length === 0 ? (
                  <div className="text-center py-20 text-zinc-600 font-thai">ไม่พบคะแนนของนักเรียนในขณะนี้</div>
                ) : (
                  users.map((user: any, index: number) => {
                    const currentRank = (page - 1) * itemsPerPage + index + 1;
                    const style = getRankStyle(currentRank);
                    return (
                      <div 
                        key={user.user_id}
                        className={`flex flex-col md:flex-row items-center md:items-center gap-4 p-4 md:p-5 rounded-2xl border transition-all duration-300 group ${style.container}`}
                      >
                        {/* Rank & User Info Header (Mobile optimized) */}
                        <div className="flex items-center gap-4 w-full md:w-auto">
                          {/* Rank Section */}
                          <div className="flex flex-col items-center justify-center min-w-[50px]">
                            <div className={style.rankText}>{currentRank}</div>
                            <div className="mt-1">{style.icon}</div>
                          </div>

                          {/* Info Section (Mobile) */}
                          <div className="flex-1 md:hidden">
                            <div className="text-black font-thai text-lg font-bold leading-tight">
                              {user.student_fullname}
                            </div>
                            <div className="flex items-center gap-2 mt-1">
                              {user.guild_name ? (
                                <div className="flex items-center gap-1.5 bg-zinc-800 px-2 py-0.5 rounded border border-zinc-700 text-white">
                                  <div 
                                    className="w-3 h-3 rounded-sm flex items-center justify-center shrink-0"
                                    style={{ 
                                      backgroundColor: guildMeta[user.guild_name]?.guild_color || "#333",
                                      color: guildMeta[user.guild_name]?.guild_logo_color || "#FFF"
                                    }}
                                  >
                                    {(() => {
                                      const IconComp = ICONS[guildMeta[user.guild_name]?.guild_image as IconName] || Shield;
                                      return <IconComp size={8} />;
                                    })()}
                                  </div>
                                  <span className="font-thai text-[9px] uppercase tracking-tighter">
                                    {user.guild_name}
                                  </span>
                                </div>
                              ) : (
                                <span className="text-zinc-500 italic text-[10px] font-thai">ไม่มีสังกัด</span>
                              )}
                              <span className="text-black/30 text-[10px]">|</span>
                              <span className="font-thai text-[10px] text-black/60">ชั้น {user.grade || "-"}</span>
                            </div>
                          </div>
                        </div>

                        {/* Desktop Info Section */}
                        <div className="hidden md:flex flex-1 items-center justify-between gap-2">
                          <div>
                            <div className="text-black font-thai text-lg transition-colors">
                              {user.student_fullname}
                            </div>
                            <div className="text-black text-xs flex items-center gap-2">
                              {user.guild_name ? (
                                <div className="flex items-center gap-1.5 bg-zinc-800 px-2 py-0.5 rounded border border-zinc-700 text-white">
                                  <div 
                                    className="w-3.5 h-3.5 rounded-sm flex items-center justify-center shrink-0"
                                    style={{ 
                                      backgroundColor: guildMeta[user.guild_name]?.guild_color || "#333",
                                      color: guildMeta[user.guild_name]?.guild_logo_color || "#FFF"
                                    }}
                                  >
                                    {(() => {
                                      const IconComp = ICONS[guildMeta[user.guild_name]?.guild_image as IconName] || Shield;
                                      return <IconComp size={10} />;
                                    })()}
                                  </div>
                                  <span className="font-thai text-[10px] uppercase tracking-tighter">
                                    {user.guild_name}
                                  </span>
                                </div>
                              ) : (
                                <span className="bg-zinc-800 px-2 py-0.5 rounded font-thai text-[10px] border border-zinc-700 uppercase tracking-tighter text-white/50 italic">
                                  ไม่มีสังกัด
                                </span>
                              )}
                              <span>•</span>
                              <span className="font-thai">ระดับชั้น {user.grade || "-"}</span>
                            </div>
                          </div>
                        </div>

                        {/* Points Section (Aligned right on desktop, spread on mobile) */}
                        <div className="flex items-center justify-between md:justify-end gap-4 w-full md:w-auto border-t border-black/5 md:border-none pt-3 md:pt-0">
                          <div className="md:hidden text-[10px] font-black uppercase text-black/40">Total Contribution</div>
                          <div className="flex items-center gap-4">
                            <div className="text-right">
                              <div className="text-[#DA0037] font-black text-2xl tracking-tighter">
                                {user.personal_points ?? 0}
                              </div>
                              <div className="text-[10px] text-black uppercase font-daruma tracking-widest leading-none">Points</div>
                            </div>
                            <div className="h-10 w-px bg-zinc-800 hidden md:block"></div>
                          </div>
                        </div>
                      </div>
                    );
                  })
                )}
              </>
            ) : (
              /* 🛡️ Guild Tab Content */
              <>
                {guilds.length === 0 ? (
                  <div className="text-center py-20 text-zinc-600 font-thai">ยังไม่มีข้อมูลกิลด์ในขณะนี้</div>
                ) : (
                  guilds.map((guild: any, index: number) => {
                    const currentRank = index + 1;
                    const style = getRankStyle(currentRank);
                    return (
                      <div 
                        key={guild.guild_name}
                        className={`flex flex-col md:flex-row items-center md:items-center gap-4 p-4 md:p-5 rounded-2xl border transition-all duration-300 group ${style.container}`}
                      >
                        {/* Header Section (Rank + Logo) */}
                        <div className="flex items-center gap-4 w-full md:w-auto">
                          {/* Rank Section */}
                          <div className="flex flex-col items-center justify-center min-w-[50px]">
                            <div className={style.rankText}>{currentRank}</div>
                            <div className="mt-1">{style.icon}</div>
                          </div>

                          {/* Logo & Name (Mobile optimized) */}
                          <div className="flex items-center gap-4 flex-1 md:hidden">
                            <div 
                              className="w-12 h-12 rounded-xl flex items-center justify-center shrink-0 shadow-lg border border-black/5"
                              style={{ 
                                backgroundColor: guildMeta[guild.guild_name]?.guild_color || "#333",
                                color: guildMeta[guild.guild_name]?.guild_logo_color || "#FFF"
                              }}
                            >
                              {(() => {
                                const IconComp = ICONS[guildMeta[guild.guild_name]?.guild_image as IconName] || Shield;
                                return <IconComp size={24} />;
                              })()}
                            </div>
                            <div>
                              <div className="text-black font-bold text-lg leading-tight uppercase tracking-wider">
                                {guild.guild_name}
                              </div>
                              <div className="text-zinc-500 text-[10px] flex items-center gap-1 mt-1">
                                <Users size={10} className="text-black" />
                                <span className="text-black font-thai font-bold uppercase">สมาชิก {guild.member_count} คน</span>
                              </div>
                            </div>
                          </div>
                        </div>

                        {/* Info Section (Desktop) */}
                        <div className="hidden md:flex flex-1 items-center justify-between gap-2">
                          <div className="flex items-center gap-4">
                            <div 
                              className="w-12 h-12 rounded-xl flex items-center justify-center shrink-0 shadow-lg border border-black/5"
                              style={{ 
                                backgroundColor: guildMeta[guild.guild_name]?.guild_color || "#333",
                                color: guildMeta[guild.guild_name]?.guild_logo_color || "#FFF"
                              }}
                            >
                              {(() => {
                                const IconComp = ICONS[guildMeta[guild.guild_name]?.guild_image as IconName] || Shield;
                                return <IconComp size={24} />;
                              })()}
                            </div>
                            <div>
                              <div className="text-black font-bold text-xl transition-colors uppercase tracking-wider">
                                {guild.guild_name}
                              </div>
                              <div className="text-zinc-500 text-xs flex items-center gap-2">
                                <Users size={12} className="text-black" />
                                <span className="text-black font-thai">สมาชิก {guild.member_count} คน</span>
                              </div>
                            </div>
                          </div>
                        </div>

                        {/* Points Section */}
                        <div className="flex items-center justify-between md:justify-end gap-4 w-full md:w-auto border-t border-black/5 md:border-none pt-3 md:pt-0">
                          <div className="md:hidden text-[10px] font-black uppercase text-black/40">Guild Total Score</div>
                          <div className="flex items-center gap-4">
                            <div className="text-right">
                              {guild.member_count < 8 ? (
                                <div className="bg-red-500/10 border border-red-500/20 px-3 py-1 rounded-lg">
                                  <span className="text-[10px] font-black uppercase tracking-widest text-red-500 leading-none block">
                                    ❄️ กิลด์ถูกแช่แข็ง
                                  </span>
                                </div>
                              ) : (
                                <>
                                  <div className="text-[#DA0037] font-black text-2xl tracking-tighter">
                                    {guild.total_points ?? 0}
                                  </div>
                                  <div className="text-[10px] text-black uppercase font-daruma tracking-widest leading-none text-right md:block hidden">Points</div>
                                </>
                              )}
                            </div>
                            <div className="h-10 w-px bg-zinc-800 hidden md:block"></div>
                          </div>
                        </div>
                      </div>
                    );
                  })
                )}
              </>
            )}
          </>
        )}
      </main>

      {/* 📄 Pagination - Only show on Individual Tab */}
      {activeTab === "individual" && (
        <div className="mt-8 flex flex-col md:flex-row items-center justify-between gap-6 border-t border-zinc-900 pt-8">
          <div className="text-sm font-thai text-white flex items-center gap-2">
            แสดงหน้า <span className="text-white font-bold font-thai">{page}</span> จาก <span className="text-white font-bold">{totalPages}</span>
            <span className="mx-2 text-white">|</span>
            <span className="text-white">นักเรียนเข้าร่วม {numberOfUsers} คน</span>
          </div>
          
          <div className="flex gap-2">
            <button
              onClick={() => setPage(page - 1)}
              disabled={page <= 1}
              className="flex items-center gap-2 px-5 py-2 rounded-xl bg-white border-[2px] border-[#346739] text-[#346739] 
              transition-all disabled:opacity-30 disabled:cursor-not-allowed text-sm font-thai"
            >
              <ChevronLeft size={16} /> กลับ
            </button>
            <button
              onClick={() => setPage(page + 1)}
              disabled={page >= totalPages}
              className="flex items-center gap-2 px-5 py-2 rounded-xl bg-white border-[2px] border-[#346739] 
              text-[#346739] transition-all disabled:opacity-30 disabled:cursor-not-allowed text-sm font-thai"
            >
              ต่อ <ChevronRight size={16} />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

