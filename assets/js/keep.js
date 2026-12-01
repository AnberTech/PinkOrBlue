// PinkOrBlue — hatıra: partinin tamamını tek parçada saklamak için uzun görsel (PNG) ve yazdırılabilir sayfa (PDF).
// Firebase'e bağımlı değildir: app.js sonuç özetini (K) ve yardımcıları (c) verir, bu dosya yalnız çizer.
//   K = { girl, list, right, nG, nB, tot, pct, joined, scores, guesses, names, msgs }
//   c = { S, fmt, esc, lang, dir, parents, baby, date, pctFmt, shortDate, shortName }

const SITE_URL = "anbertech.github.io/PinkOrBlue";
const W = 1080, M = 56, PAD = 40;
const INK = "#2B2140", MUTED = "#6E6380", CREAM = "#FFF8EE", PINK = "#D6336C", BLUE = "#1C6FB8";
const HEAD = '"Baloo 2", "Baloo Bhaijaan 2", system-ui, sans-serif', BODY = "Nunito, system-ui, sans-serif";
const NOTE_COLS = ["#FFE3EE", "#E2F2FF", "#FFF1CC", "#E8F7EE", "#F1E8FF"];
const MAX_H = 15000;   // iOS tuval sınırının (16,7 milyon piksel) altında kal

function rr(g, x, y, w, h, r) {
  g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r);
  g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath();
}

// Metni verilen genişliğe sığacak satırlara böler; boşluksuz uzun diziler (ör. Japonca) harf harf bölünür.
function wrap(g, text, maxW) {
  const out = [];
  for (const para of String(text).split("\n")) {
    let line = "";
    for (const tok of para.split(/(\s+)/)) {
      if (!tok) continue;
      if (g.measureText(line + tok).width <= maxW) { line += tok; continue; }
      if (line.trim()) out.push(line.trimEnd());
      line = "";
      if (!tok.trim()) continue;
      let ch = [...tok];
      while (g.measureText(ch.join("")).width > maxW && ch.length > 1) {
        let i = ch.length - 1;
        while (i > 1 && g.measureText(ch.slice(0, i).join("")).width > maxW) i--;
        out.push(ch.slice(0, i).join("")); ch = ch.slice(i);
      }
      line = ch.join("");
    }
    if (line.trim()) out.push(line.trimEnd());
  }
  return out;
}

const guessLine = (v, c) => [v.birth ? "📅 " + c.shortDate(v.birth) : "", v.weight ? "⚖️ " + v.weight + " g" : "", v.letter ? "🔤 " + v.letter : ""].filter(Boolean).join("  ·  ");

