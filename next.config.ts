import type { NextConfig } from "next";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || "";

// 🎯 ถอดรหัสโดเมนของ Supabase เพื่อเอาไปล็อกในโครงสร้างรูปภาพให้รัดกุมขึ้น
const supabaseDomain = supabaseUrl ? new URL(supabaseUrl).hostname : "";

const nextConfig: NextConfig = {
  poweredByHeader: false,

  experimental: {
    serverActions: {
      bodySizeLimit: "10mb",
    },
  },

  async headers() {
    return [
      {
        source: "/(.*)",
        headers: [
          { key: "X-Frame-Options", value: "DENY" },
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          {
            key: "Permissions-Policy",
            value: "camera=(), microphone=(), geolocation=()",
          },
          {
            key: "Strict-Transport-Security",
            value: "max-age=63072000; includeSubDomains; preload",
          },
          {
            key: "Content-Security-Policy",
            value: [
              "default-src 'self'",
              // 🎯 พยายามจำกัดและระบุแหล่งที่มาของสคริปต์ให้ชัดเจน
              "script-src 'self' 'unsafe-eval' 'unsafe-inline'",
              "style-src 'self' 'unsafe-inline'",
              // 🎯 ดึงโดเมนหลักของ Supabase มาใส่ตรงๆ แทนการปล่อย https: โล่งๆ
              `img-src 'self' data: blob: https://*.supabase.co`,
              "font-src 'self'",
              `connect-src 'self' ${supabaseUrl} wss://*.supabase.co`,
            ].join("; "),
          },
        ],
      },
    ];
  },
};

export default nextConfig;
