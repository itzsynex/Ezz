// EZZ.io Supabase Configuration

const SUPABASE_URL = "https://mdpyqslaaxktkeyoytox.supabase.co";
const SUPABASE_ANON_KEY = "PASTE_YOUR_PUBLISHABLE_KEY_HERE";sb_publishable_nZJ10sOIkb42eN8bb0kW5A_b01m0gy7

window.EZZ_CONFIGURED =
  !SUPABASE_URL.includes("PASTE") &&
  !SUPABASE_ANON_KEY.includes("PASTE");

window.sb = window.EZZ_CONFIGURED
  ? supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true
      }
    })
  : null;
