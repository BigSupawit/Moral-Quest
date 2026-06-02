import { createClient } from "@/lib/supabase/server";
import { 
  Trophy, Users, Star, Activity, Shield, Award, Sword, Trash2, Plus,
  Swords, Flame, Zap, Target, Heart, Feather, Flag, 
  Gem, Ghost, Skull, Moon, Sun, Cloud, Anchor, Compass, Key, Medal, Rocket, GraduationCap, Book, Crown, BarChart3, TrendingUp, Eye, CheckCircle, Image as ImageIcon, ArrowRight, LogOut, LayoutDashboard, User
} from "lucide-react";
import Link from "next/link";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { signOutAction } from "@/app/login/action";

const ICONS = {
  Shield, Sword, Swords, Flame, Zap, Target, Star, Crown, Heart, Feather, Flag,
  Gem, Ghost, Skull, Moon, Sun, Cloud, Anchor, Compass, Key, Trophy, Medal, Rocket, GraduationCap, Book
} as const;
type IconName = keyof typeof ICONS;

export default async function AdminDashboard() {
  const supabase = await createClient();

  // ---------------------------------------------------------
  // 1. ดึงข้อมูลพื้นฐาน (Core Data)
  // ---------------------------------------------------------
  const { count: totalUsers } = await supabase.from("users").select("*", { count: 'exact', head: true });
  const { data: pointsData } = await supabase.from("users").select("personal_points, grade");
  const totalPoints = pointsData?.reduce((sum, user) => sum + (user.personal_points || 0), 0) || 0;
  const { count: completedQuests } = await supabase.from("score_logs").select("*", { count: 'exact', head: true });

  // ---------------------------------------------------------
  // 2. ดึงข้อมูลรูปภาพของ "วันนี้" (Today's Evidence)
  // ---------------------------------------------------------
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const { data: todayPhotos, count: todayPhotoCount } = await supabase
    .from("photo")
    .select(`
      photo_id,
      photo_url,
      description,
      created_at,
      users,
      student:users ( student_fullname ),
      gm_info:gm_user ( gm_name )
    `, { count: 'exact' })
    .gte("created_at", today.toISOString())
    .order("created_at", { ascending: false });

  // ---------------------------------------------------------
  // 3. GM Performance Tracker & Quest Popularity Data
  // ---------------------------------------------------------
  const { data: allLogs } = await supabase
    .from("score_logs")
    .select(`
      gm_name,
      quests_id,
      quests ( title )
    `);

  const gmPerformance: Record<string, number> = {};
  const questPopularity: Record<string, { title: string, count: number }> = {};

  allLogs?.forEach(log => {
    const gm = log.gm_name || "ไม่ระบุ";
    gmPerformance[gm] = (gmPerformance[gm] || 0) + 1;

    const qId = String(log.quests_id);
    if (!questPopularity[qId]) {
      questPopularity[qId] = { title: (log.quests as any)?.title || "ภารกิจทั่วไป", count: 0 };
    }
    questPopularity[qId].count++;
  });

  const topGMs = Object.entries(gmPerformance).sort((a, b) => b[1] - a[1]).slice(0, 5);
  const topQuests = Object.values(questPopularity).sort((a, b) => b.count - a.count).slice(0, 5);

  // ---------------------------------------------------------
  // 4. ข้อมูลเสริมอื่นๆ
  // ---------------------------------------------------------
  const gradeStats: Record<string, number> = { "ม.1": 0, "ม.2": 0, "ม.3": 0, "ม.4": 0, "ม.5": 0, "ม.6": 0 };
  pointsData?.forEach(u => {
    if (u.grade) {
      const foundGrade = Object.keys(gradeStats).find(g => u.grade.includes(g));
      if (foundGrade) gradeStats[foundGrade] += u.personal_points || 0;
    }
  });
  const maxGradePoints = Math.max(...Object.values(gradeStats), 1);

  const sevenDaysAgo = new Date();
  sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
  const { data: recentActivity } = await supabase.from("score_logs").select("created_at").gte("created_at", sevenDaysAgo.toISOString());
  const dailyActivity: Record<string, number> = {};
  for (let i = 0; i < 7; i++) {
    const d = new Date(); d.setDate(d.getDate() - i);
    dailyActivity[d.toLocaleDateString('th-TH', { day: 'numeric', month: 'short' })] = 0;
  }
  recentActivity?.forEach(log => {
    const dateKey = new Date(log.created_at).toLocaleDateString('th-TH', { day: 'numeric', month: 'short' });
    if (dailyActivity[dateKey] !== undefined) dailyActivity[dateKey]++;
  });
  const activityData = Object.entries(dailyActivity).reverse();
  const maxActivity = Math.max(...activityData.map(d => d[1]), 1);

  const { data: topGuilds } = await supabase.from("guild_scores").select("*").order("total_points", { ascending: false }).limit(3);
  const { data: topStudents } = await supabase.from("leaderboard").select("student_fullname, personal_points, overall_rank").order("personal_points", { ascending: false }).limit(5);

  const formatThaiTime = (dateString: string | null) => {
    if (!dateString) return "-";
    return new Date(dateString).toLocaleTimeString('th-TH', { hour: '2-digit', minute: '2-digit' }) + " น.";
  };

  return (
    <div className="min-h-screen bg-[#050505] text-zinc-100 p-6 md:p-10 font-sans">
      {/* 🧭 Header */}
      <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-10">
         <div className="flex items-center gap-3">
          {/* shadow-[0_0_20px_-5px_...]: การทำเงาเรืองแสงรอบกล่องไอคอน */}
         <Link href="/" className="flex items-center gap-2 font-daruma text-[40px]  
         tracking-tighter text-[#FF0000] font-black">
          Admin Commander
        </Link>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link href="/gm" className="px-4 py-2 bg-zinc-800 border border-zinc-700 rounded-xl text-[10px] font-bold hover:bg-blue-500/20 hover:border-blue-500/50 transition-all flex items-center gap-2 uppercase tracking-widest text-white">
            <LayoutDashboard size={14} className="text-blue-400" /> GM View
          </Link>
          <Link href="/user" className="px-4 py-2 bg-zinc-800 border border-zinc-700 rounded-xl text-[10px] font-bold hover:bg-orange-500/20 hover:border-orange-500/50 transition-all flex items-center gap-2 uppercase tracking-widest text-white">
            <User size={14} className="text-orange-400" /> Student View
          </Link>
          <div className="w-px h-8 bg-zinc-800 mx-2 hidden md:block" />

          <Link href="/admin/users" className="px-4 py-2 bg-zinc-800 border border-zinc-700 rounded-xl text-[10px] font-bold hover:bg-zinc-700 transition-all flex items-center gap-2 uppercase tracking-widest text-white">
            <Users size={14} className="text-purple-400" /> Students
          </Link>

         

          <Link href="/admin/gms" className="px-4 py-2 bg-zinc-800 border border-zinc-700 rounded-xl text-[10px] font-bold hover:bg-zinc-700 transition-all flex items-center gap-2 uppercase tracking-widest">
            <Shield size={14} className="text-green-400" /> GMs
          </Link>
          <Link href="/admin/quests" className="px-4 py-2 bg-blue-600 rounded-xl text-[10px] font-bold shadow-lg shadow-blue-900/40 hover:bg-blue-500 transition-all flex items-center gap-2 uppercase tracking-widest text-white">
            <Sword size={14} /> Quests
          </Link>
          <form action={signOutAction}>
            <button type="submit" className="px-4 py-2 bg-red-600/10 border border-red-600/30 text-red-500 rounded-xl text-[10px] font-bold hover:bg-red-600 hover:text-white transition-all flex items-center gap-2 uppercase tracking-widest">
              <LogOut size={14} /> Sign Out
            </button>
          </form>
        </div>
      </div>

      {/* 📊 Row 1: Quick Stats */}
      <div className="max-w-7xl mx-auto grid grid-cols-2 lg:grid-cols-4 gap-4 mb-10">
        {[
          { label: "คะแนนโรงเรียน", val: totalPoints.toLocaleString(), icon: Star, color: "text-blue-500", bg: "bg-blue-500/10" },
          { label: "รูปภาพวันนี้", val: `${todayPhotoCount || 0} รูป`, icon: ImageIcon, color: "text-orange-500", bg: "bg-orange-500/10" },
          { label: "ความดีที่สำเร็จ", val: completedQuests || 0, icon: CheckCircle, color: "text-green-500", bg: "bg-green-500/10" },
          { label: "ผู้กล้าทั้งหมด", val: totalUsers || 0, icon: Users, color: "text-purple-500", bg: "bg-purple-500/10" },
        ].map((s, i) => (
          <div key={i} className="bg-zinc-900/50 border border-zinc-800 p-5 rounded-[1.5rem] group hover:border-zinc-700 transition-all">
            <div className={`p-2 ${s.bg} w-fit rounded-lg mb-3 border border-white/5`}>
              <s.icon size={18} className={s.color} />
            </div>
            <p className="text-zinc-500 text-[9px] font-bold uppercase tracking-widest">{s.label}</p>
            <h3 className="text-xl font-black text-white mt-1 truncate">{s.val}</h3>
          </div>
        ))}
      </div>

      {/* 📸 Row 2: Today's Evidence Feed (สรุปรายวัน) */}
      <div className="max-w-7xl mx-auto mb-12">
        <div className="flex items-center justify-between mb-6 px-2">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-red-500/10 rounded-xl border border-red-500/20">
              <Eye size={20} className="text-red-500" />
            </div>
            <div>
              <h2 className="text-xl font-bold uppercase tracking-tighter italic">Today's Evidence</h2>
              <p className="text-[10px] text-zinc-500 font-bold uppercase tracking-widest">หลักฐานที่ส่งเข้ามาในวันนี้</p>
            </div>
          </div>
          <Link href="/admin/photos" className="flex items-center gap-2 px-4 py-2 bg-zinc-800 border border-zinc-700 rounded-xl text-[10px] font-bold hover:bg-zinc-700 transition-all uppercase tracking-widest">
            <ImageIcon size={14} /> Photo Vault <ArrowRight size={14} />
          </Link>
        </div>

        {todayPhotos && todayPhotos.length > 0 ? (
          <div className="flex gap-5 overflow-x-auto pb-6 no-scrollbar snap-x px-2">
            {todayPhotos.map((photo) => (
              <div key={photo.photo_id} className="min-w-[240px] md:min-w-[280px] bg-zinc-900/40 border border-zinc-800/60 rounded-[2rem] overflow-hidden group hover:border-zinc-500 transition-all snap-start shadow-2xl">
                <div className="h-40 w-full relative overflow-hidden">
                  <img src={photo.photo_url || "/photo-placeholder.jpg"} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700" alt="evidence" />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/20 to-transparent"></div>
                  
                  {/* Overlay Info */}
                  <div className="absolute bottom-3 left-4 right-4">
                    <p className="text-xs font-black text-white truncate mb-0.5">{(photo as any).student?.student_fullname || "นักเรียน"}</p>
                    <div className="flex justify-between items-center">
                      <span className="text-[9px] text-blue-400 font-bold uppercase tracking-tighter">สภา: {(photo as any).gm_info?.gm_name || "ไม่ระบุ"}</span>
                      <span className="text-[9px] text-white/50 font-mono">{formatThaiTime(photo.created_at)}</span>
                    </div>
                  </div>
                </div>
                <div className="p-4">
                  <p className="text-[11px] text-zinc-300 italic line-clamp-2 leading-relaxed">
                    "{photo.description || "ไม่มีคำอธิบายเพิ่มเติมสำหรับภาพนี้"}"
                  </p>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="bg-zinc-900/20 border-2 border-dashed border-zinc-800 rounded-[2.5rem] py-16 flex flex-col items-center justify-center gap-3 text-zinc-600">
             <ImageIcon size={40} strokeWidth={1} />
             <p className="font-thai font-bold text-sm uppercase tracking-widest">ยังไม่มีรูปภาพส่งเข้ามาในวันนี้</p>
          </div>
        )}
      </div>

      {/* 📊 Row 3: Insights Grid */}
      <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-3 gap-6 mb-10">
        
        {/* GM Performance */}
        <div className="bg-zinc-900/30 border border-zinc-800 p-7 rounded-[2rem] shadow-lg">
          <h3 className="text-xs font-black flex items-center gap-2 mb-8 text-green-400 uppercase tracking-[0.2em]">
            < Shield size={16} /> GM Performance
          </h3>
          <div className="space-y-6">
            {topGMs.map(([name, count], i) => (
              <div key={i} className="space-y-2">
                <div className="flex justify-between items-end">
                  <div className="flex items-center gap-3">
                    <span className="text-[10px] font-black text-zinc-700">{i+1}</span>
                    <span className="text-[11px] font-bold text-zinc-200">{name}</span>
                  </div>
                  <span className="text-[10px] font-black text-green-500 bg-green-500/10 px-2 py-0.5 rounded-full">{count} บันทึก</span>
                </div>
                <div className="h-1.5 bg-zinc-800/50 rounded-full overflow-hidden border border-white/5">
                  <div className="h-full bg-gradient-to-r from-green-600 to-emerald-400" style={{ width: `${(count / (topGMs[0][1] || 1)) * 100}%` }}></div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Hot Quests */}
        <div className="bg-zinc-900/30 border border-zinc-800 p-7 rounded-[2rem] shadow-lg">
          <h3 className="text-xs font-black flex items-center gap-2 mb-8 text-blue-400 uppercase tracking-[0.2em]">
            <Sword size={16} /> Hot Quests
          </h3>
          <div className="space-y-5">
            {topQuests.map((q, i) => (
              <div key={i} className="flex items-center gap-4 group">
                <div className="w-9 h-9 rounded-2xl bg-blue-500/10 border border-blue-500/20 flex items-center justify-center text-blue-400 font-black text-xs group-hover:bg-blue-500 group-hover:text-black transition-all">
                  {q.count}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-bold text-zinc-300 truncate group-hover:text-white transition-colors">{q.title}</p>
                  <div className="h-1 bg-zinc-800 mt-2 rounded-full overflow-hidden w-2/3">
                    <div className="h-full bg-blue-500" style={{ width: `${(q.count / (topQuests[0].count || 1)) * 100}%` }}></div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Grade Stats */}
        <div className="bg-zinc-900/30 border border-zinc-800 p-7 rounded-[2rem] shadow-lg">
          <h3 className="text-xs font-black flex items-center gap-2 mb-8 text-purple-400 uppercase tracking-[0.2em]">
            <BarChart3 size={16} /> Points by Grade
          </h3>
          <div className="grid grid-cols-2 gap-4">
            {Object.entries(gradeStats).map(([grade, pts]) => (
              <div key={grade} className="bg-zinc-800/20 p-4 rounded-[1.5rem] border border-white/5 hover:border-purple-500/30 transition-colors">
                <p className="text-[9px] font-black text-zinc-600 uppercase mb-1">{grade}</p>
                <p className="text-base font-black text-white">{pts.toLocaleString()}</p>
                <div className="h-1 w-full bg-zinc-800 mt-3 rounded-full overflow-hidden">
                  <div className="h-full bg-purple-500" style={{ width: `${(pts / maxGradePoints) * 100}%` }}></div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* 📈 Row 4: Weekly Overview */}
      <div className="max-w-7xl mx-auto mb-10">
        <div className="bg-zinc-900/30 border border-zinc-800 p-10 rounded-[2.5rem] shadow-2xl">
          <div className="flex items-center justify-between mb-10">
            <div>
              <h3 className="text-xl font-bold flex items-center gap-3 uppercase italic tracking-tighter">
                <TrendingUp size={24} className="text-emerald-400" /> Weekly Activity
              </h3>
              <p className="text-[10px] text-zinc-500 font-bold uppercase mt-1 tracking-widest">ภาพรวมความเคลื่อนไหวในรอบ 7 วัน</p>
            </div>
          </div>
          <div className="h-56 flex items-end justify-between gap-4 pt-6">
            {activityData.map(([date, count], i) => (
              <div key={i} className="flex-1 flex flex-col items-center gap-5 group h-full justify-end">
                <div className="relative w-full flex flex-col items-center justify-end h-full">
                  <div className="absolute -top-10 opacity-0 group-hover:opacity-100 transition-all duration-300 bg-white text-black text-[10px] font-black px-3 py-1 rounded-lg z-20 shadow-xl translate-y-2 group-hover:translate-y-0">
                    {count} ครั้ง
                  </div>
                  <div 
                    className="w-full max-w-[45px] bg-gradient-to-t from-emerald-600 to-emerald-400 rounded-t-[1rem] transition-all duration-1000 ease-out hover:brightness-125 hover:shadow-[0_0_20px_rgba(16,185,129,0.3)]"
                    style={{ height: `${(count / maxActivity) * 100}%`, minHeight: '6px' }}
                  ></div>
                </div>
                <span className="text-[10px] font-black text-zinc-600 uppercase tracking-tighter">{date}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
      
    </div>
  );
}
