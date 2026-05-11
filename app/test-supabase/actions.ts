'use server'

import { createClient } from '@/lib/supabase/server'

export async function getStudentProfile(userId: string) {
  const supabase = await createClient()

  // ดึงข้อมูลจากตาราง users
  const { data, error } = await supabase
    .from('users')
    .select('*')
    .eq('id', userId)
    .single()

  if (error) {
    return { error: error.message, data: null }
  }

  return { error: null, data: data }
}
