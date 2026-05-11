"use client";

import { Suspense, useActionState, useEffect, useState } from "react";
import { addGM, deleteGM } from "./action";
import { createClient } from "@/lib/supabase/client";
import Link from "next/link";
import { ArrowLeft, Shield, Trash2, UserPlus } from "lucide-react";

const initialState = { success: false, message: "" as string | null };

function GMManager() {
  const [state, formAction, isPending] = useActionState(addGM, initialState);
  const [gms, setGms] = useState<any[]>([]);
  const supabase = createClient();

  const fetchGMs = async () => {
    const { data } = await supabase.from("gm").select("*").order("id", { ascending: true });
    if (data) setGms(data);
  };

  useEffect(() => {
    fetchGMs();
  }, [state]);

  const handleDelete = async (gm: any) => {
    if (confirm(`ต้องการลบสภานักเรียน ${gm.gm_name} หรือไม่?`)) {
      await deleteGM(gm.id);
      fetchGMs();
    }
  };

  return (
    <div className="min-h-screen bg-[#050505] text-zinc-100 p-6 md:p-10">
      <div className="max-w-5xl mx-auto flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-10">
        <div className="flex items-center gap-4">
          <Link href="/admin" className="p-2 bg-zinc-900 border border-zinc-800 rounded-lg hover:bg-zinc-800 transition-all">
            <ArrowLeft size={20} />
          </Link>
          <div>
            <h1 className="text-3xl font-black tracking-tight text-white mb-1 uppercase">GM Management</h1>
            <p className="text-zinc-500 font-medium text-sm">จัดการบัญชีสภานักเรียน (ผู้คุมเกม)</p>
          </div>
        </div>
      </div>

      <div className="max-w-5xl mx-auto grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-1 bg-zinc-900/50 p-6 rounded-[2.5rem] border border-zinc-800 h-fit">
          <h2 className="text-xl font-bold flex items-center gap-2 mb-6">
            <UserPlus size={20} className="text-blue-500" />
            เพิ่มสภานักเรียนใหม่
          </h2>
          <form action={formAction} className="flex flex-col gap-4">
            <div className="flex flex-col gap-2">
              <label className="text-xs font-bold uppercase tracking-widest text-zinc-500">ID สำหรับล็อกอิน</label>
              <input name="gm_id" className="rounded-xl px-4 py-3 bg-zinc-950 border border-zinc-800 text-white focus:ring-2 focus:ring-blue-500 outline-none" placeholder="เช่น gm002" required />
            </div>
            <div className="flex flex-col gap-2">
              <label className="text-xs font-bold uppercase tracking-widest text-zinc-500">ชื่อแสดงผล</label>
              <input name="gm_name" className="rounded-xl px-4 py-3 bg-zinc-950 border border-zinc-800 text-white focus:ring-2 focus:ring-blue-500 outline-none" placeholder="เช่น สมชาย สภานักเรียน" required />
            </div>
            <div className="flex flex-col gap-2">
              <label className="text-xs font-bold uppercase tracking-widest text-zinc-500">รหัสผ่าน</label>
              <input type="password" name="gm_password" className="rounded-xl px-4 py-3 bg-zinc-950 border border-zinc-800 text-white focus:ring-2 focus:ring-blue-500 outline-none" placeholder="••••••••" required />
            </div>
            
            <button type="submit" disabled={isPending} className="mt-4 bg-blue-600 text-white py-3 rounded-xl font-bold hover:bg-blue-500 disabled:opacity-50 transition-all">
              {isPending ? "กำลังบันทึก..." : "ยืนยันการเพิ่ม"}
            </button>

            {state?.message && (
              <div className={`p-3 rounded-xl text-center text-sm font-bold mt-2 ${state.success ? 'bg-green-500/10 text-green-500' : 'bg-red-500/10 text-red-500'}`}>
                {state.message}
              </div>
            )}
          </form>
        </div>

        <div className="lg:col-span-2 bg-zinc-900/30 border border-zinc-800 rounded-[2.5rem] overflow-hidden">
          <table className="w-full text-left">
            <thead>
              <tr className="border-b border-zinc-800 bg-zinc-900/50">
                <th className="px-6 py-4 text-xs font-bold text-zinc-500 uppercase tracking-widest">ID ล็อกอิน</th>
                <th className="px-6 py-4 text-xs font-bold text-zinc-500 uppercase tracking-widest">ชื่อสภานักเรียน</th>
                <th className="px-6 py-4 text-xs font-bold text-zinc-500 uppercase tracking-widest">การจัดการ</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-800/50">
              {gms.map((gm) => (
                <tr key={gm.id} className="hover:bg-white/[0.02] transition-colors">
                  <td className="px-6 py-4 font-mono text-zinc-400">{gm.gm_id}</td>
                  <td className="px-6 py-4 font-bold text-white flex items-center gap-2">
                    <Shield size={14} className="text-green-500" />
                    {gm.gm_name || "-"}
                  </td>
                  <td className="px-6 py-4">
                    <button 
                      onClick={() => handleDelete(gm)}
                      className="p-2 bg-red-500/10 text-red-500 rounded-lg hover:bg-red-500/20 transition-all"
                    >
                      <Trash2 size={16} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

export default function GMPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#050505] flex items-center justify-center text-white">Loading...</div>}>
      <GMManager />
    </Suspense>
  );
}
