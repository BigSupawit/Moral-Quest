import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* ในเวอร์ชันที่คุณใช้อยู่ bodySizeLimit ต้องอยู่ภายใต้ experimental ครับ */
  experimental: {
    serverActions: {
      bodySizeLimit: '10mb',
    },  },
};

export default nextConfig;