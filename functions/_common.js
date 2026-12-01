export const SB = "https://nmtqcvwklxvswjfvolrm.supabase.co";
export const AK = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im5tdHFjdndrbHh2c3dqZnZvbHJtIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTU1MTQzOTcsImV4cCI6MjExMTA5MDM5N30.4H0mf1tue77co_dLDExmdyqJyBAFh1VmYsp0GWHUfoY"; // مفتاح علني بطبيعته (anon). الحماية من RLS.
export const ORIGIN = "https://athar-dashboard-6r0.pages.dev";
export async function q(path) {
  const r = await fetch(SB + "/rest/v1/" + path, { headers: { apikey: AK, Authorization: "Bearer " + AK } });
  if (!r.ok) throw new Error("db " + r.status);
  return r.json();
}
export const esc = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
