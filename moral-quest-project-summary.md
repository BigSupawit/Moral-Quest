 # Moral Quest — Project Summary
> ไฟล์นี้สรุปโครงสร้างโปรเจคทั้งหมด ใช้เป็น context สำหรับ AI agent ในการพัฒนาต่อ

---

## 1. ภาพรวมโปรเจค

**ชื่อโปรเจค:** Moral Quest (โครงงานคุณธรรม)  
**วัตถุประสงค์:** Web Application ส่งเสริมการทำความดีในโรงเรียนผ่านระบบ Gamification  
**กลุ่มเป้าหมาย:** นักเรียน ม.ต้น และ ม.ปลาย  
**ประเภท:** โปรเจคการศึกษา / ส่งแข่งขันโครงงานคอมพิวเตอร์ประเภทซอฟต์แวร์  

---

## 2. Tech Stack

| Layer | เทคโนโลยี | หมายเหตุ |
|---|---|---|
| Frontend | Next.js 16 (App Router) + TypeScript | create-next-app@16.2.1 |
| Styling | Tailwind CSS | built-in กับ Next.js |
| Backend | Next.js API Routes | ใช้ App Router |
| Database | PostgreSQL via Supabase | free tier, region: Singapore |
| ORM | Supabase JS Client | `@supabase/supabase-js` |
| Auth | ยังไม่ได้ติดตั้ง (Phase ถัดไป) | แผนใช้ NextAuth.js |
| Real-time | ยังไม่ได้ติดตั้ง (Phase ถัดไป) | แผนใช้ Pusher |
| Hosting | Vercel (แผน) | ยังไม่ได้ deploy |
| Version Control | GitHub | repo: bootbleach/moral-quest |

---

## 3. โครงสร้างไฟล์โปรเจค

```
moral-quest/
├── app/
│   └── page.tsx              ← หน้าแรก (ทดสอบเชื่อม Supabase)
├── lib/
│   └── supabase.ts           ← Supabase client (ประตูเชื่อมฐานข้อมูล)
├── public/                   ← static files
├── .env.local                ← API Keys (ห้าม commit ขึ้น GitHub)
├── .gitignore                ← มี .env* อยู่แล้ว
├── next.config.ts
├── package.json
├── tailwind.config.ts
└── tsconfig.json
```

---

## 4. Environment Variables

```env
# ไฟล์ .env.local (ห้าม commit)
NEXT_PUBLIC_SUPABASE_URL=https://xxxxxxxxxxxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGci............
```

---

## 5. Database Schema (PostgreSQL / Supabase)

### ตาราง `users`
```sql
create table users (
  id uuid primary key default gen_random_uuid(),
  student_id varchar(20) unique not null,
  name varchar(100) not null,
  level_group varchar(10) not null,   -- 'junior' (ม.ต้น) | 'senior' (ม.ปลาย)
  grade int not null,                  -- 1-6 (ม.1 ถึง ม.6)
  role varchar(10) not null default 'player', -- 'player' | 'gm' | 'admin'
  personal_points int not null default 0,
  guild_id uuid,                       -- null = ยังไม่มีกิลด์
  created_at timestamptz default now()
);
```

### ตาราง `guilds`
```sql
create table guilds (
  id uuid primary key default gen_random_uuid(),
  name varchar(100) unique not null,
  leader_id uuid,                      -- ต้องเป็น senior เท่านั้น
  status varchar(10) not null default 'active', -- 'active' | 'frozen'
  created_at timestamptz default now()
);
```

### ตาราง `quests`
```sql
create table quests (
  id uuid primary key default gen_random_uuid(),
  title varchar(200) not null,
  description text,
  base_points int not null default 10,
  type varchar(10) not null default 'daily', -- 'daily' | 'special'
  is_active boolean not null default true,
  created_at timestamptz default now()
);
```

### ตาราง `score_logs`
```sql
create table score_logs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references users(id),
  gm_id uuid references users(id),
  quest_id uuid references quests(id),
  points_earned int not null,
  proof_photo varchar(500),            -- URL รูปหลักฐาน (Supabase Storage)
  semester_id varchar(20) not null,    -- เช่น '2567-1', '2567-2'
  created_at timestamptz default now()
);
```

---

## 6. Business Logic สำคัญ

