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
  const [itemsPerPage] = useState(10);
  const [itemsPerPageGuild] = useState(5);
  const [totalItems, setTotalItems] = useState(0);

  const [isLoading, setIsLoading] = useState(true);

  const fetchGuildMeta = async () => {
    const { data } = await supabase.from("guilds").select("guilds_name, guild_color, guild_image, guild_logo_color");
    const meta: Record<string, any> = {};
    data?.forEach(g => {
      meta[g.guilds_name] = g;
    });
    setGuildMeta(meta);
  };

  const fetchUsers = async () => {
    setIsLoading(true);
    let query = supabase
      .from("leaderboard")
      .select("user_id, student_fullname, grade, guild_name, personal_points, overall_rank", { count: "exact" })
      .order("personal_points", { ascending: false, nullsFirst: false });

    if (search) {
      query = query.ilike("student_fullname", `%${search}%`);
    }

    const { data, error, count } = await query.range(
      (page - 1) * itemsPerPage,
      page * itemsPerPage - 1,
    );

    if (error) {
      console.error("Supabase error:", error.message, "| Details:", error.details, "| Hint:", error.hint);
      setIsLoading(false);
      return;
    }

    setUsers(data || []);
    setTotalItems(count || 0);
    setIsLoading(false);
  };

  const fetchGuilds = async () => {
    setIsLoading(true);
    const { data, error, count } = await supabase
      .from("guild_scores")
      .select("guild_name, total_points, member_count", { count: "exact" })
      .order("total_points", { ascending: false })
      .range(
        (page - 1) * itemsPerPageGuild,
        page * itemsPerPageGuild - 1,
      );

    if (error) {
      console.error("Supabase error:", error.message, "| Details:", error.details, "| Hint:", error.hint);
      setIsLoading(false);
      return;
    }

    setGuilds(data || []);
    setTotalItems(count || 0);
    setIsLoading(false);
  };

  useEffect(() => {
    fetchGuildMeta();
    if (activeTab === "individual") {
      fetchUsers();
    } else {
      fetchGuilds();
    }
  }, [page, activeTab, search]); // 👈 เพิ่ม search เพื่อให้ค้นหาทันทีที่พิมพ์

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
    setPage(1); // 👈 รีเซ็ตไปหน้าแรกเสมอเมื่อค้นหาใหม่
  };

  const handleTabChange = (tab: "individual" | "guild") => {
    setActiveTab(tab);
    setPage(1);
    setSearch("");
  };

  const currentItemsPerPage = activeTab === "individual" ? itemsPerPage : itemsPerPageGuild;
  const totalPages = Math.max(1, Math.ceil(totalItems / currentItemsPerPage));

  // ฟังก์ชันช่วยเลือกสีและไอคอนตามอันดับ
  const getRankStyle = (rank: number) => {
    if (rank === 1) return {
      container: "bg-[url('/photo-1.jpg')] bg-cover bg-center bg-no-repeat border-[2px] border-[#6367FF] shadow-[0.15rem_0.15rem_#6367FF]",
      icon: <Crown className="text-[#6367FF]" size={24} />,
      rankText: "text-[#6367FF] font-daruma  text-2xl"
    };
    if (rank === 2) return {
      container: "bg-[url('/photo-5.jpg')] bg-cover bg-center bg-no-repeat border-[2px] border-[#021A54] shadow-[0.15rem_0.15rem_#021A54]",
      icon: <Medal className="text-[#021A54] fill-[#021A54]" size={24} />,
      rankText: "text-[#021A54] font-daruma  text-xl"
    };
    if (rank === 3) return {
      container: "bg-[url('/photo-22.jpg')] bg-cover bg-center bg-no-repeat border-[2px] border-[#0D530E] shadow-[0.15rem_0.15rem_#0D530E]",
      icon: <Medal className="text-[#0D530E] fill-[#0D530E]" size={24} />,
      rankText: "text-[#0D530E] font-daruma text-xl"
    };
    return {
      container: "bg-[#FFFFFF] border-[2px] border-black shadow-[0.15rem_0.15rem_#121212]",
      icon: <User className="text-black" size={20} />,
      rankText: "text-black font-daruma text-lg"
    };
  };

  return (
    <div className="w-full flex flex-col gap-8 opacity-100">
      {/* 📱 Tab Switcher - Mobile Optimized */}
      <div className="flex p-2  border-black  rounded-[15] max-w-md mx-auto w-full ">
        <button
          onClick={() => handleTabChange("individual")}
          className={`flex-1 flex items-center justify-center gap-2 py-3 rounded-xl text-sm font-thai transition-all ${
            activeTab === "individual"
              ? "bg-[#FF88BA] text-white shadow-[0.15rem_0.15rem_#000000]"
              : "text-black"
          }`}
        >
          <User size={18} />
          อันดับนักเรียน
        </button>
        <button
          onClick={() => handleTabChange("guild")}
          className={`flex-1 flex items-center justify-center gap-2 py-3 rounded-xl text-sm font-thai transition-all ${
            activeTab === "guild"
              ? "bg-[#FF88BA] text-white shadow-[0.15rem_0.15rem_#000000]"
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
          <div className="relative flex gap-2 p-1.5 bg-white border-2 border-black rounded- items-center pl-5 pr-5 shadow-[0.2rem_0.2rem_#121212]">
            <Search className="text-zinc-500 shrink-0" size={18} />
            <input
              className="flex-1 bg-transparent border-none font-thai outline-none text-black placeholder:text-zinc-600 py-2.5 text-base"
              type="text"
              placeholder="ค้นหาชื่อ..."
              value={search}
              onChange={handleSearchChange}
            />
          </div>
        </div>
      )}

      <div className="flex items-center gap-3 mb-2">
        <Trophy className="text-black" size={28} />
        <h2 className="text-2xl font-black text-black tracking-wider uppercase">
          {activeTab === "individual" ? "Ranking" : "Guild Ranking"}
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
                    // 🛡️ ใช้ overall_rank จาก View แต่ถ้าไม่มีให้ถอยไปใช้การคำนวณลำดับปกติ (Fallback)
                    const calculatedRank = (page - 1) * itemsPerPage + index + 1;
                    const currentRank = user.overall_rank || calculatedRank;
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
                            <div className="text-black font-thai text-lg  leading-tight">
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
                          <div className="md:hidden text-[10px] font-black uppercase text-black/40"></div>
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
              <>
                {guilds.length === 0 ? (
                  <div className="text-center py-20 text-zinc-600 font-thai">ยังไม่มีข้อมูลกิลด์ในขณะนี้</div>
                ) : (
                  guilds.map((guild: any, index: number) => {
                    const currentRank = (page - 1) * itemsPerPageGuild + index + 1;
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
                              <div className="text-black font-thai text-lg leading-tight uppercase tracking-wider">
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

      {/* 📄 Pagination - Show for both tabs */}
      <div className="mt-8 flex flex-col md:flex-row items-center justify-between gap-6 border-t border-zinc-900 pt-8">
        <div className="text-sm font-thai text-black flex items-center gap-2">
          แสดงหน้า <span className="text-black font-thai">{page}</span> จาก <span className="text-white font-bold">{totalPages}</span>
          <span className="mx-2 text-white">|</span>
          <span className="text-black">
            {activeTab === "individual" ? "นักเรียนเข้าร่วม" : "กิลด์ทั้งหมด"} {totalItems} {activeTab === "individual" ? "คน" : "กิลด์"}
          </span>
        </div>
        
        <div className="flex gap-2">
          <button
            onClick={() => setPage(page - 1)}
            disabled={page <= 1}
            className="flex items-center gap-2 px-5 py-2 rounded-xl bg-white border-[2px] border-black text-black 
            transition-all disabled:opacity-30 disabled:cursor-not-allowed text-sm font-thai"
          >
            <ChevronLeft size={16} /> กลับ
          </button>
          <button
            onClick={() => setPage(page + 1)}
            disabled={page >= totalPages}
            className="flex items-center gap-2 px-5 py-2 rounded-xl bg-white border-[2px] border-black 
            text-black transition-all disabled:opacity-30 disabled:cursor-not-allowed text-sm font-thai"
          >
            ต่อ <ChevronRight size={16} />
          </button>
        </div>
      </div>
    </div>
  );
}

