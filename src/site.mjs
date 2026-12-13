// npx uxrover site: the whole-site overview. Reads the local plan file (.uxrover/site/<site_run>.json, written by the
// user's AI after plan_site) and each flow's record, and builds uxrover-site.html / .md. Everything stays local.
// The plan file decides which record belongs to which flow, so a re-check that reuses an older record still shows it.
import { existsSync, readFileSync } from "node:fs";
import { basename, resolve } from "node:path";
import { CSS } from "./styles.mjs";
import { CHECK, langOf, textFor } from "./i18n.mjs";
import { arr, escText as t, escAttr as a, model, pad, sevTag, str } from "./render.mjs";
import { cell, one } from "./markdown.mjs";
import { flowLabel, flowPrompt } from "./next.mjs";

/** Where npx uxrover report keeps a record's own report copy (next to its screenshots). */
export const reportCopyOf = (recordPath) => `.uxrover/shots/${basename(recordPath, ".json")}/report.html`;

export const SITE_SCHEMA = "uxrover-site.v1";
const STATES = ["todo", "done", "stopped", "reused"];
const RUN = /^run_[a-z0-9]{10}$/;
/** The plan's language: its lang, else what its reasons are written in. */
export const langOfPlan = (plan) => langOf({ meta: { lang: plan && plan.lang }, summary: { lede: arr(plan && plan.flows).map((f) => str(f && f.why)).join(" ") } });

/** Check a plan file and load each flow's record. Errors stop the overview; warnings don't. */
export function loadSite(plan, root = process.cwd()) {
  const errors = [], warnings = [];
  if (!plan || typeof plan !== "object") return { errors: [CHECK.en.notObject], warnings, flows: [] };
  const C = CHECK[langOfPlan(plan)].site;
  if (plan.schema !== SITE_SCHEMA) errors.push(`schema: ${C.schema}`);
  if (plan.site_run && !RUN.test(str(plan.site_run))) warnings.push(`site_run: ${C.runId}`);
  if (!Array.isArray(plan.flows) || !plan.flows.length) { errors.push(`flows: ${C.noFlows}`); return { errors, warnings, flows: [] }; }
  const seen = new Set(), flows = [];
  plan.flows.forEach((f, i) => {
    const id = str(f && f.flow);
    if (!id) { errors.push(`flows: ${C.noFlow(i + 1)}`); return; }
    if (seen.has(id)) { warnings.push(`flows: ${C.dup(id)}`); return; }
    seen.add(id);
    const state = STATES.includes(f.state) ? f.state : null;
    if (!state) errors.push(`flows: ${C.state(id, STATES.join(" / "))}`);
    let record = null;
    const path = str(f.record);
    if (state && state !== "todo") {
      if (!path) warnings.push(`flows: ${C.noRecord(id)}`);
      else if (!existsSync(resolve(root, path))) warnings.push(`flows: ${C.recordMissing(id, path)}`);
      else try { record = JSON.parse(readFileSync(resolve(root, path), "utf8")); } catch { warnings.push(`flows: ${C.badRecord(id, path)}`); }
    }
    // each record's own copy sits next to its screenshots (npx uxrover report writes it)
    const copy = path ? reportCopyOf(path) : "";
    flows.push({ id, why: str(f.why), state: state || "todo", path, record, reusedFrom: str(f.reused_from), copy: copy && existsSync(resolve(root, copy)) ? copy : "" });
  });
  const todo = flows.filter((f) => f.state === "todo").length;
  if (todo) warnings.push(`flows: ${C.todo(todo)}`);
  return { errors, warnings, flows };
}

