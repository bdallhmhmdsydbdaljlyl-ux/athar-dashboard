// CSP bal hashes. Here because _headers in Cloudflare Pages drops long values.
// Rule: we set it unless the response already carries a stricter CSP (a Pages Function like /k/).
const CSP = "default-src 'self'; script-src 'self' sha256-/UCrexd5kk7RFSyvVDIm3GvBW/criQHY9Z7oiJgEEGU= sha256-1JAht+v93NycrMwWxeS5/uhmgzPsDDPSC53051M0/qE= sha256-2lqwZEMrPjgngXBGCY3wqRvrrl6IaorOrHbdW8hrmr4= sha256-AYpT0fpV0PizRKANDXE69RsVwXfN7vzAyULJOEMcVpw= sha256-Airec968GPpjmPXE5OIfIlmZcGRYQAtVAKz7lClUvFA= sha256-Al4HHRhTpL84DzztwRTtIGfq85i0Tgqg57E00Ary86I= sha256-Bv+hYj7RQaFhIUxYpQsbtvrhBpJQstIulnrsJ2FC0fs= sha256-INJM0c0SQd0iI7s3NBtL29mYcwZr4nT2fGV2DnzgEOA= sha256-MI8Zi5gIId2y3SVaPkBmSEz/28EJuowEglqXToKvwBQ= sha256-PdryoUZIuYFbIls/H1kmqti1BVPawRhHAXWhGRTIu80= sha256-TYeJ23WhC1e0IwAL+IrvWoRYsyhQQ8/SOBmXp6ZOjK4= sha256-VlxSgpvzcDbO8+jPtww51WylmOc4UWNq8DgUZ8bLFlE= sha256-baPC0qZLIZPr+WaI5qXT83S7TDX8V9fwgcITDZNCgzs= sha256-eQT/Cul2KFY7EkKd3KwUqFiDFQWTEjMH56KzKQh+OMM= sha256-gYt9yA0lH8mxvWUE0J792eLh5dCRK0xfdjn5ZnrRXPM= sha256-hhP6L17xzCf70KKkALxH2BMl6KX3KSgMEMWhKqgaqSw= sha256-hpRpoPOUkBMBmx78hflW8Ju8wv9X07klQ9rXhL+zU68= sha256-k0Ah/ImVedAD3HeFj7d2+Ny2VCfigVyK1NxACruz8CU= sha256-lHDiMY7titefxiekXjPyMf3q7ysJ5WjlHBa+wgW0X0Y= sha256-mPyYowO75lvcg1u+ks3oWt1yx+UMa7Z+Wo/aBQEXApE= sha256-n6jVspA+iKZSvIPI711aERE7jlWYddznR6CIQfVNizQ= sha256-ozhBp9NDKkd7RTr3PRplAxHR1M14ZsIRCZ42t2hBHdg= sha256-x109zugpKa5fC88um1iNlMn5UyindPsnyXUCIIhqA1A= sha256-ypRlGiU3KaUPWRY/L2bNUEOeaBPntnWfzoIShIHPdG8= sha256-N807zXp7Wh5JsGnZW892awbexroLJz96cIa8Km06McI= sha256-1AFKJMeynVo9ROWppWbnW7QfvotxbbQ5dpIV0RAjEPo= sha256-GGuru39crcnVzXps77udjcWdYVAL0YJPHphj2SMwEC8=; worker-src 'self' blob:; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src 'self' data: https://fonts.gstatic.com; img-src 'self' data: blob: https://athar-archive-bot.onrender.com https://wsrv.nl https://archive.org https://*.archive.org https://nmtqcvwklxvswjfvolrm.supabase.co; media-src 'self' blob: https://archive.org https://*.archive.org https://nmtqcvwklxvswjfvolrm.supabase.co; connect-src 'self' https://nmtqcvwklxvswjfvolrm.supabase.co https://athar-archive-bot.onrender.com https://archive.org https://*.archive.org https://wsrv.nl; frame-src 'self'; object-src 'none'; base-uri 'self'; form-action 'self'; frame-ancestors 'self'";

// صفحات المعاينة مقفولة للزوار: بترجع 404 زي أي صفحة مش موجودة.
const PREVIEW_PATH = /^\/preview(\.html)?(\/.*)?$/i;

export async function onRequest(context) {
  const url = new URL(context.request.url);
  if (PREVIEW_PATH.test(url.pathname)) {
    let body = "الصفحة مش موجودة.";
    try {
      const nf = await context.env.ASSETS.fetch(new URL("/404.html", url));
      if (nf.ok) body = await nf.text();
    } catch (e) { /* نص بسيط */ }
    return new Response(body, { status: 404, headers: {
      "content-type": "text/html; charset=utf-8", "cache-control": "no-store",
      "x-robots-tag": "noindex, nofollow", "content-security-policy": CSP } });
  }
  const res = await context.next();
  const h = new Headers(res.headers);
  const cur = h.get("Content-Security-Policy") || "";
  if (!cur || cur.includes("unsafe-inline")) h.set("Content-Security-Policy", CSP);
  return new Response(res.body, { status: res.status, statusText: res.statusText, headers: h });
}
