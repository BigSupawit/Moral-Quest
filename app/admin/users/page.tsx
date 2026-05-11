"use client";

import { useState, useEffect } from "react";
import { createClient } from "@/lib/supabase/client";
import { updateUser, deleteUser } from "./action";
import Link from "next/link";
import { ArrowLeft, Search, Edit3, Trash2 } from "lucide-react";

/**
 * 🧑‍🎓 หน้าจัดการข้อมูลนักเรียนสำหรับคุณครู
 * บันทึกการทำงาน:
 * 1. ดึงรายชื่อนักเรียนทั้งหมดพร้อมคะแนน
 * 2. มีระบบค้นหาตามชื่อ
 * 3. ปุ่ม Edit: เปิด Prompt เพื่อแก้ไขชื่อกิลด์และคะแนนโดยตรง
 * 4. ปุ่ม Delete: ลบบัญชีนักเรียนออกจากระบบ
 */

export default function AdminUsersPage() {
  const [users, setUsers] = useState<any[]>([]);
  const [search, setSearch] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const supabase = createClient();

  const fetchUsers = async () => {
    setIsLoading(true);
    let query = supabase.from("users").select("*").order("personal_points", { ascending: false });
    
    if (search) {
      query = query.ilike("student_fullname", `%${search}%`);
    }

    const { data } = await query.limit(50);
    if (data) setUsers(data);
    setIsLoading(false);
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  const handleEdit = async (user: any) => {
    const newGuild = window.prompt(`แก้ไขกิลด์ของ ${user.student_fullname}:`, user.guild_name || "");
    if (newGuild === null) return;

    const newPointsStr = window.prompt(`แก้ไขคะแนนของ ${user.student_fullname}:`, user.personal_points?.toString());
    if (newPointsStr === null) return;

    const newPoints = parseInt(newPointsStr);
    if (isNaN(newPoints)) {
      alert("คะแนนต้องเป็นตัวเลขเท่านั้น");
      return;
    }

    const res = await updateUser(user.user_id, newPoints, newGuild);
    if (res.success) {
      alert("แก้ไขสำเร็จ!");
      fetchUsers();
    } else {
      alert("เกิดข้อผิดพลาด: " + res.message);
    }
  };

  const handleDelete = async (user: any) => {
    if (confirm(`อันตราย! คุณแน่ใจหรือไม่ที่จะลบนักเรียน ${user.student_fullname} ออกจากระบบ?`)) {
      const res = await deleteUser(user.user_id);
      if (res?.success === false) {
         alert("ลบไม่สำเร็จ: " + res.message);
      } else {
         fetchUsers();
      }
    }
  };

  return (
    <div className="min-h-screen bg-[#050505] text-zinc-100 p-6 md:p-10">
      <div className="max-w-6xl mx-auto flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-10">
        <div className="flex items-center gap-4">
          <Link href="/admin" className="p-2 bg-zinc-900 border border-zinc-800 rounded-lg hover:bg-zinc-800 transition-all">
            <ArrowLeft size={20} />
          </Link>
          <div>
            <h1 className="text-3xl font-black tracking-tight text-white mb-1 uppercase">User Management</h1>
            <p className="text-zinc-500 font-medium text-sm">ค้นหาและแก้ไขข้อมูลผู้กล้า (นักเรียน)</p>
          </div>
        </div>
      </div>

      <div className="max-w-6xl mx-auto">
        <div className="mb-6 flex gap-3">
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-500" size={18} />
            <input 
              type="text" 
              className="w-full bg-zinc-900 border border-zinc-800 rounded-xl py-3 pl-12 pr-4 text-white focus:border-blue-500 outline-none"
              placeholder="ค้นหาชื่อนักเรียน..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && fetchUsers()}
            />
          </div>
          <button onClick={fetchUsers} className="bg-blue-600 hover:bg-blue-500 text-white px-6 py-3 rounded-xl font-bold transition-all">
            ค้นหา
          </button>
        </div>

        <div className="bg-zinc-900/30 border border-zinc-800 rounded-[2.5rem] overflow-hidden">
          <table className="w-full text-left">
            <thead>
              <tr className="border-b border-zinc-800 bg-zinc-900/50">
                <th className="px-6 py-4 text-xs font-bold text-zinc-500 uppercase tracking-widest">รหัสนักเรียน</th>
                <th className="px-6 py-4 text-xs font-bold text-zinc-500 uppercase tracking-widest">ชื่อ-นามสกุล</th>
                <th className="px-6 py-4 text-xs font-bold text-zinc-500 uppercase tracking-widest">ระดับชั้น</th>
                <th className="px-6 py-4 text-xs font-bold text-zinc-500 uppercase tracking-widest">กิลด์</th>
                <th className="px-6 py-4 text-xs font-bold text-zinc-500 uppercase tracking-widest text-right">คะแนน</th>
                <th className="px-6 py-4 text-xs font-bold text-zinc-500 uppercase tracking-widest text-center">จัดการ</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-800/50">
              {isLoading ? (
                <tr><td colSpan={6} className="text-center py-10 text-zinc-500">กำลังโหลดข้อมูล...</td></tr>
              ) : users.length === 0 ? (
                <tr><td colSpan={6} className="text-center py-10 text-zinc-500">ไม่พบข้อมูลนักเรียน</td></tr>
              ) : (
                users.map((user) => (
                  <tr key={user.user_id} className="hover:bg-white/[0.02] transition-colors">
                    <td className="px-6 py-4 font-mono text-zinc-500 text-xs">{user.student_id}</td>
                    <td className="px-6 py-4 font-bold text-white">{user.student_fullname}</td>
                    <td className="px-6 py-4 text-zinc-400">{user.grade}</td>
                    <td className="px-6 py-4 text-purple-400 font-medium">{user.guild_name || "-"}</td>
                    <td className="px-6 py-4 text-right font-black text-blue-400">{user.personal_points}</td>
                    <td className="px-6 py-4 flex justify-center gap-2">
                      <button 
                        onClick={() => handleEdit(user)}
                        className="p-2 bg-zinc-800 hover:bg-zinc-700 text-zinc-300 rounded-lg transition-all"
                      >
                        <Edit3 size={16} />
                      </button>
                      <button 
                        onClick={() => handleDelete(user)}
                        className="p-2 bg-red-500/10 hover:bg-red-500/20 text-red-500 rounded-lg transition-all"
                      >
                        <Trash2 size={16} />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
