"use client";

import { useState, useEffect } from "react";
import { createClient } from "@/lib/supabase/client";
import { joinGuild, createGuild, leaveGuild, getCurrentUserAction, getGuildDetails, approveMember, rejectMember, updateGuildSettings } from "./action";
import { ChevronLeft, Users, Shield, Star, Info, CheckCircle2, AlertCircle, Crown, Check, X, PlusCircle, Palette, Settings, Sword, Swords, Flame, Zap, Target, Heart, Feather, Flag, Gem, Ghost, Skull, Moon, Sun, Cloud, Anchor, Compass, Key, Trophy, Medal, Rocket, GraduationCap, Book, Megaphone, Send, Sparkles, User } from "lucide-react";


import Link from "next/link";
import { isJuniorGrade, isSeniorGrade } from "@/lib/utils";

const ICONS = {
  Shield, Sword, Swords, Flame, Zap, Target, Star, Crown, Heart, Feather, Flag,
  Gem, Ghost, Skull, Moon, Sun, Cloud, Anchor, Compass, Key, Trophy, Medal, Rocket, GraduationCap, Book
} as const;

type IconName = keyof typeof ICONS;

/**
 * 🛡️ หน้าจัดการกิลด์สำหรับนักเรียน (User Guild Management)
 */

export default function UserGuildPage() {
  const [user, setUser] = useState<any>(null);
  const [guildInfo, setGuildInfo] = useState<any>(null);
  const [guildMembers, setGuildMembers] = useState<any[]>([]);
  const [availableGuilds, setAvailableGuilds] = useState<{ name: string; count: number }[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isActionPending, setIsActionPending] = useState(false);
  const [mode, setMode] = useState<"join" | "create">("join");
  const [newGuildName, setNewGuildName] = useState("");
  
  // Customization states
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [selectedColor, setSelectedColor] = useState("#DA0037");
  const [selectedLogoColor, setSelectedLogoColor] = useState("#FFFFFF");
  const [selectedIcon, setSelectedIcon] = useState<IconName>("Shield");
  const [selectedAnnouncement, setSelectedAnnouncement] = useState("");

  const supabase = createClient();

  const fetchData = async () => {
    setIsLoading(true);
    try {
      const userData = await getCurrentUserAction();
      setUser(userData);

      if (userData?.guild_name) {
        const details = await getGuildDetails(userData.guild_name);
        setGuildInfo(details);
        if (details?.guild_color) setSelectedColor(details.guild_color);
        if (details?.guild_logo_color) setSelectedLogoColor(details.guild_logo_color);
        if (details?.guild_announcement) setSelectedAnnouncement(details.guild_announcement);
        if (details?.guild_image && ICONS[details.guild_image as IconName]) {
          setSelectedIcon(details.guild_image as IconName);
        }

        const { data: members } = await supabase
          .from("users")
          .select("user_id, student_fullname, grade, personal_points, is_guild_approved")
          .eq("guild_name", userData.guild_name)
          .order("is_guild_approved", { ascending: false })
          .order("personal_points", { ascending: false });
        setGuildMembers(members || []);
      } else {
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
    } catch (error) {
      console.error("Error loading guild data:", error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleJoin = async (guildName: string) => {
    if (!user) return;
    setIsActionPending(true);
    const res = await joinGuild(user.user_id, guildName, user.grade);
    alert(res.message);
    if (res.success) fetchData();
    setIsActionPending(false);
  };

  const handleCreate = async () => {
    if (!user || !newGuildName.trim()) {
      alert("กรุณากรอกชื่อกิลด์");
      return;
    }
    setIsActionPending(true);
    const res = await createGuild(user.user_id, newGuildName.trim(), user.grade);
    alert(res.message);
    if (res.success) fetchData();
    setIsActionPending(false);
  };


  const handleLeave = async () => {
    if (!user || !confirm("คุณแน่ใจหรือไม่ที่จะออกจากกิลด์นี้? คะแนนกิลด์จะหายไปตามคุณด้วยนะ")) return;
    setIsActionPending(true);
    const res = await leaveGuild(user.user_id);
    if (res.success) fetchData();
    setIsActionPending(false);
  };

  const handleApprove = async (targetId: number) => {
    setIsActionPending(true);
    const res = await approveMember(targetId);
    if (res.success) fetchData();
    setIsActionPending(false);
  };

  const handleReject = async (targetId: number) => {
    if (!confirm("คุณแน่ใจหรือไม่ที่จะปฏิเสธ/ลบสมาชิกคนนี้?")) return;
    setIsActionPending(true);
    const res = await rejectMember(targetId);
    if (res.success) fetchData();
    setIsActionPending(false);
  };

  const handleSaveSettings = async () => {
    if (!user || !user.guild_name) return;
    setIsActionPending(true);
    
    const res = await updateGuildSettings(user.guild_name, selectedColor, selectedIcon, selectedLogoColor, selectedAnnouncement);
    alert(res.message);
    if (res.success) {
      setIsSettingsOpen(false);
      fetchData();
    }
    setIsActionPending(false);
  };

  if (isLoading) return <div className="min-h-screen bg-black text-white flex items-center justify-center font-thai text-xl animate-pulse">กำลังโหลดข้อมูลกิลด์...</div>;

  const approvedMembers = guildMembers.filter(m => m.is_guild_approved);
  const pendingMembers = guildMembers.filter(m => !m.is_guild_approved);
  
  // ตรวจสอบสถานะหัวหน้ากิลด์ (ใช้ String ป้องกัน type mismatch)
  const isLeader = user && guildInfo && String(user.user_id) === String(guildInfo.leader_id);

  const juniorCount = approvedMembers.filter(m => isJuniorGrade(m.grade)).length;
  const seniorCount = approvedMembers.filter(m => isSeniorGrade(m.grade)).length;
  const totalPoints = approvedMembers.reduce((sum, m) => sum + (m.personal_points || 0), 0);

  return (
    <div className="min-h-screen bg-[url('/photo-20.jpg')] bg-cover bg-center bg-no-repeat text-white flex flex-col items-center p-4 md:p-12 font-sans overflow-x-hidden relative">
      <div className="absolute inset-0 bg-black/5 pointer-events-none"></div>
      <div className="max-w-4xl mx-auto mb-10 w-full relative z-10">
        <Link href="/user" className="inline-flex items-center gap-2 font-thai text-black transition-colors mb-6">
          <ChevronLeft size={20} /> กลับหน้าดูคะแนน
        </Link>
        
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 bg-[#DDD9] p-8 rounded-[2.5rem] border-[2px] border-black shadow-xl">
          <div className="flex items-center gap-5">
            <div 
              className="rounded-3xl  w-20 h-20 overflow-hidden flex items-center justify-center"
              style={{ 
                backgroundColor: guildInfo?.guild_color || "#DA0037",
                color: guildInfo?.guild_logo_color || "#FFFFFF" 
              }}
            >
              {(() => {
                const CurrentIcon = ICONS[(guildInfo?.guild_image as IconName) || "Shield"] || Shield;
                return <CurrentIcon size={40} />;
              })()}
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-3xl font-thai text-black uppercase tracking-tight font-black">
                  {user?.guild_name ? user.guild_name : "คุณยังไม่มีกิลด์"}
                </h1>
                {isLeader && <Crown size={24} className="text-yellow-600 fill-yellow-500" />}
              </div>
              <p className="text-black font-thai font-medium opacity-70">
                {user?.guild_name ? "ร่วมมือกับเพื่อนในทีมเพื่อเป็นที่หนึ่ง!" : "เลือกกิลด์ที่ชอบเพื่อเริ่มสะสมคะแนนทีม"}
              </p>
            </div>
          </div>
          <div className="flex gap-3">
            {isLeader && (
              <button 
                onClick={() => setIsSettingsOpen(!isSettingsOpen)}
                className="p-3 bg-white text-black border-2 border-black rounded-2xl hover:bg-zinc-100 transition-all shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] active:translate-x-1 active:translate-y-1 active:shadow-none"
                title="ตั้งค่ากิลด์"
              >
                <Settings size={20} />
              </button>
            )}
            {user?.guild_name && (
              <button 
                onClick={handleLeave}
                disabled={isActionPending}
                className="px-6 py-3 bg-white text-black border-2 border-black rounded-2xl font-thai font-black hover:bg-red-500 hover:text-white transition-all text-sm shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] active:translate-x-1 active:translate-y-1 active:shadow-none"
              >
                ออกจากกิลด์
              </button>
            )}
          </div>
        </div>

        {/* 📢 Guild Announcement Box */}
        {user?.guild_name && (
          <div 
            className="mt-6 p-6 rounded-[2rem] border-2 border-black shadow-lg flex flex-col md:flex-row items-center gap-6 relative overflow-hidden transition-all duration-500"
            style={{ backgroundColor: `${guildInfo?.guild_color || "#DA0037"}15`, borderColor: guildInfo?.guild_color || "#DA0037" }}
          >
            
            
            <div className="flex-1 text-center md:text-left">

              <h4 className="text-[10px] font-black font-thai uppercase tracking-[0.2em] mb-1 opacity-50 text-black"> ประกาศข่าวสารกิลด์</h4>
              <p className="text-lg font-thai font-black text-black leading-tight ">
                {guildInfo?.guild_announcement ? `"${guildInfo.guild_announcement}"` : "ยังไม่มีประกาศจากหัวหน้ากิลด์ในขณะนี้"}
              </p>
            </div>

            {/* Visual Indicator for members */}
            <div className="absolute right-4 top-4 opacity-10">
            </div>
          </div>
        )}

        {/* ⚙️ Guild Settings Panel */}
        {isSettingsOpen && isLeader && (
          <div className="mt-6 bg-white border-2 border-black rounded-[2rem] p-8 shadow-2xl animate-in slide-in-from-top duration-300">
            <div className="flex items-center gap-2 mb-6">
              <Palette className="text-[#DA0037]" size={24} />
              <h2 className="text-xl font-black text-black font-thai">ปรับแต่งกิลด์ของคุณ</h2>
            </div>

            {/* 👁️ Real-time Preview */}
            <div className="mb-10 flex flex-col items-center justify-center p-6 bg-zinc-50 rounded-[2rem] border-2 border-dashed border-zinc-200">
              <p className="text-[10px] font-black text-zinc-400 uppercase tracking-widest mb-4 font-thai text-center">ตัวอย่างการแสดงผล (Preview)</p>
              <div 
                className="rounded-3xl   w-24 h-24 overflow-hidden flex items-center justify-center transition-all duration-300"
                style={{ 
                  backgroundColor: selectedColor,
                  color: selectedLogoColor 
                }}
              >
                {(() => {
                  const IconComp = ICONS[selectedIcon] || Shield;
                  return <IconComp size={48} />;
                })()}
              </div>
              <p className="mt-4 text-sm font-black text-black font-thai uppercase tracking-tight">{user?.guild_name}</p>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
              {/* Announcement Input */}
              <div className="md:col-span-2 bg-zinc-50 p-6 rounded-3xl border border-zinc-200">
                <label className="block text-xs font-black text-zinc-400 uppercase tracking-widest mb-4 font-thai flex items-center gap-2">
                  <Megaphone size={14} /> ประกาศข่าวสารกิลด์
                </label>
                <div className="relative">
                  <input 
                    type="text" 
                    placeholder="เช่น พรุ่งนี้เจอกันตอนเที่ยงนะทีม!, สู้ๆ นะทุกคน"
                    maxLength={100}
                    className="w-full bg-white border-2 border-black rounded-2xl py-4 px-6 text-black outline-none focus:border-[#DA0037] transition-all font-thai font-thai pr-20"
                    value={selectedAnnouncement}
                    onChange={(e) => setSelectedAnnouncement(e.target.value)}
                  />
                  <div className="absolute right-4 top-1/2 -translate-y-1/2 text-[10px] font-black text-zinc-400">
                    {selectedAnnouncement.length}/100
                  </div>
                </div>
                <p className="mt-2 text-[10px] text-zinc-400 font-thai">ข้อความจะปรากฏที่หน้ากิลด์ของสมาชิกทุกคน (สูงสุด 100 ตัวอักษร)</p>
              </div>

              {/* Color Picker */}
              <div>
                <label className="block text-xs font-black text-zinc-400 uppercase tracking-widest mb-4 font-thai">เลือกสีประจำกิลด์</label>
                <div className="flex flex-wrap gap-4 items-center">
                  {["#DA0037", "#2563EB", "#16A34A", "#9333EA", "#EA580C", "#000000"].map(color => (
                    <button
                      key={color}
                      onClick={() => setSelectedColor(color)}
                      className={`w-12 h-12 rounded-2xl border-2 transition-all ${selectedColor === color ? 'border-black scale-110 shadow-lg' : 'border-transparent hover:scale-105'}`}
                      style={{ backgroundColor: color }}
                    />
                  ))}
                  {/* Custom Color Input */}
                  <div className="relative w-12 h-12 rounded-2xl overflow-hidden border-2 border-dashed border-zinc-400 hover:border-black transition-all flex items-center justify-center cursor-pointer group shadow-[4px_4px_0px_0px_rgba(0,0,0,0.1)] hover:shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] active:translate-x-1 active:translate-y-1 active:shadow-none bg-white">
                    <Palette size={20} className="text-zinc-500 group-hover:text-black absolute pointer-events-none transition-colors" />
                    <input 
                      type="color" 
                      value={selectedColor} 
                      onChange={(e) => setSelectedColor(e.target.value)}
                      className="opacity-0 w-full h-full cursor-pointer absolute inset-0"
                      title="เลือกสีตามใจชอบ"
                    />
                  </div>
                </div>
              </div>

              {/* Icon Picker */}
              <div>
                <label className="block text-xs font-black text-zinc-400 uppercase tracking-widest mb-4 font-thai">เลือกสัญลักษณ์และสีโลโก้</label>
                <div className="flex flex-wrap gap-3 mb-6">
                  {(Object.keys(ICONS) as IconName[]).map(iconName => {
                    const IconComp = ICONS[iconName];
                    return (
                      <button
                        key={iconName}
                        onClick={() => setSelectedIcon(iconName)}
                        className={`w-12 h-12 rounded-xl border-2 flex items-center justify-center transition-all ${selectedIcon === iconName ? 'border-black scale-110 shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] bg-white' : 'border-zinc-200 hover:border-zinc-400 bg-white text-zinc-400 hover:text-black'}`}
                        style={{ color: selectedIcon === iconName ? selectedLogoColor : undefined }}
                      >
                        <IconComp size={24} />
                      </button>
                    )
                  })}
                </div>
                
                {/* Logo Color Picker */}
                <div className="flex items-center gap-4">
                  <span className="text-[10px] font-black text-zinc-400 uppercase tracking-widest font-thai">สีโลโก้:</span>
                  <div className="flex gap-2 items-center">
                    {["#FFFFFF", "#000000", "#FFD700", "#C0C0C0"].map(color => (
                      <button
                        key={color}
                        onClick={() => setSelectedLogoColor(color)}
                        className={`w-8 h-8 rounded-full border border-black/10 transition-all ${selectedLogoColor === color ? 'ring-2 ring-black ring-offset-2 scale-110' : 'hover:scale-105'}`}
                        style={{ backgroundColor: color }}
                      />
                    ))}
                    <div className="relative w-8 h-8 rounded-full overflow-hidden border border-black/10 flex items-center justify-center cursor-pointer bg-white group">
                      <Palette size={14} className="text-zinc-400 group-hover:text-black absolute pointer-events-none" />
                      <input 
                        type="color" 
                        value={selectedLogoColor} 
                        onChange={(e) => setSelectedLogoColor(e.target.value)}
                        className="opacity-0 w-full h-full cursor-pointer absolute inset-0"
                      />
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="mt-10 flex justify-end gap-4">
              <button 
                onClick={() => setIsSettingsOpen(false)}
                className="px-6 py-2 text-zinc-500 font-bold font-thai"
              >
                ยกเลิก
              </button>
              <button 
                onClick={handleSaveSettings}
                disabled={isActionPending}
                className="px-10 py-3 bg-black text-white rounded-2xl font-black font-thai shadow-[4px_4px_0px_0px_rgba(218,0,55,1)] active:translate-x-1 active:translate-y-1 active:shadow-none disabled:opacity-50"
              >
                บันทึกการเปลี่ยนแปลง
              </button>
            </div>
          </div>
        )}
      </div>

      <div className="max-w-4xl mx-auto grid grid-cols-1 lg:grid-cols-3 gap-8 w-full">
        {user?.guild_name ? (
          <>
            <div className="lg:col-span-1 space-y-6">
              {!user.is_guild_approved && (
                <div className="bg-amber-500/20 border-2 border-amber-500 p-6 rounded-[2rem] text-amber-900 animate-pulse">
                   <div className="flex items-center gap-2 mb-2 font-black font-thai">
                     <AlertCircle size={20} /> รอดำเนินการ
                   </div>
                   <p className="text-xs font-thai font-bold">คุณยังไม่ได้รับการอนุมัติจากหัวหน้ากิลด์ คะแนนของคุณจะยังไม่ถูกนับรวมในกิลด์</p>
                </div>
              )}
              <div className="bg-[#DDD9] p-6 rounded-[2.5rem] border-[2px] border-black shadow-lg">
                <p className="text-black text-xs font-thai uppercase tracking-widest mb-1 font-bold text-center">คะแนนรวมกิลด์</p>
                <h3 className="text-4xl font-black text-center" style={{ color: guildInfo?.guild_color || "#DA0037" }}>{totalPoints.toLocaleString()}</h3>
              </div>
              <div className="bg-[#DDD9] p-6 rounded-[2.5rem] border-[2px] border-black shadow-lg">
                <h4 className="text-sm font-thai uppercase tracking-widest text-black mb-4 flex items-center gap-2 font-bold justify-center">
                  <Users size={16} /> สมาชิก ({approvedMembers.length}/10)
                </h4>
                <div className="space-y-4">
                  <div className="h-3 w-full bg-black/10 rounded-full overflow-hidden border border-black/20">
                    <div className="h-full transition-all" style={{ width: `${(approvedMembers.length/10)*100}%`, backgroundColor: guildInfo?.guild_color || "#DA0037" }}></div>
                  </div>
                  <div className="flex justify-between items-center gap-4 text-center text-black font-thai text-xs font-bold uppercase">
                    <div className="flex-1">ม.ต้น: {juniorCount}</div>
                    <div className="flex-1">ม.ปลาย: {seniorCount}</div>
                  </div>
                </div>
                <div className={`mt-6 p-4 rounded-2xl border-2 text-[12px] font-thai uppercase tracking-tight flex gap-3 font-black justify-center ${approvedMembers.length >= 8 ? 'bg-green-500/10 text-green-700 border-green-500' : 'bg-red-500/10 text-[#DA0037] border-red-500'}`}>
                  {approvedMembers.length >= 8 ? <CheckCircle2 size={16} /> : <AlertCircle size={16} />}
                  <span>{approvedMembers.length >= 8 ? "กิลด์พร้อม (Active)" : "กิลด์แช่แข็ง (Frozen)"}</span>
                </div>

              </div>
            </div>

            <div className="lg:col-span-2 space-y-6">
              {isLeader && pendingMembers.length > 0 && (
                <div className="bg-white border-[2px] border-black rounded-[2rem] p-6 shadow-xl animate-in zoom-in-95 duration-300">
                  <h3 className="text-black font-thai font-black mb-4 flex items-center gap-2 text-lg">
                    <AlertCircle className="text-amber-500" size={24} />
                    คำขอเข้ากิลด์ ({pendingMembers.length})
                  </h3>
                  <div className="space-y-3">
                    {pendingMembers.map((member) => (
                      <div key={member.user_id} className="flex items-center justify-between bg-zinc-50 p-4 rounded-2xl border border-zinc-200">
                        <div className="flex items-center gap-4">
                          <div className="px-3 py-1 rounded-xl border text-center" style={{ backgroundColor: `${guildInfo?.guild_color || "#DA0037"}1A`, borderColor: `${guildInfo?.guild_color || "#DA0037"}33` }}>
                            <p className="text-[10px] text-zinc-500 font-black uppercase tracking-tighter">Points</p>
                            <p className="text-lg font-black leading-tight" style={{ color: guildInfo?.guild_color || "#DA0037" }}>{(member.personal_points || 0).toLocaleString()}</p>
                          </div>
                          <div>
                            <p className="text-black font-thai font-bold">{member.student_fullname}</p>
                            <p className="text-[10px] text-zinc-500 font-thai uppercase font-black">ชั้น {member.grade}</p>
                          </div>
                        </div>
                        <div className="flex gap-2">
                          <button onClick={() => handleApprove(member.user_id)} className="p-2 bg-green-500 text-white rounded-lg hover:bg-green-600 transition-all active:scale-95 shadow-sm"><Check size={18} /></button>
                          <button onClick={() => handleReject(member.user_id)} className="p-2 bg-zinc-200 text-zinc-600 rounded-lg hover:bg-red-500 hover:text-white transition-all active:scale-95 shadow-sm"><X size={18} /></button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div className="bg-[#DDD9] border-[2px] border-black rounded-[2rem] overflow-hidden shadow-lg">
                {/* Desktop Table View */}
                <div className="hidden md:block overflow-x-auto">
                  <table className="w-full text-left font-thai">
                    <thead>
                      <tr className="border-b-2 border-black bg-white/50 text-[11px] text-black uppercase tracking-widest font-black">
                        <th className="px-6 py-4">สมาชิกในทีม</th>
                        <th className="px-6 py-4 text-center">ระดับชั้น</th>
                        <th className="px-6 py-4 text-right">คะแนน</th>
                        {isLeader && <th className="px-6 py-4 text-center">จัดการ</th>}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-black/10">
                      {approvedMembers.map((member) => (
                        <tr key={member.user_id} className="hover:bg-white/40 transition-colors">
                          <td className="px-6 py-4 text-black flex items-center gap-2">
                            {String(member.user_id) === String(guildInfo?.leader_id) && <Crown size={14} className="text-yellow-600" />}
                            <span className="font-bold">{member.student_fullname}</span>
                          </td>
                          <td className="px-6 py-4 text-center">
                            <span className={`px-2 py-0.5 rounded-lg text-[12px] font-black ${isJuniorGrade(member.grade) ? 'text-blue-700 bg-blue-100' : 'text-purple-700 bg-purple-100'}`}>{member.grade}</span>
                          </td>
                          <td className="px-6 py-4 text-right font-black text-lg" style={{ color: guildInfo?.guild_color || "#DA0037" }}>{member.personal_points.toLocaleString()}</td>
                          {isLeader && (
                            <td className="px-6 py-4 text-center">
                              {String(member.user_id) !== String(user.user_id) && (
                                <button onClick={() => handleReject(member.user_id)} className="p-2 text-zinc-400 hover:text-red-500 transition-colors"><X size={16} /></button>
                              )}
                            </td>
                          )}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                {/* Mobile Card View */}
                <div className="md:hidden divide-y divide-black/10">
                  {approvedMembers.map((member) => (
                    <div key={member.user_id} className="p-5 flex flex-col gap-4 bg-white/20">
                      <div className="flex justify-between items-start">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-xl bg-white flex items-center justify-center border border-black/10 shadow-sm">
                            <User size={18} className="text-black" />
                          </div>
                          <div>
                            <p className="font-black text-black font-thai leading-tight">{member.student_fullname}</p>
                            <div className="flex items-center gap-2 mt-1">
                              <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded uppercase tracking-tighter ${isJuniorGrade(member.grade) ? 'text-blue-700 bg-blue-100' : 'text-purple-700 bg-purple-100'}`}>ชั้น {member.grade}</span>
                              {String(member.user_id) === String(guildInfo?.leader_id) && (
                                <span className="text-[9px] font-black uppercase text-[#DA0037] bg-[#DA0037]/10 px-1.5 py-0.5 rounded flex items-center gap-1">
                                  <Crown size={8} fill="currentColor" /> Leader
                                </span>
                              )}
                            </div>
                          </div>
                        </div>
                        <div className="text-right">
                          <p className="text-xl font-black leading-none" style={{ color: guildInfo?.guild_color || "#DA0037" }}>
                            {member.personal_points.toLocaleString()}
                          </p>
                          <p className="text-[8px] font-black text-black/40 uppercase tracking-widest mt-1">Points</p>
                        </div>
                      </div>
                      {isLeader && String(member.user_id) !== String(user.user_id) && (
                        <button 
                          onClick={() => handleReject(member.user_id)}
                          className="w-full py-2 bg-red-500/10 text-red-600 rounded-xl text-[10px] font-black uppercase tracking-widest border border-red-500/20 active:bg-red-500 active:text-white transition-all"
                        >
                          Remove Member
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </>
        ) : (
          <div className="col-span-full">
            <div className="bg-[#DDD9] border-[2px] border-black rounded-[3rem] p-10 text-center mb-10 shadow-lg text-black">
              <div className="w-24 h-24 bg-white/50 border-2 border-black rounded-full flex items-center justify-center mx-auto mb-6">
                <Users className="text-black" size={48} />
              </div>
              <h2 className="text-3xl font-black mb-2 uppercase tracking-tighter font-thai">คุณยังไม่มีกิลด์</h2>
              <p className="text-black/60 font-thai font-bold mb-10 max-w-sm mx-auto">
                เลือกเข้าร่วมกิลด์ที่เปิดรับอยู่ หรือสร้างกิลด์ใหม่ของคุณเองเพื่อเริ่มสะสมความดี
              </p>

              <div className="flex justify-center gap-4 mb-4">
                <button 
                  onClick={() => setMode("join")}
                  className={`px-8 py-3 rounded-2xl font-black uppercase tracking-widest transition-all border-2 border-black shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] active:translate-x-1 active:translate-y-1 active:shadow-none ${mode === "join" ? 'bg-[#DA0037] text-white' : 'bg-white text-black hover:bg-zinc-100'}`}
                >
                  Join Guild
                </button>
                {isSeniorGrade(user?.grade) && (
                  <button 
                    onClick={() => setMode("create")}
                    className={`px-8 py-3 rounded-2xl font-black uppercase tracking-widest transition-all border-2 border-black shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] active:translate-x-1 active:translate-y-1 active:shadow-none ${mode === "create" ? 'bg-[#DA0037] text-white' : 'bg-white text-black hover:bg-zinc-100'}`}
                  >
                    Create Guild
                  </button>
                )}
              </div>
            </div>

            {mode === "join" ? (
              <>
                <h2 className="text-xl font-thai mb-6 flex text-black items-center gap-2 font-black"><Shield size={24} className="text-black" /> กิลด์ที่กำลังเปิดรับสมาชิก</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 text-black">
                  {availableGuilds.length === 0 ? (
                    <div className="col-span-full py-10 text-black/60 italic font-thai font-bold text-center">ไม่มีกิลด์ที่เปิดรับสมัครในขณะนี้</div>
                  ) : (
                    availableGuilds.map(guild => (
                      <div key={guild.name} className="bg-[#DDD9] border-[2px] border-black p-8 rounded-[2.5rem] transition-all group shadow-lg">
                        <h3 className="text-2xl font-black mb-4 uppercase font-thai">{guild.name}</h3>
                        <div className="text-sm font-thai uppercase text-black mb-6 flex items-center gap-2 font-bold"><Users size={18} /> สมาชิก ({guild.count}/10)</div>
                        <button 
                          onClick={() => handleJoin(guild.name)} 
                          disabled={isActionPending || guild.count >= 10} 
                          className="w-full py-4 bg-white text-black border-2 border-black rounded-2xl font-thai font-black uppercase text-xs transition-all shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] active:translate-x-1 active:translate-y-1 active:shadow-none disabled:bg-zinc-200 disabled:text-zinc-400"
                        >
                          {guild.count >= 10 ? "กิลด์เต็มแล้ว" : "เข้าร่วมกิลด์"}
                        </button>
                      </div>
                    ))
                  )}
                </div>
              </>
            ) : (
              <div className="max-w-md mx-auto">
                <div className="bg-[#DDD9] border-[2px] border-black p-8 rounded-[2.5rem] shadow-lg text-black">
                  <label className="block text-[10px] font-black text-black/60 uppercase tracking-widest mb-3 font-thai">ชื่อกิลด์/ทีมใหม่</label>
                  <input 
                    type="text" 
                    placeholder="เช่น ทีมเมตตาอาสา"
                    className="w-full bg-white border-2 border-black rounded-2xl py-4 px-6 text-black outline-none focus:border-[#DA0037] transition-all mb-6 font-thai font-bold"
                    value={newGuildName}
                    onChange={(e) => setNewGuildName(e.target.value)}
                  />
                  <button 
                    onClick={handleCreate}
                    disabled={isActionPending || !newGuildName.trim()}
                    className="w-full bg-[#DA0037] hover:bg-[#DA0037] text-white py-4 border-2 border-black rounded-2xl font-black uppercase tracking-widest transition-all shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] active:translate-x-1 active:translate-y-1 active:shadow-none disabled:opacity-50 flex items-center justify-center gap-2 font-thai"
                  >
                    <PlusCircle size={20} />
                    สร้างกิลด์ใหม่
                  </button>
                  <p className="mt-6 text-[11px] text-black/60 text-center font-thai font-bold leading-relaxed">
                    * {isJuniorGrade(user?.grade) ? "คุณอยู่ ม.ต้น กิลด์ที่สร้างจะยังไม่มีหัวหน้ากิลด์" : "คุณอยู่ ม.ปลาย คุณจะกลายเป็นหัวหน้ากิลด์โดยอัตโนมัติ"}
                  </p>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
