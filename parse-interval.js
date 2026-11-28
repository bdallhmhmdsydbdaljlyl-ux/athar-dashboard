// يقبل أي صيغة: أرقام عربية/هندية/لاتينية أو كلمات. يرجّع دقايق (عدد صحيح) أو null.
export function parseMinutes(raw) {
  let s = String(raw || '').toLowerCase().trim();
  s = s.replace(/[٠-٩]/g, d => '٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace(/[۰-۹]/g, d => '۰۱۲۳۴۵۶۷۸۹'.indexOf(d));
  s = s.replace(/[\u064B-\u065F\u0640]/g, '').replace(/[أإآ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي');
  const W = { واحد:1, واحده:1, اثنين:2, اتنين:2, اثنان:2, ثلاث:3, ثلاثه:3, تلات:3, تلاته:3, اربع:4, اربعه:4,
    خمس:5, خمسه:5, ست:6, سته:6, سبع:7, سبعه:7, ثمان:8, ثمانيه:8, تمن:8, تمانيه:8, تسع:9, تسعه:9,
    عشر:10, عشره:10, احداشر:11, اتناشر:12, اثنا:12, اثني:12, ثلاثين:30, تلاتين:30, اربعين:40, خمسين:50,
    عشرين:20, ستين:60, ربع:0.25, نص:0.5, نصف:0.5, five:5, ten:10, one:1, two:2, three:3, four:4, six:6, fifteen:15, thirty:30 };
  const num = (t) => { const m = t.match(/(\d+(?:[.,]\d+)?)/); if (m) return parseFloat(m[1].replace(',', '.')); let v = NaN; for (const w of t.split(/[\s_,،]+/)) { const k = w.replace(/^و(?=.{3,})/, ''); const x = (w in W) ? W[w] : (k in W ? W[k] : undefined); if (x !== undefined) v = (isNaN(v) ? 0 : v) + x; } return v; };
  const unit = (t) => /ساعه|ساعات|ساعتين|hour|hr|\d\s*h\b/.test(t) ? 60 : /يوم|ايام|day/.test(t) ? 1440 : 1;
  let n = NaN;
  const hm = s.match(/^(.*?)(?:ساعه|ساعات|ساعتين|hours?|hrs?|hr|(?<=\d)\s*h\b)\s*(?:و\s*)?(.*)$/);
  if (hm) {
    let h = num(hm[1]); if (isNaN(h)) h = /ساعتين/.test(s) ? 2 : 1;
    let rest = hm[2].trim(), extra = 0;
    if (/^(?:ونص|نص|نصف)/.test(rest)) extra = 30; else if (/^ربع/.test(rest)) extra = 15;
    else if (rest) { const r = num(rest); if (!isNaN(r) && /دقيق|دقايق|min|\d/.test(rest)) extra = r; }
    n = h * 60 + extra;
  } else { n = num(s); if (isNaN(n) && /يومين/.test(s)) n = 2; else if (isNaN(n) && /يوم|day/.test(s)) n = 1; if (isNaN(n)) return null; n *= unit(s); }
  n = Math.round(n);
  return n >= 5 && n <= 10080 ? n : null;
}
