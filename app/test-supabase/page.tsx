import { createClient } from '@/lib/supabase/server'

export default async function TestDatabasePage() {
  const supabase = await createClient()
  
  // ลองดึงข้อมูลเล็กน้อยเพื่อเช็คการเชื่อมต่อ (เช็คแค่ว่าเชื่อมได้ไหม ไม่แสดงข้อมูลเยอะ)
  const { data, error } = await supabase.from('users').select('id').limit(1)

  return (
    <div className="max-w-xl mx-auto mt-20 p-10 text-center space-y-6 bg-white shadow-2xl rounded-3xl border border-gray-100">
      <div className="flex justify-center">
        <div className={`w-20 h-20 rounded-full flex items-center justify-center ${!error ? 'bg-green-100 text-green-600' : 'bg-red-100 text-red-600'}`}>
          {!error ? (
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor" className="w-10 h-10">
              <path strokeLinecap="round" strokeLinejoin="round" d="m4.5 12.75 6 6 9-13.5" />
            </svg>
          ) : (
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor" className="w-10 h-10">
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 18 18 6M6 6l12 12" />
            </svg>
          )}
        </div>
      </div>

      <div className="space-y-2">
        <h1 className="text-3xl font-black text-gray-900">Supabase Status</h1>
        <p className="text-gray-500 font-medium">
          {!error 
            ? 'การเชื่อมต่อกับฐานข้อมูลทำงานปกติ ✅' 
            : 'พบปัญหาในการเชื่อมต่อกับฐานข้อมูล ❌'}
        </p>
      </div>

      {error && (
        <div className="p-4 bg-red-50 text-red-700 text-sm rounded-xl border border-red-100 font-mono">
          {error.message}
        </div>
      )}

      <div className="pt-6">
        <a 
          href="/" 
          className="inline-flex items-center justify-center px-6 py-3 border border-transparent text-base font-bold rounded-xl text-white bg-indigo-600 hover:bg-indigo-700 transition shadow-lg shadow-indigo-100"
        >
          กลับหน้าหลัก
        </a>
      </div>
    </div>
  )
}
