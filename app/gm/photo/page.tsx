"use client";

import { Suspense, useActionState, useState, useEffect, useRef } from "react";
import { register } from "./action";
import { createClient } from "@/lib/supabase/client";
import { User, Users, Shield, Sword, Camera, Info, ChevronLeft, Image as ImageIcon, X } from "lucide-react";
import Link from "next/link";
import imageCompression from "browser-image-compression";

const initialState = {
  success: false,
  message: "" as string | null,
};

function MainContent() {
  const [state, formAction, isPending] = useActionState(register, initialState);
  const supabase = createClient();
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  const [students, setStudents] = useState<any[]>([]);
  const [gms, setGms] = useState<any[]>([]);
  const [quests, setQuests] = useState<any[]>([]);
  const [isLoadingData, setIsLoadingData] = useState(true);

  // Image States
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [isCompressing, setIsCompressing] = useState(false);
  const [fileSizeInfo, setFileSizeInfo] = useState<{ original: string, compressed: string } | null>(null);

  // Search States
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedStudent, setSelectedStudent] = useState<any>(null);
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [guildName, setGuildName] = useState("");

  // Handle Image Compression and Preview
  const handleImageChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // 1. สร้าง Preview ทันทีเพื่อให้ User เห็น
    const reader = new FileReader();
    reader.onloadend = () => {
      setPreviewUrl(reader.result as string);
    };
    reader.readAsDataURL(file);

    // 2. เริ่มกระบวนการย่อขนาด
    setIsCompressing(true);
    const options = {
      maxSizeMB: 0.2,          // เป้าหมายคือ 200KB
      maxWidthOrHeight: 1280, // ขนาดสูงสุดไม่เกิน 1280px
      useWebWorker: true,
    };

    try {
      const compressedBlob = await imageCompression(file, options);
      
      // แปลง Blob กลับเป็น File เพื่อให้ Form ส่งได้ปกติ 
      // สำคัญ: ใช้ compressedBlob.type แทน file.type เพราะไลบรารีอาจเปลี่ยน Format (เช่น png -> jpeg)
      const compressedFile = new File([compressedBlob], file.name, {
        type: compressedBlob.type,
        lastModified: Date.now(),
      });

      // อัปเดตข้อมูลขนาดไฟล์เพื่อแสดงผล
      setFileSizeInfo({
        original: (file.size / (1024 * 1024)).toFixed(2) + " MB",
        compressed: (compressedFile.size / 1024).toFixed(0) + " KB"
      });

      // สร้าง DataTransfer เพื่อเอาไฟล์ที่ย่อแล้วใส่กลับไปใน Input
      const dataTransfer = new DataTransfer();
      dataTransfer.items.add(compressedFile);
      
      if (fileInputRef.current) {
        fileInputRef.current.files = dataTransfer.files;
      }

      console.log(`Compressed to ${compressedBlob.type} from ${file.size} to ${compressedFile.size}`);
    } catch (error) {
      console.error("Compression error:", error);
      alert("ไม่สามารถย่อขนาดรูปภาพได้ แต่ระบบจะพยายามอัปโหลดไฟล์ต้นฉบับ");
    } finally {
      setIsCompressing(false);
    }
  };

  const removeImage = () => {
    setPreviewUrl(null);
    setFileSizeInfo(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  // ดึงข้อมูลสำหรับ Dropdown
  useEffect(() => {
    async function fetchData() {
      setIsLoadingData(true);
      
      const { data: studentsData } = await supabase
        .from("users")
        .select("user_id, student_fullname, guild_name")
        .order("student_fullname");
      
      const { data: gmsData } = await supabase
        .from("gm")
        .select("id, gm_name");
      
      const { data: questsData } = await supabase
        .from("quests")
        .select("quests_id, title")
        .eq("is_active", true);

      setStudents(studentsData || []);
      setGms(gmsData || []);
      setQuests(questsData || []);
      setIsLoadingData(false);
    }
    fetchData();
  }, []);

  // กรองรายชื่อนักเรียนตามที่พิมพ์
  const filteredStudents = students.filter(s => 
    s.student_fullname.toLowerCase().includes(searchTerm.toLowerCase())
  ).slice(0, 10); // แสดงแค่ 10 รายการแรกเพื่อความเร็ว

  const handleSelectStudent = (student: any) => {
    setSelectedStudent(student);
    setSearchTerm(student.student_fullname);
    setGuildName(student.guild_name || "");
    setIsDropdownOpen(false);
  };

  return (
    <div className="flex-1 w-full flex flex-col items-center p-4 md:p-8 bg-[#FDF9F2] min-h-screen text-zinc-100">
      <div className="animate-in flex-1 flex flex-col gap-6 w-full max-w-xl bg-[#EDE9E6] p-6 md:p-10 rounded-[2rem] shadow-2xl border-[2px] border-zinc-800 mt-6 mb-20 relative overflow-hidden">
          <Link 
        href="/gm" 
        className="flex items-center gap-2 text-black  transition-colors mb-6 w-fit text-sm font-thai group"
      >
        <div className="p-2 bg-[#000080] border-[2px] text-white border-black rounded-full shadow-sm group-hover:shadow-md transition-all">
          <ChevronLeft size={16} />
        </div>
        กลับสู่หน้าหลัก
      </Link>
        {/* Decorative Background */}
        <div className="absolute top-0 right-0 p-8 opacity-5">
           <Camera size={150} />
        </div>

        <form action={formAction} className="flex flex-col gap-8 relative z-10">
          <div className="text-center">
            <h1 className="text-[25px] font-chivo tracking-tighter text-[#000080] mb-2 uppercase">Upload Photo</h1>
            <p className="text-zinc-500 text-sm font-medium">บันทึกหลักฐานการทำภารกิจของนักเรียน
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* 1. ค้นหาผู้กล้า (Searchable Select) */}
            <div className="flex flex-col gap-2 relative">
              <label className="text-xs font-thai uppercase tracking-widest text-black flex items-center gap-2">
                <User size={14} className="text-[#000080]" /> ค้นหาชื่อนักเรียน
              </label>
              <div className="relative">
                <input
                  type="text"
                  className="w-full rounded-xl font-thai px-4 py-3 bg-white border border-black text-black focus:ring-2 focus:ring-black outline-none transition-all"
                  placeholder="พิมพ์ชื่อนักเรียน..."
                  value={searchTerm}
                  onChange={(e) => {
                    setSearchTerm(e.target.value);
                    setIsDropdownOpen(true);
                  }}
                  onFocus={() => setIsDropdownOpen(true)}
                />
                {/* Hidden ID Input for Form Submission */}
                <input type="hidden" name="users" value={selectedStudent?.user_id || ""} required />
                
                {/* Search Results Dropdown */}
                {isDropdownOpen && searchTerm.length > 0 && (
                  <div className="absolute z-50 w-full mt-2 bg-zinc-900 border border-zinc-800 rounded-2xl shadow-2xl max-h-60 overflow-y-auto overflow-x-hidden backdrop-blur-xl">
                    {filteredStudents.length > 0 ? (
                      filteredStudents.map((s) => (
                        <div
                          key={s.user_id}
                          className="px-4 py-3 hover:bg-blue-600 transition-colors cursor-pointer flex justify-between items-center group"
                          onClick={() => handleSelectStudent(s)}
                        >
                          <span className="font-bold text-sm">{s.student_fullname}</span>
                          <span className="text-[10px] text-zinc-500 group-hover:text-blue-100 font-bold uppercase tracking-widest">{s.guild_name || 'No Guild'}</span>
                        </div>
                      ))
                    ) : (
                      <div className="px-4 py-6 text-center text-zinc-500 text-xs italic">ไม่พบรายชื่อผู้กล้า</div>
                    )}
                  </div>
                )}
              </div>
            </div>

            {/* 2. ชื่อกิลด์ (Auto-fill) */}
            <div className="flex flex-col gap-2">
              <label className="text-xs font-thai uppercase tracking-widest text-black flex items-center gap-2" htmlFor="guild_users">
                <Users size={14} className="text-[#000080]" /> ชื่อกิลด์ (ต้องตรงตามกิลล์ที่อยู่)
              </label>
              <input
                id="guild_users"
                className="w-full rounded-xl font-thai px-4 py-3 bg-white border border-black text-black focus:ring-2 focus:ring-black outline-none transition-all"
                name="guild_users"
                placeholder="กิลด์จะปรากฏที่นี่..."
                value={guildName}
                onChange={(e) => setGuildName(e.target.value)}
                required
              />
            </div>

            {/* 3. เลือกสภานักเรียน (GM Name) */}
            <div className="flex flex-col gap-2">
              <label className="text-xs font-thai uppercase tracking-widest text-black flex items-center gap-2" htmlFor="gm_user">
                <Shield size={14} className="text-[#000080]" /> ผู้ให้คะแนน (GM Name)
              </label>
              <select
                id="gm_user"
                name="gm_user"
                className="w-full rounded-xl font-thai px-4 py-3 bg-white border border-black text-black focus:ring-2 focus:ring-black outline-none transition-all"
                required
              >
                <option value="">-- เลือกชื่อ GM --</option>
                {gms.map(g => (
                  <option key={g.id} value={g.id}>{g.gm_name}</option>
                ))}
              </select>
            </div>

            {/* 4. เลือกภารกิจ (Quest) */}
            <div className="flex flex-col gap-2">
              <label className="text-xs font-thai uppercase tracking-widest text-black flex items-center gap-2" htmlFor="quests_id">
                <Sword size={14} className="text-[#000080]" /> ภารกิจที่ทำ (Quest)
              </label>
              <select
                id="quests_id"
                name="quests_id"
                className="w-full rounded-xl font-thai px-4 py-3 bg-white border border-black text-black focus:ring-2 focus:ring-black outline-none transition-all"
                required
              >
                <option value="">-- เลือกภารกิจ --</option>
                {quests.map(q => (
                  <option key={q.quests_id} value={q.quests_id}>{q.title}</option>
                ))}
              </select>
            </div>
          </div>

          {/* รายละเอียดเพิ่มเติม */}
          <div className="flex flex-col gap-2">
            <label className="text-xs font-thai uppercase tracking-widest text-black flex items-center gap-2" htmlFor="description">
              <Info size={14} className="text-[#000080]" /> รายละเอียดการทำงาน
            </label>
            <textarea
              id="description"
              name="description"
              rows={2}
              className="w-full rounded-xl font-thai px-4 py-3 bg-white border border-black text-black focus:ring-2 focus:ring-black outline-none transition-all"
              placeholder="ระบุสิ่งที่นักเรียนทำจริง..."
              required
            />
          </div>

          {/* อัปโหลดรูปพร้อมระบบย่อขนาดและพรีวิว */}
          <div className="flex flex-col gap-2">
            <label className="text-xs font-thai uppercase tracking-widest text-black flex items-center gap-2">
               <Camera size={14} className="text-[#000080]" /> รูปถ่ายปฏิบัติงาน
            </label>
            
            {/* ซ่อน Input ไว้เสมอแต่ห้ามเอาออกจาก DOM เพื่อให้ Form ส่งค่าได้ */}
            <input 
              type="file"
              id="photo"
              name="photo"
              ref={fileInputRef}
              className="hidden"
              accept="image/*"
              onChange={handleImageChange}
              required={!previewUrl}
            />

            {!previewUrl ? (
              <div className="relative">
                <label 
                  htmlFor="photo"
                  className={`flex flex-col items-center justify-center w-full px-4 py-12 border-2 border-dashed border-zinc-400 rounded-3xl hover:border-[#000080] hover:bg-white transition-all cursor-pointer text-zinc-500 font-thai group`}
                >
                  <Camera size={32} className="mb-2 group-hover:scale-110 transition-transform" />
                  <span>กดเพื่อเลือกรูปภาพ หรือ ถ่ายรูป</span>
                  <span className="text-[10px] mt-2 opacity-60 uppercase">System will auto-compress to ~200KB</span>
                </label>
              </div>
            ) : (
              <div className="relative w-full aspect-video md:aspect-[21/9] rounded-3xl overflow-hidden border-2 border-black bg-zinc-100 group">
                <img src={previewUrl} alt="Preview" className="w-full h-full object-cover" />
                
                {/* Loading Overlay ขณะย่อขนาด */}
                {isCompressing && (
                  <div className="absolute inset-0 bg-black/60 flex flex-col items-center justify-center text-white z-20">
                    <div className="w-8 h-8 border-4 border-white border-t-transparent rounded-full animate-spin mb-2"></div>
                    <p className="text-xs font-thai">กำลังย่อขนาดรูปภาพ...</p>
                  </div>
                )}

                {/* File Info Badge */}
                {fileSizeInfo && !isCompressing && (
                  <div className="absolute bottom-4 left-4 bg-black/80 text-white px-3 py-1 rounded-full text-[10px] font-black tracking-widest uppercase flex items-center gap-2">
                    <span className="opacity-50 line-through">{fileSizeInfo.original}</span>
                    <span className="text-green-400">→ {fileSizeInfo.compressed}</span>
                  </div>
                )}

                {/* Remove Button */}
                <button 
                  type="button"
                  onClick={removeImage}
                  className="absolute top-4 right-4 p-2 bg-red-500 text-white rounded-full hover:bg-red-600 transition-colors shadow-lg"
                >
                  <X size={16} />
                </button>
              </div>
            )}
          </div>

          <button
            type="submit"
            disabled={isPending || isLoadingData || isCompressing}
            className={`w-full bg-[#000080] text-white py-4 rounded-2xl font-black uppercase tracking-widest shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] active:translate-x-1 active:translate-y-1 active:shadow-none disabled:opacity-50 transition-all ${isPending || isCompressing ? 'cursor-not-allowed' : 'hover:scale-[1.01]'}`}
          >
            {isPending ? "กำลังบันทึกข้อมูล..." : isCompressing ? "กำลังประมวลผลรูป..." : "บันทึกภารกิจ"}
          </button>

          {/* Status Message */}
          {state?.message && (
            <div className={`p-4 rounded-2xl text-center text-sm font-thai animate-in fade-in slide-in-from-bottom-2 ${state.success ? "bg-green-500/10 text-green-500 border border-green-500/20" : "bg-red-500/10 text-red-500 border border-red-500/20"}`}>
              {state.success ? "✨ " : "⚠️ "} {state.message}
            </div>
          )}
        </form>
      </div>
    </div>
  );
}

export default function Home() {
  return (
    <main className="min-h-screen bg-black">
      <Suspense
        fallback={
          <div className="min-h-screen flex items-center justify-center text-white font-thai animate-pulse">
            กำลังโหลดระบบอัปโหลด...
          </div>
        }
      >
        <MainContent />
      </Suspense>
    </main>
  );
}
