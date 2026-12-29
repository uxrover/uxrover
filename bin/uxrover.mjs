#!/usr/bin/env node
// uxrover — local only. init: set up the walkthrough skill; check: check the evidence; report: build uxrover-report.html and .md;
// site: build the whole-site overview uxrover-site.html and .md from a plan file in .uxrover/site/.
import { readdirSync, readFileSync, writeFileSync, existsSync, mkdirSync, statSync } from "node:fs";
import { dirname, join, relative, resolve } from "node:path";
import { init } from "../src/init.mjs";
import { validateReport } from "../src/validate.mjs";
import { cliFor, consoleLang, langOf } from "../src/i18n.mjs";

const [cmd = "help", ...rest] = process.argv.slice(2);
const flag = (f) => rest.includes(f);
const arg = rest.find((a) => !a.startsWith("--"));
const root = process.cwd();
// the system's language until a report is read; then the report's
let say = cliFor(consoleLang());

/** The walkthrough records, newest first (file names start YYYY-MM-DD-HHmm, optionally -<flow>, so the name orders them). */
function reports() {
  return jsonIn(join(root, ".uxrover", "reports")).sort().reverse();
}
/** The .json files in a folder (full paths), or none. */
function jsonIn(dir) {
  return existsSync(dir) ? readdirSync(dir).filter((f) => f.endsWith(".json")).map((f) => join(dir, f)) : [];
}
function load(file) {
  if (!file || !existsSync(file)) { console.error(say.noRecord); process.exit(2); }
  let r;
  try { r = JSON.parse(readFileSync(file, "utf8")); } catch (e) { console.error(say.badJson(file, e.message)); process.exit(2); }
  if (r && typeof r === "object") say = cliFor(langOf(r));
  return r;
}
/** The newest earlier record of the same site, flow and device: the one this report is compared with. */
function previousOf(file, meta = {}) {
  for (const f of reports()) {
    if (resolve(f) === resolve(file)) continue;
    try {
      const r = JSON.parse(readFileSync(f, "utf8"));
      if (["site", "flow", "device"].every((k) => r?.meta?.[k] === meta[k])) return r;
    } catch { /* skip unreadable records */ }
  }
  return null;
}
function show({ errors, warnings }) {
  for (const w of warnings) console.log(`  ${say.warn}  ${w}`);
  for (const e of errors) console.log(`  ${say.fix}  ${e}`);
  console.log(errors.length ? say.failed(errors.length) : say.passed(warnings.length));
}

if (cmd === "init") {
  for (const line of init(root, { force: flag("--force"), say })) console.log(line);
  console.log(say.initDone);
} else if (cmd === "check") {
  const file = arg ? resolve(arg) : reports()[0];
  const r = validateReport(load(file), root); console.log(file); show(r); process.exit(r.errors.length ? 1 : 0);
} else if (cmd === "report") {
  const file = arg ? resolve(arg) : reports()[0];
  const report = load(file);
  const v = validateReport(report, root); show(v);
  if (v.errors.length && !flag("--force")) { console.log(say.fixFirst); process.exit(1); }
  const { renderReport } = await import("../src/render.mjs");
  const { makeReadImage } = await import("../src/read-image.mjs");
  const readImage = makeReadImage(root);
  const out = resolve(root, "uxrover-report.html");
  const { renderMarkdown } = await import("../src/markdown.mjs");
  const previous = previousOf(file, report.meta);
  const html = renderReport(report, { readImage, previous }), md = renderMarkdown(report, { previous });
  writeFileSync(out, html);
  writeFileSync(resolve(root, "uxrover-report.md"), md);
  // The root files are the latest check's; each record also keeps its own copy next to its screenshots
  // (.uxrover/shots/ stays out of git), so checking several flows in a row doesn't lose the earlier reports.
  let copy = "";
  const dir = resolve(root, ".uxrover", "reports");
  if (resolve(file).startsWith(dir)) {
    const { reportCopyOf } = await import("../src/site.mjs");
    const keepHtml = resolve(root, reportCopyOf(file));
    try { mkdirSync(dirname(keepHtml), { recursive: true }); writeFileSync(keepHtml, html); writeFileSync(keepHtml.replace(/\.html$/, ".md"), md); copy = relative(root, keepHtml); }
    catch { /* the copy is a convenience; the root report is written */ }
  }
  console.log(say.built(out, copy));
} else if (cmd === "site") {
  const dir = join(root, ".uxrover", "site");
  // plan files are named by their random run id, so the newest is the last modified
  const newest = () => jsonIn(dir).map((f) => [f, statSync(f).mtimeMs]).sort((x, y) => y[1] - x[1])[0]?.[0];
  const file = arg ? resolve(arg) : newest();
  if (!file || !existsSync(file)) { console.error(say.noPlan); process.exit(2); }
  const plan = load(file);
  const { loadSite, siteModel, renderSite, renderSiteMarkdown, langOfPlan } = await import("../src/site.mjs");
  say = cliFor(langOfPlan(plan));
  const v = loadSite(plan, root); show(v);
  if (v.errors.length && !flag("--force")) { console.log(say.fixFirst); process.exit(1); }
  const S = siteModel(plan, v.flows);
  const out = resolve(root, "uxrover-site.html");
  writeFileSync(out, renderSite(S));
  writeFileSync(resolve(root, "uxrover-site.md"), renderSiteMarkdown(S));
  console.log(say.builtSite(out));
} else {
  console.log(say.help);
}
