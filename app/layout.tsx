import { Jersey_10, Mitr, Sixtyfour,IBM_Plex_Sans_Thai_Looped, Darumadrop_One, Caprasimo } from "next/font/google";
import "./globals.css";

const jersey10 = IBM_Plex_Sans_Thai_Looped({
  weight: "400",
  subsets: ["latin"],
  variable: "--font-jersey",
});

// เพิ่มส่วนนี้สำหรับ IBM Plex Sans Thai
const Mitrthai = Mitr({
  weight: "400",
  subsets: ["thai", "latin"],
  variable: "--font-mitr-plex", // ตั้งชื่อตัวแปร CSS
});

const chivo = Caprasimo ({
  weight: "400",
  subsets: ["latin"],
  variable: "--font-caprasimo"
});

const daruma = Darumadrop_One ({
  weight: "400",
  subsets: ["latin"],
  variable: "--font-daruma"
});

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="th">
      {/* ใส่ตัวแปรฟอนต์ทั้งสองตัวไว้ใน body */}
      <body className={`${jersey10.variable} ${Mitrthai.variable} ${chivo.variable} ${daruma.variable} font-thai antialiased`}>
        {children}
      </body>
    </html>
  );
}