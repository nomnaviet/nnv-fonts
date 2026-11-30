// NNV fonts glyph review. Static: the fonts and character lists come from this repository, votes
// from its GitHub issues (each "Send this page" opens one with a ```nnv-review JSON block).
"use strict";

const REPO = "nomnaviet/nnv-fonts";
const PAGE = 100;
const PASS = 3; // approvals, with no fix request, for "passed by reviewers"
const $ = (s) => document.querySelector(s);

const BLOCKS = [
  ["cjk", "CJK", 0x4e00, 0x9fff], ["a", "Ext A", 0x3400, 0x4dbf], ["b", "Ext B", 0x20000, 0x2a6df],
  ["c", "Ext C", 0x2a700, 0x2b73f], ["d", "Ext D", 0x2b740, 0x2b81f], ["e", "Ext E", 0x2b820, 0x2ceaf],
  ["f", "Ext F", 0x2ceb0, 0x2ebef], ["i", "Ext I", 0x2ebf0, 0x2ee5f], ["g", "Ext G", 0x30000, 0x3134f],
  ["h", "Ext H", 0x31350, 0x323af], ["j", "Ext J", 0x323b0, 0x3347f],
  ["compat", "Compatibility", 0xf900, 0xfaff], ["compat2", "Compatibility Sup.", 0x2f800, 0x2fa1f],
  ["pua", "Private Use", 0xe000, 0xf8ff], ["pua2", "Private Use (planes 15–16)", 0xf0000, 0x10ffff],
];
const blockOf = (cp) => (BLOCKS.find((b) => cp >= b[2] && cp <= b[3]) || ["other"])[0];
const CHIPS = ["missing", "extra", "part", "collide", "weight", "size"];

