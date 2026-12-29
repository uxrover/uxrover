// The evidence bar, checked on the user's computer (nothing is sent anywhere): a finding must name a rule,
// show where on a screenshot, say how to reproduce it, and carry a fix prompt. Errors stop the report; warnings don't.
// Messages are in the report's language (the AI reads them and fixes the record).
import { existsSync } from "node:fs";
import { resolve } from "node:path";
import { COMPARE, LEGAL_EFFECT, MILESTONE, PROMISE, RULE_ID, SEVERITY } from "./schema.mjs";
import { checkFor, langOf } from "./i18n.mjs";
import { nextChecksOf } from "./next.mjs";

const SEV = Object.keys(SEVERITY), MS = Object.keys(MILESTONE), ST = Object.keys(COMPARE), PR = Object.keys(PROMISE);

export function validateReport(report, root = process.cwd()) {
  const errors = [], warnings = [];
  const err = (where, msg) => errors.push(`${where}: ${msg}`);
  const warn = (where, msg) => warnings.push(`${where}: ${msg}`);
  if (!report || typeof report !== "object") return { errors: [CHECK.en.notObject], warnings };
  const C = checkFor(langOf(report));
  if (report.schema !== "uxproof-report.v1") err("schema", C.schema);
  const m = report.meta || {};
  for (const k of ["site", "flow", "device", "date"]) if (!m[k]) err("meta", C.missing(k));
  if (/[?#]/.test(m.site || "")) warn("meta.site", C.siteParams);
  if (/^https?:\/\//.test(m.site || "")) warn("meta.site", C.siteScheme);
  const steps = new Map((report.steps || []).map((s) => [s.n, s]));
  if (!steps.size) err("steps", C.noSteps);
  for (const s of report.steps || []) if (s.shot && !existsSync(resolve(root, s.shot))) warn(C.step(s.n), C.shotNotFound(s.shot));
  for (const ms of report.milestones || []) if (!MS.includes(ms.state)) err(C.milestone(ms.n), C.stateShould(MS.join(" / ")));
  const fps = new Set();
  (report.findings || []).forEach((f, i) => {
    const at = C.finding(f.no ?? i + 1);
    if (!SEV.includes(f.severity)) err(at, C.sevShould(SEV.join(" / ")));
    // optional label: an unknown value is left out of the report, never blocks it
    if (f.legal_effect && !Object.hasOwn(LEGAL_EFFECT, f.legal_effect)) warn(at, C.legalEffect(Object.keys(LEGAL_EFFECT).join(" / ")));
    for (const k of ["title", "what", "impact", "prompt"]) if (!f[k] || String(f[k]).trim().length < 4) err(at, C.missingField(C.field[k]));
    if (!Array.isArray(f.rules) || !f.rules.length) err(at, C.noRule);
    else for (const r of f.rules) {
      if (!RULE_ID.test(r.id || "")) err(at, C.badRule(r.id));
      // a citation is the rule's source written out (authors or title), never a bare id string
      else if (!(Array.isArray(r.sources) && r.sources.some((s) => s && typeof s === "object" && String(s.title || s.authors || "").trim().length > 2))) err(at, C.noSources(r.id));
    }
    const fp = String(f.fingerprint || "");
    if (fp.split("|").length !== 4) err(at, C.fingerprint);
    else if (fps.has(fp)) warn(at, C.dupFingerprint);
    fps.add(fp);
    if (!Array.isArray(f.frames) || !f.frames.length) { err(at, C.noShots); return; }
    f.frames.forEach((fr, j) => {
      const fat = C.frame(at, j + 1);
      if (!fr.shot) err(fat, C.noShotPath);
      else if (!existsSync(resolve(root, fr.shot))) err(fat, C.shotNotFound(fr.shot));
      if (fr.step != null && !steps.has(fr.step)) warn(fat, C.noSuchStep(fr.step));
      if (!Array.isArray(fr.boxes) || !fr.boxes.length) { if (j === 0) err(fat, C.noBoxes); return; }
      for (const b of fr.boxes) {
        const r = b.r || [];
        if (r.length !== 4 || r.some((v) => typeof v !== "number" || v < 0 || v > 1) || r[2] <= 0 || r[3] <= 0 || r[0] + r[2] > 1.001 || r[1] + r[3] > 1.001)
          err(fat, C.badBox(JSON.stringify(r)));
        else if (r[2] * r[3] > 0.6) err(fat, C.bigBox);
      }
    });
  });
  for (const c of report.compare?.items || []) if (!ST.includes(c.state)) err(C.compare, C.compareState(ST.join(" / "), c.state));
  checkPromises(report, steps, C, err, warn);
  // optional and advisory: a bad suggestion is dropped with a note, never blocks the report
  for (const n of nextChecksOf(report).notes) { const m = C.nextNote[n.code]; warn(C.next, typeof m === "function" ? m(n.arg) : m); }
  return { errors, warnings };
}

/** The promise ledger: what each page promised (prices, "free", policies, stock), checked again on later pages.
 *  A contradiction across pages is only found if the walkthrough goes back and compares, so the ledger must show it did. */
function checkPromises(report, steps, C, err, warn) {
  if (!Array.isArray(report.promises)) { err("promises", C.noLedger); return; }
  if (!report.promises.length) warn("promises", C.emptyLedger);
  const nos = new Set((report.findings || []).map((f, i) => f.no ?? i + 1));
  const last = Math.max(0, ...steps.keys());
  report.promises.forEach((p, i) => {
    const at = C.promise(p.id || i + 1);
    if (!p.text || String(p.text).trim().length < 2) err(at, C.noText);
    if (typeof p.step !== "number") err(at, C.noStep);
    const checks = Array.isArray(p.checks) ? p.checks : [];
    for (const c of checks) if (!PR.includes(c.result)) err(at, C.resultShould(PR.join(" / "), c.result));
    const later = checks.filter((c) => typeof c.step === "number" && c.step > p.step);
    if (!later.length && p.step < last) err(at, C.notChecked);
    if (checks.some((c) => c.result === "broken")) {
      if (p.finding != null && !nos.has(p.finding)) err(at, C.badFinding(p.finding));
      else if (p.finding == null && !String(p.why_not || "").trim()) err(at, C.brokenNotReported);
    }
  });
}
