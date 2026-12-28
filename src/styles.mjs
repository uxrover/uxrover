// The report's stylesheet: the look of uxrover.com (docs/STYLE.md, web/web/src/styles/site.css) as one standalone file.
// The typeface travels inside the report (47 KB, OFL licence next to it): a report opens offline and asks no server for anything.
import { readFileSync } from "node:fs";

const FONT = readFileSync(new URL("./schibsted.woff2", import.meta.url)).toString("base64");

/** The big red pointer that sits behind the pane of glass with the score. */
export const POINTER = '<svg class="d12r-pointer" viewBox="0 0 64 100" aria-hidden="true"><path d="M2 2V84L20.5 66.5 32.5 95.5 46.5 89.7 34.5 61H61Z"/></svg>';

export const CSS = `
@font-face { font-family: "Schibsted Grotesk"; src: url(data:font/woff2;base64,${FONT}) format("woff2"); font-weight: 400 900; }
:root {
  color-scheme: light;
  --bg: #e8eaeb; --ink: #141617; --soft: #54595c; --line: #1416172e; --edge: #7b8083; --field: #f4f5f6;
  --red: #e5361a; --red-ink: #c22a10;  /* --red for shapes and big type; --red-ink for small red text and under small white text */
  --font-sans: "Schibsted Grotesk", ui-sans-serif, -apple-system, "Segoe UI", Roboto, "Helvetica Neue", "PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", "Noto Sans CJK SC", "Source Han Sans SC", sans-serif;
  --font-mono: ui-monospace, "SF Mono", Menlo, Consolas, "Liberation Mono", monospace;
  --tight: -.055em; --mid: -.03em; --pad: clamp(20px, 4.6vw, 72px);
}
:lang(zh) { --tight: -.02em; --mid: -.005em; }
*, *::before, *::after { box-sizing: border-box; }
html { -webkit-text-size-adjust: 100%; }
body { margin: 0; background: var(--bg); color: var(--ink); font: 16px/1.55 var(--font-sans); overflow-wrap: break-word; -webkit-font-smoothing: antialiased; }
button { font: inherit; color: inherit; }
a { color: inherit; text-underline-offset: .2em; text-decoration-thickness: 1px; }
img, svg { max-width: 100%; }
.mono { font-family: var(--font-mono); font-size: .92em; }
.dim { color: var(--soft); }
.small, .micro { font-size: 14px; }
.nowrap { white-space: nowrap; }
.sr-only { position: absolute; width: 1px; height: 1px; padding: 0; margin: -1px; overflow: hidden; clip: rect(0 0 0 0); white-space: nowrap; border: 0; }
.r-defs { position: absolute; width: 0; height: 0; overflow: hidden; }

/* actions: a black pill for the main one, underlined words for the rest */
.btn { display: inline-flex; align-items: center; justify-content: center; gap: 8px; min-height: 40px; padding: 0 20px; border: 0; border-radius: 99px;
  background: none; font-size: 15px; font-weight: 600; line-height: 1.2; white-space: nowrap; cursor: pointer; user-select: none; }
.btn svg { flex: none; }
.btn--primary { background: var(--ink); color: #fff; }
.btn--primary:hover { background: #000; }
.btn--outline, .btn--ghost { padding: 0; border-radius: 0; text-decoration: underline; text-decoration-thickness: 1px; text-underline-offset: .3em; }
.btn--outline:hover, .btn--ghost:hover { text-decoration-thickness: 2px; }
.btn--xs { min-height: 28px; font-size: 14px; }
.btn:focus-visible, a:focus-visible, .d12r-ev__view:focus-visible, .d12r-ev__toggle:focus-visible, .d12r-strip__b:focus-visible { outline: 3px solid var(--ink); outline-offset: 3px; border-radius: 4px; }

/* tables: thin lines, no boxes */
.table { width: 100%; border-collapse: collapse; }
.table th { text-align: left; font-weight: 600; font-size: 14px; border-bottom: 1px solid var(--ink); padding: 0 16px 10px 0; white-space: nowrap; }
.table td { padding: 13px 16px 13px 0; border-bottom: 1px solid var(--line); vertical-align: top; }
.table th:last-child, .table td:last-child { padding-right: 0; }
.table .num { width: 3.5em; }
.d12r-scroll { position: relative; overflow-x: auto; }
.table .small, .table .micro { font-size: 15px; }
.table .mono { font-family: inherit; font-size: inherit; }

/* ---------------- the report ---------------- */
.d12r { max-width: 1680px; margin: 0 auto; padding: 0 var(--pad) 56px; }
.d12r-kicker { display: flex; flex-wrap: wrap; justify-content: space-between; gap: 4px 18px; padding: 26px 0; color: var(--soft); }
.d12r-kicker span:first-child { color: var(--ink); font-weight: 700; letter-spacing: -.02em; }
.d12r-cover__row { display: grid; gap: 28px; padding: clamp(20px, 4vw, 56px) 0 clamp(36px, 5vw, 72px); }
.d12r-cover h1 { margin: 0; max-width: 15em; font-size: clamp(38px, 7vw, 112px); font-weight: 650; line-height: .98; letter-spacing: var(--tight); text-wrap: balance; }
:lang(zh) .d12r-cover h1 { line-height: 1.1; }
.d12r-cover__sub { margin: 20px 0 0; font-size: clamp(18px, 1.6vw, 23px); color: var(--soft); letter-spacing: -.01em; }
.d12r-actions { display: flex; flex-direction: row-reverse; flex-wrap: wrap; justify-content: flex-end; align-items: center; gap: 12px 26px; }

/* a section: its name on the left, the content on the right */
.d12r-sec { display: grid; grid-template-columns: minmax(0, 4fr) minmax(0, 7fr); column-gap: clamp(24px, 3vw, 56px); align-content: start; padding: 22px 0 clamp(52px, 6vw, 92px); border-top: 1px solid var(--line); }
.d12r-sec > * { grid-column: 2; min-width: 0; }
.d12r-sec > .d12r-h { grid-column: 1; grid-row: 1 / span 12; }
.d12r-sec > p { margin-top: 0; }
.d12r-sec.d12r-wide, .d12r-sum { display: block; }
.d12r-h { margin: 0; font-size: 20px; font-weight: 650; line-height: 1.3; letter-spacing: -.015em; }
.d12r-h em { display: block; margin-top: 6px; font-size: 15px; font-weight: 400; font-style: normal; letter-spacing: 0; color: var(--soft); }
.d12r-wide > .d12r-h { margin-bottom: 26px; }

/* the verdict, and the score on a pane of glass */
.d12r-sum { padding-top: 0; border-top: 0; }
.d12r-sum > .d12r-h { position: absolute; width: 1px; height: 1px; overflow: hidden; clip: rect(0 0 0 0); }
.d12r-sum__grid { display: grid; grid-template-columns: minmax(0, 7fr) minmax(0, 5fr); gap: clamp(32px, 5vw, 96px); align-items: start; }
.d12r-lede { margin: 0 0 32px; font-size: clamp(25px, 2.7vw, 42px); font-weight: 550; line-height: 1.16; letter-spacing: var(--mid); text-wrap: pretty; }
:lang(zh) .d12r-lede { line-height: 1.38; }
.d12r-points { list-style: none; margin: 0; padding: 0; }
.d12r-points li { display: grid; grid-template-columns: 132px minmax(0, 1fr); gap: 16px; padding: 14px 0; border-top: 1px solid var(--line); }
.d12r-points li.is-plain { grid-template-columns: minmax(0, 1fr); }
.d12r-ref { display: inline-block; margin-right: 8px; font-weight: 650; }
.d12r-stack { position: relative; isolation: isolate; padding: 28px 168px 0 0; }
.d12r-pointer { position: absolute; z-index: -1; right: -12px; top: -56px; width: auto; height: 450px; }
.d12r-pointer path { fill: var(--red); stroke: var(--red); stroke-width: 3; stroke-linejoin: round; }
.d12r-score { padding: clamp(24px, 2.6vw, 38px); border-radius: 28px; background: linear-gradient(140deg, #ffffffc4, #ffffff94);
  -webkit-backdrop-filter: blur(26px); backdrop-filter: blur(26px); box-shadow: inset 0 0 0 1px #ffffff8f, inset 0 1.5px 0 #fff, 0 40px 70px -34px #1416174d; }
.d12r-score__n { display: flex; align-items: baseline; gap: 8px; }
.d12r-score__n b { font-size: clamp(88px, 10vw, 156px); font-weight: 650; line-height: .86; letter-spacing: -.065em; }
.d12r-score__n span { font-size: 20px; }
.d12r-score .dim { color: var(--ink); }
.d12r-score > p { margin: 18px 0 20px; }
.d12r-score > p:last-child { margin: 0; }
.d12r-tally { margin: 0 0 20px; }
.d12r-tally > div { display: grid; grid-template-columns: 96px minmax(0, 1fr); align-items: center; padding: 9px 0; border-top: 1px solid var(--line); }
.d12r-tally dd { margin: 0; display: grid; grid-template-columns: minmax(0, 1fr) 34px; align-items: center; gap: 12px; text-align: right; }
.d12r-bar { height: 6px; border-radius: 9px; background: #1416171a; overflow: hidden; }
.d12r-bar i { display: block; height: 100%; border-radius: 9px; background: var(--ink); }
.d12r-bar--high { background: var(--red) !important; }
.d12r-bar--low { background: var(--edge) !important; }

/* labels: red only for "look here" */
.d12r-sev, .d12r-st, .d12r-pr { display: inline-flex; align-items: center; min-height: 24px; padding: 0 8px; border-radius: 5px; box-shadow: inset 0 0 0 1px var(--ink); font-size: 14px; font-weight: 600; line-height: 1.2; white-space: nowrap; vertical-align: middle; }
.d12r-sev--high, .d12r-st--back, .d12r-pr--broken { background: var(--red-ink); box-shadow: none; color: #fff; }
.d12r-sev--medium, .d12r-st--gone { background: var(--ink); box-shadow: none; color: #fff; }
.d12r-sev--low, .d12r-st--unknown, .d12r-pr--unclear { box-shadow: inset 0 0 0 1px var(--edge); color: var(--soft); }
.d12r-st--new { box-shadow: inset 0 0 0 1px var(--red-ink); color: var(--red-ink); }
.d12r-sub { margin: 44px 0 16px; font-size: 20px; font-weight: 650; letter-spacing: -.015em; }
.d12r-sub em { margin-left: 12px; font-size: 15px; font-weight: 400; font-style: normal; letter-spacing: 0; color: var(--soft); }

/* compared with last time */
.d12r-cmp { display: grid; grid-template-columns: minmax(0, 4fr) minmax(0, 7fr); column-gap: clamp(24px, 3vw, 56px); margin-top: clamp(52px, 6vw, 92px); padding-top: 22px; border-top: 1px solid var(--line); }
.d12r-cmp > * { grid-column: 2; min-width: 0; }
.d12r-cmp > .d12r-cmp__head { grid-column: 1; grid-row: 1 / span 6; }
.d12r-cmp__head h3 { margin: 0 0 6px; font-size: 20px; font-weight: 650; line-height: 1.3; letter-spacing: -.015em; }
.d12r-cmp__tally { display: grid; grid-template-columns: repeat(5, minmax(0, 1fr)); gap: 16px; margin: 0 0 30px; }
.d12r-cmp__tally > div { display: flex; flex-direction: column-reverse; align-items: flex-start; justify-content: flex-end; gap: 10px; }
.d12r-cmp__tally dd { margin: 0; font-size: clamp(40px, 4vw, 64px); font-weight: 650; line-height: .9; letter-spacing: -.05em; }
.d12r-cmp__tally .is-zero dd { color: var(--edge); }
.d12r-cmp__tally .is-zero .d12r-st { background: none; box-shadow: inset 0 0 0 1px var(--edge); color: var(--soft); }
.d12r-cmp > p { margin: 14px 0 0; }
.d12r-cmp > .d12r-cmp__none { margin: 0; max-width: 40em; }

.d12r-scope { margin: 0; }
.d12r-scope > div { display: grid; grid-template-columns: 132px minmax(0, 1fr); gap: 16px; padding: 12px 0; border-bottom: 1px solid var(--line); }
.d12r-scope > div:first-child { padding-top: 0; }
.d12r-scope dt { font-weight: 600; }
.d12r-scope dd { margin: 0; min-width: 0; overflow-wrap: anywhere; }
.d12r-lock { margin-top: 32px; }
.d12r-lock h3 { margin: 0 0 8px; font-size: 20px; font-weight: 650; letter-spacing: -.015em; }
.d12r-lock p { margin: 0 0 12px; }
.d12r-lock ul { list-style: none; margin: 0; padding: 0; display: flex; flex-wrap: wrap; gap: 6px 22px; }
.d12r-lock ul b { margin-left: 6px; }
.d12r-lock ul.d12r-lock__notes { display: block; list-style: disc; padding-left: 20px; }
.d12r-lock__notes li + li { margin-top: 6px; }
.d12r-lock ul + ul.d12r-lock__notes { margin-top: 12px; }

.d12r-list__t { font-weight: 600; text-decoration: none; }
.d12r-list__t:hover { text-decoration: underline; }

/* the steps of the flow, one row each */
.d12r-flow { list-style: none; margin: 0; padding: 0; }
.d12r-flow li { display: grid; grid-template-columns: 52px minmax(0, 1fr) auto; gap: 4px 16px; padding: 16px 0; border-bottom: 1px solid var(--line); }
.d12r-flow li:first-child { padding-top: 0; }
.d12r-flow__top { display: contents; }
.d12r-flow__top > b { grid-row: 1 / span 2; font-size: 38px; font-weight: 650; line-height: .9; letter-spacing: -.05em; }
.d12r-ok { grid-column: 3; grid-row: 1; display: inline-flex; align-items: center; justify-content: flex-end; gap: 5px; font-size: 14px; }
.d12r-ok--stopped { color: var(--red-ink); font-weight: 600; }
.d12r-ok--missed { color: var(--soft); }
.d12r-flow h3 { grid-column: 2; grid-row: 1; margin: 0; font-size: 17px; font-weight: 650; line-height: 1.35; }
.d12r-flow p { grid-column: 2; margin: 0; color: var(--soft); font-size: 15px; }
.d12r-flow__iss { grid-column: 3; max-width: 120px; text-align: right; }
.d12r-flow__iss .d12r-ref { margin: 0 0 0 8px; }

/* one problem: number, name, the marked screenshot, then what to do */
.d12r-details { display: block; }
.d12r-details > .d12r-h { margin-bottom: 28px; }
.d12r-find { padding: 26px 0 clamp(56px, 7vw, 110px); border-top: 1px solid var(--ink); }
.d12r-find:last-child { padding-bottom: 0; }
.d12r-find__head { display: grid; grid-template-columns: minmax(84px, 2fr) minmax(0, 13fr); column-gap: clamp(16px, 2vw, 36px); align-items: start; margin-bottom: 32px; }
.d12r-no { font-size: clamp(60px, 7vw, 112px); font-weight: 650; line-height: .82; letter-spacing: -.065em; }
.d12r-find__meta { display: flex; flex-wrap: wrap; align-items: center; gap: 8px 14px; font-size: 15px; color: var(--soft); }
.d12r-find__head h3 { margin: 12px 0 0; max-width: 25em; font-size: clamp(25px, 2.8vw, 44px); font-weight: 600; line-height: 1.1; letter-spacing: var(--mid); text-wrap: balance; }
:lang(zh) .d12r-find__head h3 { line-height: 1.32; }
.d12r-find__body { display: grid; grid-template-columns: minmax(0, 8fr) minmax(0, 6fr); gap: clamp(28px, 3.6vw, 64px); align-items: start; }

.d12r-ev { margin: 0; position: sticky; top: 20px; min-width: 0; }
.d12r-ev__shot { position: relative; margin: 0 auto; border-radius: 16px; overflow: hidden; background: #fff; box-shadow: 0 0 0 1px var(--line); }  /* a phone screen (phoneShot in render.mjs) is capped in width so it isn't page-tall */
.d12r-ev__view { display: block; width: 100%; padding: 0; border: 0; background: none; cursor: zoom-in; overflow: hidden; }
.d12r-ev__in { position: relative; width: 100%; transform-origin: 0 0; transition: transform .35s ease; }
.d12r-img { display: block; width: 100%; height: auto; }
.d12r-noimg { display: grid; place-items: center; aspect-ratio: 16 / 10; padding: 16px; border-radius: 16px; background: var(--field); color: var(--soft); text-align: center; }
.d12r-box { position: absolute; border: calc(3px / var(--s, 1)) solid var(--red); box-shadow: 0 0 0 calc(2px / var(--s, 1)) #ffffffb3; }
.d12r-box i { position: absolute; left: calc(-3px / var(--s, 1)); top: 0; transform: translateY(-100%); min-width: calc(18px / var(--s, 1)); padding: 0 calc(4px / var(--s, 1));
  background: var(--red-ink); color: #fff; font: 700 calc(12px / var(--s, 1))/calc(18px / var(--s, 1)) var(--font-sans); text-align: center; }
.d12r-ev__toggle { position: absolute; right: 12px; bottom: 12px; min-height: 36px; padding: 0 16px; border: 0; border-radius: 99px; background: var(--ink); color: #fff; font-size: 14px; font-weight: 600; cursor: pointer; }
.d12r-ev__toggle:hover { background: #000; }
.d12r-ev__cap { padding: 14px 0 0; }
.d12r-ev__cap .mono { font-family: inherit; font-size: 14px; color: var(--soft); }
.d12r-ev__cap p { margin: 2px 0 10px; font-weight: 600; }
.d12r-legend { list-style: none; margin: 0; padding: 0; display: flex; flex-wrap: wrap; gap: 8px 20px; }
.d12r-legend li { display: inline-flex; align-items: flex-start; gap: 8px; font-size: 15px; }
.d12r-legend i, .d12r-strip__b span { display: inline-grid; flex: none; place-items: center; min-width: 22px; height: 22px; padding: 0 5px; background: var(--red-ink); color: #fff; font: 700 13px/1 var(--font-sans); }
.d12r-strip { display: flex; flex-wrap: wrap; align-items: center; gap: 12px; margin-top: 18px; }
.d12r-strip__b { position: relative; width: 84px; padding: 0; border: 0; border-radius: 8px; overflow: hidden; background: var(--field); box-shadow: 0 0 0 1px var(--line); cursor: pointer; }
.d12r-strip__b svg, .d12r-strip__b .d12r-noimg { display: block; width: 100%; aspect-ratio: 16 / 10; height: auto; padding: 0; border-radius: 0; font-size: 0; opacity: .6; }
.d12r-strip__b span { position: absolute; left: 0; top: 0; background: var(--ink); }
.d12r-strip__b[aria-selected="true"] { box-shadow: 0 0 0 3px var(--ink); }
.d12r-strip__b[aria-selected="true"] svg, .d12r-strip__b:hover svg { opacity: 1; }
.d12r-strip__n { margin-left: auto; }

.d12r-text { min-width: 0; }
.d12r-text section { padding: 0 0 22px; }
.d12r-text h4 { margin: 0 0 4px; font-size: 16px; font-weight: 650; }
.d12r-text p { margin: 0; }
.d12r-tbl { margin: 0 0 24px; overflow-x: auto; }
.d12r-tbl .table { min-width: 420px; font-size: 15px; }
.d12r-tbl .table th, .d12r-tbl .table td { padding: 8px 12px 8px 0; }
.d12r-tbl p { margin-top: 8px; }
.table .d12r-bad { color: var(--red-ink); font-weight: 700; }
.d12r-basis { list-style: none; margin: 0; padding: 0; }
.d12r-basis li { padding: 12px 0; border-top: 1px solid var(--line); }
.d12r-basis li:first-child { margin-top: 8px; }
.d12r-basis p { margin-bottom: 4px; }
.d12r-next__lede { margin: 0 0 16px; }
.d12r-next { list-style: none; margin: 0; padding: 0; }
.d12r-next li { padding: 18px 0; border-top: 1px solid var(--line); }
.d12r-next__h { display: flex; flex-wrap: wrap; align-items: baseline; gap: 4px 12px; }
.d12r-next__h b { font-size: 17px; font-weight: 650; }
.d12r-next li p { margin: 4px 0 12px; }
.d12r-next__cmd, .d12r-fix { padding: 18px 20px; border-radius: 18px; background: var(--field); }
.d12r-next__cmd { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 8px 24px; }
.d12r-next__p { flex: 1 1 260px; min-width: 0; font: 14px/1.6 var(--font-mono); overflow-wrap: anywhere; }
.d12r-fix__btns { display: flex; flex-direction: row-reverse; justify-content: flex-end; align-items: center; gap: 22px; order: 3; }
.d12r-fix { display: flex; flex-direction: column; }
.d12r-fix__bar { display: contents; }
.d12r-fix__btns .btn--outline { padding: 0 18px; border-radius: 99px; background: var(--ink); color: #fff; text-decoration: none; }
.d12r-fix__btns .btn--outline:hover { background: #000; }
.d12r-fix p { margin: 10px 0 16px; white-space: pre-wrap; }
.d12r-clamp { display: -webkit-box; -webkit-line-clamp: 4; -webkit-box-orient: vertical; overflow: hidden; }

.d12r-log:not(.is-open) tr.is-extra { display: none; }
.d12r-log th { white-space: normal; }
.d12r-log td.r { text-align: right; }
.d12r-more { margin-top: 14px; justify-self: start; }
.d12r-src p { margin: 0; }
.d12r-note { margin: 14px 0 0; }
.d12r-foot { display: flex; justify-content: space-between; flex-wrap: wrap; gap: 8px 32px; padding-top: 22px; border-top: 1px solid var(--line); font-size: 14px; color: var(--soft); }

/* lightbox */
.r-lb { position: fixed; inset: 0; z-index: 95; display: grid; place-items: center; padding: 56px 64px 24px; background: #141617f5; cursor: zoom-out; }
.r-lb[hidden] { display: none; }
.r-lb:focus { outline: none; }
.r-lb__bar { position: fixed; top: 12px; right: 14px; left: 14px; display: flex; align-items: center; gap: 14px; justify-content: flex-end; color: #fff; font-size: 14px; cursor: default; }
.r-lb__count { margin-right: auto; opacity: .9; }
.r-lb__hint { opacity: .75; }
.r-lb__close, .r-lb__nav { display: grid; place-items: center; border: 0; border-radius: 999px; color: #fff; background: rgba(255,255,255,.14); cursor: pointer; }
.r-lb__close { width: 44px; height: 44px; }
.r-lb__nav { position: fixed; top: 50%; transform: translateY(-50%); width: 46px; height: 46px; }
.r-lb__nav--prev { left: 10px; } .r-lb__nav--next { right: 10px; }
.r-lb__close:hover, .r-lb__nav:hover:not(:disabled) { background: rgba(255,255,255,.28); }
.r-lb__nav:disabled { opacity: .25; cursor: default; }
.r-lb__nav[hidden] { display: none; }
.r-lb figure { margin: 0; cursor: default; }
.r-lb__wrap { position: relative; width: min(100%, calc((100vh - 130px) * var(--ar, 1.6))); width: min(calc(100vw - 128px), calc((100vh - 130px) * var(--ar, 1.6))); background: #fff; }
.r-lb__wrap .d12r-img { width: 100%; }
.r-lb figcaption { margin-top: 10px; color: #fff; font-size: 15px; }
.r-lb figcaption b { font-weight: 600; margin-right: 8px; opacity: .8; }

@media (max-width: 1180px) {
  .md-hide { display: none; }
  .d12r-sum__grid { grid-template-columns: minmax(0, 1fr); }
  .d12r-stack { max-width: 640px; margin-top: 40px; }
}
@media (max-width: 960px) {
  .d12r-sec, .d12r-cmp, .d12r-find__body { grid-template-columns: minmax(0, 1fr); }
  .d12r-sec > *, .d12r-sec > .d12r-h, .d12r-cmp > *, .d12r-cmp > .d12r-cmp__head { grid-column: 1; grid-row: auto; }
  .d12r-sec > .d12r-h, .d12r-cmp > .d12r-cmp__head { margin-bottom: 22px; }
  .d12r-ev { position: static; }
}
@media screen and (max-width: 700px) {
  /* a table row becomes a block, so nothing waits off the screen (the whole-site table keeps its columns and scrolls) */
  .d12r-sec:not(.d12r-wide) .d12r-scroll :is(table, tbody) { display: block; }
  .d12r-sec:not(.d12r-wide) .d12r-scroll thead { display: none; }
  .d12r-sec:not(.d12r-wide) .d12r-scroll tr { display: flex; flex-wrap: wrap; align-items: center; gap: 6px 12px; padding: 14px 0; border-bottom: 1px solid var(--line); }
  .d12r-sec:not(.d12r-wide) .d12r-scroll td { width: auto; padding: 0; border: 0; }
  .d12r-sec:not(.d12r-wide) .d12r-scroll td:not(.nowrap, .num, .r, :has(> .d12r-ref, > .d12r-sev:only-child)) { flex: 1 1 100%; }
  .d12r-sec:not(.d12r-wide) .d12r-scroll :is(td:empty, .sm-hide), .d12r-log:not(.is-open) tr.is-extra { display: none !important; }
  .sm-hide { display: none; }
  .d12r-stack { margin-top: 84px; padding: 28px 0 0; }
  .d12r-pointer { right: 8px; top: -92px; height: 290px; }
  .d12r-points li, .d12r-scope > div { grid-template-columns: minmax(0, 1fr); gap: 2px; }
  .d12r-find__head { grid-template-columns: minmax(0, 1fr); row-gap: 20px; }
  .d12r-cmp__tally { grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 24px 16px; }
  .d12r-flow li { grid-template-columns: 38px minmax(0, 1fr); }
  .d12r-flow__top > b { font-size: 30px; }
  .d12r-ok, .d12r-flow__iss { grid-column: 2; grid-row: auto; justify-content: flex-start; max-width: none; text-align: left; }
  .d12r-flow__iss .d12r-ref { margin: 0 8px 0 0; }
  .d12r-strip__b { width: 56px; }
  .d12r-strip__n { display: none; }
  .table td, .table th { padding-right: 12px; }
  .r-lb { padding: 56px 8px 24px; }
  .r-lb__wrap { width: min(calc(100vw - 16px), calc((100vh - 130px) * var(--ar, 1.6))); }
  .r-lb__nav { top: auto; bottom: 14px; transform: none; }
  .r-lb__hint { display: none; }
  /* a wide screenshot shown larger than the screen: pan to read it; the caption stays on screen */
  .r-lb.is-pan { place-items: start; overflow: auto; overscroll-behavior: contain; }
  .r-lb.is-pan figcaption { position: sticky; left: 8px; max-width: calc(100vw - 16px); }
}
@media (prefers-reduced-motion: reduce) { .d12r-ev__in { transition: none; } }

@page { margin: 14mm 12mm; }
@media print {
  :root { --bg: #fff; }
  body { -webkit-print-color-adjust: exact; print-color-adjust: exact; font-size: 12px; }
  .d12r-actions, .d12r-pointer, .d12r-strip, .d12r-ev__toggle, .d12r-fix__btns, .d12r-more, .d12r-next__cmd .btn, .r-lb { display: none !important; }
  .d12r { padding: 0; max-width: none; }
  .d12r-kicker { padding-top: 0; }
  .d12r-cover__row { padding: 12px 0 28px; }
  .d12r-cover h1 { font-size: 44px; }
  .d12r-cover__sub { font-size: 15px; margin-top: 10px; }
  .d12r-lede { font-size: 20px; margin-bottom: 18px; }
  .d12r-sec { padding: 14px 0 30px; }
  .d12r-h, .d12r-cmp__head h3, .d12r-sub, .d12r-lock h3 { font-size: 16px; }
  .d12r-h em, .d12r-sev, .d12r-st, .d12r-pr, .small, .micro, .table .small, .table .micro, .table th, .d12r-ev__cap .mono, .d12r-legend li, .d12r-flow p, .d12r-tbl .table, .d12r-foot { font-size: 11px; }
  .d12r-sum__grid { grid-template-columns: minmax(0, 1fr) 230px; gap: 28px; }
  .d12r-stack { margin: 0; padding: 0; max-width: none; }
  .d12r-score { padding: 18px; background: none; -webkit-backdrop-filter: none; backdrop-filter: none; box-shadow: inset 0 0 0 1px var(--ink); }
  .d12r-score__n b { font-size: 72px; }
  .d12r-tally > div { grid-template-columns: 70px minmax(0, 1fr); }
  .d12r-points li, .d12r-scope > div { grid-template-columns: 100px minmax(0, 1fr); gap: 12px; }
  .d12r-cmp__tally { grid-template-columns: repeat(5, minmax(0, 1fr)); }
  .d12r-cmp__tally dd { font-size: 30px; }
  .d12r-ev { position: static; }
  .d12r-ev__shot { border-radius: 0; }
  .d12r-find { padding: 16px 0 34px; }
  .d12r-find__head { grid-template-columns: 62px minmax(0, 1fr); margin-bottom: 16px; }
  .d12r-no { font-size: 46px; }
  .d12r-find__head h3 { margin-top: 6px; font-size: 20px; }
  .d12r-find__body { grid-template-columns: 1fr 1fr; gap: 20px; }
  .d12r-text section { padding-bottom: 12px; }
  .d12r-text h4 { font-size: 12px; }
  .d12r-find__head, .d12r-ev, .d12r-score, .d12r-flow li, .d12r-basis li, .table tr { break-inside: avoid; }
  .d12r-h, .d12r-find__head { break-after: avoid; }
  .d12r-clamp { display: block; -webkit-line-clamp: unset; overflow: visible; }
  .d12r-log tr.is-extra { display: table-row !important; }
  .d12r-tbl .table { min-width: 0; }
  .md-hide, .sm-hide { display: table-cell; }
  a { text-decoration: none; }
}
`;
