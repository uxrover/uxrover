// The report's inline script (runs in the reader's browser from file://, no network).
// It reads report text only from the DOM and from the JSON data block; it never builds HTML from strings.
function client() {
  "use strict";
  var doc = document;
  var dataEl = doc.getElementById("r-data");
  var data = {};
  try { data = JSON.parse(dataEl ? dataEl.textContent : "{}"); } catch (e) { data = {}; }
  var sets = data.sets || {};
  // the report's words for what this script shows, in the report's language (older reports: Chinese)
  var ui = data.ui || {};
  function say(k, zh) { return typeof ui[k] === "string" ? ui[k] : zh; }
  var SVG = "http://www.w3.org/2000/svg";

  /* ---------- copy ---------- */
  function fallbackCopy(text) {
    var ta = doc.createElement("textarea");
    ta.value = text; ta.setAttribute("readonly", ""); ta.style.position = "fixed"; ta.style.opacity = "0";
    doc.body.appendChild(ta); ta.select();
    var ok = false;
    try { ok = doc.execCommand("copy"); } catch (e) { ok = false; }
    doc.body.removeChild(ta);
    return ok;
  }
  function copyText(text, btn) {
    var label = btn.querySelector("[data-label]");
    var orig = label ? label.textContent : "";
    function done(ok) {
      if (!label) return;
      label.textContent = ok ? say("copied", "已复制") : say("copyFail", "复制失败");
      setTimeout(function () { label.textContent = orig; }, 1800);
    }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(function () { done(true); }, function () { done(fallbackCopy(text)); });
    } else done(fallbackCopy(text));
  }

  /* ---------- evidence: zoom / full page / frame strip ---------- */
  function applyZoom(frame) {
    var inner = frame.querySelector(".d12r-ev__in");
    if (!inner) return;
    var full = frame.getAttribute("data-full") === "1";
    var z = (frame.getAttribute("data-z") || "1,0,0").split(",").map(Number);
    var s = full ? 1 : z[0], x = full ? 0 : z[1], y = full ? 0 : z[2];
    inner.style.transform = "scale(" + s + ") translate(" + (-x * 100) + "%, " + (-y * 100) + "%)";
    inner.style.setProperty("--s", String(s));
    var t = frame.querySelector(".d12r-ev__toggle");
    if (t) t.textContent = full ? say("zoomMarks", "放大到标注") : say("fullPage", "看整页");
  }
  function selectFrame(fig, k) {
    var frames = fig.querySelectorAll(".d12r-ev__frame");
    for (var i = 0; i < frames.length; i++) {
      var on = i === k;
      frames[i].hidden = !on;
      if (on) { frames[i].setAttribute("data-full", "0"); applyZoom(frames[i]); }
    }
    var tabs = fig.querySelectorAll(".d12r-strip__b");
    for (var j = 0; j < tabs.length; j++) tabs[j].setAttribute("aria-selected", j === k ? "true" : "false");
    var n = fig.querySelector(".d12r-strip__n [data-i]");
    if (n) n.textContent = String(k + 1);
  }

  /* ---------- lightbox ---------- */
  var lb = doc.getElementById("r-lb");
  var lbState = { set: null, i: 0, back: null };
  // the phone's Back button closes the enlarged screenshot instead of leaving the report
  var lbHistory = false;
  function el(tag, cls, text) {
    var e = doc.createElement(tag);
    if (cls) e.className = cls;
    if (text != null) e.textContent = text;
    return e;
  }
  function renderLb() {
    var list = sets[lbState.set] || [];
    var shot = list[lbState.i];
    if (!shot) return;
    var wrap = lb.querySelector(".r-lb__wrap");
    var cap = lb.querySelector("figcaption");
    while (wrap.firstChild) wrap.removeChild(wrap.firstChild);
    wrap.style.setProperty("--ar", String(shot.w / shot.h));
    var svg = doc.createElementNS(SVG, "svg");
    svg.setAttribute("class", "d12r-img");
    svg.setAttribute("viewBox", "0 0 " + shot.w + " " + shot.h);
    svg.setAttribute("role", "img");
    svg.setAttribute("aria-label", shot.step + " " + shot.cap);
    var use = doc.createElementNS(SVG, "use");
    use.setAttribute("href", "#" + shot.im);
    svg.appendChild(use);
    wrap.appendChild(svg);
    (shot.boxes || []).forEach(function (b) {
      var box = el("span", "d12r-box");
      box.style.left = b.r[0] * 100 + "%"; box.style.top = b.r[1] * 100 + "%";
      box.style.width = b.r[2] * 100 + "%"; box.style.height = b.r[3] * 100 + "%";
      box.appendChild(el("i", null, String(b.n)));
      wrap.appendChild(box);
    });
    // on a phone, a desktop-wide screenshot fitted to the screen is no bigger than in the page: show it larger
    // and let the reader pan, starting at the first box
    var fit = Math.min(window.innerWidth - 16, (window.innerHeight - 130) * shot.w / shot.h);
    var big = Math.min(shot.w, window.innerWidth * 1.8);
    // (a phone screen already fits a phone: no panning)
    var pan = !!(window.matchMedia && window.matchMedia("(max-width: 700px)").matches) && !shot.phone && big > fit * 1.3;
    wrap.style.width = pan ? big + "px" : "";
    lb.classList.toggle("is-pan", pan);
    lbState.pan = pan ? { w: big, box: (shot.boxes || [])[0] } : null;
    while (cap.firstChild) cap.removeChild(cap.firstChild);
    cap.appendChild(el("b", null, shot.step));
    cap.appendChild(doc.createTextNode(shot.cap));
    var n = list.length;
    lb.querySelector(".r-lb__count").textContent = n > 1 ? lbState.i + 1 + " / " + n : "";
    lb.querySelector(".r-lb__hint").textContent = n > 1 ? say("hintMany", "← → 切换 · Esc 关闭") : say("hintOne", "Esc 关闭");
    var prev = lb.querySelector(".r-lb__nav--prev"), next = lb.querySelector(".r-lb__nav--next");
    prev.hidden = next.hidden = n < 2;
    prev.disabled = lbState.i === 0;
    next.disabled = lbState.i === n - 1;
    lb.setAttribute("aria-label", say("lbAria", "{step} 截图").replace("{step}", shot.step));
  }
  /* scroll a panned screenshot so its first box is in the middle of the screen */
  function centerLb() {
    var p = lbState.pan;
    lb.scrollLeft = 0; lb.scrollTop = 0;
    if (!p || !p.box) return;
    var wrap = lb.querySelector(".r-lb__wrap").getBoundingClientRect();
    // a box wider than the screen starts at its left edge (where its number is); a smaller one is centred
    var bw = p.box.r[2] * wrap.width;
    lb.scrollLeft = wrap.left + p.box.r[0] * wrap.width - (bw > window.innerWidth - 48 ? 24 : (window.innerWidth - bw) / 2);
    lb.scrollTop = wrap.top + (p.box.r[1] + p.box.r[3] / 2) * wrap.height - window.innerHeight / 2;
  }
  function openLb(set, i, from) {
    if (!lb || !sets[set]) return;
    lbState = { set: set, i: i, back: from };
    renderLb();
    lb.hidden = false;
    doc.body.style.overflow = "hidden";
    centerLb();
    lb.focus({ preventScroll: true });
    if (!lbHistory) { try { history.pushState({ rLb: 1 }, ""); lbHistory = true; } catch (e) { /* file:// in some browsers */ } }
  }
  function closeLb(fromBack) {
    if (!lb || lb.hidden) return;
    lb.hidden = true;
    doc.body.style.overflow = "";
    if (lbState.back && lbState.back.focus) lbState.back.focus({ preventScroll: true });
    // closed by the button, Esc or a tap: drop the history entry openLb added, so Back then leaves as usual
    if (lbHistory) { lbHistory = false; if (!fromBack) history.back(); }
  }
  window.addEventListener("popstate", function () { if (lb && !lb.hidden) closeLb(true); else lbHistory = false; });
  function stepLb(d) {
    var n = (sets[lbState.set] || []).length;
    var i = lbState.i + d;
    if (i < 0 || i >= n) return;
    lbState.i = i;
    renderLb();
    centerLb();
  }

  doc.addEventListener("keydown", function (e) {
    if (!lb || lb.hidden) return;
    if (e.key === "Escape") { e.preventDefault(); closeLb(); }
    else if (e.key === "ArrowLeft") { e.preventDefault(); stepLb(-1); }
    else if (e.key === "ArrowRight") { e.preventDefault(); stepLb(1); }
    else if (e.key === "Tab") { e.preventDefault(); lb.querySelector(".r-lb__close").focus(); }
  });

  doc.addEventListener("click", function (e) {
    var t = e.target;
    if (lb && t === lb) { closeLb(); return; }
    var b = t.closest ? t.closest("[data-act]") : null;
    if (!b) return;
    var act = b.getAttribute("data-act");
    if (act === "print") window.print();
    else if (act === "copy-all") { var all = doc.getElementById("r-all-prompts"); if (all) copyText(all.textContent, b); }
    // any copy button copies the marked text in its own block (a fix prompt, a next-check instruction)
    else if (act === "copy") { var p = b.closest("[data-copy-scope]").querySelector("[data-copy-src]"); copyText(p.textContent, b); }
    else if (act === "more") {
      var pr = b.closest(".d12r-fix").querySelector(".d12r-prompt");
      var open = b.getAttribute("aria-expanded") !== "true";
      pr.classList.toggle("d12r-clamp", !open);
      b.setAttribute("aria-expanded", open ? "true" : "false");
      b.textContent = open ? say("less", "收起") : say("more", "看全文");
    } else if (act === "full") {
      var fr = b.closest(".d12r-ev__frame");
      fr.setAttribute("data-full", fr.getAttribute("data-full") === "1" ? "0" : "1");
      applyZoom(fr);
    } else if (act === "frame") selectFrame(b.closest(".d12r-ev"), Number(b.getAttribute("data-i")));
    else if (act === "lb") openLb(b.getAttribute("data-set"), Number(b.getAttribute("data-i")), b);
    else if (act === "lb-close") closeLb();
    else if (act === "lb-prev") stepLb(-1);
    else if (act === "lb-next") stepLb(1);
    else if (act === "log-more") {
      var tbl = doc.getElementById(b.getAttribute("aria-controls"));
      if (tbl) tbl.classList.add("is-open");
      b.hidden = true;
    }
  });

  /* hide 看全文 where the prompt already fits in three lines */
  function fitPrompts() {
    var ps = [].slice.call(doc.querySelectorAll(".d12r-prompt.d12r-clamp"));
    // measure them all, then change them all: one layout instead of one per prompt
    var fits = ps.map(function (p) { return p.scrollHeight <= p.clientHeight + 2; });
    ps.forEach(function (p, i) { p.closest(".d12r-fix").querySelector("[data-act=more]").hidden = fits[i]; });
  }
  fitPrompts();
  var resizing = 0;
  window.addEventListener("resize", function () {
    if (!resizing) resizing = requestAnimationFrame(function () { resizing = 0; fitPrompts(); if (lb && !lb.hidden) { renderLb(); centerLb(); } });
  });
}

export const CLIENT_JS = `(${client.toString()})();`;
