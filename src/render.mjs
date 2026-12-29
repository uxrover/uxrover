// Render a uxproof-report.v1 walkthrough record into ONE self-contained HTML file (the look of uxrover.com).
// Pure: no file or network access here. Screenshots come through the injected readImage(path) -> {mime, base64} | null,
// are embedded once as data: URIs inside an SVG <defs> block and referenced with <use>, so a frame shown in several
// places (evidence, strip, step log, lightbox) is stored only once.
import { CSS, POINTER } from "./styles.mjs";
import { CLIENT_JS } from "./client.mjs";
import { COMPARE, IMAGE_MIME, LEGAL_EFFECT, MILESTONE as MS, PROMISE, SEVERITY as SEV, STATUS as ST } from "./schema.mjs";
import { langOf, textFor } from "./i18n.mjs";
import { nextChecksOf } from "./next.mjs";

const SEV_ORDER = { high: 0, medium: 1, low: 2 };
const MIMES = new Set(Object.values(IMAGE_MIME));

/* ---------------- text helpers (shared with markdown.mjs) ---------------- */
export const arr = (v) => (Array.isArray(v) ? v : []);
/** The EU countries a check named (meta.markets: ["de","fr"] or "de,fr"), as "DE, FR"; only for the EU pack. */
export const marketsOf = (m) => m.region !== "eu" ? "" : (Array.isArray(m.markets) ? m.markets : typeof m.markets === "string" ? m.markets.split(",") : [])
  .map((x) => String(x).trim().toLowerCase()).filter((x) => /^[a-z]{2}$/.test(x)).map((x) => x.toUpperCase()).join(", ");
