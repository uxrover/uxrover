// The uxproof-report.v1 vocabularies: the keys are what the record holds (the validator checks them). The Chinese
// labels here are the zh set; i18n.mjs has every reader-visible label in both languages.
export const SEVERITY = { high: "高", medium: "中", low: "低" };
/** findings[].legal_effect (optional): what the law does about the problem when it isn't a breach. void_term: writing the
 *  term isn't an offence, but it may not bind the customer, so the report must not read as "breaks the law". */
export const LEGAL_EFFECT = { void_term: "条款可能无效" };
export const MILESTONE = { reached: "到达", stopped: "停下", missed: "没走到" };
/** compare.items[].state: what happened to an earlier finding this time. */
export const COMPARE = { still: "仍存在", gone: "没再出现", unknown: "无法确认", back: "又出现了" };
/** A finding's status against the last check: a compare state, or new. */
export const STATUS = { ...COMPARE, new: "新出现" };
/** Screenshot types the report embeds, by file extension. */
export const IMAGE_MIME = { ".png": "image/png", ".jpg": "image/jpeg", ".jpeg": "image/jpeg", ".webp": "image/webp", ".gif": "image/gif" };
export const DEVICE = { desktop: "桌面网页", mobile_web: "手机网页", app: "手机 App" };
/** promises[].checks[].result: did a promise made on one page still hold on a later one. */
export const PROMISE = { kept: "算数", broken: "对不上", unclear: "没法确认" };
/** General rules are CAN-000123; region-pack rules carry their region (US-0001). */
export const RULE_ID = /^(CAN-\d{6}|[A-Z]{2}-\d{4})$/;
/** The flows start_check offers (the server's FLOW_IDS); next_checks may name one the server added later. */
export const FLOW_IDS = ["purchase", "signup", "login", "search", "onboarding", "subscription", "booking", "support", "ai_chat", "content", "account"];
/** At most this many next_checks are kept. */
export const NEXT_MAX = 8;