const T = {
  en: {
    title: "Glyph review", subtitle: "Machine-drawn Nôm characters in six calligraphy styles. Mark the ones that look wrong.",
    how: "How it works", repo: "GitHub", filters: "Filters", show: "Show", use: "Use", kind: "Kind", block: "Unicode", sort: "Sort",
    st_all: "All glyphs", st_todo: "Not reviewed yet", st_fix: "Asked to fix", st_passed: "Passed by reviewers",
    st_checked: "Checked by Nôm Na Việt", st_mine: "Reviewed by me",
    pop_all: "Any", pop_500: "Top 500", pop_2000: "Top 2,000", pop_used: "In the texts", pop_unused: "Dictionary only",
    k_all: "Hán and Nôm", k_n: "Nôm", k_h: "Hán", k_b: "Both", b_all: "All blocks",
    so_pop: "Most used first", so_fix: "Most fix requests", so_cp: "Code point",
    search: "Find 𡗶 or U+215F6", ref: "NomNaTong beside", size: "Size", empty: "No glyphs match these filters.",
    clear: "Clear marks", submit: "Send this page", whatwrong: "What looks wrong?", note: "Optional: which part, e.g. 心 is missing a dot",
    unmark: "Looks fine", done: "Done", gotit: "Got it",
    h1: "Pick a style. Each page shows 100 glyphs, the most used characters first, with NomNaTong (a print font) small in the corner for the correct shape.",
    h2: "Tap a glyph that looks wrong (a missing or extra stroke, a wrong part, parts colliding) and say what is wrong. Leave the good ones alone.",
    h3: "Send the page. It opens a GitHub issue with your marks; everything you did not mark counts as looks right. You need a GitHub account.",
    h4: "Each person counts once per glyph. Glyphs with fix requests are redrawn first; a redrawn glyph starts over with no votes.",
    chip_missing: "Missing stroke", chip_extra: "Extra stroke", chip_part: "Wrong part", chip_collide: "Parts collide",
    chip_weight: "Too bold / thin", chip_size: "Size or position",
    glyphs: "glyphs", reviewed: "reviewed by someone", tofix: "asked to fix", passed: "passed", checked: "checked by Nôm Na Việt",
    people: "reviewers", loadingFont: "Loading {name} ({mb} MB)…", loadingVotes: "Loading votes…",
    barNone: "Tap the glyphs that look wrong, then send the page.",
    bar: "This page: <b>{fix}</b> to fix, <b>{ok}</b> look right.", sent: "You sent this page.",
    page: "Page", of: "of", uses: "{n} uses in the texts", nouse: "Not in the texts (dictionary only)",
    k_word: { h: "Hán", n: "Nôm", b: "Hán and Nôm", "-": "" },
    openNNV: "Open on nomnaviet.com", ref_label: "NomNaTong (reference)", nnv_label: "{name} (to review)",
    notesTitle: "What reviewers said", noNotes: "No fix requests yet.",
    votesFail: "Could not load votes from GitHub (rate limit?). Counts show 0 for now.",
    confirmSend: "Open GitHub to send this page? You can check the issue before submitting it.",
    loadFail: "Could not load this style. Check your connection.", retry: "Retry",
    tooLong: "The notes on this page are too long for one GitHub issue. Shorten some of them, or send part of the page.",
    didSend: "Did you submit the issue on GitHub?", sentYes: "Yes, it is sent", sentNo: "Not yet",
  },
  vi: {
    title: "Rà soát nét chữ", subtitle: "Chữ Nôm do máy vẽ theo sáu kiểu thư pháp. Hãy đánh dấu những chữ trông sai.",
    how: "Cách làm", repo: "GitHub", filters: "Bộ lọc", show: "Hiện", use: "Mức dùng", kind: "Loại", block: "Unicode", sort: "Xếp",
    st_all: "Tất cả", st_todo: "Chưa ai xem", st_fix: "Cần sửa", st_passed: "Đã được duyệt",
    st_checked: "Nôm Na Việt đã xem", st_mine: "Tôi đã xem",
    pop_all: "Tất cả", pop_500: "500 chữ đầu", pop_2000: "2.000 chữ đầu", pop_used: "Có trong văn bản", pop_unused: "Chỉ có trong từ điển",
    k_all: "Hán và Nôm", k_n: "Nôm", k_h: "Hán", k_b: "Cả hai", b_all: "Mọi khối",
    so_pop: "Dùng nhiều trước", so_fix: "Nhiều yêu cầu sửa", so_cp: "Mã Unicode",
    search: "Tìm 𡗶 hoặc U+215F6", ref: "Hiện NomNaTong", size: "Cỡ", empty: "Không có chữ nào khớp bộ lọc.",
    clear: "Xoá đánh dấu", submit: "Gửi trang này", whatwrong: "Sai ở đâu?", note: "Không bắt buộc: phần nào, ví dụ 心 thiếu một chấm",
    unmark: "Chữ này đúng", done: "Xong", gotit: "Đã hiểu",
    h1: "Chọn một kiểu chữ. Mỗi trang có 100 chữ, chữ dùng nhiều nhất đứng trước, góc mỗi ô có chữ NomNaTong (chữ in) để so nét đúng.",
    h2: "Bấm vào chữ trông sai (thiếu nét, thừa nét, sai bộ phận, các phần chồng lên nhau) và ghi sai ở đâu. Chữ đúng thì để nguyên.",
    h3: "Gửi trang. Trang sẽ mở một issue trên GitHub có các chữ bạn đánh dấu; chữ không đánh dấu được tính là đúng. Cần có tài khoản GitHub.",
    h4: "Mỗi người chỉ được tính một lần cho mỗi chữ. Chữ có yêu cầu sửa được vẽ lại trước; chữ vẽ lại được tính lại từ đầu.",
    chip_missing: "Thiếu nét", chip_extra: "Thừa nét", chip_part: "Sai bộ phận", chip_collide: "Các phần chồng nhau",
    chip_weight: "Quá đậm / mảnh", chip_size: "Cỡ hoặc vị trí",
    glyphs: "chữ", reviewed: "đã có người xem", tofix: "cần sửa", passed: "đã duyệt", checked: "Nôm Na Việt đã xem",
    people: "người góp ý", loadingFont: "Đang tải {name} ({mb} MB)…", loadingVotes: "Đang tải phiếu…",
    barNone: "Bấm vào các chữ trông sai, rồi gửi trang.",
    bar: "Trang này: <b>{fix}</b> cần sửa, <b>{ok}</b> đúng.", sent: "Bạn đã gửi trang này.",
    page: "Trang", of: "/", uses: "{n} lần trong văn bản", nouse: "Không có trong văn bản (chỉ có trong từ điển)",
    k_word: { h: "Hán", n: "Nôm", b: "Hán và Nôm", "-": "" },
    openNNV: "Xem trên nomnaviet.com", ref_label: "NomNaTong (để so)", nnv_label: "{name} (cần xem)",
    notesTitle: "Góp ý của người xem", noNotes: "Chưa có yêu cầu sửa.",
    votesFail: "Không tải được phiếu từ GitHub (có thể do giới hạn truy cập). Tạm hiện 0.",
    confirmSend: "Mở GitHub để gửi trang này? Bạn có thể xem lại issue trước khi gửi.",
    loadFail: "Không tải được kiểu chữ này. Hãy kiểm tra kết nối mạng.", retry: "Thử lại",
    tooLong: "Ghi chú trên trang này quá dài cho một issue GitHub. Hãy rút gọn bớt.",
    didSend: "Bạn đã gửi issue trên GitHub chưa?", sentYes: "Đã gửi", sentNo: "Chưa",
  },
};