/** The region as shown: "EU (DE, FR)". */
const withMarkets = (T, label, m) => (label && marketsOf(m) ? `${label}${T.lp}${marketsOf(m)}${T.rp}` : label || "");
export const regionLabel = (T, m) => withMarkets(T, T.REGION[m.region], m);
export const str = (v) => (v == null ? "" : typeof v === "string" ? v : typeof v === "number" ? String(v) : "");
export const num = (v, d = 0) => (Number.isFinite(Number(v)) && v !== "" && v != null ? Number(v) : d);
export const pad = (n) => String(n).padStart(2, "0");
/** Internal rule ids (CAN-000279, US-0012) are for machines; never show them to readers. */
const ID = String.raw`(?:CAN-\d+|[A-Z]{2}-\d{4})`;
const scrub = (s) => str(s).replace(new RegExp(String.raw`[（(]\s*${ID}\s*[）)]`, "g"), "").replace(new RegExp(String.raw`\s*\b${ID}\b`, "g"), "");
const escRaw = (s) => str(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");
/** escape reader-visible text */
const t = (s) => escRaw(scrub(s));
/** escape an attribute value that is not shown (may keep ids) */
const a = (s) => escRaw(s);
export { t as escText, a as escAttr };

const ICONS = {
  download: '<path d="M12 4v11m0 0-4.5-4.5M12 15l4.5-4.5M5 19.5h14"/>',
  copy: '<rect x="8.5" y="8.5" width="11" height="11"/><path d="M15.5 8.5v-4h-11v11h4"/>',
  check: '<path d="m5 12.5 4.5 4.5L19 7.5"/>',
  x: '<path d="M6 6l12 12M18 6 6 18"/>',
  chevL: '<path d="m14.5 5.5-6.5 6.5 6.5 6.5"/>',
  chevR: '<path d="m9.5 5.5 6.5 6.5-6.5 6.5"/>',
};
const icon = (n, size = 13) =>
  `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[n]}</svg>`;

/* ---------------- images ---------------- */
function dims(buf) {
  try {
    if (buf.length > 24 && buf.readUInt32BE(0) === 0x89504e47) return { w: buf.readUInt32BE(16), h: buf.readUInt32BE(20) };
    if (buf.length > 10 && buf.toString("ascii", 0, 3) === "GIF") return { w: buf.readUInt16LE(6), h: buf.readUInt16LE(8) };
    if (buf.length > 30 && buf.toString("ascii", 0, 4) === "RIFF" && buf.toString("ascii", 8, 12) === "WEBP") {
      const kind = buf.toString("ascii", 12, 16);
      if (kind === "VP8X") return { w: 1 + buf.readUIntLE(24, 3), h: 1 + buf.readUIntLE(27, 3) };
      if (kind === "VP8 ") return { w: buf.readUInt16LE(26) & 0x3fff, h: buf.readUInt16LE(28) & 0x3fff };
      if (kind === "VP8L") { const b = buf.readUInt32LE(21); return { w: (b & 0x3fff) + 1, h: ((b >> 14) & 0x3fff) + 1 }; }
    }
    if (buf[0] === 0xff && buf[1] === 0xd8) {
      let i = 2;
      while (i + 9 < buf.length) {
        if (buf[i] !== 0xff) { i++; continue; }
        const m = buf[i + 1];
        if (m === 0xff) { i++; continue; }
        if (m === 0xd8 || m === 0x01 || (m >= 0xd0 && m <= 0xd7)) { i += 2; continue; }
        const len = buf.readUInt16BE(i + 2);
        if (m >= 0xc0 && m <= 0xcf && m !== 0xc4 && m !== 0xc8 && m !== 0xcc) return { h: buf.readUInt16BE(i + 5), w: buf.readUInt16BE(i + 7) };
        i += 2 + len;
      }
    }
  } catch { /* fall through */ }
  return null;
}

function imageStore(readImage) {
  const byPath = new Map();
  const defs = [];
  return {
    get(path) {
      const p = str(path);
      if (!p || typeof readImage !== "function") return null;
      if (byPath.has(p)) return byPath.get(p);
      let img = null;
      try { img = readImage(p); } catch { img = null; }
      let out = null;
      if (img && MIMES.has(str(img.mime).toLowerCase())) {
        const b64 = str(img.base64).replace(/\s+/g, "");
        if (b64 && /^[A-Za-z0-9+/]+={0,2}$/.test(b64)) {
          const d = dims(Buffer.from(b64.slice(0, 120000), "base64"));
          out = { id: `im${defs.length + 1}`, w: d?.w || 1280, h: d?.h || 800 };
          defs.push(`<image id="${out.id}" width="${out.w}" height="${out.h}" href="data:${str(img.mime).toLowerCase()};base64,${b64}"/>`);
        }
      }
      byPath.set(p, out);
      return out;
    },
    defs: () => defs.join(""),
  };
}
const shotSvg = (im, label) =>
  `<svg class="d12r-img" viewBox="0 0 ${im.w} ${im.h}" role="img" aria-label="${t(label)}"><use href="#${im.id}"/></svg>`;

/* ---------------- report model ---------------- */
export const scoreOf = (findings) => {
  const c = (s) => arr(findings).filter((f) => f && f.severity === s).length;
  return Math.max(0, 100 - 12 * c("high") - 6 * c("medium") - 2 * c("low"));
};
const minutes = (start, end) => {
  const m = (x) => { const r = /^(\d{1,2}):(\d{2})$/.exec(str(x)); return r ? Number(r[1]) * 60 + Number(r[2]) : null; };
  const s = m(start), e = m(end);
  if (s == null || e == null) return null;
  return (e - s + 1440) % 1440;
};
const box = (b) => {
  const r = arr(b && b.r).map((v) => Math.min(Math.max(num(v), 0), 1));
  return r.length === 4 ? { n: b.n, r, label: b.label } : null;
};
function zoomOf(boxes) {
  if (!boxes.length) return { s: 1, x: 0, y: 0 };
  const x0 = Math.min(...boxes.map((b) => b.r[0])), y0 = Math.min(...boxes.map((b) => b.r[1]));
  const x1 = Math.max(...boxes.map((b) => b.r[0] + b.r[2])), y1 = Math.max(...boxes.map((b) => b.r[1] + b.r[3]));
  const s = Math.max(1, Math.min(2.4, 1 / (x1 - x0 + 0.16), 1 / (y1 - y0 + 0.16)));
  const clamp = (v) => Math.min(Math.max(v, 0), 1 - 1 / s);
  const r3 = (v) => Math.round(v * 1000) / 1000;
  return { s: r3(s), x: r3(clamp((x0 + x1) / 2 - 0.5 / s)), y: r3(clamp((y0 + y1) / 2 - 0.5 / s)) };
}

/** The record, cleaned up and cross-linked; shared with the Markdown renderer so both files say the same. */
export function model(report, previous) {
  if (!previous || typeof previous !== "object") previous = null;
  const meta = report.meta || {};
  const lang = langOf(report), T = textFor(lang);
  const steps = arr(report.steps).filter((s) => s && typeof s === "object");
  const stepBy = new Map(steps.map((s) => [num(s.n), s]));
  const findings = arr(report.findings)
    .filter((f) => f && typeof f === "object")
    .map((f, i) => ({ ...f, no: num(f.no, i + 1), severity: SEV[f.severity] ? f.severity : "low", legal_effect: Object.hasOwn(LEGAL_EFFECT, str(f.legal_effect)) ? str(f.legal_effect) : "" }))
    .sort((x, y) => x.no - y.no);
  const nos = new Set(findings.map((f) => f.no));
  const cmp = report.compare && typeof report.compare === "object" ? report.compare : null;
  const prevSev = new Map(arr(previous && previous.findings).filter(Boolean).map((f) => [str(f.fingerprint), f.severity]));
  // each earlier finding gets sev: its own severity, else the one it had in the previous record
  const items = cmp ? arr(cmp.items).filter((x) => x && COMPARE[x.state])
    .map((x) => ({ ...x, sev: SEV[x.severity] ? x.severity : prevSev.get(str(x.fingerprint)) })) : [];
  const statusOf = (no) => {
    if (!cmp) return null;
    const hit = items.find((x) => num(x.now) === no && (x.state === "still" || x.state === "back"));
    return hit ? hit.state : "new";
  };
  const prevMeta = (previous && previous.meta) || {};
  const prevScore = cmp && cmp.previous_score != null ? num(cmp.previous_score, null) : previous ? scoreOf(previous.findings) : null;
  const milestones = arr(report.milestones).filter((m) => m && typeof m === "object");
  const reachedOf = (ms) => arr(ms).filter((m) => m && m.state === "reached").length;
  const reached = reachedOf(milestones);
  // previous is already the same site, flow and device (the CLI picks it); scores compare only with the same rules and coverage
  const sameScope = cmp && typeof cmp.same_scope === "boolean" ? cmp.same_scope
    : previous ? ["region", "catalogue"].every((k) => str(prevMeta[k]) === str(meta[k])) && reachedOf(previous.milestones) === reached
    : false;
  let prevDate = cmp ? str(cmp.previous_date) : "";
  if (!prevDate && previous) prevDate = [str(prevMeta.date), str(prevMeta.start)].filter(Boolean).join(" ");
  if (!prevDate && cmp) {
    const r = /(\d{4}-\d{2}-\d{2})-(\d{2})(\d{2})/.exec(str(cmp.previous));
    if (r) prevDate = `${r[1]} ${r[2]}:${r[3]}`;
  }
  // steps -> findings that use them as evidence
  const stepIssues = new Map();
  findings.forEach((f) => arr(f.frames).forEach((fr) => {
    const n = num(fr && fr.step, NaN);
    if (Number.isNaN(n)) return;
    const l = stepIssues.get(n) ?? [];
    if (!l.includes(f.no)) l.push(f.no);
    stepIssues.set(n, l);
  }));
  const count = (s) => findings.filter((f) => f.severity === s).length;
  const locked = report.locked || {};
  const lockedFamilies = locked.by_family && typeof locked.by_family === "object"
    ? Object.entries(locked.by_family).map(([k, v]) => [k, num(v)]).filter(([, v]) => v > 0) : [];
  return { lang, T, meta, steps, stepBy, findings, nos, cmp, items, statusOf, prevScore, sameScope, prevDate, stepIssues, count,
    fresh: cmp ? findings.filter((f) => statusOf(f.no) === "new") : [],
    score: scoreOf(findings), milestones, reached,
    summary: report.summary || {}, lockedN: num(locked.total), lockedFamilies,
    notChecked: arr(report.not_checked).map(str).filter(Boolean), promises: promisesOf(report), next: nextChecksOf(report).items };
}

/** The promise ledger, each with its final verdict: broken if any later check was, else the last check's result. */
export function promisesOf(report) {
  return arr(report.promises).filter((p) => p && typeof p === "object" && str(p.text)).map((p) => {
    const checks = arr(p.checks).filter((c) => c && PROMISE[c.result]);
    const bad = checks.find((c) => c.result === "broken");
    const end = bad || checks.at(-1);
    return { ...p, verdict: end ? end.result : "unclear", verdictAt: end ? num(end.step, null) : null, verdictNote: end ? str(end.note) : "" };
  });
}

/* ---------------- small pieces ---------------- */
export const sevTag = (M, s) => `<span class="d12r-sev d12r-sev--${a(s)}" title="${M.T.SEVERITY[s] || ""}">${M.T.SEVERITY[s] || ""}</span>`;
const stLabel = (M, s) => (s === "new" ? M.T.NEW : M.T.COMPARE[s]);
/** "Term may be void": shown beside the severity, so the reader doesn't take the finding for a breach of law. */
const legalTag = (M, f) => (f.legal_effect ? `<span class="d12r-st d12r-st--void">${M.T.LEGAL_EFFECT[f.legal_effect]}</span>` : "");
const stTag = (M, s) => (ST[s] ? `<span class="d12r-st d12r-st--${s}">${stLabel(M, s)}</span>` : "");
const ref = (M, n) => (M.nos.has(n) ? `<a class="d12r-ref" href="#f${n}">${pad(n)}</a>` : "");
const refs = (M, ns) => arr(ns).map((n) => ref(M, num(n))).join("");
/** escape, then turn "Issue 01", "issues 01 and 02", "问题 01" and "(02, 03)" into links to existing findings */
const AND = "(?:,|、|，|&amp;|and|und|et|y|e|と|와|과|和)";
function linked(M, s) {
  const link = (d) => (M.nos.has(Number(d)) ? `<a href="#f${Number(d)}">${d}</a>` : d);
  const list = String.raw`\d{2}(?:\s*${AND}\s*\d{2})*`, all = (x) => x.replace(/\d{2}/g, link);
  const cjk = /^(zh|ja|ko)/.test(M.lang);
  const out = t(s).replace(new RegExp(String.raw`${cjk ? "" : "(?<![\\p{L}])"}(${M.T.issueWord})(\s?)(${list})(?!\d)`, "giu"), (_, w, gap, ds) => `${w}${M.lang === "zh" ? " " : gap}${all(ds)}`);
  // a bare "(02, 03)"; outside CJK only zero-padded numbers, so a count in brackets stays text
  return out.replace(new RegExp(String.raw`([（(])(${cjk ? list : list.replaceAll(String.raw`\d{2}`, String.raw`0\d`)})([）)])`, "g"), (_, l, ds, r) => l + all(ds) + r);
}
const btnCopy = (act, label, primary) =>
  `<button type="button" class="btn ${primary ? "btn--primary" : "btn--ghost"}" data-act="${act}" aria-live="polite">${icon("copy")} <span data-label>${label}</span></button>`;

/** The site as a heading: a long address may break before a dot, not inside a word. */
export const siteName = (s) => t(s).replace(/\./g, "<wbr>.");

/* ---------------- sections ---------------- */
function cover(M) {
  const m = M.meta, T = M.T;
  const sub = [T.DEVICE[m.device] || t(m.device), regionLabel(T, m) ? T.visitor(regionLabel(T, m)) : "", m.tool ? T.by(t(m.tool)) : ""].filter(Boolean).join(" · ");
  return `<header class="d12r-cover">
  <div class="d12r-kicker"><span>${T.kicker}</span><span>${t(m.date)}</span></div>
  <div class="d12r-cover__row">
    <div><h1>${siteName(m.site)} ${t(m.flow_title || m.flow)}</h1><p class="d12r-cover__sub">${sub}</p></div>
    <div class="d12r-actions">
      ${M.findings.length ? btnCopy("copy-all", T.copyAll, true) : ""}
      <button type="button" class="btn btn--ghost" data-act="print">${icon("download")} ${T.pdf}</button>
    </div>
  </div>
</header>`;
}

function compareBlock(M) {
  const T = M.T;
  if (!M.cmp) {
    return `<div class="d12r-cmp" aria-label="${T.compare}"><div class="d12r-cmp__head"><h3>${T.compare}</h3></div>
  <p class="d12r-cmp__none">${T.firstTime}</p></div>`;
  }
  const n = (s) => M.items.filter((x) => x.state === s).length;
  const fresh = M.fresh;
  const cells = [["gone", n("gone")], ["still", n("still")], ["unknown", n("unknown")], ["new", fresh.length], ["back", n("back")]];
  const head = M.prevDate ? `<span class="micro dim">${T.lastOn(t(M.prevDate))}</span>` : "";
  const rows = M.items.map((x) => {
    const sev = x.sev;
    const now = num(x.now);
    return `<tr data-fp="${a(x.fingerprint)}"><td>${SEV[sev] ? sevTag(M, sev) + " " : ""}<span class="small">${t(x.title)}</span></td>
      <td class="nowrap">${stTag(M, x.state)}${now && M.nos.has(now) ? ` <a class="d12r-ref" href="#f${now}" style="margin-left:8px">${pad(now)}</a>` : ""}</td>
      <td class="small dim sm-hide">${t(x.why)}</td></tr>`;
  }).join("");
  const freshRow = fresh.length
    ? `<tr><td class="small">${T.freshN(fresh.length)}</td><td class="nowrap">${fresh.map((f) => ref(M, f.no)).join("")}</td><td class="small dim sm-hide">${t(M.cmp.new_note || T.notInLast)}</td></tr>`
    : "";
  return `<div class="d12r-cmp" aria-label="${T.compare}">
  <div class="d12r-cmp__head"><h3>${T.compare}</h3>${head}</div>
  <dl class="d12r-cmp__tally">${cells.map(([s, v]) => `<div class="${v ? "" : "is-zero"}"><dt>${stTag(M, s)}</dt><dd>${v}</dd></div>`).join("")}</dl>
  ${rows || freshRow ? `<div class="d12r-scroll"><table class="table stackable"><thead><tr><th>${T.thLast}</th><th>${T.thNow}</th><th class="sm-hide">${T.thWhy}</th></tr></thead>
    <tbody>${rows}${freshRow}</tbody></table></div>` : ""}
  <p class="micro dim">${T.cmpNote}</p>
</div>`;
}

function summary(M) {
  const S = M.summary, T = M.T;
  const points = arr(S.points).map((p) => {
    let label = "", text = "";
    if (p && typeof p === "object") { label = str(p.label); text = str(p.text); } else text = str(p);
    return label ? `<li><b>${t(label)}</b><span>${linked(M, text)}</span></li>` : `<li class="is-plain"><span>${linked(M, text)}</span></li>`;
  }).join("");
  const total = M.findings.length || 1;
  const reached = M.reached;
  let prev = "";
  if (M.prevScore != null) {
    const d = M.score - M.prevScore;
    prev = M.sameScope
      ? `<p class="small dim">${d === 0 ? T.prevSame(M.prevScore) : d > 0 ? T.prevUp(M.prevScore, d) : T.prevDown(M.prevScore, -d)}</p>`
      : `<p class="small dim">${T.prevOther(M.prevScore)}</p>`;
  }
  const sev = ["high", "medium", "low"].map((s) => [s, M.count(s)]);
  return `<section class="d12r-sec d12r-sum" aria-labelledby="s-sum">
  <h2 id="s-sum" class="sr-only">${T.sum}</h2>
  <div class="d12r-sum__grid">
    <div>
      <p class="d12r-lede">${linked(M, S.lede)}</p>
      ${points ? `<ul class="d12r-points">${points}</ul>` : ""}
    </div>
    <div class="d12r-stack">${POINTER}<aside class="d12r-score" aria-label="${T.score}">
      <div class="d12r-score__n"><b>${M.score}</b><span>/100</span></div>
      ${prev || `<p class="small dim">${T.scoreOnly}</p>`}
      <dl class="d12r-tally">${sev.map(([s, n]) => `<div><dt>${sevTag(M, s)}</dt><dd><span class="d12r-bar"><i class="d12r-bar--${s}" style="width:${Math.round((n / total) * 100)}%"></i></span><b>${n}</b></dd></div>`).join("")}${
        M.milestones.length ? `<div><dt class="micro">${T.milestones}</dt><dd><span class="d12r-bar"><i style="width:${Math.round((reached / M.milestones.length) * 100)}%"></i></span><b>${reached}/${M.milestones.length}</b></dd></div>` : ""}</dl>
      <p class="micro dim">${T.formula}</p>
    </aside></div>
  </div>
  ${compareBlock(M)}
</section>`;
}

function scope(M) {
  const m = M.meta, T = M.T;
  const mins = minutes(m.start, m.end);
  const shots = M.steps.filter((s) => s.shot).length;
  const pages = new Set(M.steps.map((s) => str(s.page)).filter(Boolean)).size;
  const device = [T.DEVICE[m.device] || str(m.device), str(m.browser), str(m.viewport)].filter(Boolean).join(" · ");
  const packs = [T.generalRules, withMarkets(T, T.REGION_PACK[m.region], m)].filter(Boolean).join(" + ");
  const rows = [
    [T.rowEntry, m.entry ? `<span class="mono">${t(m.entry)}</span>` : t(m.site)],
    [T.rowDevice, t(device)],
    [T.rowScenario, t(m.scenario)],
    [T.rowBoundary, t(m.boundary)],
    [T.rowRun, [t(m.tool), m.start || m.end ? `${t(m.start)}–${t(m.end)}` : "", mins != null ? T.mins(mins) : ""].filter(Boolean).join(" · ")],
    [T.rowCover, T.coverage(M.steps.length, pages, shots)],
    [T.rowRules, (m.rules_used != null ? T.rulesUsed(num(m.rules_used)) : "") + packs],
    [T.rowReview, t(m.review)],
  ].filter((r) => r[1]);
  const cells = rows.map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join("");
  const lockedN = M.lockedN, fam = M.lockedFamilies;
  const lock = lockedN > 0 || M.notChecked.length
    ? `<div class="d12r-lock" aria-label="${T.notChecked}"><h3>${T.notChecked}</h3>
    ${lockedN > 0 ? `<p>${T.locked(lockedN)}</p>
    ${fam.length ? `<ul>${fam.map(([k, v]) => `<li>${t(k)}<b>${v}</b></li>`).join("")}</ul>` : ""}` : ""}
    ${M.notChecked.length ? `<ul class="d12r-lock__notes">${M.notChecked.map((x) => `<li>${t(x)}</li>`).join("")}</ul>` : ""}</div>`
    : "";
  return `<section class="d12r-sec" aria-labelledby="s-scope">
  <h2 id="s-scope" class="d12r-h">${T.scope}</h2>
  <dl class="d12r-scope">${cells}</dl>
  ${lock}
</section>`;
}

function list(M) {
  const c = M.count, T = M.T;
  const withSt = !!M.cmp;
  return `<section class="d12r-sec" aria-labelledby="s-list">
  <h2 id="s-list" class="d12r-h">${T.list}<em>${T.listEm(M.findings.length, c("high"), c("medium"), c("low"))}</em></h2>
  ${M.findings.length ? `<div class="d12r-scroll"><table class="table stackable"><thead><tr><th>${T.thNo}</th><th>${T.thSev}</th><th>${T.thIssue}</th>${withSt ? `<th>${T.thVsLast}</th>` : ""}<th class="md-hide">${T.thPage}</th></tr></thead>
    <tbody>${M.findings.map((f) => `<tr><td class="nowrap">${ref(M, f.no)}</td><td class="nowrap">${sevTag(M, f.severity)}</td><td><a class="d12r-list__t" href="#f${f.no}">${t(f.title)}</a>${f.legal_effect ? ` ${legalTag(M, f)}` : ""}</td>${withSt ? `<td class="nowrap">${stTag(M, M.statusOf(f.no))}</td>` : ""}<td class="nowrap small md-hide">${t(f.page)}</td></tr>`).join("")}</tbody></table></div>`
    : `<p class="dim">${T.noFindings}</p>`}
</section>`;
}

function flow(M) {
  if (!M.milestones.length) return "";
  const T = M.T;
  const reached = M.reached;
  const n = M.milestones.length;
  return `<section class="d12r-sec" aria-labelledby="s-flow">
  <h2 id="s-flow" class="d12r-h">${T.flow}<em>${T.flowEm(n, reached)}</em></h2>
  <ol class="d12r-flow">${M.milestones.map((m, i) => {
    const no = num(m.n, i + 1);
    const iss = M.findings.filter((f) => num(f.milestone) === no).map((f) => f.no);
    const st = MS[m.state] ? m.state : "reached";
    return `<li><div class="d12r-flow__top"><b>${no}</b><span class="d12r-ok d12r-ok--${st}">${st === "reached" ? icon("check", 12) + " " : ""}${T.MILESTONE[st]}</span></div>
      <h3>${t(m.goal)}</h3><p class="small">${t(m.note)}</p>
      <div class="d12r-flow__iss">${iss.length ? refs(M, iss) : `<span class="micro dim">${T.noIssue}</span>`}</div></li>`;
  }).join("")}</ol>
  ${promiseTable(M)}
</section>`;
}

/** What the pages promised and whether later pages kept it. */
function promiseTable(M) {
  if (!M.promises.length) return "";
  const T = M.T;
  const bad = M.promises.filter((p) => p.verdict === "broken").length;
  return `<h3 class="d12r-sub">${T.promises}<em>${T.promEm(M.promises.length, bad)}</em></h3>
  <div class="d12r-scroll"><table class="table stackable"><thead><tr><th>${T.thPromise}</th><th class="nowrap">${T.thNoted}</th><th>${T.thLater}</th><th class="nowrap">${T.thIssue}</th></tr></thead>
    <tbody>${M.promises.map((p) => `<tr><td>${t(p.text)}</td><td class="nowrap small">${T.step(num(p.step))}${str(p.page) ? ` · ${t(p.page)}` : ""}</td>
      <td class="small"><span class="d12r-pr d12r-pr--${p.verdict}">${T.PROMISE[p.verdict]}</span>${p.verdictAt != null ? ` ${T.step(p.verdictAt)}` : ""}${p.verdictNote ? `${T.colon}${t(p.verdictNote)}` : ""}</td>
      <td class="nowrap">${p.finding != null && M.nos.has(num(p.finding)) ? ref(M, num(p.finding)) : ""}</td></tr>`).join("")}</tbody></table></div>`;
}

/** A phone screen (an app, or a mobile-web viewport shot, not a full page): shown at a phone's width instead of the column's. */
const phoneShot = (M, im) => !!im && im.h > im.w &&
  (M.meta?.device === "app" || (M.meta?.device === "mobile_web" && im.h / im.w <= 2.4));

function evidence(M, f, imgs, sets) {
  const T = M.T;
  const frames = arr(f.frames).filter((x) => x && typeof x === "object");
  if (!frames.length) return `<figure class="d12r-ev"><div class="d12r-noimg">${T.noShots}</div></figure>`;
  const setId = `f${f.no}`;
  const shots = [];
  const views = frames.map((fr, k) => {
    const im = imgs.get(fr.shot);
    const boxes = arr(fr.boxes).map(box).filter(Boolean);
    const z = zoomOf(boxes);
    const step = num(fr.step, NaN);
    const page = str(fr.page) || str(M.stepBy.get(step) && M.stepBy.get(step).page);
    const stepLabel = Number.isNaN(step) ? T.shot : T.step(step);
    const alt = `${stepLabel}${T.colon}${scrub(fr.caption)}`;
    let view;
    const phone = phoneShot(M, im);
    if (im) {
      const li = shots.length;
      shots.push({ im: im.id, w: im.w, h: im.h, phone, step: stepLabel, cap: scrub(fr.caption), boxes: boxes.map((b) => ({ n: num(b.n), r: b.r })) });
      view = `<button type="button" class="d12r-ev__view" data-act="lb" data-set="${setId}" data-i="${li}" aria-label="${a(T.zoomAria(stepLabel))}">
        <div class="d12r-ev__in" style="transform:scale(${z.s}) translate(${-z.x * 100}%, ${-z.y * 100}%);--s:${z.s}">${shotSvg(im, alt)}${boxes.map((b) =>
          `<span class="d12r-box" style="left:${b.r[0] * 100}%;top:${b.r[1] * 100}%;width:${b.r[2] * 100}%;height:${b.r[3] * 100}%"><i>${t(b.n)}</i></span>`).join("")}</div>
      </button>${z.s > 1 ? `<button type="button" class="d12r-ev__toggle" data-act="full">${T.fullPage}</button>` : ""}`;
    } else view = `<div class="d12r-noimg">${T.shotMissing(t(stepLabel))}</div>`;
    return `<div class="d12r-ev__frame" data-z="${z.s},${z.x},${z.y}" data-full="0"${k ? " hidden" : ""}>
      <div class="d12r-ev__shot"${phone ? ` style="max-width:${Math.round(640 * im.w / im.h)}px"` : ""}>${view}</div>
      <figcaption class="d12r-ev__cap"><span class="mono">${t(stepLabel)}${page ? ` · ${t(page)}` : ""}</span><p>${t(fr.caption)}</p>
      ${boxes.length ? `<ol class="d12r-legend">${boxes.map((b) => `<li><i>${t(b.n)}</i>${t(b.label)}</li>`).join("")}</ol>` : ""}</figcaption>
    </div>`;
  });
  if (shots.length) sets[setId] = shots;
  const strip = frames.length > 1
    ? `<div class="d12r-strip" role="tablist" aria-label="${T.evidence}">${frames.map((fr, k) => {
      const im = imgs.get(fr.shot);
      return `<button type="button" role="tab" aria-selected="${k === 0}" class="d12r-strip__b" data-act="frame" data-i="${k}" aria-label="${T.nth(k + 1)}">${
        im ? `<svg viewBox="0 0 ${im.w} ${im.h}" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><use href="#${im.id}"/></svg>` : '<b class="d12r-noimg"></b>'}<span>${k + 1}</span></button>`;
    }).join("")}<span class="micro dim d12r-strip__n"><span data-i>1</span> / ${frames.length} · ${T.inOrder}</span></div>`
    : "";
  return `<figure class="d12r-ev">${views.join("")}${strip}</figure>`;
}

function moneyTable(tb) {
  if (!tb || typeof tb !== "object" || !arr(tb.head).length) return "";
  const cjk = /[\u3040-\u30ff㐀-鿿\uac00-\ud7af]/;
  return `<div class="d12r-tbl"><table class="table"><thead><tr>${arr(tb.head).map((h) => `<th>${t(h)}</th>`).join("")}</tr></thead>
    <tbody>${arr(tb.rows).filter(Boolean).map((r) => {
      const bad = arr(r.bad).map(Number);
      return `<tr>${arr(r.c).map((c, k) => `<td class="${k > 0 && !cjk.test(str(c)) ? "mono" : ""}${bad.includes(k) ? " d12r-bad" : ""}">${t(c)}</td>`).join("")}</tr>`;
    }).join("")}</tbody></table>${tb.note ? `<p class="micro dim">${t(tb.note)}</p>` : ""}</div>`;
}

/** One citation: authors · year · title, the title linked to the source when it has a public https link (laws, guidance). */
const cite = (s) => {
  if (!s || typeof s !== "object") return "";
  const title = s.title ? (/^https:\/\//.test(str(s.url)) ? `<a href="${a(s.url)}" rel="noopener" target="_blank"><i>${t(s.title)}</i></a>` : `<i>${t(s.title)}</i>`) : "";
  return [str(s.authors), str(s.year)].filter(Boolean).map(t).join(" · ") + (title ? ` · ${title}` : "") + (str(s.where) ? ` · ${t(s.where)}` : "");
};

function issue(M, f, imgs, sets) {
  const T = M.T;
  const rules = arr(f.rules).filter((r) => r && typeof r === "object");
  const sec = (h, v) => (str(v) ? `<section><h4>${h}</h4><p>${t(v)}</p></section>` : "");
  return `<article class="d12r-find" id="f${f.no}" aria-labelledby="f${f.no}-t" data-fp="${a(f.fingerprint)}">
  <header class="d12r-find__head"><span class="d12r-no">${pad(f.no)}</span>
    <div><div class="d12r-find__meta">${sevTag(M, f.severity)}${legalTag(M, f)}${stTag(M, M.statusOf(f.no))}${f.page ? `<span>${t(f.page)}</span>` : ""}</div>
    <h3 id="f${f.no}-t">${t(f.title)}</h3></div></header>
  <div class="d12r-find__body">
    ${evidence(M, f, imgs, sets)}
    <div class="d12r-text">
      ${sec(T.what, f.what)}
      ${moneyTable(f.table)}
      ${sec(T.impact, f.impact)}
      ${sec(T.fix, f.fix)}
      ${rules.length ? `<section><h4>${T.basis}</h4><ul class="d12r-basis">${rules.map((r) =>
        `<li data-rule="${a(r.id)}"><p>${t(r.say)}</p><span class="micro dim">${arr(r.sources).map(cite).filter(Boolean).join(T.semi)}</span></li>`).join("")}</ul>${f.legal_effect ? `<p style="margin-top:8px"><span class="micro dim">${T.LEGAL_NOTE[f.legal_effect]}</span></p>` : ""}</section>` : ""}
      ${str(f.prompt) ? `<div class="d12r-fix" data-copy-scope>
        <b>${T.prompt}</b><span class="micro dim">${T.promptHint}</span>
        <p class="d12r-prompt d12r-clamp" data-copy-src>${t(f.prompt)}</p>
        <span class="d12r-fix__btns">${btnCopy("copy", T.copy, true)}<button type="button" class="btn btn--ghost" data-act="more" aria-expanded="false">${T.more}</button></span>
      </div>` : ""}
    </div>
  </div>
</article>`;
}

function details(M, imgs, sets) {
  if (!M.findings.length) return "";
  return `<section class="d12r-sec d12r-wide" aria-labelledby="s-detail">
  <h2 id="s-detail" class="d12r-h">${M.T.details}</h2>
  ${M.findings.map((f) => issue(M, f, imgs, sets)).join("\n")}
</section>`;
}

function nextChecks(M) {
  const T = M.T, items = M.next;
  if (!items.length) return "";
  return `<section class="d12r-sec" aria-labelledby="s-next">
  <h2 id="s-next" class="d12r-h">${T.nextH}<em>${T.nextEm(items.length)}</em></h2>
  <p class="small dim d12r-next__lede">${T.nextLede}</p>
  <ul class="d12r-next">${items.map((x) => `<li data-flow="${a(x.flow)}">
    <div class="d12r-next__h"><b>${t(x.label)}</b>${x.step != null ? `<span class="micro dim">${T.seenAt(x.step)}</span>` : ""}</div>
    ${x.why ? `<p>${t(x.why)}</p>` : ""}
    <div class="d12r-next__cmd" data-copy-scope><code class="d12r-next__p" data-copy-src>${t(x.prompt)}</code>${btnCopy("copy", T.copy)}</div>
  </li>`).join("")}</ul>
</section>`;
}

function stepLog(M, imgs, sets) {
  const T = M.T;
  const shots = [];
  const rows = M.steps.map((s, k) => {
    const im = imgs.get(s.shot);
    let btn = "";
    if (im) {
      btn = `<button type="button" class="btn btn--ghost btn--xs" data-act="lb" data-set="steps" data-i="${shots.length}">${T.shot}</button>`;
      shots.push({ im: im.id, w: im.w, h: im.h, phone: phoneShot(M, im), step: T.step(num(s.n)), cap: [scrub(s.page), scrub(s.action)].filter(Boolean).join(" · "), boxes: [] });
    }
    return `<tr${k >= 12 ? ' class="is-extra"' : ""}><td class="num mono">${t(s.n)}</td><td class="nowrap">${t(s.page)}</td><td class="small">${t(s.action)}</td>
      <td class="nowrap">${refs(M, M.stepIssues.get(num(s.n)))}</td><td class="r">${btn}</td></tr>`;
  }).join("");
  if (shots.length) sets.steps = shots;
  return `<section class="d12r-sec" aria-labelledby="s-a">
  <h2 id="s-a" class="d12r-h">${T.log}<em>${T.logEm(M.steps.length)}</em></h2>
  ${M.steps.length ? `<div class="d12r-scroll"><table class="table stackable d12r-log" id="r-log"><thead><tr><th class="num">${T.thStep}</th><th>${T.thPage}</th><th>${T.thAction}</th><th>${T.thLinked}</th><th><span class="sr-only">${T.shot}</span></th></tr></thead>
    <tbody>${rows}</tbody></table></div>
  ${M.steps.length > 12 ? `<button type="button" class="btn btn--ghost d12r-more" data-act="log-more" aria-controls="r-log">${T.showAll(M.steps.length)}</button>` : ""}`
    : `<p class="dim">${T.noSteps}</p>`}
</section>`;
}

function sources(M) {
  const T = M.T;
  const by = new Map();
  M.findings.forEach((f) => arr(f.rules).filter((r) => r && typeof r === "object").forEach((r) => {
    const key = str(r.id) || str(r.say);
    const x = by.get(key) || { id: str(r.id), say: r.say, sources: arr(r.sources), used: [] };
    if (!x.used.includes(f.no)) x.used.push(f.no);
    by.set(key, x);
  }));
  const rows = [...by.values()].sort((x, y) => x.id.localeCompare(y.id));
  return `<section class="d12r-sec" aria-labelledby="s-b">
  <h2 id="s-b" class="d12r-h">${T.sources}<em>${T.srcEm(rows.length)}</em></h2>
  ${rows.length ? `<div class="d12r-scroll"><table class="table stackable d12r-src"><thead><tr><th>${T.thReq}</th><th>${T.thSrc}</th><th>${T.thUsed}</th></tr></thead>
    <tbody>${rows.map((r) => `<tr data-rule="${a(r.id)}"><td><p class="small">${t(r.say)}</p></td>
      <td class="micro">${r.sources.map(cite).filter(Boolean).map((c) => `<div>${c}</div>`).join("")}</td>
      <td class="nowrap">${refs(M, r.used)}</td></tr>`).join("")}</tbody></table></div>` : ""}
  <p class="micro dim d12r-note">${T.srcNote}</p>
</section>`;
}

/**
 * @param {object} report  a uxproof-report.v1 record
 * @param {{ readImage?: (path: string) => ({ mime: string, base64: string } | null), previous?: object }} [opts]
 *   readImage: loads a screenshot named in the record; previous: the previous record of the same flow (optional).
 * @returns {string} the complete HTML document
 */
export function renderReport(report, { readImage, previous } = {}) {
  if (!report || typeof report !== "object") throw new TypeError("renderReport: report must be an object");
  const M = model(report, previous);
  const T = M.T;
  const imgs = imageStore(readImage);
  const sets = {};
  const body = [cover(M), summary(M), scope(M), list(M), flow(M), details(M, imgs, sets), nextChecks(M), stepLog(M, imgs, sets), sources(M)].join("\n");
  const m = M.meta;
  const allPrompts = M.findings.filter((f) => str(f.prompt))
    .map((f) => `${T.promptLine(pad(f.no), T.SEVERITY[f.severity], scrub(f.title))}\n${scrub(f.prompt)}`).join("\n\n");
  // the inline script's own words (copy feedback, lightbox) travel in the data block, in the report's language
  const ui = { copied: T.copied, copyFail: T.copyFail, fullPage: T.fullPage, zoomMarks: T.zoomMarks, more: T.more, less: T.less,
    hintMany: T.lbHint(true), hintOne: T.lbHint(false), lbAria: T.lbAria("{step}") };
  const data = JSON.stringify({ sets, ui }).replace(/</g, "\\u003c").replace(/\u2028/g, "\\u2028").replace(/\u2029/g, "\\u2029");
  const title = T.title(scrub(m.site), scrub(m.flow_title || m.flow), scrub(m.date));
  return `<!doctype html>
<html lang="${T.htmlLang}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; img-src data:; font-src data:; style-src 'unsafe-inline'; script-src 'unsafe-inline'">
<meta name="referrer" content="no-referrer">
<meta name="generator" content="uxrover report">
<title>${escRaw(title)}</title>
<style>${CSS}</style>
</head>
<body>
<svg class="r-defs" aria-hidden="true" focusable="false"><defs>${imgs.defs()}</defs></svg>
<div class="d12r">
${body}
<footer class="d12r-foot">
  <span>${T.generated(`${t(m.date)}${m.end ? ` ${t(m.end)}` : ""}`)}</span>
  <span>${T.footNote}</span>
</footer>
</div>
<pre id="r-all-prompts" hidden>${escRaw(allPrompts)}</pre>
<div class="r-lb" id="r-lb" role="dialog" aria-modal="true" aria-label="${T.shot}" tabindex="-1" hidden>
  <div class="r-lb__bar"><span class="r-lb__count" aria-live="polite"></span><span class="r-lb__hint"></span><button type="button" class="r-lb__close" data-act="lb-close" aria-label="${T.close}">${icon("x", 18)}</button></div>
  <button type="button" class="r-lb__nav r-lb__nav--prev" data-act="lb-prev" aria-label="${T.prev}">${icon("chevL", 22)}</button>
  <figure><div class="r-lb__wrap"></div><figcaption></figcaption></figure>
  <button type="button" class="r-lb__nav r-lb__nav--next" data-act="lb-next" aria-label="${T.next}">${icon("chevR", 22)}</button>
</div>
<script type="application/json" id="r-data">${data}</script>
<script>${CLIENT_JS}</script>
</body>
</html>
`;
}