/** Everything both renderers need. */
export function siteModel(plan, flows) {
  const lang = langOfPlan(plan), T = textFor(lang);
  const rows = flows.map((f) => {
    const M = f.record && typeof f.record === "object" ? model(f.record, null) : null;
    const c = (s) => (M ? M.count(s) : 0);
    const by = (s) => (M ? M.items.filter((x) => x.state === s).length : 0);
    return { ...f, name: flowLabel(T, f.id), M, high: c("high"), medium: c("medium"), low: c("low"), score: M ? M.score : null,
      reached: M ? M.reached : 0, milestones: M ? M.milestones.length : 0, date: M ? [str(M.meta.date), str(M.meta.start)].filter(Boolean).join(" ") : "",
      vs: M && M.cmp ? { gone: by("gone"), still: by("still") + by("back"), fresh: M.fresh.length } : null };
  });
  // the same rule on the same kind of page in two or more flows: maybe one shared part
  const groups = new Map();
  for (const r of rows) for (const f of r.M ? r.M.findings : []) {
    const rule = str(arr(f.rules)[0] && arr(f.rules)[0].id), page = str(f.page_type);
    if (!rule) continue;
    const k = `${rule}|${page}`;
    const g = groups.get(k) || { rule, page, say: str(arr(f.rules)[0].say), items: [] };
    g.items.push({ flow: r.name, flowId: r.id, no: f.no, title: str(f.title) });
    groups.set(k, g);
  }
  const dups = [...groups.values()].filter((g) => new Set(g.items.map((x) => x.flowId)).size > 1);
  const sum = (k) => rows.reduce((n, r) => n + r[k], 0);
  const vsRows = rows.filter((r) => r.vs && r.state === "done");
  const vs = plan.previous_run && vsRows.length
    ? Object.fromEntries(["gone", "still", "fresh"].map((k) => [k, vsRows.reduce((n, r) => n + r.vs[k], 0)])) : null;
  const todo = rows.filter((r) => r.state === "todo").map((r) => ({ ...r, prompt: flowPrompt(T, plan, T.FLOW[r.id] || r.id) }));
  const sub = [T.DEVICE[plan.device] || str(plan.device), T.REGION[plan.region] ? T.visitor(T.REGION[plan.region]) : "", T.siteSub(rows.length, rows.filter((r) => r.state !== "todo").length)].filter(Boolean).join(" · ");
  return { lang, T, plan, rows, dups, todo, vs, sub, high: sum("high"), medium: sum("medium"), low: sum("low"),
    done: rows.filter((r) => r.state !== "todo").length, date: str(plan.created).slice(0, 10) };
}


export function renderSite(S) {
  const T = S.T, p = S.plan;
  const stateCell = (r) => r.state === "reused" ? `<span class="d12r-st d12r-st--unknown">${T.STATE.reused}</span> <span class="micro dim">${t(T.reusedFrom(r.reusedFrom || r.date))}</span>`
    : `<span class="d12r-st${r.state === "todo" ? " d12r-st--unknown" : r.state === "done" ? " d12r-st--gone" : ""}">${T.STATE[r.state]}</span>`;
  const rows = S.rows.map((r) => `<tr data-flow="${a(r.id)}"><td><b>${t(r.name)}</b>${r.why ? `<div class="micro dim">${t(r.why)}</div>` : ""}</td>
    <td class="nowrap">${stateCell(r)}</td>
    <td class="nowrap">${r.M ? `${sevTag(S, "high")} ${r.high} &nbsp;${sevTag(S, "medium")} ${r.medium} &nbsp;${sevTag(S, "low")} ${r.low}` : "—"}</td>
    <td class="num mono">${r.score ?? "—"}</td>
    <td class="nowrap mono">${r.M ? T.msOf(r.reached, r.milestones) : "—"}</td>
    <td class="small">${r.vs ? t(T.vsLast(r.vs.gone, r.vs.still, r.vs.fresh)) : "—"}</td>
    <td class="nowrap">${r.copy ? `<a href="${a(r.copy)}">${T.openReport}</a>` : r.M ? `<span class="micro dim">${T.noReport}</span>` : ""}</td></tr>`).join("");
  const dups = S.dups.length ? `<section class="d12r-sec" aria-labelledby="s-dup">
  <h2 id="s-dup" class="d12r-h"><span>2</span>${T.siteDup}<em>${T.siteDupEm(S.dups.length)}</em></h2>
  <p class="small dim">${T.siteDupLede}</p>
  <ul class="d12r-next">${S.dups.map((g) => `<li data-rule="${a(g.rule)}"><div class="d12r-next__h"><b>${t(g.say || g.rule)}</b>${g.page ? `<span class="micro dim mono">${t(g.page)}</span>` : ""}</div>
    <p>${g.items.map((x) => t(T.siteDupItem(x.flow, pad(x.no), x.title))).join("<br>")}</p></li>`).join("")}</ul>
</section>` : "";
  const todo = S.todo.length ? `<section class="d12r-sec" aria-labelledby="s-todo">
  <h2 id="s-todo" class="d12r-h"><span>${S.dups.length ? 3 : 2}</span>${T.siteTodo}</h2>
  <p class="small dim">${T.siteTodoLede}</p>
  <ul class="d12r-next">${S.todo.map((r) => `<li><div class="d12r-next__h"><b>${t(r.name)}</b></div>${r.why ? `<p>${t(r.why)}</p>` : ""}<div class="d12r-next__cmd"><code class="d12r-next__p">${t(r.prompt)}</code></div></li>`).join("")}</ul>
</section>` : "";
  return `<!doctype html>
<html lang="${T.htmlLang}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; img-src data:; style-src 'unsafe-inline'">
<meta name="referrer" content="no-referrer">
<meta name="generator" content="uxrover site">
<title>${t(T.siteTitle(str(p.site), S.date))}</title>
<style>${CSS}</style>
</head>
<body>
<div class="d12r">
<header class="d12r-cover">
  <div class="d12r-kicker"><span>${T.siteKicker}</span><span>${t(S.date)}</span></div>
  <div class="d12r-cover__row"><div><h1>${t(p.site)}</h1><p class="d12r-cover__sub">${t(S.sub)}</p></div></div>
</header>
<section class="d12r-sec" aria-labelledby="s-flows">
  <h2 id="s-flows" class="d12r-h"><span>1</span>${T.siteFlows}<em>${T.siteFlowsEm(S.high, S.medium, S.low)}</em></h2>
  ${S.vs ? `<p class="small">${t(T.siteTotalsVs(S.vs.gone, S.vs.still, S.vs.fresh))}</p>` : ""}
  <div class="d12r-scroll"><table class="table d12r-list"><thead><tr><th>${T.siteThFlow}</th><th>${T.siteThState}</th><th>${T.siteThIssues}</th><th class="num">${T.siteThScore}</th><th>${T.siteThMs}</th><th>${T.siteThVs}</th><th>${T.siteThReport}</th></tr></thead>
  <tbody>${rows}</tbody></table></div>
</section>
${dups}
${todo}
<footer class="d12r-foot"><span>${T.siteKicker}</span><span>${T.siteFootHtml}</span></footer>
</div>
</body>
</html>
`;
}

