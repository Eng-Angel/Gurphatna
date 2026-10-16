import { createClient } from "@supabase/supabase-js";

const configuredUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const configuredServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
// إنشاء العميل يحصل أثناء build أيضًا. قيم بديلة صالحة تمنع كسر البناء محليًا؛
// ولا تُستخدم أبدًا لأن الـ routes ترجع مبكرًا عندما لا تكون Supabase مهيأة.
const supabaseUrl = configuredUrl || "https://placeholder.supabase.co";
const supabaseServiceKey = configuredServiceKey || "placeholder-key";

export const supabase = createClient(supabaseUrl, supabaseServiceKey, {
  auth: { autoRefreshToken: false, persistSession: false },
});

export const isSupabaseConfigured = Boolean(configuredUrl && configuredServiceKey);