const S = {
  lang: localStorage.getItem("nnvr-lang") || (navigator.language.startsWith("vi") ? "vi" : "en"),
  meta: null, style: null, data: {}, votes: {}, checked: {}, list: [], page: 0,
  marks: {}, // char -> note, this page's draft
  open: null, // char whose popover is open
};
const t = (k, vars = {}) => (T[S.lang][k] ?? T.en[k] ?? k).toString().replace(/\{(\w+)\}/g, (_, v) => vars[v] ?? "");
const fmt = (n) => n.toLocaleString(S.lang === "vi" ? "vi-VN" : "en-US");
const hex = (c) => "U+" + c.codePointAt(0).toString(16).toUpperCase().padStart(4, "0");
const relNum = (r) => parseFloat(String(r).replace(/^v/, "")) || 0;
const store = {
  get: (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } },
  set: (k, v) => localStorage.setItem(k, JSON.stringify(v)),
};
const mineKey = () => `nnvr-mine-${S.style.id}`;   // {char: "ok"|"fix"} what I sent
const draftKey = () => `nnvr-draft-${S.style.id}`; // {char: note} not sent yet

// ---------- loading ----------
async function init() {
  applyLang();
  S.meta = await (await fetch("data/styles.json")).json();
  try { S.changed = await (await fetch("data/changed.json")).json(); } catch { S.changed = {}; }
  renderStyleCards();
  const want = new URLSearchParams(location.hash.slice(1)).get("style") || localStorage.getItem("nnvr-style") || S.meta.styles[0].id;
  await pickStyle(S.meta.styles.find((s) => s.id === want) ? want : S.meta.styles[0].id);
  loadVotes();
  if (!localStorage.getItem("nnvr-helped")) { $("#help").showModal(); localStorage.setItem("nnvr-helped", "1"); }
}

async function fontFace(style, ticket) {
  // Load each font file with progress, so a 16 MB Ext font shows how far it is, and never render a
  // glyph before its font is in: a fallback shape would be reviewed as if it were the NNV glyph.
  for (const [i, file] of style.files.entries()) {
    const fam = `NNVR ${style.id} ${i}`;
    if ([...document.fonts].some((f) => f.family === fam && f.status === "loaded")) continue;
    const res = await fetch(`../fonts/${file}`);
    if (!res.ok) throw new Error(`${file}: ${res.status}`);
    const total = +res.headers.get("content-length") || 0;
    const reader = res.body.getReader();
    const parts = [];
    let got = 0;
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      parts.push(value); got += value.length;
      if (ticket === S.ticket) $("#loading-text").textContent = t("loadingFont", { name: style.families[i], mb: (total ? `${(got / 1e6).toFixed(1)} / ${(total / 1e6).toFixed(1)}` : (got / 1e6).toFixed(1)) });
    }
    const buf = await new Blob(parts).arrayBuffer();
    const face = new FontFace(fam, buf);
    await face.load();
    document.fonts.add(face);
  }
}
// Single quotes: the stack goes into style="…" attributes, where a double quote ends the attribute
// and the glyph silently falls back to a system font.
const stack = (style) => style.files.map((_, i) => `'NNVR ${style.id} ${i}'`).join(", ");

async function pickStyle(id) {
  // A slow style (Lệnh thư's 16 MB Ext) may still be loading when another is picked: only the
  // latest pick may render, and only once its own font is in.
  const ticket = (S.ticket = (S.ticket || 0) + 1);
  const style = S.meta.styles.find((s) => s.id === id);
  closePop(false);
  S.loading = true;
  localStorage.setItem("nnvr-style", id);
  history.replaceState(null, "", `#style=${id}`);
  document.querySelectorAll(".style-card").forEach((b) => b.setAttribute("aria-pressed", b.dataset.id === id));
  $("#grid").innerHTML = ""; $("#pager").innerHTML = ""; $("#loading").hidden = false;
  $("#loading-text").textContent = t("loadingFont", { name: style.families[0], mb: "…" });
  try {
    if (!S.data[id]) {
      const get = async (u) => { const r = await fetch(u); if (!r.ok) throw new Error(`${u}: ${r.status}`); return r; };
      const d = await (await get(`data/chars-${id}.json`)).json();
      const checked = new Set(Array.from(await (await get(`data/checked-${id}.txt`)).text()));
      const chars = Array.from(d.c);
      S.data[id] = chars.map((c, i) => ({ c, n: d.n[i], k: d.t[i], rank: i, blk: blockOf(c.codePointAt(0)) }));
      S.checked[id] = checked;
    }
    await fontFace(style, ticket);
  } catch (e) {
    if (ticket !== S.ticket) return;
    $("#loading").querySelector(".spin").hidden = true;
    $("#loading-text").innerHTML = `${t("loadFail")} <button class="ghost" id="retry">${t("retry")}</button>`;
    $("#retry").onclick = () => { $("#loading").querySelector(".spin").hidden = false; pickStyle(id); };
    return;
  }
  if (ticket !== S.ticket) return;
  S.style = style;
  S.loading = false;
  $("#loading").hidden = true;
  $("#loading").querySelector(".spin").hidden = false;
  S.marks = store.get(draftKey(), {});
  fillBlocks();
  S.page = 0;
  apply();
}

