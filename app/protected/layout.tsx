import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { decrypt } from "@/lib/session";
import { createClient } from "@/lib/supabase/server";

export default async function ProtectedLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const cookieStore = await cookies();
  const mqSessionCookie = cookieStore.get("mq-session-v2");
  const supabase = await createClient();
  
  // เช็คทั้ง Supabase User และ mq-session
  const { data: { user } } = await supabase.auth.getUser();
  const session = mqSessionCookie ? await decrypt(mqSessionCookie.value) : null;

  if (!user && !session) {
    redirect("/login");
  }

  return <>{children}</>;
}