// Tüm hatırayı g üzerine çizer ve toplam yüksekliği döndürür (önce ölçmek için küçük bir tuvalde de çalıştırılır).
function paint(g, K, c) {
  const { S, fmt } = c, girl = K.girl, rtl = c.dir === "rtl";
  const col = girl ? { c1: "#FFD3E3", c2: "#FF8FB8", c3: "#D94C84", deep: "#B0175A", soft: "#FFE3EE" }
                   : { c1: "#D4EDFF", c2: "#6DB9F5", c3: "#2E7FCF", deep: "#0F4C91", soft: "#E2F2FF" };
  const font = (w, px, fam) => { g.font = `${w} ${px}px ${fam}`; };
  const fit = (txt, w, px, fam, max, min = 20) => { font(w, px, fam); while (g.measureText(txt).width > max && px > min) { px -= 2; font(w, px, fam); } return px; };
  const sx = (off) => rtl ? W - off : off;          // satır başının x'i (sağdan sola dillerde ayna)
  g.direction = rtl ? "rtl" : "ltr"; g.textBaseline = "middle";
  g.fillStyle = CREAM; g.fillRect(0, 0, W, MAX_H);

  // ---- üst bant: sonuç
  const HH = 640;
  const bg = g.createLinearGradient(0, 0, W, HH); bg.addColorStop(0, col.c1); bg.addColorStop(.55, col.c2); bg.addColorStop(1, col.c3);
  g.fillStyle = bg; g.fillRect(0, 0, W, HH);
  let seed = 11; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const cc = ["#fff", "#F2B93B", "#FFE08A", col.deep, "#fff"];
  for (let i = 0; i < 70; i++) { g.save(); g.translate(rnd() * W, rnd() * HH); g.rotate(rnd() * 6.3); g.globalAlpha = .35 + rnd() * .4; g.fillStyle = cc[i % cc.length]; g.fillRect(-8, -13, 16, 26); g.restore(); }
  g.textAlign = "center";
  const top = "🎉 " + (c.parents ? fmt(S.r_congrats, c.parents) : S.r_congrats_np);
  fit(top, 800, 46, BODY, W - 2 * M); g.fillStyle = "#fff"; g.fillText(top, W / 2, 104);
  const big = girl ? S.girl_big : S.boy_big;
  const bpx = fit(big, 800, 230, HEAD, W - 2 * M, 80);
  g.fillStyle = col.deep; g.fillText(big, W / 2, 286 + bpx * .05); g.fillStyle = "#fff"; g.fillText(big, W / 2, 286);
  const line = fmt(girl ? S.show_girl_line : S.show_boy_line, c.baby);
  fit(line, 800, 54, HEAD, W - 2 * M); g.fillText(line, W / 2, 440);
  font(800, 38, BODY); const dw = g.measureText(c.date).width + 64;
  g.fillStyle = "rgba(255,255,255,.92)"; rr(g, W / 2 - dw / 2, 484, dw, 68, 34); g.fill();
  g.fillStyle = col.deep; g.fillText(c.date, W / 2, 519);

  // ---- üç sayı kutusu
  const champ = K.scores[0];
  const stats = [[c.pctFmt(K.pct), fmt(S.r_right_short, K.right.length, K.tot)], [String(K.joined), S.r_joined],
    [champ ? String(champ.score) : "–", champ ? "🏆 " + c.shortName(champ.name) : S.game_name]];
  const bw = (W - 2 * M - 2 * 20) / 3, by = HH - 64, bh = 196;
  stats.forEach(([v, l], i) => {
    const x = M + i * (bw + 20);
    g.save(); g.shadowColor = "rgba(43,33,64,.14)"; g.shadowBlur = 28; g.shadowOffsetY = 10; g.fillStyle = "#fff"; rr(g, x, by, bw, bh, 30); g.fill(); g.restore();
    fit(v, 800, 68, HEAD, bw - 32); g.fillStyle = col.deep; g.fillText(v, x + bw / 2, by + 68);
    font(700, 27, BODY); g.fillStyle = MUTED;
    wrap(g, l, bw - 28).slice(0, 2).forEach((t, j) => g.fillText(t, x + bw / 2, by + 126 + j * 34));
  });
  let y = by + bh + 44;

  // ---- bölüm kartı: önce satırların yüksekliği toplanır, sonra zemin ve içerik çizilir
  const IW = W - 2 * M - 2 * PAD;                       // kart içi genişlik
  const card = (title, rows) => {
    const h = PAD + 64 + rows.reduce((s, r) => s + r.h, 0) + PAD - 8;
    g.save(); g.shadowColor = "rgba(43,33,64,.08)"; g.shadowBlur = 18; g.shadowOffsetY = 6; g.fillStyle = "#fff"; rr(g, M, y, W - 2 * M, h, 34); g.fill(); g.restore();
    g.textAlign = "start"; fit(title, 800, 42, HEAD, IW); g.fillStyle = INK; g.fillText(title, sx(M + PAD), y + PAD + 22);
    let yy = y + PAD + 64;
    rows.forEach(r => { r.draw(yy); yy += r.h; });
    y += h + 28;
  };
  const flow = (text, px = 34, color = INK, weight = 700) => {       // sarılan düz metin → satır listesi
    font(weight, px, BODY);
    return wrap(g, text, IW).map(t => ({ h: Math.round(px * 1.5), draw: (yy) => { font(weight, px, BODY); g.textAlign = "start"; g.fillStyle = color; g.fillText(t, sx(M + PAD), yy + px * .75); } }));
  };

  // ---- kim ne dedi: Takım Pembe | Takım Mavi
  if (K.tot) {
    const gap = 24, cw = (IW - gap) / 2, LIM = 60;
    const cols = [["girl", "🎀 " + S.r_team_pink, PINK, "#FFE3EE"], ["boy", "🎩 " + S.r_team_blue, BLUE, "#E2F2FF"]].map(([pick, label, color, soft]) => {
      const all = K.list.filter(v => v.pick === pick).map(v => v.name);
      return { label: label + "  ·  " + all.length, color, soft, win: (pick === "girl") === girl, names: all.length > LIM ? [...all.slice(0, LIM), "+" + (all.length - LIM)] : all };
    });
    const n = Math.max(cols[0].names.length, cols[1].names.length), lh = 50, th = 74 + n * lh + 22;
    card(S.r_teams, [{ h: th + 6, draw: (yy) => cols.forEach((t, i) => {
      const x0 = M + PAD + i * (cw + gap), x = rtl ? W - x0 - cw : x0;      // kutunun sol kenarı
      g.fillStyle = t.soft; g.globalAlpha = t.win ? 1 : .45; rr(g, x, yy, cw, th, 24); g.fill(); g.globalAlpha = 1;
      if (t.win) { g.strokeStyle = t.color; g.lineWidth = 4; rr(g, x + 2, yy + 2, cw - 4, th - 4, 22); g.stroke(); }
      g.textAlign = "start"; const tx = rtl ? x + cw - 22 : x + 22;
      fit(t.label + (t.win ? "  ✓" : ""), 800, 32, BODY, cw - 44); g.fillStyle = t.color; g.fillText(t.label + (t.win ? "  ✓" : ""), tx, yy + 40);
      t.names.forEach((nm, j) => { fit(nm, 700, 32, BODY, cw - 44, 22); g.fillStyle = INK; g.fillText(nm, tx, yy + 74 + j * lh + 22); });
    }) }]);
  }

  // ---- doğru bilenler
  card(fmt(S.r_right, K.right.length), K.right.length ? flow(K.right.map(v => v.name).join("  ·  ")) : flow(S.r_nobody, 32, MUTED));

  // ---- tahminler (doğum tarihi, kilo, baş harf)
  if (K.guesses.length) {
    card(S.r_guesses, K.guesses.map(v => ({ h: 96, draw: (yy) => {
      const nm = (v.parent ? "👑 " : "") + v.name + (v.parent && v.tag ? "  (" + v.tag + ")" : "");
      g.textAlign = "start"; fit(nm, 800, 33, BODY, IW - 70, 22); g.fillStyle = INK; g.fillText(nm, sx(M + PAD), yy + 24);
      const d = guessLine(v, c); fit(d, 700, 29, BODY, IW - 70, 20); g.fillStyle = MUTED; g.fillText(d, sx(M + PAD), yy + 64);
      if (v.pick) { g.textAlign = "end"; font(700, 40, BODY); g.fillText(v.pick === "girl" ? "🎀" : "🎩", sx(W - M - PAD), yy + 44); }
    } })));
  }

  // ---- isim önerileri
  if (K.names.length) card("💡 " + S.r_names, flow(K.names.map(v => v.nm + " (" + c.shortName(v.name) + ")").join("  ·  ")));

  // ---- mesajlar
  if (K.msgs.length) {
    const rows = []; let used = y, shown = 0;
    for (const w of K.msgs) {
      font(700, 31, BODY); const ls = wrap(g, w.msg, IW - 56).slice(0, 12), h = 28 + ls.length * 44 + 46 + 28, bgc = NOTE_COLS[shown % NOTE_COLS.length];
      if (used + h > MAX_H - 900) break;
      used += h + 16; shown++;
      rows.push({ h: h + 16, draw: (yy) => {
        g.fillStyle = bgc; rr(g, M + PAD, yy, IW, h, 22); g.fill();
        g.textAlign = "start"; font(700, 31, BODY); g.fillStyle = INK; ls.forEach((t, j) => g.fillText(t, sx(M + PAD + 28), yy + 28 + j * 44 + 20));
        fit("— " + w.name, 800, 27, BODY, IW - 56); g.fillStyle = MUTED; g.fillText("— " + w.name, sx(M + PAD + 28), yy + 28 + ls.length * 44 + 24);
      } });
    }
    if (shown < K.msgs.length) rows.push(...flow("+" + (K.msgs.length - shown), 30, MUTED));
    card("💌 " + S.w_title + "  (" + K.msgs.length + ")", rows);
  }

  // ---- alt bilgi (her dilde soldan sağa)
  g.direction = "ltr"; g.textAlign = "left"; font(800, 60, HEAD);
  const parts = [["Pink", PINK], ["Or", INK], ["Blue", BLUE]], tw = parts.reduce((s, [t]) => s + g.measureText(t).width, 0);
  let x = W / 2 - tw / 2; y += 34;
  parts.forEach(([t, cl]) => { g.fillStyle = cl; g.fillText(t, x, y); x += g.measureText(t).width; });
  g.textAlign = "center"; font(700, 32, BODY); g.fillStyle = MUTED; g.fillText(SITE_URL, W / 2, y + 58);
  return y + 58 + 60;
}