// ---------- votes from GitHub issues ----------
async function loadVotes() {
  // data/votes.json (refreshed when the issues are imported) holds every vote up to its "through"
  // date; only issues opened since then are fetched, so the API's page limit is never reached.
  let base = { through: null, issues: [] };
  try { const r = await fetch("data/votes.json"); if (r.ok) base = await r.json(); } catch {}
  const cacheKey = "nnvr-issues";
  let issues = null;
  try {
    const c = JSON.parse(sessionStorage.getItem(cacheKey));
    if (c && Date.now() - c.at < 10 * 60 * 1000) issues = c.issues;
  } catch {}
  if (!issues) {
    issues = [];
    try {
      const since = base.through ? `&since=${encodeURIComponent(base.through)}` : "";
      let complete = false;
      for (let p = 1; p <= 50; p++) {
        const r = await fetch(`https://api.github.com/repos/${REPO}/issues?state=all&per_page=100&page=${p}${since}`, { headers: { Accept: "application/vnd.github+json" } });
        if (!r.ok) throw new Error(r.status);
        const batch = await r.json();
        for (const i of batch) {
          if (!i.body || !i.body.includes("```nnv-review")) continue;
          if (base.through && i.created_at <= base.through) continue; // already in votes.json
          if ((i.labels || []).some((l) => ["invalid", "spam"].includes(l.name))) continue;
          issues.push({ user: i.user.login, at: i.created_at, body: i.body });
        }
        if (batch.length < 100) { complete = true; break; }
      }
      if (!complete) throw new Error("too many issues since votes.json");
      sessionStorage.setItem(cacheKey, JSON.stringify({ at: Date.now(), issues }));
    } catch (e) {
      // A page of issues missing would show its votes as never cast: show none rather than some.
      issues = [];
      S.votesFailed = true;
    }
  }
  tally([...(base.issues || []), ...issues]);
  apply(false);
}

function tally(issues) {
  // Latest verdict per person per glyph; a vote from before the glyph was last redrawn is dropped.
  const latest = {};
  for (const is of issues.sort((a, b) => a.at.localeCompare(b.at))) {
    const m = is.body.match(/```nnv-review\s*([\s\S]*?)```/);
    if (!m) continue;
    let v;
    try { v = JSON.parse(m[1]); } catch { continue; }
    // Anyone can open an issue: count only a block of the shape the page sends.
    if (!v || typeof v !== "object" || typeof v.style !== "string" || !S.meta.styles.some((x) => x.id === v.style)) continue;
    if (typeof v.ok !== "string" && v.ok != null) continue;
    if (v.fix != null && (typeof v.fix !== "object" || Array.isArray(v.fix))) continue;
    const put = (c, verdict, note) => {
      const redrawn = S.changed?.[v.style]?.[c];
      if (redrawn && relNum(v.release) < relNum(redrawn)) return;
      ((latest[v.style] ??= {})[c] ??= {})[is.user] = { verdict, note };
    };
    for (const c of Array.from(v.ok || "").slice(0, 1000)) put(c, "ok", "");
    for (const [c, note] of Object.entries(v.fix || {})) if (Array.from(c).length === 1) put(c, "fix", typeof note === "string" ? note.slice(0, 500) : "");
  }
  S.votes = {};
  for (const [style, chars] of Object.entries(latest)) {
    const out = (S.votes[style] = {});
    for (const [c, users] of Object.entries(chars)) {
      const ok = [], fix = [];
      for (const [u, x] of Object.entries(users)) (x.verdict === "ok" ? ok : fix).push({ u, note: x.note });
      out[c] = { ok, fix };
    }
  }
}
const votesOf = (c) => S.votes[S.style.id]?.[c] || { ok: [], fix: [] };

// ---------- filtering ----------
function fillBlocks() {
  const seen = new Map();
  for (const g of S.data[S.style.id]) seen.set(g.blk, (seen.get(g.blk) || 0) + 1);
  const sel = $("#f-block");
  const keep = sel.value;
  sel.innerHTML = `<option value="all">${t("b_all")}</option>` + BLOCKS.filter((b) => seen.has(b[0]))
    .map((b) => `<option value="${b[0]}">${b[1]} (${fmt(seen.get(b[0]))})</option>`).join("")
    + (seen.has("other") ? `<option value="other">Other (${fmt(seen.get("other"))})</option>` : "");
  sel.value = [...sel.options].some((o) => o.value === keep) ? keep : "all";
}

