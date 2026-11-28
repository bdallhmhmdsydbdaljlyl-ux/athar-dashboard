// يقبل أي صيغة: أرقام عربية/هندية/لاتينية أو كلمات. يرجّع دقايق (عدد صحيح) أو null.
export function parseMinutes(raw) {
  let s = String(raw || '').toLowerCase().trim();
  s = s.replace(/[٠-٩]/g, d => '٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace(/[۰-۹]/g, d => '۰۱۲۳۴۵۶۷۸۹'.indexOf(d));
  s = s.replace(/[\u064B-\u065F\u0640]/g, '').replace(/[أإآ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي');
  const W = { واحد:1, واحده:1, اثنين:2, اتنين:2, اثنان:2, ثلاث:3, ثلاثه:3, تلات:3, تلاته:3, اربع:4, اربعه:4,
    خمس:5, خمسه:5, ست:6, سته:6, سبع:7, سبعه:7, ثمان:8, ثمانيه:8, تمن:8, تمانيه:8, تسع:9, تسعه:9,
    عشر:10, عشره:10, احداشر:11, اتناشر:12, اثنا:12, اثني:12, ثلاثين:30, تلاتين:30, اربعين:40, خمسين:50,
    عشرين:20, ستين:60, ربع:0.25, نص:0.5, نصف:0.5, five:5, ten:10, one:1, two:2, three:3, four:4, six:6, fifteen:15, thirty:30 };
  let n = NaN;
  const m = s.match(/(\d+(?:[.,]\d+)?)/);
  if (m) n = parseFloat(m[1].replace(',', '.'));
  else for (const w of s.split(/[\s_,،و]+/)) { if (w in W) { n = (isNaN(n) ? 0 : n) + W[w]; } }
  if (/ساعه|ساعات|ساعتين|hour|hr|\bh\b/.test(s)) { if (/ساعتين/.test(s) && isNaN(n)) n = 2; if (isNaN(n)) n = 1; n *= 60; }
  else if (/نص ساعه|نصف ساعه/.test(s)) n = 30;
  else if (/يوم|ايام|day/.test(s)) { if (isNaN(n)) n = 1; n *= 1440; }
  else if (isNaN(n)) return null;
  n = Math.round(n);
  return n >= 5 && n <= 10080 ? n : null;
}
