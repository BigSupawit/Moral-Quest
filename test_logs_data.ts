import { createClient } from "@supabase/supabase-js";


const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY!;

async function checkLogs() {
  const supabase = createClient(supabaseUrl, supabaseKey);

  const { data, error } = await supabase
    .from("score_logs")
    .select(`
      score_id,
      photo (
        photo_url,
        description
      )
    `)
    .limit(1);

  if (error) {
    console.error("Error:", error);
    return;
  }

  console.log("Sample Log Data:", JSON.stringify(data, null, 2));
}

checkLogs();