function apply(resetPage = true) {
  if (S.loading || !S.style || !S.data[S.style.id]) return;
  const st = $("#f-state").value, pop = $("#f-pop").value, kind = $("#f-kind").value, blk = $("#f-block").value, sort = $("#f-sort").value;
  const mine = store.get(mineKey(), {});
  const chk = S.checked[S.style.id];
  const q = $("#search").value.trim();
  let want = null;
  if (q) {
    const u = q.match(/^u\+?([0-9a-f]{4,6})$/i);
    const cp = u ? parseInt(u[1], 16) : -1;
    want = new Set(u ? (cp <= 0x10ffff ? [String.fromCodePoint(cp)] : []) : Array.from(q));
  }
  let list = S.data[S.style.id].filter((g) => {
    if (want && !want.has(g.c)) return false;
    if (kind !== "all" && g.k !== kind) return false;
    if (blk !== "all" && g.blk !== blk) return false;
    if (pop === "500" && g.rank >= 500) return false;
    if (pop === "2000" && g.rank >= 2000) return false;
    if (pop === "used" && !g.n) return false;
    if (pop === "unused" && g.n) return false;
    const v = votesOf(g.c);
    if (st === "todo" && (v.ok.length || v.fix.length || chk.has(g.c))) return false;
    if (st === "fix" && !v.fix.length) return false;
    if (st === "passed" && !(v.ok.length >= PASS && !v.fix.length)) return false;
    if (st === "checked" && !chk.has(g.c)) return false;
    if (st === "mine" && !mine[g.c]) return false;
    return true;
  });
  if (sort === "fix") list = list.slice().sort((a, b) => votesOf(b.c).fix.length - votesOf(a.c).fix.length || a.rank - b.rank);
  else if (sort === "cp") list = list.slice().sort((a, b) => a.c.codePointAt(0) - b.c.codePointAt(0));
  S.list = list;
  if (resetPage) S.page = 0;
  S.page = Math.min(S.page, Math.max(0, Math.ceil(list.length / PAGE) - 1));
  render();
}

// ---------- rendering ----------
function renderStyleCards() {
  $("#styles").innerHTML = S.meta.styles.map((s) => `
    <button class="style-card" data-id="${s.id}" aria-pressed="false">
      <span class="sample" style="font-family:'NNVR Ref'">喃</span>
      <span class="name">${S.lang === "vi" ? s.vi : s.en}</span>
      <span class="meta">${fmt(s.count)} ${t("glyphs")}</span>
      <span class="mini" data-mini="${s.id}"></span>
    </button>`).join("");
  document.querySelectorAll(".style-card").forEach((b) => b.addEventListener("click", () => pickStyle(b.dataset.id)));
}

function renderProgress() {
  const all = S.data[S.style.id];
  let seen = 0, fix = 0, passed = 0;
  const people = new Set();
  const chk = S.checked[S.style.id];
  for (const g of all) {
    const v = votesOf(g.c);
    if (v.ok.length || v.fix.length || chk.has(g.c)) seen++;
    if (v.fix.length) fix++;
    if (v.ok.length >= PASS && !v.fix.length) passed++;
    v.ok.forEach((x) => people.add(x.u)); v.fix.forEach((x) => people.add(x.u));
  }
  const pct = (n) => (100 * n / all.length).toFixed(2) + "%";
  $("#progress").innerHTML = `
    <span><b>${fmt(all.length)}</b> ${t("glyphs")}</span>
    <span><span class="dot c-ok"></span><b>${fmt(seen)}</b> ${t("reviewed")}</span>
    <span><span class="dot c-fix"></span><b>${fmt(fix)}</b> ${t("tofix")}</span>
    <span><span class="dot c-check"></span><b>${fmt(chk.size)}</b> ${t("checked")}</span>
    <span><b>${fmt(people.size)}</b> ${t("people")}</span>
    ${S.votesFailed ? `<span class="warn">${t("votesFail")}</span>` : ""}
    <span class="bar-big" title="${pct(seen)}"><i class="c-check" style="width:${pct(chk.size)}"></i><i class="c-ok" style="width:${pct(Math.max(0, seen - chk.size - fix))}"></i><i class="c-fix" style="width:${pct(fix)}"></i></span>`;
  const mini = document.querySelector(`[data-mini="${S.style.id}"]`);
  if (mini) mini.innerHTML = `<i class="c-check" style="width:${pct(chk.size)}"></i><i class="c-ok" style="width:${pct(Math.max(0, seen - chk.size - fix))}"></i><i class="c-fix" style="width:${pct(fix)}"></i>`;
  document.querySelectorAll(".style-card .sample").forEach((el) => {
    const id = el.parentElement.dataset.id;
    if ([...document.fonts].some((f) => f.family === `NNVR ${id} 0` && f.status === "loaded")) {
      el.style.fontFamily = stack(S.meta.styles.find((s) => s.id === id));
      el.textContent = S.data[id]?.[0]?.c || "喃";
    }
  });
}

