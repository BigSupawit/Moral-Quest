"use client";

import React, { forwardRef, useState, useRef, useEffect } from "react";
import HTMLFlipBook from "react-pageflip";
import { 
  Download, Shield, Star, Clock, User, 
  Book as BookIcon, ChevronLeft, ChevronRight, 
  Palette, Feather, Sparkles as SparkleIcon, Heart as HeartIcon, 
  Sun as SunIcon, Moon as MoonIcon, Ghost as GhostIcon, 
  Smile, Zap, Brush, X, Image as ImageIcon, Trophy, Medal, Rocket, Check
} from "lucide-react";
import { updateBookSettings, updateLogPhotoStyle } from "@/app/user/history/action";

const FRAMES = {
  classic: "bg-white p-3 pb-8 shadow-xl border border-black/5",
  washi: "border-2 border-black/10 shadow-md",
  film: "border-[12px] border-zinc-900 border-x-[20px] shadow-2xl",
  lace: "border-8 border-double border-pink-100 shadow-sm"
} as const;
type FrameName = keyof typeof FRAMES;

/**
 * 📖 คอมโพเนนต์หน้ากระดาษ (Wrapper สำหรับ react-pageflip)
 */
const Page = forwardRef<
  HTMLDivElement,
  {
    children: React.ReactNode;
    number: number;
    className?: string;
    style?: React.CSSProperties;
  }
>((props, ref) => {
  return (
    <div
       className={`h-full w-full relative px-4 md:px-8 py-6 md:py-10 select-none ${props.className || ""}`}
      ref={ref}
      style={{
        backgroundColor: props.style?.backgroundColor || "#fdf9f2",
        backgroundImage: props.style?.backgroundImage,
        backgroundSize: props.style?.backgroundSize,
        ...props.style,
      }}
      data-density="hard"
    >
       {/* content layer ต้องอยู่บนสุด */}
      <div className="h-full flex flex-col relative z-10">
        {props.children}
        <div className="absolute bottom-4 left-0 right-0 text-center text-[10px] text-zinc-400 font-mono italic opacity-50 tracking-widest">
          - PAGE {props.number} -
        </div>
      </div>
      
      {/* decorative layers ต้องอยู่ล่าง content และ pointer-events-none */}
      <div className="absolute inset-0 opacity-[0.03] pointer-events-none z-0 bg-[url('https://www.transparenttextures.com/patterns/pinstriped-suit.png')]"></div>
      <div className="absolute inset-y-0 left-0 w-8 bg-gradient-to-r from-black/20 via-black/5 to-transparent pointer-events-none z-0"></div>
    </div>
  );
});

Page.displayName = "Page";

interface HistoryBookProps {
  logs: any[];
  studentName: string;
  userId: number;
  initialColor: string;
  initialTitle: string;
  initialTheme: string;
  initialTitleColor: string;
}