// Uzun hatıra görseli (1080 px genişlik, içerik kadar yükseklik)
export async function keepsakeCanvas(K, c) {
  try { await Promise.all(['800 100px "Baloo 2"', "800 40px Nunito", "700 40px Nunito"].map(f => document.fonts.load(f))); } catch (e) {}
  const dry = document.createElement("canvas"); dry.width = W; dry.height = 8;
  const h = Math.min(MAX_H, Math.ceil(paint(dry.getContext("2d"), K, c)));
  const cv = document.createElement("canvas"); cv.width = W; cv.height = h;
  paint(cv.getContext("2d"), K, c);
  return cv;
}

// Yazdırılabilir hatıra sayfası ("PDF olarak kaydet")
export function keepsakeHtml(K, c) {
  const { S, fmt, esc } = c, girl = K.girl, champ = K.scores[0];
  const title = (c.parents ? c.parents + " · " : "") + fmt(S.lobby_title, c.baby);
  const team = (pick) => K.list.filter(v => v.pick === pick).map(v => esc(v.name)).join(", ") || "–";
  const seen = new Set(K.guesses.map(v => v.uid));
  const all = [...K.guesses, ...K.list.filter(v => !seen.has(v.uid))];
  const rows = all.map(v => `<tr class="${v.parent ? "p" : ""}"><td>${v.parent ? "👑 " : ""}${esc(v.name)}</td><td>${v.pick ? (v.pick === "girl" ? "🎀 " + S.girl : "🎩 " + S.boy) : "–"}</td><td>${v.birth ? esc(c.shortDate(v.birth)) : "–"}</td><td>${v.weight ? v.weight + " g" : "–"}</td><td>${esc(v.letter || "–")}</td></tr>`).join("");
  const h2 = 'style="font:800 20px \'Baloo 2\',system-ui;margin:24px 0 8px"';
  return `<!doctype html><html lang="${c.lang}" dir="${c.dir}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>${esc(title)}</title>
  <link href="https://fonts.googleapis.com/css2?family=Baloo+2:wght@800&family=Nunito:wght@600;800&display=swap&subset=latin-ext" rel="stylesheet">
  <style>body{font-family:Nunito,system-ui,sans-serif;color:#2B2140;margin:32px}h1{font:800 30px/1.1 "Baloo 2",system-ui;margin:0}
  .r{display:inline-block;margin:10px 0 6px;padding:6px 14px;border-radius:999px;background:${girl ? "#FFE3EE" : "#E2F2FF"};color:${girl ? "#C2185B" : "#1565C0"};font-weight:800}
  .s{margin:0 0 6px;font-weight:800}.t{display:grid;grid-template-columns:1fr 1fr;gap:12px}.t div{padding:10px 14px;border-radius:12px}.t b{display:block;margin-bottom:4px}
  table{width:100%;border-collapse:collapse;font-size:14px}th{text-align:start;font-size:12px;text-transform:uppercase;color:#6E6380;border-bottom:2px solid #EADFD0;padding:8px 6px}
  td{padding:9px 6px;border-bottom:1px solid #F1E8DA}tr.p td{background:#FFF7DD;font-weight:800}.m{margin:0 0 10px;padding:10px 14px;border-radius:12px;background:#FFF8EE;break-inside:avoid}
  .f{margin-top:22px;font-size:12px;color:#6E6380}@media print{body{margin:14mm}button{display:none}}</style></head><body>
  <h1>${esc(title)}</h1><div class="r">${girl ? S.girl_big : S.boy_big} · ${esc(c.date)}</div>
  <p class="s">${esc(c.pctFmt(K.pct))} · ${esc(fmt(S.r_right_short, K.right.length, K.tot))} · ${K.joined} ${esc(S.r_joined)}${champ ? " · 🏆 " + esc(champ.name) + " " + champ.score : ""}</p>
  ${K.tot ? `<h2 ${h2}>${esc(S.r_teams)}</h2><div class="t"><div style="background:#FFE3EE"><b>🎀 ${esc(S.r_team_pink)} · ${K.nG}</b>${team("girl")}</div><div style="background:#E2F2FF"><b>🎩 ${esc(S.r_team_blue)} · ${K.nB}</b>${team("boy")}</div></div>` : ""}
  <h2 ${h2}>${esc(fmt(S.r_right, K.right.length))}</h2><p style="margin:0">${K.right.length ? K.right.map(v => esc(v.name)).join(", ") : esc(S.r_nobody)}</p>
  ${rows ? `<h2 ${h2}>${esc(S.r_guesses)}</h2><table><thead><tr><th>${S.pdf_name}</th><th>${S.pdf_pick}</th><th>${S.v_birth}</th><th>${S.v_weight}</th><th>${S.v_letter}</th></tr></thead><tbody>${rows}</tbody></table>` : ""}
  ${K.names.length ? `<h2 ${h2}>💡 ${esc(S.r_names)}</h2><p style="margin:0">` + K.names.map(v => `<b>${esc(v.nm)}</b> (${esc(v.name)})`).join(" · ") + `</p>` : ""}
  ${K.msgs.length ? `<h2 ${h2}>💌 ${esc(S.w_title)}</h2>` + K.msgs.map(w => `<p class="m"><b>${esc(w.name)}</b><br>${esc(w.msg)}</p>`).join("") : ""}
  <p class="f">PinkOrBlue · ${SITE_URL}</p>
  <button onclick="print()" style="margin-top:16px;padding:12px 18px;border-radius:12px;border:0;background:#F2B93B;font-weight:800">📄 ${esc(S.mem_pdf)}</button>
  <script>window.onload=function(){setTimeout(function(){print()},400)}<\/script></body></html>`;
}
