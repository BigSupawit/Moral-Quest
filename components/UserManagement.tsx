"use client";
import { useState, useEffect } from "react";
import { createClient } from "@/lib/supabase/client";
import { Search, Trophy, Medal, Crown, Star, ChevronLeft, ChevronRight, User, Users, Shield } from "lucide-react";

export default function UserManagement() {
  const supabase = createClient();
  const [activeTab, setActiveTab] = useState<"individual" | "guild">("individual");
  const [users, setUsers] = useState<any>([]);
  const [guilds, setGuilds] = useState<any>([]);
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [itemsPerPage] = useState(5);
  const [numberOfUsers, setNumberOfUsers] = useState(0);
  const [isLoading, setIsLoading] = useState(true);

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
      icon: <Crown className="text-yellow-500 fill-yellow-500" size={24} />,
      rankText: "text-yellow-500 font-black text-2xl"
    };
    if (rank === 2) return {
      container: "bg-gradient-to-r from-gray-400/20 to-transparent border-gray-400/50",
      icon: <Medal className="text-gray-400 fill-gray-400" size={24} />,
      rankText: "text-gray-400 font-bold text-xl"
    };
    if (rank === 3) return {
      container: "bg-gradient-to-r from-amber-600/20 to-transparent border-amber-600/50",
      icon: <Medal className="text-amber-600 fill-amber-600" size={24} />,
      rankText: "text-amber-600 font-bold text-xl"
    };
    return {
      container: "bg-zinc-900/50 border-zinc-800 hover:border-zinc-700",
      icon: <Star className="text-zinc-600" size={20} />,
      rankText: "text-zinc-400 font-medium text-lg"
    };
  };

  return (
    <div className="w-full flex flex-col gap-8 opacity-100">
      {/* 📱 Tab Switcher - Mobile Optimized */}
      <div className="flex p-1.5 bg-zinc-900 border border-zinc-800 rounded-2xl max-w-md mx-auto w-full shadow-2xl">
        <button
          onClick={() => setActiveTab("individual")}
          className={`flex-1 flex items-center justify-center gap-2 py-3 rounded-xl text-sm font-bold transition-all ${
            activeTab === "individual"
              ? "bg-blue-600 text-white shadow-lg shadow-blue-900/40"
              : "text-zinc-500 hover:text-white"
          }`}
        >
          <User size={18} />
          ผู้กล้าเดี่ยว
        </button>
        <button
          onClick={() => setActiveTab("guild")}
          className={`flex-1 flex items-center justify-center gap-2 py-3 rounded-xl text-sm font-bold transition-all ${
            activeTab === "guild"
              ? "bg-blue-600 text-white shadow-lg shadow-blue-900/40"
              : "text-zinc-500 hover:text-white"
          }`}
        >
          <Shield size={18} />
          กิลด์รวม
        </button>
      </div>

      {/* 🔍 Search Bar - Only show on Individual Tab */}
      {activeTab === "individual" && (
        <div className="relative group max-w-2xl mx-auto w-full">
          <div className="absolute inset-0 bg-blue-500/10 blur-xl opacity-0 group-focus-within:opacity-100 transition-opacity rounded-full"></div>
          <div className="relative flex gap-3 p-1 bg-zinc-900 border border-zinc-800 rounded-full items-center pl-6 pr-2 shadow-2xl">
            <Search className="text-zinc-500" size={20} />
            <input
              className="flex-1 bg-transparent border-none outline-none text-white placeholder:text-zinc-600 py-3"
              type="text"
              placeholder="ค้นหาชื่อผู้กล้า..."
              value={search}
              onChange={handleSearchChange}
              onKeyDown={(e) => e.key === 'Enter' && searchUser()}
            />
            <button 
              onClick={searchUser}
              className="bg-blue-600 hover:bg-blue-500 text-white px-6 py-2 rounded-full font-bold text-sm transition-all active:scale-95 shadow-lg shadow-blue-900/20"
            >
              ค้นหา
            </button>
          </div>
        </div>
      )}

      <div className="flex items-center gap-3 mb-2">
        <Trophy className="text-yellow-500" size={28} />
        <h2 className="text-2xl font-black text-white tracking-wider uppercase">
          {activeTab === "individual" ? "Hall of Fame" : "Guild Ranking"}
        </h2>
        <div className="h-px flex-1 bg-gradient-to-r from-zinc-800 to-transparent"></div>
      </div>

      {/* 🏆 Leaderboard Cards */}
      <main className="flex-1 flex flex-col gap-3 min-h-[500px]">
        {isLoading ? (
          <div className="flex-1 flex flex-col items-center justify-center gap-4 text-zinc-500">
            <div className="w-12 h-12 border-4 border-blue-500/20 border-t-blue-500 rounded-full animate-spin"></div>
            <p className="animate-pulse">กำลังเรียกข้อมูล...</p>
          </div>
        ) : (
          <>
            {activeTab === "individual" ? (
              <>
                {users.length === 0 ? (
                  <div className="text-center py-20 text-zinc-600 italic">ไม่พบคะแนนของผู้กล้าในขณะนี้</div>
                ) : (
                  users.map((user: any, index: number) => {
                    const currentRank = (page - 1) * itemsPerPage + index + 1;
                    const style = getRankStyle(currentRank);
                    return (
                      <div 
                        key={user.user_id}
                        className={`flex items-center gap-4 p-4 md:p-5 rounded-2xl border transition-all duration-300 group ${style.container}`}
                      >
                        {/* Rank Section */}
                        <div className="flex flex-col items-center justify-center min-w-[50px]">
                          <div className={style.rankText}>{currentRank}</div>
                          <div className="mt-1">{style.icon}</div>
                        </div>

                        {/* Avatar Placeholder */}
                        <div className="w-12 h-12 rounded-full bg-zinc-800 flex items-center justify-center border border-zinc-700 text-zinc-400 group-hover:border-blue-500/50 transition-colors">
                          <User size={24} />
                        </div>

                        {/* Info Section */}
                        <div className="flex-1 flex flex-col md:flex-row md:items-center justify-between gap-2">
                          <div>
                            <div className="text-white font-bold text-lg group-hover:text-blue-400 transition-colors">
                              {user.student_fullname}
                            </div>
                            <div className="text-zinc-500 text-xs flex items-center gap-2">
                              <span className="bg-zinc-800 px-2 py-0.5 rounded text-[10px] border border-zinc-700 uppercase tracking-tighter text-zinc-400">
                                {user.guild_name || "ไม่มีสังกัด"}
                              </span>
                              <span>•</span>
                              <span>มัธยมศึกษาปีที่ {user.grade || "-"}</span>
                            </div>
                          </div>

                          {/* Points Section */}
                          <div className="flex items-center gap-4">
                            <div className="text-right">
                              <div className="text-blue-400 font-black text-2xl tracking-tighter">
                                {user.personal_points ?? 0}
                              </div>
                              <div className="text-[10px] text-zinc-600 uppercase font-bold tracking-widest leading-none">Moral Points</div>
                            </div>
                            <div className="h-10 w-px bg-zinc-800 hidden md:block"></div>
                            <button className="hidden md:flex bg-zinc-800 hover:bg-zinc-700 text-zinc-400 p-2 rounded-lg border border-zinc-700 transition-colors">
                               <ChevronRight size={18} />
                            </button>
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
                  <div className="text-center py-20 text-zinc-600 italic">ยังไม่มีข้อมูลกิลด์ในขณะนี้</div>
                ) : (
                  guilds.map((guild: any, index: number) => {
                    const currentRank = index + 1;
                    const style = getRankStyle(currentRank);
                    return (
                      <div 
                        key={guild.guild_name}
                        className={`flex items-center gap-4 p-4 md:p-5 rounded-2xl border transition-all duration-300 group ${style.container}`}
                      >
                        {/* Rank Section */}
                        <div className="flex flex-col items-center justify-center min-w-[50px]">
                          <div className={style.rankText}>{currentRank}</div>
                          <div className="mt-1">{style.icon}</div>
                        </div>

                        {/* Guild Icon Placeholder */}
                        <div className="w-12 h-12 rounded-full bg-blue-600/10 flex items-center justify-center border border-blue-500/20 text-blue-500 group-hover:bg-blue-600 group-hover:text-white transition-all">
                          <Shield size={24} />
                        </div>

                        {/* Info Section */}
                        <div className="flex-1 flex flex-col md:flex-row md:items-center justify-between gap-2">
                          <div>
                            <div className="text-white font-bold text-xl group-hover:text-blue-400 transition-colors uppercase tracking-wider">
                              {guild.guild_name}
                            </div>
                            <div className="text-zinc-500 text-xs flex items-center gap-2">
                              <Users size={12} className="text-zinc-600" />
                              <span className="text-zinc-400">สมาชิก {guild.member_count} ท่าน</span>
                            </div>
                          </div>

                          {/* Points Section */}
                          <div className="flex items-center gap-4">
                            <div className="text-right">
                              <div className="text-blue-400 font-black text-2xl tracking-tighter">
                                {guild.total_points ?? 0}
                              </div>
                              <div className="text-[10px] text-zinc-600 uppercase font-bold tracking-widest leading-none text-right">Guild Total Score</div>
                            </div>
                            <div className="h-10 w-px bg-zinc-800 hidden md:block"></div>
                            <button className="hidden md:flex bg-zinc-800 hover:bg-zinc-700 text-zinc-400 p-2 rounded-lg border border-zinc-700 transition-colors">
                               <ChevronRight size={18} />
                            </button>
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
          <div className="text-sm text-zinc-500 flex items-center gap-2">
            แสดงหน้า <span className="text-white font-bold">{page}</span> จาก <span className="text-white font-bold">{totalPages}</span>
            <span className="mx-2 text-zinc-800">|</span>
            <span className="italic text-zinc-600">ผู้กล้าทั้งหมด {numberOfUsers} คน</span>
          </div>
          
          <div className="flex gap-2">
            <button
              onClick={() => setPage(page - 1)}
              disabled={page <= 1}
              className="flex items-center gap-2 px-5 py-2 rounded-xl bg-zinc-900 border border-zinc-800 text-zinc-400 hover:border-blue-500/50 hover:text-white transition-all disabled:opacity-30 disabled:cursor-not-allowed text-sm font-bold"
            >
              <ChevronLeft size={16} /> Previous
            </button>
            <button
              onClick={() => setPage(page + 1)}
              disabled={page >= totalPages}
              className="flex items-center gap-2 px-5 py-2 rounded-xl bg-zinc-900 border border-zinc-800 text-zinc-400 hover:border-blue-500/50 hover:text-white transition-all disabled:opacity-30 disabled:cursor-not-allowed text-sm font-bold"
            >
              Next <ChevronRight size={16} />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

