import { q, esc, ORIGIN } from "../_common.js";

const SEC = { khutba: "خطبة", lesson: "درس", tilawa: "تلاوة", excerpt: "مقتطف" };

export async function onRequestGet({ params }) {
  const id = /^\d{1,9}$/.test(params.id) ? params.id : null;
  let a = null;
  if (id) {
    try { a = (await q("archive_public?id=eq." + id + "&select=id,section,title,mosque,sheikh,recorded_on,duration_s&limit=1"))[0]; } catch (e) { return new Response("خطأ مؤقت، حاول بعد شوية.", { status: 503, headers: { "content-type": "text/plain; charset=utf-8", "cache-control": "no-store" } }); }
  }
  if (!a) return new Response("المقطع مش موجود.", { status: 404, headers: { "content-type": "text/plain; charset=utf-8" } });
  const kind = SEC[a.section] || "مقطع";
  const sheikh = a.sheikh || "الشيخ محمد عبد الجليل";
  const title = (a.title || "").trim();
  const desc = kind + " للشيخ " + sheikh.replace(/^الشيخ\s*/, "") + (a.mosque ? " في " + a.mosque : "") + (a.recorded_on ? " بتاريخ " + a.recorded_on : "") + ". استمع وحمّل وشارك من أثر.";
  const url = ORIGIN + "/k/" + a.id;
  const app = ORIGIN + "/?t=" + a.id;
  const ld = { "@context": "https://schema.org", "@type": "AudioObject", name: title, description: desc, url, inLanguage: "ar", author: { "@type": "Person", name: sheikh } };
  if (a.recorded_on) ld.uploadDate = a.recorded_on;
  if (a.duration_s) ld.duration = "PT" + Math.round(a.duration_s) + "S";
  const html = '<!doctype html><html lang="ar" dir="rtl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">' +
    "<title>" + esc(title) + " | أثر الشيخ محمد عبد الجليل</title>" +
    '<meta name="description" content="' + esc(desc) + '"><link rel="canonical" href="' + esc(url) + '">' +
    '<meta property="og:type" content="website"><meta property="og:title" content="' + esc(title) + '"><meta property="og:description" content="' + esc(desc) + '"><meta property="og:url" content="' + esc(url) + '">' +
    '<meta name="theme-color" content="#0F7558"><link rel="icon" type="image/svg+xml" href="/favicon.svg">' +
    '<script type="application/ld+json">' + JSON.stringify(ld).replace(/</g, "\\u003c") + "</script>" +
    "<style>body{margin:0;background:#f7f4ec;color:#1b1b1b;font-family:Cairo,system-ui,Tahoma,sans-serif;display:flex;min-height:100vh;align-items:center;justify-content:center}main{max-width:560px;margin:20px;padding:28px;background:#fffdf6;border:1px solid #e6d9a8;border-radius:18px;text-align:center}h1{font-size:22px;color:#0b5a43;margin:0 0 10px}p{color:#555;margin:6px 0}a.b{display:inline-block;margin-top:18px;padding:12px 26px;background:#0f7558;color:#fff;border-radius:12px;text-decoration:none;font-weight:700}</style>" +
    '</head><body><main><p>' + esc(kind) + '</p><h1>' + esc(title) + "</h1><p>" + esc(sheikh) + (a.mosque ? " • " + esc(a.mosque) : "") + (a.recorded_on ? " • " + esc(a.recorded_on) : "") + '</p><a class="b" href="/?t=' + a.id + '">▶ استمع الآن</a></main>' +
    '<script>setTimeout(function(){location.replace("/?t=' + a.id + '")},1200)</script></body></html>';
  return new Response(html, { headers: { "content-type": "text/html; charset=utf-8", "cache-control": "public, max-age=3600",
    "x-content-type-options": "nosniff",
    "content-security-policy": "default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; img-src 'self' data:; base-uri 'none'; form-action 'none'; frame-ancestors 'self'",
    "referrer-policy": "strict-origin-when-cross-origin",
    "x-frame-options": "SAMEORIGIN" } });
}
