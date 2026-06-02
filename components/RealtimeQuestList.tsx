"use client";

import { useState, useEffect } from "react";
import { Clock } from "lucide-react";

interface Quest {
  quests_id: number;
  id?: number;
  title: string;
  description: string;
  base_points: number;
  expires_at: string | null;
  created_at: string;
  is_active: boolean;
  type?: string;
}

const PIN_COLORS = [
  { outer: "#5a0a0a", mid1: "#e05555", mid2: "#9b1c1c", inner1: "#6b0f0f", inner2: "#c0392b" },
  { outer: "#0a2e5a", mid1: "#3a7bd5", mid2: "#1a4a9b", inner1: "#0f2f6b", inner2: "#1a5abf" },
  { outer: "#0a3d1a", mid1: "#2ecc71", mid2: "#1a7a3a", inner1: "#0f4d1f", inner2: "#27ae60" },
  { outer: "#3d2a0a", mid1: "#e67e22", mid2: "#a85a0f", inner1: "#4d2f0a", inner2: "#d35400" },
  { outer: "#2a0a4d", mid1: "#9b59b6", mid2: "#5a1a8a", inner1: "#2f0f5a", inner2: "#8e44ad" },
  { outer: "#4d0a2a", mid1: "#e91e8c", mid2: "#9b1a5a", inner1: "#5a0f30", inner2: "#c2185b" },
];

export default function RealtimeQuestList({ initialQuests }: { initialQuests: Quest[] }) {
  const [activeQuests, setActiveQuests] = useState<Quest[]>(initialQuests);
  const [now, setNow] = useState(new Date());

  // ⏱️ ระบบตรวจสอบเวลาหมดอายุแบบ Real-time
  useEffect(() => {
    const timer = setInterval(() => {
      const currentTime = new Date();
      setNow(currentTime);

      setActiveQuests((prev) => 
        prev.filter((q) => {
          if (!q.expires_at) return true;
          return new Date(q.expires_at).getTime() > currentTime.getTime();
        })
      );
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  if (activeQuests.length === 0) {
    return (
      <div
        className="text-black text-center py-20 bg-white/90 w-full max-w-md 
        rounded-xl border-[2px] border-black font-daruma backdrop-blur-sm mt-10 mx-auto"
      >
        COMING SOON ...
      </div>
    );
  }

  const formatThaiDate = (dateString: string | null) => {
    if (!dateString) return "เปิดตลอดเวลา";
    const date = new Date(dateString);
    return (
      date.toLocaleDateString("th-TH", { day: "numeric", month: "short" }) +
      " " +
      date.toLocaleTimeString("th-TH", { hour: "2-digit", minute: "2-digit" }) +
      " น."
    );
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-2xl mx-auto mt-8">
      {activeQuests.map((quest, index) => {
        const expiresAt = quest.expires_at ? new Date(quest.expires_at) : null;
        const isUrgent =
          expiresAt &&
          expiresAt.getTime() - now.getTime() < 30 * 60 * 1000;

        const color = PIN_COLORS[index % PIN_COLORS.length];

        return (
          <div
            key={quest.quests_id || quest.id || index}
            className="group relative border-[1.5px] border-black p-6 pt-9 rounded-[4px] overflow-visible transition-all mt-10"
            style={{
              backgroundColor: "#fdfaed",
              backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='300' height='300'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='4' stitchTiles='stitch'/%3E%3CfeColorMatrix type='saturate' values='0'/%3E%3C/filter%3E%3Crect width='300' height='300' filter='url(%23n)' opacity='0.05'/%3E%3C/svg%3E")`,
              backgroundSize: "300px 300px",
              transform: `rotate(${index % 2 === 0 ? "-2deg" : "1.5deg"})`,
              boxShadow: "3px 5px 18px rgba(0,0,0,0.18), 1px 2px 4px rgba(0,0,0,0.10)",
            }}
          >
            {/* หมุดปัก (Original SVG Design) */}
            <div className="absolute -top-[16px] left-[18px] z-20" style={{ width: "32px", height: "38px" }}>
              <svg width="32" height="38" viewBox="0 0 32 38" style={{ overflow: "visible" }}>
                <defs>
                  <radialGradient id={`pg1-${index}`} cx="40%" cy="35%" r="60%">
                    <stop offset="0%" stopColor={color.mid1} />
                    <stop offset="40%" stopColor={color.mid2} />
                    <stop offset="100%" stopColor={color.outer} />
                  </radialGradient>
                  <radialGradient id={`pg2-${index}`} cx="40%" cy="35%" r="60%">
                    <stop offset="0%" stopColor={color.inner2} />
                    <stop offset="100%" stopColor={color.inner1} />
                  </radialGradient>
                </defs>
                <ellipse cx="16" cy="34" rx="8" ry="3" fill="rgba(0,0,0,0.18)" />
                <rect x="14.5" y="26" width="3" height="10" rx="1.5" fill="#555" />
                <circle cx="16" cy="16" r="15" fill={color.outer} />
                <circle cx="16" cy="16" r="13" fill={`url(#pg1-${index})`} />
                <circle cx="16" cy="16" r="13" fill="none" stroke="rgba(255,255,255,0.12)" strokeWidth="2" />
                <circle cx="16" cy="16" r="7" fill={color.inner1} />
                <circle cx="16" cy="16" r="6" fill={`url(#pg2-${index})`} />
                <circle cx="16" cy="16" r="3" fill="#3a0707" />
                <circle cx="16" cy="16" r="2" fill="#1a0303" />
                <ellipse cx="11" cy="11" rx="4" ry="2.5" fill="rgba(255,255,255,0.22)" transform="rotate(-30 11 11)" />
                <ellipse cx="12" cy="10" rx="2" ry="1.2" fill="rgba(255,255,255,0.35)" transform="rotate(-30 12 10)" />
              </svg>
            </div>

            <div className="relative z-10">
              <div className="flex justify-between items-start mb-4">
                <span
                  className={`px-4 py-1.5 text-[10px] font-black uppercase tracking-widest rounded-full border ${
                    quest.type === "daily"
                      ? "bg-white text-[#1a3a14] border border-black backdrop-blur-sm font-thai"
                      : "bg-white/40 text-[#7c1a1a] border border-white/60 backdrop-blur-sm animate-rainbow font-thai"
                  }`}
                >
                  {quest.type === "daily" ? "Daily Quest 🌤️" : "Special Quest 🌈"}
                </span>
              </div>

              <h3 className="text-[30px] font-black text-[#093FB4] mb-3 font-thai leading-tight">
                {quest.title}
              </h3>

              <p className="text-black text-[15px] mb-8 font-jersey leading-relaxed line-clamp-none">
                {quest.description}
              </p>

              <div className="flex items-center gap-4 mb-8">
                <div className="flex items-center gap-2 px-3 py-1.5 bg-white backdrop-blur-sm rounded-xl border border-black">
                  ⏰
                  <span className={`text-[11px] font-bold ${isUrgent ? "text-red-400" : "text-black"}`}>
                    {formatThaiDate(quest.expires_at)}
                  </span>
                </div>
                <div className="flex items-center gap-2 px-3 py-1.5 bg-white backdrop-blur-sm rounded-xl border border-black">
                  🏆
                  <span className="text-[11px] font-bold text-black">
                    +{quest.base_points} Points
                  </span>
                </div>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