export function renderSiteMarkdown(S) {
  const T = S.T, p = S.plan;
  const out = [`# ${T.siteTitle(one(p.site), S.date)}`, "", S.sub, ""];
  out.push(`## ${T.siteFlows}`, "", T.siteFlowsEm(S.high, S.medium, S.low), "");
  if (S.vs) out.push(T.siteTotalsVs(S.vs.gone, S.vs.still, S.vs.fresh), "");
  out.push(`| ${T.siteThFlow} | ${T.siteThState} | ${T.siteThIssues} | ${T.siteThScore} | ${T.siteThMs} | ${T.siteThVs} | ${T.siteThReport} |`, "|---|---|---|---|---|---|---|");
  for (const r of S.rows) out.push(`| ${cell(r.name)} | ${r.state === "reused" ? `${T.STATE.reused} (${cell(r.reusedFrom || r.date)})` : T.STATE[r.state]} | ${r.M ? `${r.high} / ${r.medium} / ${r.low}` : "—"} | ${r.score ?? "—"} | ${r.M ? T.msOf(r.reached, r.milestones) : "—"} | ${r.vs ? T.vsLast(r.vs.gone, r.vs.still, r.vs.fresh) : "—"} | ${r.copy ? r.copy : r.path ? cell(r.path) : ""} |`);
  out.push("");
  if (S.dups.length) {
    out.push(`## ${T.siteDup}`, "", T.siteDupLede, "");
    for (const g of S.dups) out.push(`- **${one(g.say || g.rule)}** (\`${one(g.rule)}\`${g.page ? `, ${one(g.page)}` : ""})${T.colon}${g.items.map((x) => T.siteDupItem(x.flow, pad(x.no), one(x.title))).join(T.semi)}`);
    out.push("");
  }
  if (S.todo.length) {
    out.push(`## ${T.siteTodo}`, "", T.siteTodoLede, "");
    for (const r of S.todo) out.push(`- **${one(r.name)}**${r.why ? `${T.colon}${one(r.why)}` : ""}`, `  \`${one(r.prompt)}\``);
    out.push("");
  }
  out.push("---", "", T.siteFoot, "");
  return out.join("\n");
}