function render() {
  renderProgress();
  const mine = store.get(mineKey(), {});
  const chk = S.checked[S.style.id];
  const page = S.list.slice(S.page * PAGE, (S.page + 1) * PAGE);
  $("#empty").hidden = page.length > 0;
  const fam = stack(S.style);
  $("#grid").innerHTML = page.map((g) => {
    const v = votesOf(g.c);
    const cls = ["tile", S.marks[g.c] !== undefined ? "marked" : "", mine[g.c] === "ok" ? "mine-ok" : mine[g.c] === "fix" ? "mine-fix" : ""].join(" ");
    return `<div class="${cls}" role="gridcell" tabindex="0" data-c="${g.c}" aria-label="${hex(g.c)}">
      <span class="r" aria-hidden="true">${g.c}</span><span class="cp">${hex(g.c).slice(2)}</span>
      <span class="g" style="font-family:${fam}">${g.c}</span>
      <span class="votes">${v.ok.length ? `<span class="ok">✓${v.ok.length}</span>` : ""}${v.fix.length ? `<span class="fx">✗${v.fix.length}</span>` : ""}${chk.has(g.c) ? `<span class="chk" title="${t("checked")}">✓</span>` : ""}</span>
      <button class="info" data-info="${g.c}" aria-label="Details">ⓘ</button>
    </div>`;
  }).join("");
  renderPager();
  renderBar();
}

function renderPager() {
  const n = Math.ceil(S.list.length / PAGE);
  if (n <= 1) { $("#pager").innerHTML = ""; return; }
  const mine = store.get(mineKey(), {});
  const done = (p) => S.list.slice(p * PAGE, (p + 1) * PAGE).every((g) => mine[g.c]);
  const show = new Set([0, n - 1, S.page - 2, S.page - 1, S.page, S.page + 1, S.page + 2].filter((p) => p >= 0 && p < n));
  let html = `<button data-p="${S.page - 1}" ${S.page === 0 ? "disabled" : ""}>‹</button>`, last = -1;
  for (const p of [...show].sort((a, b) => a - b)) {
    if (p - last > 1) html += "<span>…</span>";
    html += `<button data-p="${p}" class="${done(p) ? "done" : ""}" ${p === S.page ? 'aria-current="page"' : ""}>${p + 1}</button>`;
    last = p;
  }
  html += `<button data-p="${S.page + 1}" ${S.page >= n - 1 ? "disabled" : ""}>›</button>`;
  $("#pager").innerHTML = html;
}

function pageChars() { return S.list.slice(S.page * PAGE, (S.page + 1) * PAGE).map((g) => g.c); }

function renderBar() {
  if (S.pending) {
    $("#bar-text").innerHTML = `${t("didSend")} <button class="primary" id="sent-yes">${t("sentYes")}</button> <button class="ghost" id="sent-no">${t("sentNo")}</button>`;
    $("#sent-yes").onclick = () => confirmSent(true);
    $("#sent-no").onclick = () => confirmSent(false);
    $("#submit").disabled = true; $("#clear").disabled = true;
    return;
  }
  const chars = pageChars();
  const fix = chars.filter((c) => S.marks[c] !== undefined).length;
  const mine = store.get(mineKey(), {});
  const sent = chars.length && chars.every((c) => mine[c]);
  $("#bar-text").innerHTML = sent && !fix ? t("sent") : fix ? t("bar", { fix, ok: chars.length - fix }) : t("barNone");
  $("#submit").disabled = !chars.length;
  $("#clear").disabled = !fix;
}