export default function HistoryBook({
  logs,
  studentName,
  userId,
  initialColor,
  initialTitle,
  initialTheme,
  initialTitleColor,
}: HistoryBookProps) {
  const bookRef = useRef<any>(null);
  const [currentPage, setCurrentPage] = useState(0);

  // 🎨 Customization States
  const [coverColor, setCoverColor] = useState(initialColor);
  const [bookTitle, setBookTitle] = useState(initialTitle);
  const [paperTheme, setPaperTheme] = useState(initialTheme);
  const [titleColor, setTitleColor] = useState(initialTitleColor);
  const [bookKey, setBookKey] = useState(
    `${initialColor}-${initialTitle}-${initialTheme}-${initialTitleColor}`
  );
  const [isSaving, setIsSaving] = useState(false);
  const [showSettings, setShowSettings] = useState(false);

  // ( rest of THEMES ... )

  // 🎨 Phase 3: Photo Customization States
  const [editingLogId, setEditingLogId] = useState<number | null>(null);
  const [selectedFrame, setSelectedFrame] = useState<string>("polaroid");
  const [selectedSticker, setSelectedSticker] = useState<string>("none");

  const handleUpdatePhotoStyle = async (logId: number) => {
    setIsSaving(true);
    const res = await updateLogPhotoStyle(logId, selectedFrame, selectedSticker);
    if (res.success) {
      setEditingLogId(null);
      // บังคับสมุด Re-render เพื่อแสดงผลที่เปลี่ยน
      setBookKey(`flip-${Date.now()}`);
    }
    alert(res.message);
    setIsSaving(false);
  };

  // 📄 Theme Style Mapping - ปรับปรุงสีและลายให้ดูละมุนและจริงจังขึ้น
  const THEMES = {
    classic: { 
      bg: "#fdf9f2", 
      pattern: "url('https://www.transparenttextures.com/patterns/natural-paper.png')", 
      size: "auto",
      textColor: "text-zinc-700", 
      headingColor: "text-[#1a1a1a]" 
    },
    lined: { 
      bg: "#ffffff", 
      pattern: "repeating-linear-gradient(transparent, transparent 27px, #eef2f3 27px, #eef2f3 28px)", 
      size: "100% 28px",
      textColor: "text-zinc-700",
      headingColor: "text-black"
    }
   
  };

  const handleColorChange = (color: string) => {
    setCoverColor(color);
    setBookKey(`${color}-${bookTitle}-${paperTheme}-${titleColor}-${Date.now()}`);
  };

  const handleTitleChange = (title: string) => {
    setBookTitle(title);
    setBookKey(`${coverColor}-${title}-${paperTheme}-${titleColor}-${Date.now()}`);
  };

  const handleThemeChange = (theme: string) => {
    setPaperTheme(theme);
    setBookKey(`${coverColor}-${bookTitle}-${theme}-${titleColor}-${Date.now()}`);
  };

  const handleTitleColorChange = (color: string) => {
    setTitleColor(color);
    setBookKey(`${coverColor}-${bookTitle}-${paperTheme}-${color}-${Date.now()}`);
  };

  useEffect(() => {
    setCoverColor(initialColor);
    setBookTitle(initialTitle);
    setPaperTheme(initialTheme);
    setTitleColor(initialTitleColor);
  }, [initialColor, initialTitle, initialTheme, initialTitleColor]);

  // 🎨 Sync page background with cover color
  useEffect(() => {
    const root = document.getElementById("history-page-root");
    if (root) {
      root.style.backgroundColor = coverColor;
    }
  }, [coverColor]);

  useEffect(() => {
  const timer = setTimeout(() => {
    const theme = THEMES[paperTheme as keyof typeof THEMES] || THEMES.classic;
    const allItems = document.querySelectorAll(".book-container .stf__item");
    
    allItems.forEach((item, index) => {
      const el = item as HTMLElement;
      const inner = el.firstElementChild as HTMLElement;
      el.style.width = "100%";
      el.style.height = "100%";
      
      if (index === 0) {
        el.style.backgroundColor = coverColor;
        if (inner) inner.style.backgroundColor = coverColor;
      } else if (index === allItems.length - 1) {
        el.style.backgroundColor = "#121212";
        if (inner) inner.style.backgroundColor = "#121212";
      } else {
        // ❌ อย่าแก้ backgroundImage ที่นี่ — ให้ CSS <style> tag จัดการแทน
        el.style.backgroundColor = theme.bg;
        if (inner) inner.style.backgroundColor = theme.bg;
      }
    });
  }, 100); // เพิ่มเป็น 100ms ให้ react-pageflip render เสร็จก่อน
  return () => clearTimeout(timer);
}, [coverColor, paperTheme, bookKey]);

  const formatThaiDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("th-TH", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  const nextPath = () => bookRef.current?.pageFlip().flipNext();
  const prevPath = () => bookRef.current?.pageFlip().flipPrev();

  const handleSaveSettings = async () => {
    setIsSaving(true);
    try {
      const res = await updateBookSettings(userId, coverColor, bookTitle, paperTheme, titleColor);
      if (res.success) {
        setShowSettings(false);
        setBookKey(`${coverColor}-${bookTitle}-${paperTheme}-${titleColor}-${Date.now()}`);
      }
      alert(res.message);
    } catch (err) {
      alert("เกิดข้อผิดพลาดในการบันทึก");
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <>
      <style>{`
  /* บังคับทุก item ให้เต็ม */
  .book-container .stf__item {
    width: 100% !important;
    height: 100% !important;
    overflow: hidden !important;
  }
  .book-container .stf__item > div {
    width: 100% !important;
    height: 100% !important;
  }

  /* หน้าปกหน้า */
  .book-container .stf__item:first-child,
  .book-container .stf__item:first-child > div {
    background-color: ${coverColor} !important;
  }
  
  /* หน้าใน */
  .book-container .stf__item:not(:first-child):not(:last-child) > div {
    background-color: ${THEMES[paperTheme as keyof typeof THEMES]?.bg || "#fdf9f2"} !important;
    background-image: ${THEMES[paperTheme as keyof typeof THEMES]?.pattern || "none"} !important;
  }

  /* หน้าปกหลัง */
  .book-container .stf__item:last-child,
  .book-container .stf__item:last-child > div {
    background-color: #121212 !important;
  }
`}</style>
      
      <div className="flex flex-col items-center gap-8 w-full max-w-5xl mx-auto py-10 overflow-visible">
        {/* Designer Panel */}
        <div className="w-full max-w-2xl z-30">
          <button
            onClick={() => setShowSettings(!showSettings)}
            className="mb-4 flex items-center gap-2 px-6 py-2 bg-white/10 hover:bg-white/20 border border-white/20 rounded-full text-white text-xs font-black uppercase tracking-widest transition-all"
          >
            <Palette size={14} />
            {showSettings ? "Close Designer" : "Personalize Your Diary"}
          </button>

          {showSettings && (
            <div className="bg-white border-2 border-black rounded-[2rem] p-8 shadow-2xl animate-in zoom-in-95 duration-300 mb-10 text-black relative">
              <div className="absolute -top-3 left-8 bg-black text-white text-[10px] font-black uppercase tracking-widest px-4 py-1 rounded-full border-2 border-black">
                Design Mode
              </div>
              <h3 className="font-daruma text-2xl mb-6 uppercase tracking-tighter">Diary Designer</h3>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div className="space-y-6">
                  <div>
                    <label className="block text-[10px] font-black uppercase tracking-widest text-zinc-400 mb-3 font-thai">สีหน้าปกสมุด</label>
                    <div className="flex flex-wrap gap-3 items-center">
                      {["#DA0037", "#1E40AF", "#065F46", "#581C87", "#78350F", "#171717"].map((color) => (
                        <button
                          key={color}
                          onClick={() => handleColorChange(color)}
                          className={`w-10 h-10 rounded-xl border-2 transition-all ${coverColor === color ? "border-black scale-110 shadow-lg" : "border-transparent hover:scale-105"}`}
                          style={{ backgroundColor: color }}
                        />
                      ))}
                      <div className="relative w-10 h-10 rounded-xl overflow-hidden border-2 border-dashed border-zinc-300 hover:border-black transition-all flex items-center justify-center cursor-pointer bg-zinc-50">
                        <Palette size={16} className="text-zinc-400" />
                        <input type="color" value={coverColor} onChange={(e) => handleColorChange(e.target.value)} className="opacity-0 absolute inset-0 cursor-pointer" />
                      </div>
                    </div>
                  </div>

                  <div>
                    <label className="block text-[10px] font-black uppercase tracking-widest text-zinc-400 mb-3 font-thai">สีตัวหนังสือหน้าปก</label>
                    <div className="flex flex-wrap gap-2 items-center">
                      {["#FFFFFF", "#000000", "#FFD700", "#C0C0C0", "#FDE68A"].map((color) => (
                        <button
                          key={color}
                          onClick={() => handleTitleColorChange(color)}
                          className={`w-8 h-8 rounded-full border border-black/10 transition-all ${titleColor === color ? "ring-2 ring-black ring-offset-2 scale-110" : "hover:scale-105"}`}
                          style={{ backgroundColor: color }}
                        />
                      ))}
                      <div className="relative w-8 h-8 rounded-full overflow-hidden border border-black/10 flex items-center justify-center cursor-pointer bg-white">
                        <Palette size={14} className="text-zinc-400" />
                        <input type="color" value={titleColor} onChange={(e) => handleTitleColorChange(e.target.value)} className="opacity-0 absolute inset-0 cursor-pointer" />
                      </div>
                    </div>
                  </div>
                </div>

                <div className="space-y-6">
                  <div>
                    <label className="block text-[10px] font-black uppercase tracking-widest text-zinc-400 mb-3 font-thai">ชื่อหัวข้อหน้าปก</label>
                    <input
                      type="text"
                      value={bookTitle}
                      onChange={(e) => handleTitleChange(e.target.value)}
                      maxLength={20}
                      className="w-full bg-zinc-100 border-2 border-zinc-200 rounded-2xl py-3 px-5 outline-none focus:border-black transition-all font-thai font-bold text-black"
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] font-black uppercase tracking-widest text-zinc-400 mb-3 font-thai">รูปแบบกระดาษด้านใน</label>
                    <div className="grid grid-cols-3 gap-2">
                      {(Object.keys(THEMES) as (keyof typeof THEMES)[]).map((t) => (
                        <button
                          key={t}
                          onClick={() => handleThemeChange(t)}
                          className={`py-2 px-1 rounded-xl border-2 text-[10px] font-black uppercase tracking-tighter transition-all ${paperTheme === t ? "bg-black text-white border-black" : "bg-zinc-50 text-zinc-400 border-zinc-100 hover:border-zinc-300"}`}
                        >
                          {t}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              <div className="mt-8 pt-6 border-t border-zinc-100 flex justify-end">
                <button
                  onClick={handleSaveSettings}
                  disabled={isSaving}
                  className="px-10 py-3 bg-[#DA0037] text-white rounded-2xl font-black uppercase tracking-widest shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] active:translate-x-1 active:translate-y-1 active:shadow-none disabled:opacity-50 transition-all text-sm"
                >
                  {isSaving ? "Saving..." : "Save Design"}
                </button>
              </div>
            </div>
          )}
        </div>

        <div className="relative group/book-container">

          <div className="relative shadow-[20px_20px_60px_-10px_rgba(0,0,0,0.5)] rounded-r-lg overflow-visible">
            {/* @ts-ignore */}
            <HTMLFlipBook
              key={bookKey}

              width={550}
              height={733}
              size="stretch"
              minWidth={315}
              maxWidth={1200}
              minHeight={420}
              maxHeight={1600}
              maxShadowOpacity={0.5}
              showCover={true}
              mobileScrollSupport={true}
              onFlip={(e: any) => setCurrentPage(e.data)}
              className="book-container"
              style={{ backgroundColor: "transparent" }}
              ref={bookRef}
            >
              {/* Front Cover */}
              <Page number={0} className="!text-white !border-l-8 !border-black/20" style={{ backgroundColor: coverColor }}>
                <div className="flex flex-col items-center justify-center h-full text-center">
                  <h2 className="text-3xl md:text-4xl font-black font-thai uppercase tracking-tighter mt-10 mb-4 leading-tight px-4 break-words" style={{ color: titleColor }}>
                    {bookTitle || "Moral Diary"}
                  </h2>
                  <div className="h-1 w-20 bg-white/40 mb-6" style={{ backgroundColor: `${titleColor}66` }}></div>
                  <p className="text-sm font-thai opacity-80 uppercase tracking-widest font-bold" style={{ color: titleColor }}>บันทึกภารกิจของ</p>
                  <p className="text-10px font-thai font-black mt-1" style={{ color: titleColor }}>{studentName}</p>
                  <div className="mt-auto text-[10px] font-mono opacity-50" style={{ color: titleColor }}>EST. 2026</div>
                </div>
              </Page>

            {/* Log Pages */}
            {logs.map((log, index) => {
              const theme = THEMES[paperTheme as keyof typeof THEMES] || THEMES.classic;
              
              // 🛡️ ป้องกันกรณีข้อมูล Join มาเป็น Array หรือเป็น Null
              const questData = Array.isArray(log.quests) ? log.quests[0] : log.quests;
              const photoData = Array.isArray(log.photo) ? log.photo[0] : log.photo;
              const photoUrl = photoData?.photo_url;
              const description = photoData?.description;

              // 🎨 ธีมของรูปที่เลือกไว้
              const currentFrame = (log.frame_style || "polaroid") as FrameName;
     
             

              return (
                <Page 
                  key={log.score_id} 
                  number={index + 1}
                  style={{ backgroundColor: theme.bg, backgroundImage: theme.pattern, backgroundSize: theme.size }}
                  className={theme.textColor}
                >
                  <div className="flex flex-col h-full">
                    {/* Header: Date & Score Stamp */}
                    <div className="flex justify-between items-start mb-6">
                      <div className="flex flex-col">
                        <span className={`text-[10px] font-black uppercase tracking-widest ${paperTheme === 'dark' ? 'text-zinc-500' : 'text-zinc-400'} font-thai mb-1`}>
                          {formatThaiDate(log.created_at)}
                        </span>
                        <h3 className={`text-xl font-thai font-black leading-tight tracking-tight ${theme.headingColor}`}>
                          {questData?.title || `ภารกิจ #${log.quests_id}`}
                        </h3>
                      </div>
                      
                      {/* 🎖️ Score Stamp Effect */}
                      <div className="relative rotate-12 shrink-0">
                        <div className="absolute inset-0 bg-[#DA0037] opacity-20 blur-lg rounded-full"></div>
                        <div className="relative border-2 border-[#DA0037] text-[#DA0037] px-3 py-1 rounded-lg font-black text-sm uppercase tracking-tighter flex flex-col items-center leading-none scale-110">
                          <span className="text-[8px]">Awarded</span>
                          <div className="flex items-center gap-0.5 my-0.5">
                            <Star size={10} fill="currentColor" />
                            <span>{questData?.base_points || 0}</span>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* 📸 Customizable Photo Area */}
                    {photoUrl && (
                      <div className="relative mb-6 group/photo-box">
                        {/* 🛠️ Edit Button Overlay - ปรับให้เห็นชัดบนมือถือ */}
                        <button 
                          onClick={() => {
                            setEditingLogId(log.score_id);
                            setSelectedFrame(log.frame_style === "polaroid" ? "classic" : (log.frame_style || "classic"));
                          }}
                          className="absolute -right-2 -top-2 w-10 h-10 md:w-8 md:h-8 bg-white text-black rounded-full flex items-center justify-center opacity-100 md:opacity-0 group-hover/photo-box:opacity-100 transition-all z-40 shadow-lg hover:scale-110 active:scale-95 border border-white/20"
                          title="ตกแต่งรูปภาพ"
                        >
                           <Brush size={18} className="md:size-14" />
                        </button>

                        {/* Tape effect (Only for classic/washi) */}
                        {(currentFrame === "classic" || currentFrame === "washi") && (
                           <div className="absolute -top-3 left-1/2 -translate-x-1/2 w-16 h-6 bg-white/20 backdrop-blur-sm rotate-2 border border-white/10 z-30 shadow-sm pointer-events-none"></div>
                        )}
                        
                        <div className={`${FRAMES[currentFrame]} transition-all duration-500 overflow-hidden relative`}>
                          <div className="aspect-[4/3] overflow-hidden bg-zinc-100 relative">
                            <img src={photoUrl} alt="Proof" className="w-full h-full object-cover" />
                            
                            

                            {/* Overlay Download */}
                            <div className="absolute inset-0 bg-black/40 opacity-0 group-hover/photo-box:opacity-100 transition-opacity flex items-center justify-center z-30">
                              <a href={photoUrl} target="_blank" rel="noopener noreferrer" download className="bg-black text-white px-4 py-2 rounded-full text-[10px] font-black uppercase flex items-center gap-2 hover:scale-105 active:scale-95 transition-all">
                                <Download size={14} /> Save Photo
                              </a>
                            </div>
                          </div>
                        </div>
                      </div>
                    )}

                    {/* ( rest of description and footer ... ) */}

                    {/* 🖋️ Description with handwritten vibe */}
                    <div className="flex-1">
                      <div className="flex gap-3 items-start">
                        <p className={`text-sm font-jersey leading-relaxed ${paperTheme === 'dark' ? 'text-zinc-400' : 'text-zinc-700'} relative`}>
                          {description ? `${description}` : "ไม่มีคำบรรยายเพิ่มเติม"}
                          {/* Subtle underline for handwritten feel if lined theme */}
                          {paperTheme === 'lined' && <span className="absolute bottom-0 left-0 w-full h-[1px] bg-blue-100"></span>}
                        </p>
                      </div>
                    </div>

                    {/* Footer Seal */}
                    <div className="pt-4 border-t border-black/5 mt-auto flex items-center justify-between">
                       <div className="flex items-center gap-2">
                          <div className="w-2 h-2 rounded-full bg-[#DA0037]"></div>
                          <span className="text-[8px] font-black text-zinc-400 uppercase tracking-widest">Official Record #{log.score_id}</span>
                       </div>
                       <Shield size={12} className="text-zinc-200" />
                    </div>
                  </div>
                </Page>
              );
            })}

              {/* Back Cover */}
              <Page number={logs.length + 1} className="!bg-[#121212] !text-white !border-r-8 !border-white/5">
                <div className="flex flex-col items-center justify-center h-full text-center">
                
                </div>
              </Page>
            </HTMLFlipBook>
          </div>

          
        </div>

        <div className="flex flex-col items-center gap-4">
          <div className="flex items-center gap-6 bg-white/10 backdrop-blur-md px-8 py-3 rounded-full border border-white/10 shadow-lg">
            <button onClick={prevPath} className="text-white/60 hover:text-white transition-colors">
              <ChevronLeft size={24} />
            </button>
            <div className="flex flex-col items-center min-w-[120px]">
              <p className="text-[10px] font-black uppercase tracking-[0.2em] text-white/40 mb-1 text-center">Adventure Progress</p>
              <div className="text-sm font-black text-white">
                Page <span className="text-[#DA0037]">{currentPage + 1}</span> / {logs.length + 2}
              </div>
            </div>
            <button onClick={nextPath} className="text-white/60 hover:text-white transition-colors">
              <ChevronRight size={24} />
            </button>
          </div>
          <p className="text-[10px] font-thai text-white/40 uppercase tracking-widest">
            รวมบันทึกความดีทั้งหมด {logs.length} รายการ
          </p>
        </div>
      </div>
      

      {/* 🎨 Photo Decoration Modal */}
      {editingLogId && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-md z-[100] flex items-center justify-center p-4">
           <div className="bg-white border-2 border-black rounded-[2.5rem] w-full max-w-xl flex flex-col max-h-[90vh] overflow-hidden shadow-2xl animate-in zoom-in-95 duration-300">
              <div className="bg-black text-white p-6 flex justify-between items-center shrink-0">
                 <div className="flex items-center gap-3">
                    <Brush size={24} />
                    <h3 className="font-daruma text-2xl uppercase tracking-tighter">Decoration Mode</h3>
                 </div>
                 <button onClick={() => setEditingLogId(null)} className="hover:rotate-90 transition-transform"><X size={24} /></button>
              </div>

              <div className="p-8 md:p-10 space-y-8 overflow-y-auto flex-1">
                 {/* 1. เลือกกรอบรูป */}
                 <div>
                    <label className="block text-[10px] font-black uppercase tracking-[0.2em] text-zinc-400 mb-4 font-thai text-center md:text-left">เลือกสไตล์กรอบรูป (Frame Style)</label>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-6 md:gap-4">
                       {(Object.keys(FRAMES) as FrameName[]).map(f => (
                          <button 
                             key={f} 
                             onClick={() => setSelectedFrame(f)}
                             className={`aspect-square rounded-2xl border-2 transition-all flex flex-col items-center justify-center gap-3 group/btn ${selectedFrame === f ? 'bg-black text-white border-black scale-105' : 'bg-zinc-50 text-zinc-400 border-zinc-100 hover:border-black hover:text-black hover:bg-white'}`}
                          >
                          
                             <span className="font-black text-[10px] md:text-[8px] uppercase tracking-widest">{f}</span>
                          </button>
                       ))}
                    </div>
                 </div>

                 <div className="pt-6 border-t border-zinc-100 flex flex-col md:flex-row gap-4">
                    <button 
                       onClick={() => setEditingLogId(null)}
                       className="order-2 md:order-1 flex-1 py-4 text-zinc-400 hover:text-black font-black uppercase tracking-widest text-xs transition-colors"
                    >
                       Cancel
                    </button>
                    <button 
                       onClick={() => handleUpdatePhotoStyle(editingLogId)}
                       disabled={isSaving}
                       className="order-1 md:order-2 flex-[2] py-4 bg-[#DA0037] hover:bg-[#C00032] text-white rounded-2xl font-black uppercase tracking-widest shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] hover:shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] active:translate-x-1 active:translate-y-1 active:shadow-none disabled:opacity-50 transition-all text-xs flex items-center justify-center gap-2 group"
                    >
                       {isSaving ? "Saving..." : (
                         <>
                           <Check size={18} className="group-hover:scale-110 transition-transform" />
                           <span>Apply Decoration</span>
                         </>
                       )}
                    </button>
                 </div>
              </div>
           </div>
        </div>
      )}
    </>
  );
}
