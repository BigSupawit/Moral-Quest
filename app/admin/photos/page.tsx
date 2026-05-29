import { createClient } from "@/lib/supabase/server";
import { 
  ImageIcon, ChevronLeft, Calendar, User, Shield, Info
} from "lucide-react";
import Link from "next/link";

export default async function PhotoVaultPage() {
  const supabase = await createClient();

  // ดึงรูปภาพทั้งหมดที่มีในระบบ
  const { data: allPhotos, error } = await supabase
    .from("photo")
    .select(`
      photo_id,
      photo_url,
      description,
      created_at,
      student:users ( student_fullname ),
      gm_info:gm_user ( gm_name )
    `)
    .order("created_at", { ascending: false });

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
    <div className="min-h-screen bg-[#050505] text-zinc-100 p-6 md:p-12 font-sans">
      
      {/* 🧭 Header & Navigation */}
      <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-start md:items-center gap-6 mb-12">
        <div>
          <Link href="/admin" className="inline-flex items-center gap-2 text-zinc-500 hover:text-white transition-colors text-xs font-bold uppercase tracking-widest mb-4">
            <ChevronLeft size={14} /> Back to Dashboard
          </Link>
          <div className="flex items-center gap-4">
            <div className="p-3 bg-orange-500/10 rounded-2xl border border-orange-500/20 text-orange-500">
              <ImageIcon size={32} />
            </div>
            <div>
              <h1 className="text-3xl font-black font-daruma tracking-tight text-white uppercase">Photo Vault</h1>
              <p className="text-white/40 font-medium text-xs">คลังเก็บรูปภาพหลักฐานการทำความดีทั้งหมดในระบบ</p>
            </div>
          </div>
        </div>
        
        <div className="bg-zinc-900/50 border border-zinc-800 px-6 py-3 rounded-2xl">
          <p className="text-[10px] font-black text-zinc-500 uppercase tracking-widest mb-0.5">Total Evidence</p>
          <p className="text-xl font-black text-white">{(allPhotos?.length || 0).toLocaleString()} <span className="text-xs font-medium text-zinc-500">Photos</span></p>
        </div>
      </div>

      {/* 🖼️ Photo Grid */}
      <div className="max-w-7xl mx-auto">
        {error ? (
          <div className="bg-red-500/10 border border-red-500/20 p-10 rounded-[2rem] text-center text-red-400">
             <Info className="mx-auto mb-4" size={40} />
             <p className="font-bold">เกิดข้อผิดพลาดในการโหลดข้อมูล</p>
             <p className="text-xs opacity-60 mt-1">{error.message}</p>
          </div>
        ) : allPhotos && allPhotos.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {allPhotos.map((photo) => (
              <div key={photo.photo_id} className="bg-zinc-900/30 border border-zinc-800/60 rounded-[2rem] overflow-hidden group hover:border-orange-500/30 transition-all flex flex-col shadow-lg">
                
                {/* Image Container */}
                <div className="aspect-square w-full relative overflow-hidden bg-zinc-800">
                  <img 
                    src={photo.photo_url || "/photo-placeholder.jpg"} 
                    className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700" 
                    alt="evidence" 
                    loading="lazy"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent opacity-60 group-hover:opacity-100 transition-opacity"></div>
                </div>

                {/* Content Details */}
                <div className="p-6 flex flex-col flex-1">
                  <div className="flex items-center gap-3 mb-4">
                    <div className="w-8 h-8 rounded-full bg-zinc-800 flex items-center justify-center border border-white/5">
                      <User size={14} className="text-zinc-400" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-xs font-black text-white truncate">{(photo as any).student?.student_fullname || "ไม่ระบุชื่อ"}</p>
                      <p className="text-[9px] text-zinc-500 font-bold uppercase tracking-widest">Student</p>
                    </div>
                  </div>

                  <p className="text-[11px] text-zinc-300 italic mb-6 line-clamp-3 leading-relaxed flex-1">
                    "{photo.description || "ไม่มีคำอธิบายสำหรับหลักฐานชิ้นนี้"}"
                  </p>

                  <div className="pt-4 border-t border-white/5 space-y-2">
                    <div className="flex items-center gap-2 text-blue-400">
                      <Shield size={10} />
                      <span className="text-[9px] font-black uppercase tracking-tighter">สภา: {(photo as any).gm_info?.gm_name || "ไม่ระบุ"}</span>
                    </div>
                    <div className="flex items-center gap-2 text-zinc-500">
                      <Calendar size={10} />
                      <span className="text-[9px] font-mono">{formatThaiDate(photo.created_at)}</span>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="bg-zinc-900/20 border-2 border-dashed border-zinc-800 rounded-[3rem] py-32 flex flex-col items-center justify-center gap-4 text-zinc-700">
             <ImageIcon size={60} strokeWidth={0.5} />
             <div className="text-center">
               <p className="text-lg font-black uppercase tracking-widest">The Vault is Empty</p>
               <p className="text-xs font-medium opacity-60 uppercase mt-1">ยังไม่มีการส่งหลักฐานเข้ามาในขณะนี้</p>
             </div>
          </div>
        )}
      </div>

    </div>
  );
}