// ---------- marking ----------
function openPop(c, tile) {
  S.open = c;
  if (S.marks[c] === undefined) S.marks[c] = "";
  store.set(draftKey(), S.marks);
  tile.classList.add("marked");
  const note = S.marks[c];
  $("#chips").innerHTML = CHIPS.map((k) => `<button data-chip="${k}" aria-pressed="${note.includes(t("chip_" + k))}">${t("chip_" + k)}</button>`).join("");
  $("#note").value = note.split(" · ").filter((p) => !CHIPS.some((k) => p === t("chip_" + k))).join(" · ");
  const pop = $("#pop");
  pop.hidden = false;
  const r = tile.getBoundingClientRect();
  const left = Math.min(window.innerWidth - 312, Math.max(8, r.left));
  const top = r.bottom + 8 + 260 > window.innerHeight ? Math.max(8, r.top - 8 - pop.offsetHeight) : r.bottom + 8;
  pop.style.left = left + "px"; pop.style.top = top + "px";
  $("#note").focus({ preventScroll: true });
  renderBar();
}
function closePop(save = true) {
  if (!S.open) return;
  if (save) {
    const chips = [...document.querySelectorAll("#chips [aria-pressed=true]")].map((b) => b.textContent);
    const text = $("#note").value.trim();
    S.marks[S.open] = [...chips, ...(text ? [text] : [])].join(" · ").slice(0, 200);
  }
  store.set(draftKey(), S.marks);
  $("#pop").hidden = true;
  const tile = document.querySelector(`.tile[data-c="${S.open}"]`);
  S.open = null;
  tile?.focus({ preventScroll: true });
  renderBar();
}
function unmark() {
  const c = S.open;
  delete S.marks[c];
  S.open = null;
  store.set(draftKey(), S.marks);
  $("#pop").hidden = true;
  document.querySelector(`.tile[data-c="${c}"]`)?.classList.remove("marked");
  renderBar();
}

