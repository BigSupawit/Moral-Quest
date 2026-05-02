"use client";
import { useState, useEffect } from "react";
import { createClient } from "@/lib/supabase/client";
import { count } from "console";
import { signOutAction } from "@/app/login/action";

export default function UserManagement() {
  const supabase = createClient();
  const [users, setUsers] = useState<any>([]);
  const [search, setSearch] = useState("");

  const [page, setPage] = useState(1);
  const [itemsPerPage] = useState(3);
  const [numberOfUsers, setNumberOfUsers] = useState(0);

  const fetchUsers = async () => {
    // ดึงข้อมูลพร้อมทำ Pagination และ Search เบื้องต้น
    let query = supabase.from("users").select("*", { count: "exact" });

    if (search) {
      query = query.ilike("student_fullname", `%${search}%`);
    }

    const { data, error, count } = await query.range(
      (page - 1) * itemsPerPage,
      page * itemsPerPage - 1,
    );

    if (error) {
      console.error("error", error);
      return;
    }

    setUsers(data || []);
    setNumberOfUsers(count || 0);
  };

  useEffect(() => {
    fetchUsers();
  }, [page]);

  // เพิ่มฟังก์ชันที่ขาดหายไป
  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearch(e.target.value);
  };

  const searchUser = () => {
    setPage(1); // รีเซ็ตไปหน้าแรกเมื่อค้นหา
    fetchUsers();
  };
  //คำนวณหน้า page
  const totalPages = Math.max(1, Math.ceil(numberOfUsers / itemsPerPage));
  return (
    <div className="animate-in flex-1 flex flex-col gap-20 opacity-100 px-3">
      <div className="flex gap-2 items-center">
        <input
          className="rounded-md px-4 py-2 bg-inherit border w-full"
          type="text"
          onChange={handleSearchChange}
        />
        <button onClick={searchUser}>Search</button>
      </div>
      <main className="flex-1 flex flex-col gap-6">
        <table className="table-auto border-collapse border border-gray-200 w-full">
          <thead>
            <tr>
              <th className="border border-gray-200 px-4 py-2">ID</th>
              <th className="border border-gray-200 px-4 py-2">ชื่อ-นามสกุล</th>
              <th className="border border-gray-200 px-4 py-2">คะแนน</th>
              <th className="border border-gray-200 px-4 py-2">ทีม</th>
              <th className="border border-gray-200 px-4 py-2">Attachment</th>
            </tr>
          </thead>
          <tbody>
            {users.map((user: any) => (
              <tr key={user.user_id} className="transition-colors">
                {" "}
                {/* เพิ่ม Effect เวลาเอาเมาส์ไปชี้ */}
                <td className="border border-gray-200 px-4 py-2 text-center">
                  {user.user_id}
                </td>
                <td className="border border-gray-200 px-4 py-2">
                  {user.student_fullname}
                </td>
                <td className="border border-gray-200 px-4 py-2 text-center font-bold text-blue-600">
                  {user.personal_points ?? 0} {/* แสดง 0 หากคะแนนเป็นค่าว่าง */}
                </td>
                <td className="border border-gray-200 px-4 py-2">
                  {user.guild_name}
                </td>
                <td className="border border-gray-200 px-4 py-2 text-center">
                  {user.photo && (
                    <a
                      href={user.photo}
                      className="text-blue-500 hover:underline font-medium"
                    >
                      Download file
                    </a>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        <div className="px-5 py-5 flex flex-col xs:flex-row items-center xs:justify-between">
          <span className="text-xs xs:text-sm ">
            Page {page}/{totalPages} of {numberOfUsers} จำนวนผู้เข้าร่วม
          </span>
          <div className="inline-flex mt-2 xs:mt-0">
            {page > 1 && (
              <button
                onClick={() => setPage(page - 1)}
                className="text-sm leading-none border border-solid font-bold uppercase px-3 py-1 rounded outline-none focus:outline-none mr-1 mb-1"
                type="button"
              >
                Previous
              </button>
            )}
            {page < totalPages && (
              <button
                onClick={() => setPage(page + 1)}
                className="text-sm leading-none border border-solid font-bold uppercase px-3 py-1 rounded outline-none focus:outline-none mr-1 mb-1"
                type="button"
              >
                Next
              </button>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