### User Roles
| Role | คือใคร | ทำงานผ่าน |
|---|---|---|
| `player` | นักเรียนทั่วไป | คอมพิวเตอร์ / มือถือ |
| `gm` | สภานักเรียน | สมาร์ทโฟนเป็นหลัก |
| `admin` | คุณครูผู้ดูแล | คอมพิวเตอร์ |

### Guild System — กฎ 10-9-8
```
สมาชิก 10 คน = สมบูรณ์ (active เต็ม)
สมาชิก 9 คน  = active (มีโควตาว่าง 1 ที่)
สมาชิก 8 คน  = frozen (คะแนนกิลด์หยุดขยับ)
```

### กฎโครงสร้างกิลด์
- บังคับ: ม.ต้น 5 คน + ม.ปลาย 5 คน = 10 คน
- หัวหน้ากิลด์: ต้องเป็น ม.ปลาย เท่านั้น
- คะแนนติดตัวผู้เล่น: ย้ายกิลด์ → คะแนนย้ายตาม

### คะแนน
- คะแนนเป็นของผู้เล่น (personal_points ใน users)
- คะแนนกิลด์ = SUM(personal_points) ของสมาชิกทั้งหมด
- ถ้ากิลด์ frozen → คะแนนกิลด์ไม่ขยับ (แม้สมาชิกยังได้คะแนนส่วนตัว)

### Semester System (Soft Reset)
- ใช้ `semester_id` ใน score_logs เช่น `'2567-1'`
- ไม่ลบข้อมูลเก่า แค่ filter ตาม semester
- ทำให้เปรียบเทียบผลสัมฤทธิ์ข้ามปีได้

### GM Workflow (ให้คะแนน)
```
1. GM ลงพื้นที่จริง
2. ถ่ายรูปหลักฐาน
3. ค้นหารหัสนักเรียน
4. เลือกภารกิจ (quest)
5. กดอนุมัติ → บันทึก score_log
```

---

## 7. แผน Phase การพัฒนา

### Phase 1 — Authentication (ถัดไป)
- [ ] ติดตั้ง NextAuth.js
- [ ] หน้า Login
- [ ] แยก route ตาม role (player / gm / admin)
- [ ] Middleware ป้องกัน route

### Phase 2 — GM Workflow
- [ ] หน้า GM อัพโหลดรูปหลักฐาน → Supabase Storage
- [ ] ค้นหานักเรียนด้วย student_id
- [ ] เลือก quest และกด approve
- [ ] บันทึก score_log

### Phase 3 — Guild System
- [ ] สร้าง / เข้าร่วม / ออกจากกิลด์
- [ ] Logic 10-9-8 rule
- [ ] ย้ายกิลด์ → คะแนนย้ายตาม

### Phase 4 — Real-time + Leaderboard
- [ ] ติดตั้ง Pusher
- [ ] Leaderboard อัปเดต real-time เมื่อ GM approve
- [ ] Admin dashboard + export ข้อมูล

### Phase 5 — Polish
- [ ] Deploy บน Vercel
- [ ] ทดสอบกับผู้ใช้จริง
- [ ] ปรับ UI/UX

---

## 8. สถานะปัจจุบัน

```
✓ Node.js v24.14.0 + npm 11.9.0
✓ Next.js 16 project สร้างแล้ว
✓ GitHub repo: bootbleach/moral-quest
✓ Supabase project (Singapore) พร้อมแล้ว
✓ ตาราง 4 ตัว: users, guilds, quests, score_logs
✓ Supabase client: lib/supabase.ts
✓ ทดสอบเชื่อมต่อ Supabase สำเร็จ
✗ Authentication — ยังไม่ได้ทำ (Phase ถัดไป)
```

---

## 9. lib/supabase.ts (ไฟล์สำคัญ)

```typescript
import { createClient } from '@supabase/supabase-js'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!

export const supabase = createClient(supabaseUrl, supabaseAnonKey)
```

---

## 10. คำสั่งที่ใช้บ่อย

```bash
npm run dev          # รัน development server (localhost:3000)
npm run build        # build สำหรับ production
git add .            # stage ไฟล์ทั้งหมด
git commit -m "..."  # commit
git push             # push ขึ้น GitHub
```

---

*สร้างเมื่อ: Phase 0 เสร็จสมบูรณ์ — พร้อมเริ่ม Phase 1 Authentication*