// ---------- details ----------
function openDrawer(c) {
  const g = S.data[S.style.id].find((x) => x.c === c);
  const v = votesOf(c);
  const name = S.lang === "vi" ? S.style.vi : S.style.en;
  const kinds = T[S.lang].k_word[g.k];
  $("#drawer-body").innerHTML = `
    <h3>${c} <span style="color:var(--muted);font-weight:400">${hex(c)}</span></h3>
    <p class="facts">${g.n ? t("uses", { n: fmt(g.n) }) : t("nouse")}${kinds ? " · " + kinds : ""} · ${(BLOCKS.find((b) => b[0] === g.blk) || [0, "Other"])[1]}</p>
    <div class="pair">
      <div><span class="big" style="font-family:${stack(S.style)}">${c}</span><small>${t("nnv_label", { name })}</small></div>
      <div><span class="big" style="font-family:'NNVR Ref'">${c}</span><small>${t("ref_label")}</small></div>
    </div>
    <div class="tally"><span style="color:var(--ok)">✓ ${v.ok.length}</span><span style="color:var(--fix)">✗ ${v.fix.length}</span>${S.checked[S.style.id].has(c) ? `<span style="color:var(--check)">✓ ${t("checked")}</span>` : ""}</div>
    <h4>${t("notesTitle")}</h4>
    ${v.fix.length ? `<ul class="notes">${v.fix.map((x) => `<li>${esc(x.note) || "—"}<div class="who">@${esc(x.u)}</div></li>`).join("")}</ul>` : `<p class="facts">${t("noNotes")}</p>`}
    <p><a href="https://nomnaviet.com/character/${encodeURIComponent(c)}" target="_blank" rel="noopener">${t("openNNV")} ↗</a></p>`;
  $("#drawer").hidden = false;
  $("#drawer-close").focus();
}
const esc = (s) => String(s).replace(/[&<>"]/g, (ch) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[ch]));

// ---------- sending ----------
function send() {
  closePop();
  const chars = pageChars();
  if (!chars.length) return;
  const fix = {}, ok = [];
  for (const c of chars) (S.marks[c] !== undefined ? (fix[c] = S.marks[c]) : ok.push(c));
  const name = S.lang === "vi" ? S.style.vi : S.style.en;
  const block = { v: 1, style: S.style.id, release: S.meta.release, ok: ok.join(""), fix };
  const lines = Object.entries(fix).map(([c, n]) => `- ${c} ${hex(c)}${n ? ": " + n : ""}`);
  const body = [
    `Style: **${name}** (${S.style.files.join(", ")}), release ${S.meta.release}`,
    "",
    Object.keys(fix).length ? `**To fix (${Object.keys(fix).length})**` : "**Nothing to fix on this page.**",
    ...lines,
    "",
    `Looks right (${ok.length}): ${ok.join("")}`,
    "",
    "<!-- Sent from the review page. Please keep the block below: it is how the votes are counted. -->",
    "```nnv-review",
    JSON.stringify(block),
    "```",
  ].join("\n");
  const title = `Glyph review: ${S.style.en}, ${chars.length} glyphs, ${Object.keys(fix).length} to fix`;
  const url = `https://github.com/${REPO}/issues/new?template=glyph-review.md&labels=glyph-review&title=${encodeURIComponent(title)}&body=${encodeURIComponent(body)}`;
  if (url.length > 7800) { alert(t("tooLong")); return; } // GitHub and browsers refuse longer links
  if (!confirm(t("confirmSend"))) return;
  window.open(url, "_blank", "noopener");
  // Keep the marks until the person says the issue went in: they may close the form unsent.
  S.pending = { style: S.style.id, chars, fix };
  renderBar();
}

function confirmSent(yes) {
  const p = S.pending;
  S.pending = null;
  if (yes && p) {
    // The page's own style: the person may have switched styles before answering.
    const mk = `nnvr-mine-${p.style}`, dk = `nnvr-draft-${p.style}`;
    const mine = store.get(mk, {});
    for (const c of p.chars) mine[c] = p.fix[c] !== undefined ? "fix" : "ok";
    store.set(mk, mine);
    const draft = p.style === S.style.id ? S.marks : store.get(dk, {});
    for (const c of p.chars) delete draft[c];
    store.set(dk, draft);
    sessionStorage.removeItem("nnvr-issues"); // so the new issue counts on the next load
  }
  render();
}

// ---------- language ----------
function applyLang() {
  document.documentElement.lang = S.lang;
  document.querySelectorAll("[data-t]").forEach((el) => { el.textContent = t(el.dataset.t); });
  document.querySelectorAll("[data-tp]").forEach((el) => { el.placeholder = t(el.dataset.tp); });
  document.querySelectorAll(".lang button").forEach((b) => b.setAttribute("aria-pressed", b.dataset.lang === S.lang));
}

// ---------- events ----------
document.addEventListener("DOMContentLoaded", () => {
  ["#f-state", "#f-pop", "#f-kind", "#f-block", "#f-sort"].forEach((s) => $(s).addEventListener("change", () => apply()));
  let timer;
  $("#search").addEventListener("input", () => { clearTimeout(timer); timer = setTimeout(() => apply(), 200); });
  $("#ref").addEventListener("change", (e) => document.body.classList.toggle("no-ref", !e.target.checked));
  $("#zoom").addEventListener("input", (e) => document.documentElement.style.setProperty("--tile", e.target.value + "px"));
  $("#pager").addEventListener("click", (e) => {
    const p = e.target.closest("button")?.dataset.p;
    if (p === undefined) return;
    closePop(); S.page = +p; render(); window.scrollTo({ top: $(".controls").offsetTop, behavior: "instant" });
  });
  $("#grid").addEventListener("click", (e) => {
    const info = e.target.closest("[data-info]");
    if (info) { e.stopPropagation(); openDrawer(info.dataset.info); return; }
    const tile = e.target.closest(".tile");
    if (!tile) return;
    const c = tile.dataset.c;
    if (S.open && S.open !== c) closePop();
    if (S.open === c) { closePop(); return; }
    openPop(c, tile);
  });
  $("#grid").addEventListener("keydown", (e) => {
    const tile = e.target.closest(".tile");
    if (!tile) return;
    const tiles = [...document.querySelectorAll(".tile")];
    const i = tiles.indexOf(tile);
    const cols = Math.max(1, Math.round($("#grid").clientWidth / tile.offsetWidth));
    const go = { ArrowRight: 1, ArrowLeft: -1, ArrowDown: cols, ArrowUp: -cols }[e.key];
    if (go) { e.preventDefault(); tiles[Math.min(tiles.length - 1, Math.max(0, i + go))]?.focus(); return; }
    if (e.key === "Enter" || e.key === " " || e.key === "x") { e.preventDefault(); tile.click(); }
    if (e.key === "i") openDrawer(tile.dataset.c);
  });
  $("#chips").addEventListener("click", (e) => {
    const b = e.target.closest("button");
    if (b) b.setAttribute("aria-pressed", b.getAttribute("aria-pressed") !== "true");
  });
  $("#pop-ok").addEventListener("click", () => closePop());
  $("#unmark").addEventListener("click", unmark);
  $("#note").addEventListener("keydown", (e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); closePop(); } if (e.key === "Escape") closePop(); });
  document.addEventListener("click", (e) => { if (S.open && !e.target.closest("#pop") && !e.target.closest(".tile")) closePop(); });
  $("#clear").addEventListener("click", () => { for (const c of pageChars()) delete S.marks[c]; store.set(draftKey(), S.marks); render(); });
  $("#submit").addEventListener("click", send);
  $("#drawer-close").addEventListener("click", () => { $("#drawer").hidden = true; });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape" && !$("#drawer").hidden) $("#drawer").hidden = true; });
  $("#help-btn").addEventListener("click", () => $("#help").showModal());
  $("#filters-toggle").addEventListener("click", () => $(".controls").classList.toggle("open"));
  document.querySelectorAll(".lang button").forEach((b) => b.addEventListener("click", () => {
    S.lang = b.dataset.lang; localStorage.setItem("nnvr-lang", S.lang); applyLang(); renderStyleCards();
    document.querySelectorAll(".style-card").forEach((x) => x.setAttribute("aria-pressed", x.dataset.id === S.style?.id));
    if (S.style && !S.loading) { fillBlocks(); render(); }
  }));
  init();
});
