"use client";

import React, { forwardRef, useState, useRef, useEffect, useMemo } from "react";
import HTMLFlipBook from "react-pageflip";
import {
  Download,
  Shield,
  Star,
  ChevronLeft,
  ChevronRight,
  Palette,
  Ghost as GhostIcon,
  Brush,
  X,
  Trophy,
  Check,
  Share2,
} from "lucide-react";
import {
  updateBookSettings,
  updateLogPhotoStyle,
} from "@/app/user/history/action";




// --- Constants ---

const FRAMES = {
  classic: "bg-white p-3 pb-3 border-2 border-pink-50 shadow-[0_20px_50px_rgba(0,0,0,0.15)] relative overflow-visible before:absolute before:-top-4 before:left-1/2 before:-translate-x-1/2 before:w-24 before:h-9 before:bg-yellow-100/80 before:backdrop-blur-sm before:border-x-2 before:border-dashed before:border-yellow-300/40 before:rotate-2 before:z-40 ",
  washi: "border-2 border-black/10 shadow-md",
  film: "border-[12px] border-zinc-900 border-x-[20px] shadow-2xl",
  lace: "border-8 border-double border-pink-100 shadow-sm",
} as const;

type FrameName = keyof typeof FRAMES;

const THEMES = {
  lined: {
    bg: "#ffffff",
    pattern: "repeating-linear-gradient(transparent, transparent 27px, #eef2f3 27px, #eef2f3 28px)",
    size: "100% 28px",
    textColor: "text-zinc-700",
    headingColor: "text-black",
  },
  grid: {
    bg: "#ffffff",
    pattern: "linear-gradient(#eef2f3 1px, transparent 1px), linear-gradient(90deg, #eef2f3 1px, transparent 1px)",
    size: "25px 25px",
    textColor: "text-zinc-700",
    headingColor: "text-black",
  },
};

type ThemeName = keyof typeof THEMES;

// --- Interfaces ---

interface QuestData {
  title?: string;
  base_points?: number;
}

interface PhotoData {
  photo_url?: string;
  description?: string;
}

interface LogEntry {
  score_id: number;
  quests_id: number;
  created_at: string;
  gm_name?: string;
  frame_style?: string;
  quests?: QuestData | QuestData[];
  photo?: PhotoData | PhotoData[];
}

interface ThemeStyle {
  bg: string;
  pattern: string;
  size: string;
  textColor: string;
  headingColor: string;
}

interface PageFlipInstance {
  pageFlip: () => {
    flipNext: () => void;
    flipPrev: () => void;
  };
}

interface HistoryBookProps {
  logs: LogEntry[];
  studentName: string;
  userId: number;
  initialColor: string;
  initialTitle: string;
  initialTheme: string;
  initialTitleColor: string;
}

// --- Helpers ---

