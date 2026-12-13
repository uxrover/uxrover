// next_checks: other flows the walkthrough saw entry points to, suggested as the next checks. Optional and advisory:
// a bad item is dropped with a note, never an error. The AI writes only flow, why and seen_at_step; the flow's name
// and the ready-to-copy instruction come from here, in the report's language.
import { FLOW_IDS, NEXT_MAX } from "./schema.mjs";
import { langOf, textFor } from "./i18n.mjs";

const s = (v) => (typeof v === "string" ? v.trim() : typeof v === "number" ? String(v) : "");

/** A flow's name as a label (headings, table cells): "sign-up" → "Sign-up"; Chinese is unchanged. */
export const flowLabel = (T, flow) => { const n = T.FLOW[flow] || flow; return n.charAt(0).toUpperCase() + n.slice(1); };

/** A ready-to-copy instruction to check one flow of this site, on the same device and region. */
export const flowPrompt = (T, { site, device, region }, name) =>
  T.nextPrompt(s(site), name, T.DEVICE[device] || s(device), T.REGION_NAME[region] || "", device === "app");

/** @returns {{ items: {flow: string, name: string, label: string, why: string, step: number|null, prompt: string}[],
 *   notes: {code: string, arg?: string|number}[] }} */
export function nextChecksOf(report) {
  const items = [], notes = [];
  const raw = report?.next_checks;
  if (raw == null) return { items, notes };
  if (!Array.isArray(raw)) { notes.push({ code: "notArray" }); return { items, notes }; }
  const T = textFor(langOf(report)), meta = report.meta || {};
  const steps = new Set((Array.isArray(report.steps) ? report.steps : []).map((x) => Number(x?.n)));
  const seen = new Set();
  for (const x of raw) {
    const flow = s(x?.flow);
    if (!flow) { notes.push({ code: "noFlow" }); continue; }
    if (flow === s(meta.flow)) { notes.push({ code: "same", arg: flow }); continue; }
    if (seen.has(flow)) { notes.push({ code: "dup", arg: flow }); continue; }
    const step = x.seen_at_step == null || x.seen_at_step === "" ? null : Number(x.seen_at_step);
    if (step !== null && !steps.has(step)) { notes.push({ code: "noStep", arg: x.seen_at_step }); continue; }
    if (items.length >= NEXT_MAX) { notes.push({ code: "tooMany", arg: NEXT_MAX }); break; }
    if (!FLOW_IDS.includes(flow)) notes.push({ code: "unknown", arg: flow });
    seen.add(flow);
    const name = T.FLOW[flow] || flow;
    items.push({ flow, name, label: flowLabel(T, flow), why: s(x.why), step, prompt: flowPrompt(T, meta, name) });
  }
  return { items, notes };
}
