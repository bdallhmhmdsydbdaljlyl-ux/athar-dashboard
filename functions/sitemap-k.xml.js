import { q, esc, ORIGIN } from "./_common.js";

export async function onRequestGet() {
  let rows;
  try { rows = await q("archive_public?section=eq.khutba&select=id,recorded_on&order=id.desc&limit=5000"); } catch (e) { return new Response("temporarily unavailable", { status: 503, headers: { "cache-control": "no-store" } }); }
  const urls = rows.map((r) => "<url><loc>" + esc(ORIGIN + "/k/" + r.id) + "</loc>" + (r.recorded_on ? "<lastmod>" + esc(String(r.recorded_on).slice(0, 10)) + "</lastmod>" : "") + "</url>").join("");
  const xml = '<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">' + urls + "</urlset>";
  return new Response(xml, { headers: { "content-type": "application/xml; charset=utf-8", "cache-control": "public, max-age=3600" } });
}