const formatThaiDate = (dateString: string) => {
  return new Date(dateString).toLocaleDateString("th-TH", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

// --- Sub-Components ---

const DiaryPageContent = ({
  log,
  theme,
  onEdit,
  onShare,
  formatDate,
}: {
  log: LogEntry;
  theme: ThemeStyle;
  onEdit?: (id: number, frame: string) => void;
  onShare?: (id: number) => void;
  formatDate: (d: string) => string;
}) => {
  const questData = Array.isArray(log.quests) ? log.quests[0] : log.quests;
  const photoData = Array.isArray(log.photo) ? log.photo[0] : log.photo;
  const photoUrl = photoData?.photo_url;
  const description = photoData?.description;
  const currentFrame = (log.frame_style || "classic") as FrameName;

  return (
    <div className="flex flex-col h-full">
      <div className="flex justify-between items-start mb-6">
        <div className="flex flex-col">
          <span className="text-[10px] font-black uppercase tracking-widest text-zinc-400 font-thai mb-1">
            {formatDate(log.created_at)}
          </span>
          <h3 className={`text-xl font-thai font-black leading-tight tracking-tight ${theme.headingColor}`}>
            {questData?.title || `ภารกิจ #${log.quests_id}`}
          </h3>
        </div>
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

      {photoUrl && (
        <div className="relative mb-6 group/photo-box">
          <div className="absolute -right-2 -top-2 flex gap-2 z-40">
            {/* Download Button (Raw Photo) */}
            <a 
              href={photoUrl} 
              target="_blank" 
              rel="noopener noreferrer" 
              download 
              className="w-10 h-10 md:w-8 md:h-8 bg-white text-[#DA0037] rounded-full flex items-center justify-center shadow-lg hover:scale-110 transition-all opacity-100 md:opacity-0 group-hover/photo-box:opacity-100"
              title="ดาวน์โหลดรูปภาพต้นฉบับ"
            >
              <Download size={18} />
            </a>
            
            {/* Edit Frame Button */}
            {onEdit && (
              <button
                onClick={() => onEdit(log.score_id, log.frame_style ?? "classic")}
                className="w-10 h-10 md:w-8 md:h-8 bg-white text-black rounded-full flex items-center justify-center shadow-lg hover:scale-110 transition-all opacity-100 md:opacity-0 group-hover/photo-box:opacity-100"
                title="เปลี่ยนกรอบรูป"
              >
                <Brush size={18} />
              </button>
            )}
          </div>

          <div className={`${FRAMES[currentFrame] ?? FRAMES.classic} transition-all duration-500 overflow-hidden relative`}>
            <div className="aspect-[4/3] overflow-hidden bg-zinc-100 relative">
              <img src={photoUrl} alt="Proof" loading="lazy" decoding="async" className="w-full h-full object-cover" />
              {/* Overlay (Optional fallback for mobile) */}
              <div className="absolute inset-0 bg-black/40 opacity-0 group-hover/photo-box:opacity-100 transition-opacity flex items-center justify-center z-30 pointer-events-none md:pointer-events-auto">
                <a href={photoUrl} target="_blank" rel="noopener noreferrer" download className="md:hidden bg-black text-white px-4 py-2 rounded-full text-[10px] font-black uppercase flex items-center gap-2 pointer-events-auto">
                  <Download size={14} /> Save Photo
                </a>
              </div>
            </div>
          </div>
        </div>
      )}

      <div className="flex-1">
        <p className={`text-sm font-jersey leading-relaxed relative ${theme.textColor}`}>
          {description || "ไม่มีคำบรรยายเพิ่มเติม"}
        </p>
        {log.gm_name && (
          <p className={`mt-4 text-[10px] font-thai font-black uppercase tracking-wider opacity-60 ${theme.textColor}`}>
            สภานักเรียน: {log.gm_name}
          </p>
        )}
      </div>

      <div className="pt-4 border-t border-black/5 mt-auto flex items-center justify-between">
        <div className="flex items-center gap-2 opacity-50">
          <div className="w-2 h-2 rounded-full bg-[#DA0037]"></div>
          <span className="text-[8px] font-black uppercase tracking-widest text-black">
            Official Record #{log.score_id}
          </span>
        </div>
        <div className="flex items-center gap-2">
          <Shield size={14} className="text-black opacity-50" />
        </div>
      </div>
    </div>
  );
};

const Page = forwardRef<
  HTMLDivElement,
  { children: React.ReactNode; number: number; className?: string; style?: React.CSSProperties }
>((props, ref) => {
  return (
    <div
      className={`h-full w-full relative px-4 md:px-8 py-6 md:py-10 select-none overflow-hidden ${props.className || ""}`}
      ref={ref}
      style={{ borderRadius: "2px 20px 20px 2px", boxShadow: "inset 0 0 20px rgba(0,0,0,0.05)", ...props.style }}
      data-density="hard"
    >
      <div className="h-full flex flex-col relative z-10">
        {props.children}
        <div className="absolute bottom-4 left-0 right-0 text-center text-[10px] text-zinc-400 font-mono italic opacity-50 tracking-widest">
          - PAGE {props.number} -
        </div>
      </div>
      <div className="absolute inset-0 opacity-[0.03] pointer-events-none z-0 bg-[url('/pinstriped-suit.png')]"></div>
      <div className="absolute inset-y-0 left-0 w-12 bg-gradient-to-r from-black/20 via-black/5 to-transparent pointer-events-none z-0"></div>
    </div>
  );
});
Page.displayName = "Page";

// --- Main Component ---

export default function HistoryBook({
  logs,
  studentName,
  userId,
  initialColor,
  initialTitle,
  initialTheme,
  initialTitleColor,
}: HistoryBookProps) {
  const bookRef = useRef<PageFlipInstance>(null);
  const [currentPage, setCurrentPage] = useState(0);
  const [coverColor, setCoverColor] = useState(initialColor);
  const [bookTitle, setBookTitle] = useState(initialTitle);
  const [paperTheme, setPaperTheme] = useState(initialTheme);
  const [titleColor, setTitleColor] = useState(initialTitleColor);
  const [isSaving, setIsSaving] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [isDownloading, setIsDownloading] = useState(false);
  const [editingLogId, setEditingLogId] = useState<number | null>(null);
  const [selectedFrame, setSelectedFrame] = useState<string>("classic");
  const [localFrameStyles, setLocalFrameStyles] = useState<Record<number, string>>({});

  const currentTheme = useMemo(
    () => THEMES[paperTheme as ThemeName] || THEMES.lined,
    [paperTheme],
  );

  useEffect(() => {
    setCoverColor(initialColor);
    setBookTitle(initialTitle);
    setPaperTheme(initialTheme);
    setTitleColor(initialTitleColor);
  }, [initialColor, initialTitle, initialTheme, initialTitleColor]);

  const nextPath = () => bookRef.current?.pageFlip().flipNext();
  const prevPath = () => bookRef.current?.pageFlip().flipPrev();

  const handleSharePage = async (logId: number) => {
    setIsDownloading(true);
    try {
      const html2canvas = (await import("html2canvas")).default;
      const exportContainer = document.getElementById("pdf-export-container");
      const targetElement = document.getElementById(`export-log-${logId}`);
      
      if (!exportContainer || !targetElement) {
        console.error("Export element not found");
        return;
      }

      exportContainer.style.visibility = "visible";
      exportContainer.style.left = "0";
      exportContainer.style.zIndex = "-1";

      await new Promise((resolve) => setTimeout(resolve, 500));

      const canvas = await html2canvas(targetElement, { 
        scale: 2, 
        useCORS: true, 
        logging: false 
      });
      const imgData = canvas.toDataURL("image/jpeg", 0.95);
      
      const link = document.createElement("a");
      link.href = imgData;
      link.download = `moral-quest-story-${logId}.jpg`;
      link.click();
    } catch (error) {
      console.error("Share Export Error:", error);
    } finally {
      const exportContainer = document.getElementById("pdf-export-container");
      if (exportContainer) {
        exportContainer.style.visibility = "hidden";
        exportContainer.style.left = "-9999px";
        exportContainer.style.zIndex = "-100";
      }
      setIsDownloading(false);
    }
  };

  const handleDownloadPDF = async () => {
    setIsDownloading(true);
    try {
      const { jsPDF } = await import("jspdf");
      const html2canvas = (await import("html2canvas")).default;
      const exportContainer = document.getElementById("pdf-export-container");
      if (!exportContainer) return;

      exportContainer.style.visibility = "visible";
      exportContainer.style.left = "0";
      exportContainer.style.zIndex = "-1";

      await new Promise((resolve) => setTimeout(resolve, 500));

      const pdf = new jsPDF({ orientation: "portrait", unit: "mm", format: "a4" });
      const pages = exportContainer.querySelectorAll(".pdf-page");

      for (let i = 0; i < pages.length; i++) {
        const pageElement = pages[i] as HTMLElement;
        await new Promise((resolve) => setTimeout(resolve, 300));
        const canvas = await html2canvas(pageElement, { scale: 2, useCORS: true, logging: false });
        const imgData = canvas.toDataURL("image/jpeg", 0.95);
        if (i > 0) pdf.addPage();
        pdf.addImage(imgData, "JPEG", 0, 0, 210, 297, undefined, "FAST");
      }
      pdf.save(`${studentName}-moral-diary.pdf`);
    } catch (error) {
      console.error("PDF Export Error:", error);
    } finally {
      const exportContainer = document.getElementById("pdf-export-container");
      if (exportContainer) {
        exportContainer.style.visibility = "hidden";
        exportContainer.style.left = "-9999px";
        exportContainer.style.zIndex = "-100";
      }
      setIsDownloading(false);
    }
  };

  const handleUpdatePhotoStyle = async (logId: number) => {
    setIsSaving(true);
    const res = await updateLogPhotoStyle(logId, selectedFrame, "none");
    if (res.success) {
      setEditingLogId(null);
      setLocalFrameStyles((prev) => ({ ...prev, [logId]: selectedFrame }));
    }
    setIsSaving(false);
  };

  const handleSaveSettings = async () => {
    setIsSaving(true);
    try {
      const res = await updateBookSettings(coverColor, bookTitle, paperTheme, titleColor);
      if (res.success) setShowSettings(false);
    } catch (err) {
      console.error("Save Error:", err);
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <>
      <style>{`
        :root {
          --book-cover-color: ${coverColor};
          --book-title-color: ${titleColor};
          --page-bg: ${currentTheme.bg};
          --page-pattern: ${currentTheme.pattern};
          --page-pattern-size: ${currentTheme.size};
        }
        .book-container .stf__item {
          border-radius: 2px 20px 20px 2px !important;
          overflow: hidden !important;
        }
        .book-container .stf__item:first-child,
        .book-container .stf__item:first-child > div {
          background-color: var(--book-cover-color) !important;
        }
        .book-container .stf__item:not(:first-child):not(:last-child) > div {
          background-color: var(--page-bg) !important;
          background-image: var(--page-pattern) !important;
          background-size: var(--page-pattern-size) !important;
          background-repeat: repeat !important;
          min-height: 100%;
          min-width: 100%;
        }
        .book-container .stf__item:last-child,
        .book-container .stf__item:last-child > div {
          background-color: var(--book-cover-color) !important;
          filter: brightness(0.7);
        }
      `}</style>

      <div className="flex flex-col items-center gap-4 w-full max-w-5xl mx-auto py-4 h-full overflow-visible">
        {/* Designer Header */}
        <div className="w-full max-w-2xl z-30 shrink-0">
          <div className="flex flex-wrap gap-4 mb-2">
            <button
              onClick={() => setShowSettings(!showSettings)}
              className="flex items-center gap-2 px-6 py-2 bg-white hover:bg-white border border-black shadow-[0.1rem_0.1rem_#121212] rounded-full text-black text-xs font-black uppercase tracking-widest transition-all"
            >
              <Palette size={14} />
              {showSettings ? "Close Designer" : "Personalize Your Diary"}
            </button>
            <button
              onClick={handleDownloadPDF}
              disabled={isDownloading}
              className="flex items-center gap-2 px-6 py-2 bg-white  disabled:bg-zinc-700 border border-[#DA0037] disabled:border-zinc-700 rounded-full text-[#DA0037] text-xs font-black uppercase tracking-widest transition-all shadow-lg active:scale-95"
            >
              <Download size={14} className={isDownloading ? "animate-bounce" : ""} />
              {isDownloading ? "Generating PDF..." : "Export as PDF"}
            </button>
          </div>

          {showSettings && (
            <div className="bg-white border-2 border-black rounded-[2rem] p-6 shadow-2xl animate-in zoom-in-95 duration-300 mb-4 text-black relative">
              <div className="absolute -top-3 left-8 bg-black text-white text-[10px] font-black uppercase tracking-widest px-4 py-1 rounded-full border-2 border-black">
                Design Mode
              </div>
              <h3 className="font-daruma text-2xl mb-4 uppercase tracking-tighter">Diary Designer</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-4">
                  <label className="block text-[10px] font-black uppercase tracking-widest text-zinc-400 mb-2 font-thai">สีหน้าปก</label>
                  <div className="flex flex-wrap gap-2 items-center">
                    {["#DA0037", "#1E40AF", "#065F46", "#581C87", "#78350F", "#171717"].map((c) => (
                      <button
                        key={c}
                        onClick={() => setCoverColor(c)}
                        className={`w-8 h-8 rounded-xl border-2 transition-all ${coverColor.toUpperCase() === c.toUpperCase() ? "border-black scale-110 shadow-lg" : "border-transparent"}`}
                        style={{ backgroundColor: c }}
                      />
                    ))}
                    {/* Custom Color Picker Button */}
                    <div className="relative w-8 h-8 rounded-xl overflow-hidden border-2 border-dashed border-zinc-300 hover:border-black transition-all shadow-sm cursor-pointer group">
                      <input
                        type="color"
                        value={coverColor}
                        onChange={(e) => setCoverColor(e.target.value)}
                        className="absolute inset-0 w-[150%] h-[150%] -top-1/4 -left-1/4 cursor-pointer opacity-0 z-10"
                        title="เลือกสีตามใจชอบ"
                      />
                      <div 
                        className="absolute inset-0 pointer-events-none flex items-center justify-center transition-all group-hover:scale-110"
                        style={{ backgroundColor: coverColor }}
                      >
                        <Palette size={12} className="text-white mix-blend-difference drop-shadow-md" />
                      </div>
                    </div>
                  </div>
                  <label className="block text-[10px] font-black uppercase tracking-widest text-zinc-400 mt-4 mb-2 font-thai">หัวข้อหน้าปก</label>
                  <input
                    type="text"
                    value={bookTitle}
                    onChange={(e) => setBookTitle(e.target.value)}
                    maxLength={20}
                    className="w-full bg-zinc-100 border-2 border-zinc-200 rounded-2xl py-2 px-4 outline-none focus:border-black transition-all font-thai font-bold text-black mb-3"
                  />
                  
                  <label className="block text-[10px] font-black uppercase tracking-widest text-zinc-400 mb-2 font-thai">สีของหัวข้อ</label>
                  <div className="flex flex-wrap gap-2 items-center">
                    {["#FFFFFF", "#000000", "#DA0037", "#F59E0B", "#10B981", "#3B82F6"].map((c) => (
                      <button
                        key={c}
                        onClick={() => setTitleColor(c)}
                        className={`w-6 h-6 rounded-lg border-2 transition-all ${titleColor.toUpperCase() === c.toUpperCase() ? "border-black scale-110 shadow-md" : "border-transparent"}`}
                        style={{ backgroundColor: c }}
                      />
                    ))}
                    {/* Custom Title Color Picker */}
                    <div className="relative w-6 h-6 rounded-lg overflow-hidden border-2 border-dashed border-zinc-300 hover:border-black transition-all shadow-sm cursor-pointer group">
                      <input
                        type="color"
                        value={titleColor}
                        onChange={(e) => setTitleColor(e.target.value)}
                        className="absolute inset-0 w-[150%] h-[150%] -top-1/4 -left-1/4 cursor-pointer opacity-0 z-10"
                        title="เลือกสีหัวข้อตามใจชอบ"
                      />
                      <div 
                        className="absolute inset-0 pointer-events-none flex items-center justify-center transition-all group-hover:scale-110"
                        style={{ backgroundColor: titleColor }}
                      >
                        <Brush size={10} className="text-white mix-blend-difference" />
                      </div>
                    </div>
                  </div>
                </div>
                <div className="space-y-4">
                  <label className="block text-[10px] font-black uppercase tracking-widest text-zinc-400 mb-2 font-thai">รูปแบบกระดาษ</label>
                  <div className="grid grid-cols-3 gap-2">
                    {(Object.keys(THEMES) as ThemeName[]).map((t) => (
                      <button
                        key={t}
                        onClick={() => setPaperTheme(t)}
                        className={`py-1.5 px-1 rounded-xl border-2 text-[10px] font-black uppercase transition-all ${paperTheme === t ? "bg-black text-white border-black" : "bg-zinc-50 text-zinc-400 border-zinc-100"}`}
                      >
                        {t}
                      </button>
                    ))}
                  </div>
                  <div className="mt-4 pt-4 border-t border-zinc-100 flex justify-end">
                    <button
                      onClick={handleSaveSettings}
                      disabled={isSaving}
                      className="px-8 py-2.5 bg-[#DA0037] text-white rounded-2xl font-black uppercase tracking-widest shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] active:translate-x-1 active:translate-y-1 active:shadow-none transition-all text-sm"
                    >
                      {isSaving ? "Saving..." : "Save Design"}
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Flipbook */}
        <div className="relative w-full flex items-center justify-center" style={{ height: "calc(100vh - 280px)" }}>
          <div className="relative rounded-r-lg max-h-full">
            {/* @ts-ignore - react-pageflip has incomplete type definitions */}
            <HTMLFlipBook
              width={550}
              height={733}
              size="stretch"
              minWidth={315}
              maxWidth={1200}
              minHeight={420}
              maxHeight={1400}
              maxShadowOpacity={0.5}
              showCover={true}
              mobileScrollSupport={true}
              onFlip={(e: any) => setCurrentPage(e.data)}
              className="book-container"
              style={{ backgroundColor: "transparent" }}
              ref={bookRef as any}
            >
              {/* Front Cover */}
              <Page number={0} className="!text-white" style={{ backgroundColor: "var(--book-cover-color)" }}>
                <div className="flex flex-col items-center justify-center h-full text-center">
                  <h2 className="text-3xl md:text-4xl font-black font-thai uppercase tracking-tighter mt-10 mb-4 leading-tight px-4" style={{ color: "var(--book-title-color)" }}>
                    {bookTitle || "Moral Diary"}
                  </h2>
                  <div className="h-1 w-20 mb-6" style={{ backgroundColor: "var(--book-title-color)", opacity: 0.4 }}></div>
                  <p className="text-sm font-thai opacity-80 font-bold" style={{ color: "var(--book-title-color)" }}>บันทึกภารกิจของ</p>
                  <p className="text-lg font-thai font-black mt-1" style={{ color: "var(--book-title-color)" }}>{studentName}</p>
                  <div className="mt-auto text-[10px] font-mono opacity-50" style={{ color: "var(--book-title-color)" }}>EST. 2026</div>
                </div>
              </Page>

              {/* Log Pages */}
              {logs.length === 0 ? (
                <Page number={1} className={currentTheme.textColor}>
                  <div className="flex flex-col items-center justify-center h-full text-center p-10 opacity-40">
                    <GhostIcon size={80} strokeWidth={1} className="mb-6" />
                    <h3 className="text-2xl font-thai font-black uppercase tracking-widest mb-2">The journey has not begun</h3>
                    <p className="text-sm font-thai max-w-[200px]">สมุดเล่มนี้ยังว่างเปล่าอยู่... ออกไปทำภารกิจแรกกันเถอะ!</p>
                  </div>
                </Page>
              ) : (
                logs.map((log, index) => (
                  <Page key={log.score_id} number={index + 1} className={currentTheme.textColor}>
                    <DiaryPageContent
                      log={{ ...log, frame_style: localFrameStyles[log.score_id] ?? log.frame_style }}
                      theme={currentTheme}
                      onEdit={(id) => {
                        setEditingLogId(id);
                        setSelectedFrame(localFrameStyles[id] ?? log.frame_style ?? "classic");
                      }}
                      onShare={handleSharePage}
                      formatDate={formatThaiDate}
                    />
                  </Page>
                ))
              )}

              {/* Back Cover */}
              <Page number={logs.length + 1} style={{ backgroundColor: "var(--book-cover-color)" }}>
                <div className="flex flex-col items-center justify-center h-full text-center p-8" style={{ color: "var(--book-title-color)" }}>
                  <Trophy size={48} className="mb-6 opacity-80" />
                  <h2 className="text-3xl font-black text-black font-thai uppercase mb-8 opacity-90">บันทึกสถิติ</h2>
                  <div className="w-full flex flex-col gap-6">
                    <div className="bg-black/10 backdrop-blur-sm p-4 rounded-2xl border border-white/5">
                      <p className="text-[10px] uppercase text-black font-thai font-black opacity-60">ภารกิจที่สำเร็จ</p>
                      <div className="text-4xl text-[#0A7C6E] font-black">{logs.length}</div>
                    </div>
                    <div className="bg-black/10 backdrop-blur-sm p-4 rounded-2xl border border-white/5">
                      <p className="text-[10px] uppercase text-black font-thai font-black opacity-60">คะแนนทั้งหมด</p>
                      <div className="text-4xl text-[#F59E0B] font-black">
                        {logs.reduce((s, l) => s + ((Array.isArray(l.quests) ? l.quests[0] : l.quests)?.base_points || 0), 0)}
                      </div>
                    </div>
                  </div>
                  <p className="mt-auto text-sm font-thai font-black text-black">{studentName}</p>
                </div>
              </Page>
            </HTMLFlipBook>
          </div>
        </div>

        {/* Navigation */}
        <div className="flex flex-col items-center gap-2 mt-6 pb-2 shrink-0">
          <div className="flex items-center gap-6 bg-white backdrop-blur-md px-6 py-2 rounded-full border border-black shadow-lg scale-90 md:scale-100">
            <button onClick={prevPath} className="text-black transition-colors"><ChevronLeft size={24} /></button>
            <div className="flex flex-col items-center min-w-[100px]">
              <p className="text-[9px] font-black uppercase tracking-[0.2em] text-black mb-0.5">Progress</p>
              <div className="text-xs font-black text-black">
                Page <span className="text-[#DA0037]">{currentPage + 1}</span> / {logs.length + 2}
              </div>
            </div>
            <button onClick={nextPath} className="text-black  transition-colors"><ChevronRight size={24} /></button>
          </div>
          <p className="text-[9px] font-thai text-white/30 uppercase tracking-widest">รวม {logs.length} รายการ</p>
        </div>
      </div>

      {/* Decoration Modal */}
      {editingLogId && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-md z-[100] flex items-center justify-center p-4">
          <div className="bg-white border-2 border-black rounded-[2.5rem] w-full max-w-xl flex flex-col max-h-[90vh] overflow-hidden shadow-2xl animate-in zoom-in-95 duration-300">
            <div className="bg-black text-white p-6 flex justify-between items-center shrink-0">
              <div className="flex items-center gap-3">
                <Brush size={24} />
                <h3 className="font-daruma  text-2xl uppercase tracking-tighter">Decoration Mode</h3>
              </div>
              <button onClick={() => setEditingLogId(null)} className="hover:rotate-90 transition-transform"><X size={24} /></button>
            </div>
            <div className="p-8 space-y-8 overflow-y-auto flex-1 text-black">
              <label className="block text-[10px] font-black uppercase tracking-[0.2em] text-zinc-400 mb-4 font-thai">Frame Style</label>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                {(Object.keys(FRAMES) as FrameName[]).map((f) => (
                  <button
                    key={f}
                    onClick={() => setSelectedFrame(f)}
                    className={`aspect-square rounded-2xl border-2 transition-all flex flex-col items-center justify-center gap-3 ${selectedFrame === f ? "bg-black text-white border-black scale-105" : "bg-zinc-50 text-zinc-400 border-zinc-100 hover:border-black hover:text-black"}`}
                  >
                    <span className="font-black text-[10px] uppercase tracking-widest">{f}</span>
                  </button>
                ))}
              </div>
              <div className="pt-6 border-t border-zinc-100 flex flex-col md:flex-row gap-4">
                <button onClick={() => setEditingLogId(null)} className="flex-1 py-4 text-zinc-400 hover:text-black font-black uppercase text-xs transition-colors">Cancel</button>
                <button
                  onClick={() => handleUpdatePhotoStyle(editingLogId)}
                  disabled={isSaving}
                  className="flex-[2] py-4 bg-[#DA0037] hover:bg-[#C00032] text-white rounded-2xl font-black uppercase tracking-widest shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] active:translate-x-1 active:translate-y-1 transition-all text-xs flex items-center justify-center gap-2"
                >
                  {isSaving ? "Saving..." : <><Check size={18} /><span>Apply Decoration</span></>}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* PDF Export Container */}
      <div
        id="pdf-export-container"
        style={{ position: "absolute", top: "0", left: "-9999px", visibility: "hidden", pointerEvents: "none", zIndex: -100 }}
      >
        <div className="pdf-page w-[210mm] h-[296.8mm] flex flex-col items-center justify-center text-center p-20 box-border" style={{ backgroundColor: coverColor, backgroundImage: "url('/pinstriped-suit.png')", backgroundRepeat: "repeat" }}>
          <h1 className="text-6xl font-black font-thai uppercase tracking-tighter mb-8" style={{ color: titleColor }}>{bookTitle || "Moral Diary"}</h1>
          <div className="h-2 w-40 mb-10" style={{ backgroundColor: `${titleColor}66` }}></div>
          <p className="text-2xl font-thai opacity-80 uppercase tracking-widest font-bold" style={{ color: titleColor }}>บันทึกภารกิจของ</p>
          <p className="text-4xl font-thai font-black mt-4" style={{ color: titleColor }}>{studentName}</p>
          <div className="mt-auto text-sm font-mono opacity-50 text-black">PRINTED BY MORAL QUEST SYSTEM - EST. 2026</div>
        </div>

        {logs.length === 0 ? (
          <div className="pdf-page w-[210mm] h-[296.8mm] flex flex-col items-center justify-center text-center p-20 box-border" style={{ backgroundColor: currentTheme.bg, backgroundImage: currentTheme.pattern, backgroundSize: currentTheme.size }}>
            <GhostIcon size={120} strokeWidth={1} className="mb-10 opacity-30 text-black" />
            <p className="text-2xl font-thai opacity-40 text-black">สมุดเล่มนี้ยังว่างเปล่าอยู่...</p>
          </div>
        ) : (
          logs.map((log) => (
            <div key={`pdf-${log.score_id}`} id={`export-log-${log.score_id}`} className="pdf-page w-[210mm] h-[296.8mm] p-[20mm] flex flex-col relative box-border" style={{ backgroundColor: currentTheme.bg, backgroundImage: currentTheme.pattern, backgroundSize: currentTheme.size }}>
              <DiaryPageContent log={log} theme={currentTheme} formatDate={formatThaiDate} />
            </div>
          ))
        )}

        <div className="pdf-page w-[210mm] h-[296.8mm] flex flex-col items-center justify-center text-center p-20 box-border relative" style={{ backgroundColor: coverColor, color: titleColor, backgroundImage: "url('/pinstriped-suit.png')", backgroundRepeat: "repeat" }}>
          <Trophy size={100} className="mb-10 opacity-80" />
          <h2 className="text-6xl font-black font-thai uppercase tracking-tighter mb-10 opacity-90 text-black">บันทึกสถิติ</h2>
          <div className="w-full flex flex-col gap-10 max-w-2xl">
            <div className="bg-black/10 p-8 rounded-[2.5rem] border border-white/10 text-black">
              <p className="text-sm font-black font-thai opacity-60">ภารกิจที่สำเร็จ</p>
              <div className="text-7xl font-black">{logs.length}</div>
            </div>
            <div className="bg-black/10 p-8 rounded-[2.5rem] border border-white/10 text-black">
              <p className="text-sm font-black font-thai opacity-60">คะแนนทั้งหมด</p>
              <div className="text-7xl font-black">
                {logs.reduce((s, l) => s + ((Array.isArray(l.quests) ? l.quests[0] : l.quests)?.base_points || 0), 0)}
              </div>
            </div>
          </div>
          <p className="mt-auto text-2xl font-thai font-black text-black">{studentName}</p>
        </div>
      </div>
    </>
  );
}
