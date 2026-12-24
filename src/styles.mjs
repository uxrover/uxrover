// The report's stylesheet: the demo-12 "proof sheet" look (web/web/src/styles/demo12.css .d12r-* rules,
// tokens from demo11/skins.css data-skin="proof"), rewritten for a standalone file. System fonts only.
export const CSS = `
:root {
  color-scheme: light;
  --ink: #111110; --ink-2: #3B3B38; --ink-3: #66665F; --ink-4: #A3A39B;
  --line: #D8D7D2; --surface: #fff; --surface-2: #F7F6F2; --surface-3: #F2F1ED;
  --bad: #D32F1C; --bad-soft: #FCEDEA;
  --font-sans: ui-sans-serif, -apple-system, "SF Pro Text", "Segoe UI", Roboto, "Helvetica Neue", "PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", "Noto Sans CJK SC", "Source Han Sans SC", sans-serif;
  --font-mono: ui-monospace, "SF Mono", Menlo, Consolas, "Liberation Mono", monospace;
  --serif: "Songti SC", "STSongti-SC-Black", "Noto Serif SC", "Noto Serif CJK SC", "Source Han Serif SC", "SimSun", "Songti TC", serif;
}
*, *::before, *::after { box-sizing: border-box; }
html { -webkit-text-size-adjust: 100%; }
body { margin: 0; background: #fff; color: var(--ink); font: 14px/1.6 var(--font-sans); overflow-wrap: break-word; }
button { font: inherit; color: inherit; }
a { color: inherit; }
img, svg { max-width: 100%; }
.mono { font-family: var(--font-mono); }
.dim { color: var(--ink-3); }
.small { font-size: 12.5px; }
.micro { font-size: 12px; }
.nowrap { white-space: nowrap; }
.sr-only { position: absolute; width: 1px; height: 1px; padding: 0; margin: -1px; overflow: hidden; clip: rect(0 0 0 0); white-space: nowrap; border: 0; }
.r-defs { position: absolute; width: 0; height: 0; overflow: hidden; }

/* buttons: square, ink */
.btn { display: inline-flex; align-items: center; justify-content: center; gap: 6px; height: 38px; padding: 0 18px; border: 2px solid transparent; border-radius: 0;
  background: none; font-size: 13px; font-weight: 600; line-height: 1; white-space: nowrap; cursor: pointer; user-select: none; }
.btn svg { flex: none; }
.btn--sm { height: 32px; padding: 0 12px; font-size: 12.5px; }
.btn--xs { height: 26px; padding: 0 8px; font-size: 12px; border-width: 0; }
.btn--primary { background: var(--ink); border-color: var(--ink); color: #fff; }
.btn--primary:hover { background: #000; }
.btn--outline { background: #fff; border-color: var(--ink); color: var(--ink); }
.btn--outline:hover { background: var(--ink); color: #fff; }
.btn--ghost { color: var(--ink); text-decoration: underline; text-underline-offset: 4px; padding: 0 6px; border-width: 0; }
.btn:focus-visible, a:focus-visible, .d12r-ev__view:focus-visible { outline: 2px solid var(--bad); outline-offset: 2px; }

/* tables */
.table { width: 100%; border-collapse: collapse; font-size: 14px; }
.table th { text-align: left; color: var(--ink-3); font-weight: 600; font-size: 12px; border-bottom: 2px solid var(--ink); padding: 10px 12px; white-space: nowrap; }
.table td { padding: 11px 12px; border-bottom: 1px solid var(--line); vertical-align: top; }
.table th:first-child, .table td:first-child { padding-left: 0; }
.table tbody tr:hover { background: var(--surface-2); }
.table .num { width: 3.5em; }
.d12r-scroll { overflow-x: auto; }

/* ---------------- the report ---------------- */
.d12r { max-width: 1180px; margin: 0 auto; padding: 28px 40px 72px; color: var(--ink); }
.d12r-cover { border-top: 6px solid var(--ink); padding-top: 14px; }
.d12r-kicker { display: flex; flex-wrap: wrap; gap: 4px 18px; font-size: 12px; letter-spacing: .08em; color: var(--ink-3); }
.d12r-kicker span:first-child { color: var(--bad); font-weight: 700; }
.d12r-cover__row { display: flex; justify-content: space-between; align-items: flex-end; gap: 24px; padding: 14px 0 22px; border-bottom: 2px solid var(--ink); }
.d12r-cover h1 { margin: 0; font: 900 clamp(28px, 4vw, 46px)/1.15 var(--serif); letter-spacing: -.01em; }
.d12r-cover__sub { margin: 10px 0 0; font-size: 14px; color: var(--ink-2); }
.d12r-actions { display: flex; flex-wrap: wrap; justify-content: flex-end; gap: 8px; }

.d12r-sec { padding-top: 34px; }
.d12r-h { display: flex; flex-wrap: wrap; align-items: baseline; gap: 4px 12px; margin: 0 0 16px; padding-bottom: 10px; border-bottom: 1px solid var(--ink); font: 900 22px/1.3 var(--serif); }
.d12r-h > span { display: inline-grid; place-items: center; min-width: 26px; height: 26px; padding: 0 4px; border: 2px solid var(--bad); color: var(--bad); font: 900 14px/1 var(--serif); transform: translateY(-2px); }
.d12r-h em { margin-left: auto; font-family: var(--font-sans); font-size: 13px; font-weight: 400; font-style: normal; color: var(--ink-3); }
.d12r-h + .d12r-find { border-top: 0; padding-top: 6px; }

.d12r-sum__grid { display: grid; grid-template-columns: minmax(0, 1fr) 300px; gap: 48px; }
.d12r-lede { margin: 0 0 18px; font: 900 26px/1.45 var(--serif); }
.d12r-points { list-style: none; margin: 0; padding: 0; }
.d12r-points li { display: grid; grid-template-columns: 84px minmax(0, 1fr); gap: 12px; padding: 11px 0; border-top: 1px solid var(--line); font-size: 14.5px; line-height: 1.75; }
.d12r-points li.is-plain { grid-template-columns: minmax(0, 1fr); }
.d12r-points b { font-size: 13px; }
.d12r-points a, .d12r-ref { font-family: var(--font-mono); font-weight: 700; text-decoration: underline; text-underline-offset: 3px; }
.d12r-ref { display: inline-block; margin-right: 6px; font-size: 12.5px; }
.d12r-score { border: 2px solid var(--ink); padding: 18px 20px; align-self: start; }
.d12r-score__n { display: flex; align-items: baseline; gap: 4px; }
.d12r-score__n b { font: 900 64px/1 var(--serif); letter-spacing: -.03em; }
.d12r-score__n span { font-size: 16px; color: var(--ink-3); }
.d12r-score > p { margin: 6px 0 14px; }
.d12r-score > p:last-child { margin-bottom: 0; }
.d12r-tally { margin: 0 0 12px; display: grid; gap: 8px; }
.d12r-tally > div { display: grid; grid-template-columns: 72px minmax(0, 1fr); column-gap: 8px; align-items: center; }
.d12r-tally dd { margin: 0; display: grid; grid-template-columns: minmax(0, 1fr) 30px; align-items: center; gap: 10px; text-align: right; font-size: 13px; }
.d12r-bar { height: 6px; background: var(--surface-3); }
.d12r-bar i { display: block; height: 100%; background: var(--ink-3); }
.d12r-bar--high { background: var(--bad) !important; }
.d12r-bar--medium, .d12r-bar--ok { background: var(--ink) !important; }
.d12r-bar--low { background: var(--ink-4) !important; }

.d12r-sev { display: inline-grid; place-items: center; min-width: 22px; padding: 0 5px; white-space: nowrap; height: 22px; border: 1.5px solid var(--ink); font-size: 12px; font-weight: 700; line-height: 1; vertical-align: middle; }
.d12r-sev--high { background: var(--bad); border-color: var(--bad); color: #fff; }
.d12r-sev--low { border-color: var(--ink-4); color: var(--ink-3); }

.d12r-st { display: inline-flex; align-items: center; padding: 1px 6px; border: 1px solid var(--ink); font-size: 12px; line-height: 18px; white-space: nowrap; color: var(--ink); }
.d12r-st--void { border-style: dashed; }
.d12r-st--new { border-color: var(--bad); color: var(--bad); }
.d12r-sub { display: flex; flex-wrap: wrap; align-items: baseline; gap: 4px 12px; margin: 22px 0 8px; font: 900 16px/1.3 var(--serif); }
.d12r-sub em { margin-left: auto; font-family: var(--font-sans); font-size: 12.5px; font-weight: 400; font-style: normal; color: var(--ink-3); }
.d12r-pr { display: inline-flex; padding: 0 6px; border: 1px solid var(--ink); font-size: 12px; line-height: 18px; white-space: nowrap; }
.d12r-pr--broken { border-color: var(--bad); background: var(--bad); color: #fff; }
.d12r-pr--unclear { border-style: dashed; color: var(--ink-3); }
.d12r-st--back { background: var(--bad); border-color: var(--bad); color: #fff; }
.d12r-st--unknown { border-style: dashed; border-color: var(--ink-4); color: var(--ink-3); }
.d12r-st--gone { background: var(--ink); color: #fff; }
.d12r-cmp { margin-top: 28px; padding: 16px 0 0; border-top: 2px solid var(--ink); }
.d12r-cmp__head { display: flex; flex-wrap: wrap; align-items: baseline; gap: 6px 14px; }
.d12r-cmp__head h3 { margin: 0; font: 900 17px/1.4 var(--serif); }
.d12r-cmp__tally { display: grid; grid-template-columns: repeat(5, minmax(0, 1fr)); margin: 14px 0 6px; border-top: 1px solid var(--line); border-bottom: 1px solid var(--line); }
.d12r-cmp__tally > div { display: flex; align-items: center; justify-content: space-between; gap: 8px; padding: 10px 14px 10px 0; }
.d12r-cmp__tally > div + div { padding-left: 14px; border-left: 1px solid var(--line); }
.d12r-cmp__tally dt { margin: 0; }
.d12r-cmp__tally dd { margin: 0; font: 900 26px/1 var(--serif); }
.d12r-cmp__tally .is-zero dd { color: var(--ink-4); }
.d12r-cmp__tally .is-zero .d12r-st { background: none; border: 1px solid var(--line); color: var(--ink-4); }
.d12r-cmp > p { margin: 8px 0 0; }
.d12r-cmp__none { margin: 10px 0 0; font-size: 14px; color: var(--ink-2); }

.d12r-scope { margin: 0; display: grid; grid-template-columns: 1fr 1fr; border-top: 1px solid var(--line); }
.d12r-scope > div { display: grid; grid-template-columns: 64px minmax(0, 1fr); gap: 12px; padding: 11px 0; border-bottom: 1px solid var(--line); font-size: 14px; line-height: 1.7; }
.d12r-scope > div.is-l { padding-right: 28px; }
.d12r-scope > .wide { grid-column: 1 / -1; }
.d12r-scope dt { color: var(--ink-3); font-size: 13px; }
.d12r-scope dd { margin: 0; min-width: 0; }
.d12r-lock { margin-top: 22px; padding: 14px 16px; border: 1px dashed var(--ink-3); background: var(--surface-2); }
.d12r-lock h3 { margin: 0 0 4px; font: 900 16px/1.4 var(--serif); }
.d12r-lock p { margin: 0 0 8px; font-size: 14px; line-height: 1.7; }
.d12r-lock ul { list-style: none; margin: 0; padding: 0; display: flex; flex-wrap: wrap; gap: 6px 18px; font-size: 13px; }
.d12r-lock ul b { margin-left: 6px; font-family: var(--font-mono); }
.d12r-lock ul.d12r-lock__notes { display: block; list-style: disc; padding-left: 20px; font-size: 14px; line-height: 1.7; }
.d12r-lock ul + ul.d12r-lock__notes { margin-top: 10px; }

.d12r-list__t { font-weight: 600; text-decoration: none; }
.d12r-list__t:hover { text-decoration: underline; }

.d12r-flow { list-style: none; margin: 0; padding: 0; display: grid; grid-template-columns: repeat(var(--n, 5), minmax(0, 1fr)); border-top: 2px solid var(--ink); }
.d12r-flow li { padding: 14px 16px 16px 0; display: flex; flex-direction: column; gap: 6px; }
.d12r-flow li + li { padding-left: 16px; border-left: 1px solid var(--line); }
.d12r-flow__top { display: flex; justify-content: space-between; align-items: center; }
.d12r-flow__top > b { font: 900 22px/1 var(--serif); }
.d12r-ok { display: inline-flex; align-items: center; gap: 3px; font-size: 12px; }
.d12r-ok--stopped { color: var(--bad); }
.d12r-ok--missed { color: var(--ink-3); }
.d12r-flow h3 { margin: 0; font-size: 14px; line-height: 1.5; }
.d12r-flow p { margin: 0; color: var(--ink-2); line-height: 1.65; flex: 1; }
.d12r-flow__iss { padding-top: 8px; border-top: 1px dashed var(--line); }

.d12r-find { padding: 26px 0 34px; border-top: 2px solid var(--ink); }
.d12r-find + .d12r-find { margin-top: 8px; }
.d12r-find__head { display: grid; grid-template-columns: 64px minmax(0, 1fr); gap: 16px; align-items: start; margin-bottom: 18px; }
.d12r-no { font: 900 44px/1 var(--serif); letter-spacing: -.03em; }
.d12r-find__meta { display: flex; flex-wrap: wrap; align-items: center; gap: 6px 14px; font-size: 12.5px; color: var(--ink-3); }
.d12r-find__head h3 { margin: 8px 0 0; font: 900 23px/1.4 var(--serif); }
.d12r-find__body { display: grid; grid-template-columns: minmax(0, 7fr) minmax(0, 5fr); gap: 36px; align-items: start; }

.d12r-ev { margin: 0; position: sticky; top: 16px; min-width: 0; }
.d12r-ev__shot { position: relative; border: 1px solid var(--ink); margin: 0 auto; }  /* a phone screen (phoneShot in render.mjs) is capped in width so it isn't page-tall */
.d12r-ev__view { display: block; width: 100%; padding: 0; border: 0; background: var(--surface-2); cursor: zoom-in; overflow: hidden; }
.d12r-ev__in { position: relative; width: 100%; transform-origin: 0 0; transition: transform .35s ease; }
.d12r-img { display: block; width: 100%; height: auto; }
.d12r-noimg { display: grid; place-items: center; aspect-ratio: 16 / 10; padding: 16px; background: var(--surface-2); color: var(--ink-3); font-size: 13px; text-align: center; }
.d12r-box { position: absolute; border: calc(2px / var(--s, 1)) solid var(--bad); box-shadow: 0 0 0 calc(2px / var(--s, 1)) rgba(255,255,255,.7); }
.d12r-box i { position: absolute; left: calc(-2px / var(--s, 1)); top: 0; transform: translateY(-100%); min-width: calc(18px / var(--s, 1)); padding: 0 calc(4px / var(--s, 1));
  background: var(--bad); color: #fff; font: 700 calc(11px / var(--s, 1))/calc(18px / var(--s, 1)) var(--font-sans); font-style: normal; text-align: center; }
.d12r-ev__toggle { position: absolute; right: 8px; bottom: 8px; padding: 4px 10px; border: 1px solid var(--ink); background: #fff; font-size: 12px; cursor: pointer; }
.d12r-ev__toggle:hover { background: var(--ink); color: #fff; }
.d12r-ev__cap { padding: 10px 0 0; font-size: 13px; }
.d12r-ev__cap .mono { font-size: 11.5px; color: var(--ink-3); }
.d12r-ev__cap p { margin: 4px 0 8px; font-weight: 600; line-height: 1.6; }
.d12r-legend { list-style: none; margin: 0; padding: 0; display: flex; flex-wrap: wrap; gap: 6px 16px; }
.d12r-legend li { display: inline-flex; align-items: center; gap: 6px; font-size: 12.5px; color: var(--ink-2); }
.d12r-legend i, .d12r-strip__b span { display: inline-grid; place-items: center; min-width: 18px; height: 18px; padding: 0 4px; background: var(--bad); color: #fff; font: 700 11px/1 var(--font-sans); font-style: normal; }
.d12r-strip { display: flex; flex-wrap: wrap; align-items: center; gap: 8px; margin-top: 12px; padding-top: 12px; border-top: 1px solid var(--line); }
.d12r-strip__b { position: relative; width: 72px; padding: 0; border: 1px solid var(--line); background: var(--surface-2); cursor: pointer; opacity: .6; }
.d12r-strip__b svg, .d12r-strip__b .d12r-noimg { display: block; width: 100%; aspect-ratio: 16 / 10; height: auto; padding: 0; font-size: 0; }
.d12r-strip__b span { position: absolute; left: -1px; top: -1px; background: var(--ink); }
.d12r-strip__b[aria-selected="true"] { opacity: 1; outline: 2px solid var(--ink); outline-offset: 1px; }
.d12r-strip__b[aria-selected="true"] span { background: var(--bad); }
.d12r-strip__b:hover { opacity: 1; }
.d12r-strip__n { margin-left: auto; }

.d12r-text { min-width: 0; }
.d12r-text section { padding: 0 0 14px; }
.d12r-text h4 { margin: 0 0 4px; font-size: 12px; letter-spacing: .06em; color: var(--ink-3); font-weight: 600; }
.d12r-text p { margin: 0; font-size: 14.5px; line-height: 1.8; }
.d12r-tbl { margin: 0 0 16px; overflow-x: auto; }
.d12r-tbl .table { min-width: 460px; font-size: 12.5px; }
.d12r-tbl th, .d12r-tbl td { padding: 6px 8px 6px 0; }
.d12r-tbl p { margin-top: 6px; font-size: 12px; }
.d12r-bad { color: var(--bad); font-weight: 700; text-decoration: underline wavy var(--bad); text-underline-offset: 3px; }
.d12r-basis { list-style: none; margin: 0; padding: 0; }
.d12r-basis li { padding: 8px 0 8px 12px; border-left: 2px solid var(--ink); }
.d12r-basis li + li { margin-top: 8px; }
.d12r-basis p { font-size: 14px; line-height: 1.65; }
.d12r-basis i, .d12r-src i { font-style: italic; }
.d12r-next__lede { margin: 0 0 12px; }
.d12r-next { list-style: none; margin: 0; padding: 0; border-top: 1px solid var(--line); }
.d12r-next li { padding: 12px 0; border-bottom: 1px solid var(--line); }
.d12r-next__h { display: flex; flex-wrap: wrap; align-items: baseline; gap: 4px 12px; }
.d12r-next__h b { font-size: 15px; }
.d12r-next li p { margin: 4px 0 8px; font-size: 14px; line-height: 1.7; color: var(--ink-2); }
.d12r-next__cmd { display: flex; flex-wrap: wrap; align-items: center; gap: 8px 10px; }
.d12r-next__p { flex: 1 1 260px; min-width: 0; padding: 6px 10px; background: var(--surface-2); border: 1px solid var(--line); font: 13px/1.6 var(--font-mono); overflow-wrap: anywhere; }
.d12r-fix { margin-top: 6px; border: 1px solid var(--ink); background: var(--surface-2); padding: 10px 12px 12px; }
.d12r-fix__bar { display: flex; flex-wrap: wrap; align-items: center; gap: 4px 10px; margin-bottom: 8px; }
.d12r-fix__bar b { font-size: 13px; }
.d12r-fix__btns { margin-left: auto; display: flex; gap: 6px; }
.d12r-fix__btns .btn--outline { background: #fff; }
.d12r-fix p { font-size: 13px; line-height: 1.75; color: var(--ink-2); white-space: pre-wrap; }
.d12r-clamp { display: -webkit-box; -webkit-line-clamp: 3; -webkit-box-orient: vertical; overflow: hidden; }

.d12r-log:not(.is-open) tr.is-extra { display: none; }
.d12r-log th { white-space: normal; }
.d12r-log td.r { text-align: right; }
.d12r-more { margin-top: 12px; }
.d12r-src i { color: var(--ink-3); margin-left: 4px; }
.d12r-src p { margin: 0 0 2px; }
.d12r-note { margin-top: 10px; }
.d12r-foot { display: flex; justify-content: space-between; flex-wrap: wrap; gap: 8px; margin-top: 48px; padding-top: 12px; border-top: 6px solid var(--ink); font-size: 12px; color: var(--ink-3); }

/* lightbox */
.r-lb { position: fixed; inset: 0; z-index: 95; display: grid; place-items: center; padding: 56px 64px 24px; background: rgba(18, 20, 22, .88); cursor: zoom-out; }
.r-lb[hidden] { display: none; }
.r-lb:focus { outline: none; }
.r-lb__bar { position: fixed; top: 12px; right: 14px; left: 14px; display: flex; align-items: center; gap: 14px; justify-content: flex-end; color: #fff; font-size: 12.5px; cursor: default; }
.r-lb__count { margin-right: auto; font-family: var(--font-mono); opacity: .9; }
.r-lb__hint { opacity: .75; }
.r-lb__close, .r-lb__nav { display: grid; place-items: center; border: 0; border-radius: 999px; color: #fff; background: rgba(255,255,255,.14); cursor: pointer; }
.r-lb__close { width: 34px; height: 34px; }
.r-lb__nav { position: fixed; top: 50%; transform: translateY(-50%); width: 46px; height: 46px; }
.r-lb__nav--prev { left: 10px; } .r-lb__nav--next { right: 10px; }
.r-lb__close:hover, .r-lb__nav:hover:not(:disabled) { background: rgba(255,255,255,.28); }
.r-lb__nav:disabled { opacity: .25; cursor: default; }
.r-lb__nav[hidden] { display: none; }
.r-lb figure { margin: 0; cursor: default; }
.r-lb__wrap { position: relative; width: min(100%, calc((100vh - 130px) * var(--ar, 1.6))); width: min(calc(100vw - 128px), calc((100vh - 130px) * var(--ar, 1.6))); background: #fff; }
.r-lb__wrap .d12r-img { width: 100%; }
.r-lb figcaption { margin-top: 10px; color: #fff; font-size: 13px; }
.r-lb figcaption b { font-family: var(--font-mono); font-weight: 600; margin-right: 8px; opacity: .8; }

@media (max-width: 1100px) { .md-hide { display: none; } }
@media (max-width: 960px) {
  .d12r { padding: 20px 16px 56px; }
  .d12r-cover__row { flex-direction: column; align-items: flex-start; }
  .d12r-actions { justify-content: flex-start; }
  .d12r-sum__grid, .d12r-find__body { grid-template-columns: minmax(0, 1fr); gap: 24px; }
  .d12r-ev { position: static; }
  .d12r-flow { grid-template-columns: minmax(0, 1fr); }
  .d12r-flow li + li { padding-left: 0; border-left: 0; border-top: 1px solid var(--line); }
  .d12r-scope { grid-template-columns: minmax(0, 1fr); }
  .d12r-scope > div.is-l { padding-right: 0; }
  .d12r-points li { grid-template-columns: minmax(0, 1fr); gap: 2px; }
  .d12r-find__head { grid-template-columns: 48px minmax(0, 1fr); }
  .d12r-no { font-size: 34px; }
  .d12r-strip__b { width: 52px; }
  .d12r-strip__n { display: none; }
  .d12r-cmp__tally { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  .d12r-cmp__tally > div + div { border-left: 0; padding-left: 0; }
  .d12r-cmp__tally > div:nth-child(even) { padding-left: 14px; border-left: 1px solid var(--line); }
  .r-lb { padding: 56px 8px 24px; }
  .r-lb__wrap { width: min(calc(100vw - 16px), calc((100vh - 130px) * var(--ar, 1.6))); }
  .r-lb__nav { top: auto; bottom: 14px; transform: none; }
}
@media (max-width: 700px) {
  .sm-hide { display: none; }
  .d12r-h { font-size: 20px; }
  .d12r-h em { margin-left: 0; width: 100%; }
  .d12r-lede { font-size: 22px; }
  .d12r-find__head h3 { font-size: 20px; }
  .d12r-score__n b { font-size: 52px; }
  .table td, .table th { padding-left: 8px; padding-right: 8px; }
  .r-lb__hint { display: none; }
  /* a wide screenshot shown larger than the screen: pan to read it; the caption stays on screen */
  .r-lb.is-pan { place-items: start; overflow: auto; overscroll-behavior: contain; }
  .r-lb.is-pan figcaption { position: sticky; left: 8px; max-width: calc(100vw - 16px); }
}

@page { margin: 14mm 12mm; }
@media print {
  body { -webkit-print-color-adjust: exact; print-color-adjust: exact; font-size: 12px; }
  .d12r-actions, .d12r-strip, .d12r-ev__toggle, .d12r-fix__btns, .d12r-more, .d12r-next__cmd .btn, .r-lb { display: none !important; }
  .d12r { padding: 0; max-width: none; }
  .d12r-ev { position: static; }
  .d12r-find__head, .d12r-ev, .d12r-score, .d12r-flow li, .d12r-basis li, .table tr { break-inside: avoid; }
  .d12r-h { break-after: avoid; }
  .d12r-clamp { display: block; -webkit-line-clamp: unset; overflow: visible; }
  .d12r-sum__grid { grid-template-columns: minmax(0, 1fr) 240px; gap: 28px; }
  .d12r-find__body { grid-template-columns: 1fr 1fr; gap: 20px; }
  .d12r-log tr.is-extra { display: table-row !important; }
  .d12r-points li { grid-template-columns: 72px minmax(0, 1fr); gap: 10px; }
  .d12r-cmp__tally { grid-template-columns: repeat(5, minmax(0, 1fr)); }
  .d12r-cmp__tally > div, .d12r-cmp__tally > div:nth-child(even) { padding-left: 0; border-left: 0; }
  .d12r-cmp__tally > div + div { padding-left: 10px; border-left: 1px solid var(--line); }
  .d12r-cmp__tally dd { font-size: 20px; }
  .d12r-tbl .table { min-width: 0; }
  .table tbody tr:hover { background: none; }
  .md-hide, .sm-hide { display: table-cell; }
  a { text-decoration: none; }
}
`;
