"use strict";
(() => {
  var __defProp = Object.defineProperty;
  var __export = (target, all) => {
    for (var name in all)
      __defProp(target, name, { get: all[name], enumerable: true });
  };

  // src/content/page.ts
  var page_exports = {};
  __export(page_exports, {
    findButton: () => findButton,
    pageState: () => pageState,
    pressRating: () => pressRating,
    readCard: () => readCard,
    revealAnswer: () => revealAnswer,
    sleep: () => sleep,
    waitFor: () => waitFor
  });

  // src/lib/cardText.ts
  var BUTTON_PATTERNS = {
    show: /(show\s*answer|antwort\s*(zeigen|anzeigen)|aufdecken|lösung\s*zeigen)/i,
    again: /^\s*(again|nochmal|erneut|wiederholen)\b/i,
    hard: /^\s*(hard|schwer|schwierig)\b/i,
    good: /^\s*(good|gut)\b/i,
    easy: /^\s*(easy|einfach|leicht)\b/i
  };
  function buttonMatches(kind, label) {
    const pattern = BUTTON_PATTERNS[kind];
    const flat = label.replace(/\s+/g, " ").trim();
    const withoutInterval = flat.replace(/^[<>\d.,\s]*(s|m|min|h|d|t|mo|y|j)?\b\s*/i, "");
    const lastLine = label.trim().split("\n").pop() || "";
    return pattern.test(withoutInterval) || pattern.test(lastLine);
  }
  var HINT_LINE = /^(antwort aufdecken|antwort zeigen|show answer|tap to (show|reveal)|klicken zum aufdecken)\b.*$/i;
  function tidyLines(raw) {
    return raw.split("\n").map((l4) => l4.trim()).filter((l4) => !HINT_LINE.test(l4)).join("\n").replace(/\n{3,}/g, "\n\n").trim();
  }
  function subtractLines(full, front) {
    const seen = new Set(front.split("\n").map((l4) => l4.trim()).filter(Boolean));
    return full.split("\n").filter((l4) => !seen.has(l4.trim())).join("\n").replace(/^(antwort|answer|lösung|loesung)\s*:?\s*\n/i, "").replace(/\n{3,}/g, "\n\n").trim();
  }

  // src/lib/grading.ts
  var RATINGS = ["again", "hard", "good", "easy"];
  var RATING_NAME = { again: "Again", hard: "Hard", good: "Good", easy: "Easy" };
  var RATING_SPOKEN = { again: "Nochmal", hard: "Schwer", good: "Gut", easy: "Einfach" };

  // src/content/page.ts
  var RATING_KEY = { again: "1", hard: "2", good: "3", easy: "4" };
  var sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
  async function waitFor(check, timeout = 4e3) {
    const deadline = Date.now() + timeout;
    while (Date.now() < deadline) {
      const value = check();
      if (value) return value;
      await sleep(80);
    }
    return null;
  }
  function isVisible(el) {
    if (!el?.isConnected) return false;
    const box = el.getBoundingClientRect();
    if (box.width === 0 && box.height === 0) return false;
    const style = getComputedStyle(el);
    return style.visibility !== "hidden" && style.display !== "none" && style.opacity !== "0";
  }
  var buttonLabel = (el) => el.innerText || el.value || el.getAttribute("aria-label") || "";
  function findButton(kind) {
    const candidates = document.querySelectorAll("button, [role=button], input[type=button], input[type=submit]");
    return [...candidates].find((el) => isVisible(el) && !el.disabled && buttonMatches(kind, buttonLabel(el))) ?? null;
  }
  function pageState() {
    if (RATINGS.some((rating) => findButton(rating))) return "answer";
    if (findButton("show")) return "question";
    return "none";
  }
  function cleanText(el) {
    const clone = el.cloneNode(true);
    clone.querySelectorAll("button, script, style, nav, header, footer, [role=button], #anki-voice-coach-host").forEach((node) => node.remove());
    const holder = document.createElement("div");
    holder.style.cssText = "position:absolute;left:-99999px;top:0;width:800px";
    holder.appendChild(clone);
    document.body.appendChild(holder);
    const raw = holder.innerText || clone.textContent || "";
    holder.remove();
    return tidyLines(raw);
  }
  function cardRoot() {
    for (const selector of ["#qa", ".qa", "#quiz", ".card", "main", "#main", "body"]) {
      const el = document.querySelector(selector);
      if (isVisible(el) && cleanText(el).length > 0) return el;
    }
    return document.body;
  }
  function rangeText(range) {
    const div = document.createElement("div");
    div.style.whiteSpace = "pre-wrap";
    div.appendChild(range.cloneContents());
    return cleanText(div);
  }
  function readCard() {
    const root = cardRoot();
    const divider = root.querySelector("hr#answer, #answer");
    if (divider?.tagName !== "HR") return { full: cleanText(root) };
    const before = document.createRange();
    before.setStart(root, 0);
    before.setEndBefore(divider);
    const after = document.createRange();
    after.setStartAfter(divider);
    after.setEnd(root, root.childNodes.length);
    return { front: rangeText(before), back: rangeText(after) };
  }
  function pressKey(key) {
    const init = { key, code: key === " " ? "Space" : `Digit${key}`, bubbles: true, cancelable: true };
    document.activeElement?.blur?.();
    document.dispatchEvent(new KeyboardEvent("keydown", init));
    document.dispatchEvent(new KeyboardEvent("keyup", init));
  }
  async function revealAnswer(front) {
    const button = findButton("show");
    if (button) button.click();
    else pressKey(" ");
    const revealed = await waitFor(() => pageState() === "answer", 4e3);
    if (!revealed) throw new Error("Antwort konnte nicht aufgedeckt werden.");
    await sleep(150);
    const card = readCard();
    if (card.back !== void 0) return card.back;
    return subtractLines(card.full, front) || card.full;
  }
  function pressRating(rating) {
    const button = findButton(rating);
    if (button) button.click();
    else pressKey(RATING_KEY[rating]);
  }

  // node_modules/preact/dist/preact.mjs
  var n;
  var t;
  var r;
  var i;
  var f;
  var u;
  var o;
  var e;
  var l;
  var c;
  var a;
  var s;
  var h = /* @__PURE__ */ Symbol.for("pv");
  var p = {};
  var y = [];
  var v = /^m(i|n|o|s|text|space)$/;
  var w = Array.isArray;
  var d = y.slice;
  var _ = Object.assign;
  function g(n3) {
    n3 && n3.parentNode && n3.remove();
  }
  function k(n3, t4, r5) {
    var i4, f5, u4, o5 = {}, e4 = arguments.length;
    for (u4 in t4) "key" == u4 ? i4 = t4[u4] : "ref" == u4 && "function" != typeof n3 ? f5 = t4[u4] : o5[u4] = t4[u4];
    return e4 > 2 && (o5.children = e4 > 3 ? d.call(arguments, 2) : r5), m(n3, o5, i4, f5, null);
  }
  function m(r5, i4, f5, u4, o5) {
    var e4 = { type: r5, props: i4, key: f5, ref: u4, __k: null, __: null, __b: 0, __e: null, __c: null, constructor: h, __v: o5 || ++t, __i: -1, __u: 0 };
    return !o5 && n.vnode && n.vnode(e4), e4;
  }
  function $(n3) {
    return n3.children;
  }
  function x(n3, t4) {
    this.props = n3, this.context = t4, this.__g = 0;
  }
  function S(n3, t4) {
    if (null != t4) {
      for (var r5; t4 < n3.__k.length; t4++) if ((r5 = n3.__k[t4]) && r5.__e) return r5.__e;
      if ("function" != typeof n3.type || n3.props.__P) return null;
    }
    return n3.__ && S(n3.__, n3.__i + 1);
  }
  function C(t4) {
    (8 & t4.__g || (t4.__g |= 8, i.push(t4), u++)) && f == n.debounceRendering || ((f = n.debounceRendering) || queueMicrotask)(j);
  }
  function j() {
    try {
      for (var t4, r5, e4, l4, c4, a5, s3, p3 = 1; i.length; ) if (n.__k && n.__k(), i.length > p3 && i.sort(o), t4 = i.shift(), p3 = i.length, t4 && 8 & t4.__g && (c4 = t4.__P) && (l4 = (r5 = t4.__v).__e, a5 = [], s3 = [], (e4 = _({ constructor: h }, r5)).__v = r5.__v + 1, n.vnode && n.vnode(e4), N(c4, e4, r5, t4.__n, c4.namespaceURI, 32 & r5.__u ? [l4] : null, a5, l4 || S(r5), 32 & r5.__u, s3), e4.__v = r5.__v, e4.__.__k[e4.__i] = e4, B(a5, e4, s3), r5.__ = r5.__e = null, e4.__e != l4)) for (; (e4 = e4.__) && e4.__c && !e4.props.__P; ) e4.__e = null, e4.__k.some(function(n3) {
        return n3 && (e4.__e = n3.__e);
      });
    } finally {
      (u = i.length) && (f || queueMicrotask)(j);
    }
  }
  function L(n3, t4, r5, i4, f5, u4, o5, e4, l4, c4, a5) {
    var s3, h4, v4, d4, _5, g4, k4, b3 = i4.__k || y;
    for (w(t4) || (t4 = [t4]), l4 = H(r5, t4, b3, l4, g4 = t4.length), s3 = 0; s3 < g4; s3++) null != (v4 = r5.__k[s3]) && (h4 = ~v4.__i && b3[v4.__i] || p, v4.__i = s3, k4 = N(n3, v4, h4, f5, u4, o5, e4, l4, c4, a5), d4 = v4.__e, (h4.ref != v4.ref || 8 & h4.__u) && (h4.ref && E(h4.ref, null, v4, h4), v4.ref && a5.push(v4.ref, v4.__c || d4, v4)), _5 = _5 || d4, !(4 & v4.__u) || v4.__v && l4 && l4 == h4.__e && "function" == typeof v4.type ? "function" == typeof v4.type && void 0 !== k4 ? l4 = k4 : d4 && (l4 = d4.nextSibling) : l4 = I(v4, l4, n3, !h4.__v), h4.__ && (h4.__ = h4.__e = null), v4.__u &= -21);
    return r5.__e = _5, l4;
  }
  function H(n3, t4, r5, i4, f5) {
    var u4, o5, e4, l4, c4, a5, s3, p3, y5, v4 = r5.length, d4 = v4, _5 = 0, g4 = 0, k4 = n3.__k = Array(f5);
    for (u4 = 0; u4 < f5; u4++) null != (o5 = t4[u4]) && "boolean" != typeof o5 && "function" != typeof o5 ? ("object" != typeof o5 || o5.constructor === String ? o5 = k4[u4] = m(null, o5) : w(o5) ? o5 = k4[u4] = m($, { children: o5 }) : o5.constructor === h && o5.__b ? o5 = k4[u4] = m(o5.type, o5.props, o5.key, o5.ref, o5.__v) : k4[u4] = o5, l4 = u4 + _5, o5.__ = n3, o5.__b = n3.__b + 1, e4 = null, ~(c4 = o5.__i = A(o5, r5, l4, d4)) && (d4--, (e4 = r5[c4]) && (e4.__u |= 2)), e4 && e4.__v ? (o5.__u |= 16, c4 == l4 - 1 ? _5-- : c4 == l4 + 1 ? _5++ : c4 != l4 && (c4 > l4 ? _5-- : _5++, g4 = 1)) : (~c4 || (f5 > v4 ? _5-- : f5 < v4 && _5++), "function" != typeof o5.type && (o5.__u |= 4))) : k4[u4] = null;
    if (g4) {
      for (a5 = [], s3 = [], u4 = 0; u4 < f5; u4++) if ((o5 = k4[u4]) && 16 & o5.__u) {
        for (_5 = 0, p3 = a5.length; _5 < p3; ) a5[y5 = _5 + p3 >> 1] < o5.__i ? _5 = y5 + 1 : p3 = y5;
        a5[_5] = o5.__i, s3[u4] = _5 + 1;
      }
      for (_5 = a5.length; u4--; ) s3[u4] && (s3[u4] == _5 ? _5-- : k4[u4].__u |= 4);
    }
    if (d4) for (u4 = 0; u4 < v4; u4++) !(e4 = r5[u4]) || 2 & e4.__u || (e4.__e == i4 && (i4 = S(e4)), F(e4, e4));
    return i4;
  }
  function I(n3, t4, r5, i4) {
    var f5, u4, o5, e4, l4;
    if ("function" == typeof n3.type) {
      if (n3.props.__P) return t4;
      if (f5 = n3.__k) for (u4 = 0; u4 < f5.length; u4++) (o5 = f5[u4]) && (o5.__ = n3, t4 = I(o5, t4, r5, false));
      return t4;
    }
    for (t4 && !t4.parentNode && (t4 = S(n3)) && !t4.parentNode && (t4 = null), e4 = n3.__e, l4 = t4; l4 && 8 == l4.nodeType; ) l4 = l4.nextSibling;
    for (e4 != l4 && (!i4 && r5.moveBefore && e4.parentNode ? r5.moveBefore(e4, t4) : r5.insertBefore(e4, t4 || null)), t4 = e4; (t4 = t4 && t4.nextSibling) && 8 == t4.nodeType && !t4.data.startsWith("$s"); ) ;
    return t4;
  }
  function q(n3, t4) {
    return t4 = t4 || [], null != n3 && "boolean" != typeof n3 && (w(n3) ? n3.some(function(n4) {
      q(n4, t4);
    }) : t4.push(n3)), t4;
  }
  function A(n3, t4, r5, i4) {
    var f5, u4 = n3.key, o5 = n3.type, e4 = t4[r5], l4 = e4 && !(2 & e4.__u);
    if (null === e4 && null == u4 || l4 && u4 == e4.key && o5 == e4.type) return r5;
    if (i4 > (l4 ? 1 : 0)) {
      for (f5 = r5 - 1; f5 >= 0; f5--) if ((e4 = t4[f5]) && !(2 & e4.__u) && u4 == e4.key && o5 == e4.type) return f5;
      for (f5 = r5 + 1; f5 < t4.length; f5++) if ((e4 = t4[f5]) && !(2 & e4.__u) && u4 == e4.key && o5 == e4.type) return f5;
    }
    return -1;
  }
  function O(n3, t4, r5) {
    null == r5 && (r5 = ""), "-" == t4[0] ? n3.setProperty(t4, r5) : n3[t4] = r5;
  }
  function P(n3, t4, r5, i4, f5) {
    var u4, o5;
    if ("style" == t4) if ("string" == typeof r5) n3.style.cssText = r5;
    else {
      if ("string" == typeof i4 && (n3.style.cssText = i4 = ""), i4) for (t4 in i4) r5 && t4 in r5 || O(n3.style, t4);
      if (r5) for (t4 in r5) i4 && r5[t4] === i4[t4] || O(n3.style, t4, r5[t4]);
    }
    else if ("o" == t4[0] && "n" == t4[1]) "function" != typeof r5 && (r5 = null), (n3.__e || (n3.__e = {}))[t4] = r5, r5 && "function" == typeof i4 || (o5 = a[t4] || (a[t4] = T(t4)), (n3.__a || (n3.__a = {}))[t4] = c, u4 = t4 != (t4 = t4.replace(l, "$1")), (t4 = t4.slice(2))[0] < "a" && (t4 = t4.toLowerCase()), r5 ? n3.addEventListener(t4, o5, u4) : n3.removeEventListener(t4, o5, u4));
    else {
      if ("http://www.w3.org/2000/svg" == f5) t4 = t4.replace(/xlink(H|:h)/, "h").replace(/sName$/, "s");
      else if ("width" != t4 && "height" != t4 && "href" != t4 && "list" != t4 && "form" != t4 && "tabIndex" != t4 && "download" != t4 && "rowSpan" != t4 && "colSpan" != t4 && "role" != t4 && "popover" != t4 && t4 in n3) try {
        return void (n3[t4] = null == r5 ? "" : r5);
      } catch (n4) {
      }
      if ("function" == typeof r5) return;
      null == r5 || false === r5 && "-" != t4[4] ? n3.removeAttribute(t4) : n3.setAttribute(t4, "popover" == t4 && 1 == r5 ? "" : r5);
    }
  }
  function T(t4) {
    return function(r5) {
      var i4 = this.__e;
      if (i4) {
        if (i4 = i4[t4], null == r5[e]) r5[e] = c++;
        else if (r5[e] < this.__a[t4]) return;
        return i4(n.event ? n.event(r5) : r5);
      }
    };
  }
  function N(t4, r5, i4, f5, u4, o5, e4, l4, c4, a5) {
    var s3, p3, v4, w4, d4, k4, b3, m5, M, C4, j4, H2, I2, q3, A4, O4, P4, T4, N2 = r5.type;
    if (r5.constructor !== h) return null;
    128 & i4.__u && (c4 = 32 & i4.__u, s3 = i4.__c.__z) && (r5.__u |= c4, p3 = o5 = [], 8 == s3.nodeType ? l4 = V(s3, o5) : o5.push(s3), l4 = o5[0] || l4), (s3 = n.__b) && s3(r5);
    n: if ("function" == typeof N2) {
      v4 = e4.length;
      try {
        if (m5 = r5.props, M = (s3 = N2.prototype) && s3.render, C4 = (s3 = N2.contextType) && f5[s3.__c], j4 = s3 ? C4 ? C4.props.value : s3.__ : f5, (w4 = i4.__c) ? (r5.__c = w4, 2 & w4.__g && (w4.__g |= 1)) : (M ? r5.__c = w4 = new N2(m5, j4) : (r5.__c = w4 = new x(m5, j4), w4.constructor = N2, w4.render = G), C4 && C4.sub(w4), w4.state || (w4.state = {}), w4.__n = f5, w4.__g |= 8, w4.__h = [], w4.__k = []), M && (w4.__s || (w4.__s = w4.state), N2.getDerivedStateFromProps && (w4.__s == w4.state && (w4.__s = _({}, w4.__s)), _(w4.__s, N2.getDerivedStateFromProps(m5, w4.__s)))), d4 = w4.props, k4 = w4.state, w4.__v = r5, i4.__c) {
          if (m5 !== d4 && M && !N2.getDerivedStateFromProps && w4.componentWillReceiveProps && w4.componentWillReceiveProps(m5, j4), r5.__v == i4.__v && !(8 & w4.__g) || !(4 & w4.__g) && w4.shouldComponentUpdate && false === w4.shouldComponentUpdate(m5, w4.__s, j4)) {
            r5.__v != i4.__v && (w4.props = m5, w4.state = w4.__s, w4.__g &= -9), r5.__e = i4.__e, r5.__k = i4.__k, r5.__k.some(function(n3) {
              n3 && (n3.__ = r5);
            }), y.push.apply(w4.__h, w4.__k), w4.__k = [], w4.__h.length && e4.push(w4), l4 = S(i4);
            break n;
          }
          w4.componentWillUpdate && w4.componentWillUpdate(m5, w4.__s, j4), M && w4.componentDidUpdate && w4.__h.push(function() {
            w4.componentDidUpdate(d4, k4, b3);
          });
        } else M && !N2.getDerivedStateFromProps && w4.componentWillMount && w4.componentWillMount(), M && w4.componentDidMount && w4.__h.push(w4.componentDidMount);
        w4.context = j4, w4.props = m5, w4.__P = t4, w4.__g &= -5, H2 = n.__r, I2 = M ? 1 : 25;
        do {
          w4.__g &= -9, H2 && H2(r5), s3 = w4.render(w4.props, w4.state = w4.__s, w4.context);
        } while (8 & w4.__g && --I2);
        M && (y.push.apply(w4.__h, w4.__k), w4.__k = []), w4.state = w4.__s, w4.getChildContext && (f5 = _({}, f5, w4.getChildContext())), M && i4.__c && w4.getSnapshotBeforeUpdate && (b3 = w4.getSnapshotBeforeUpdate(d4, k4)), q3 = s3 && s3.type === $ && null == s3.key ? s3.props.children : s3, m5.__P && (s3 = l4, u4 = (t4 = m5.__P).namespaceURI, c4 = o5 = null, i4.props && i4.props.__P != t4 && (i4.__k.some(function(n3) {
          n3 && F(n3, n3);
        }), i4.__k = null), l4 = i4.__k && S(i4, 0)), l4 = L(t4, q3, r5, i4, f5, u4, o5, e4, l4, c4, a5), m5.__P && (r5.__e = null, l4 = s3), r5.__u &= -161, p3 && p3.some(g), w4.__h.length && e4.push(w4), 1 & w4.__g && (w4.__g &= -4);
      } catch (t5) {
        if (e4.length = v4, r5.__v = null, c4 || o5) if (t5 && t5.then) {
          if (r5.__u |= 128 | c4, o5) {
            for (~(P4 = o5.indexOf(l4 || void 0)) || (P4 = o5.length); (T4 = o5[P4 - 1]) && 8 == T4.nodeType; ) P4--;
            for (; P4 < o5.length; P4++) if (T4 = o5[P4]) if (o5[P4] = null, A4) {
              if (T4 == O4) break;
            } else {
              if (8 != T4.nodeType) break;
              T4.data.startsWith("$s") && (O4 = V(A4 = T4));
            }
          }
          if (!A4) {
            for (; l4 && 8 == l4.nodeType && l4.nextSibling; ) l4 = l4.nextSibling;
            A4 = l4;
          }
          (s3 = V(A4 = r5.__c.__z || (r5.__c.__z = A4))) ? (r5.__e = A4, l4 = s3) : r5.__e = l4, l4 = l4 && l4.nextSibling;
        } else o5 && o5.some(g);
        else r5.__e = i4.__e;
        r5.__k || (r5.__k = i4.__k || []), r5.__k.some(function(n3) {
          n3 && (n3.__ = r5);
        }), t5 && t5.then || z(r5), (s3 = i4.__c) && s3.__v != r5 && ((r5.__c = s3).__v = r5), n.__e(t5, r5, i4);
      }
    } else l4 = r5.__e = D(i4.__e, r5, i4, f5, u4, o5, e4, c4, a5, t4);
    return (s3 = n.diffed) && s3(r5), l4;
  }
  function V(n3, t4) {
    if (n3 && 8 == n3.nodeType && n3.data.startsWith("$s")) for (var r5 = 1; n3 = n3.nextSibling; ) {
      if (8 == n3.nodeType) {
        if (n3.data.startsWith("$s")) r5++;
        else if (n3.data.startsWith("/$s") && !--r5) return n3;
      }
      t4 && t4.push(n3);
    }
  }
  function z(n3) {
    n3 && (n3.__c && (n3.__c.__g |= 4), n3.__k && n3.__k.some(z));
  }
  function B(t4, r5, i4) {
    for (var f5 = 0; f5 < i4.length; ) E(i4[f5++], i4[f5++], i4[f5++]);
    n.__c && n.__c(r5, t4), t4.some(function(r6) {
      try {
        t4 = r6.__h, r6.__h = [], t4.some(function(n3) {
          n3.call(r6);
        });
      } catch (t5) {
        n.__e(t5, r6.__v);
      }
    });
  }
  function D(t4, r5, i4, f5, u4, o5, e4, l4, c4, a5) {
    var s3, h4, y5, w4, _5, k4, b3, m5, M = i4.props || p, $2 = r5.props, x4 = r5.type;
    if ("svg" == x4 ? u4 = "http://www.w3.org/2000/svg" : "math" == x4 ? u4 = "http://www.w3.org/1998/Math/MathML" : u4 || (u4 = "http://www.w3.org/1999/xhtml"), o5) {
      for (s3 = 0; s3 < o5.length; s3++) if ((_5 = o5[s3]) && (x4 ? _5.localName == x4 : 3 == _5.nodeType)) {
        t4 = _5, o5[s3] = null;
        break;
      }
    }
    if (!t4) {
      if (m5 = a5.ownerDocument || document, !x4) return m5.createTextNode($2);
      t4 = m5.createElementNS(u4, x4, $2.is ? $2 : a5), l4 && (n.__m && n.__m(r5, o5), l4 = false), o5 = null;
    }
    if (x4) {
      if (a5 = "template" == x4 && t4.content || t4, o5 = "textarea" == x4 && null != $2.defaultValue ? null : o5 && d.call(a5.childNodes), !l4 && o5) for (M = {}, s3 = 0; s3 < t4.attributes.length; s3++) M[(_5 = t4.attributes[s3]).name] = _5.value;
      for (s3 in M) _5 = M[s3], "dangerouslySetInnerHTML" == s3 ? y5 = _5 : "children" == s3 || s3 in $2 || "value" == s3 && "defaultValue" in $2 || "checked" == s3 && "defaultChecked" in $2 || P(t4, s3, null, _5, u4);
      for (s3 in $2) _5 = $2[s3], "children" == s3 ? w4 = _5 : "dangerouslySetInnerHTML" == s3 ? h4 = _5 : "value" == s3 ? k4 = _5 : "checked" == s3 ? b3 = _5 : l4 && "function" != typeof _5 || M[s3] === _5 || P(t4, s3, _5, M[s3], u4);
      h4 ? (l4 || y5 && (h4.__html == y5.__html || h4.__html == t4.innerHTML) || (t4.innerHTML = h4.__html), r5.__k = []) : (y5 && (t4.textContent = ""), ("foreignObject" == x4 || "http://www.w3.org/1998/Math/MathML" == u4 && v.test(x4)) && (u4 = "http://www.w3.org/1999/xhtml"), L(a5, w4, r5, i4, f5, u4, o5, e4, o5 ? o5[0] : i4.__k && S(i4, 0), l4, c4), o5 && o5.some(g)), l4 && "textarea" != x4 || (s3 = "value", "progress" == x4 && null == k4 ? t4.removeAttribute(s3) : null == k4 || k4 === t4[s3] && ("progress" != x4 || k4) || P(t4, s3, k4, M[s3], u4), s3 = "checked", null != b3 && b3 != t4[s3] && P(t4, s3, b3, M[s3], u4));
    } else M === $2 || l4 && t4.data == $2 || (t4.data = $2);
    return t4;
  }
  function E(t4, r5, i4, f5) {
    try {
      "function" == typeof t4 ? r5 ? r5.__x = t4(r5) || 1 : f5 && (f5 = f5.__c || f5.__e) && (r5 = f5.__x) && (f5.__x = null, "function" == typeof r5 ? r5() : t4(null)) : t4.current = r5;
    } catch (t5) {
      n.__e(t5, i4);
    }
  }
  function F(t4, r5, i4) {
    var f5, u4, o5, e4;
    if (n.unmount && n.unmount(t4), !(f5 = t4.ref) || f5.current && f5.current != t4.__e || E(f5, null, r5, t4), f5 = t4.__c) {
      if (f5.componentWillUnmount) try {
        f5.componentWillUnmount();
      } catch (t5) {
        n.__e(t5, r5);
      }
      f5.__P = f5.__n = null;
    }
    if (f5 = t4.__k) for (e4 = 0; e4 < f5.length; e4++) f5[e4] && F(f5[e4], r5, "function" != typeof t4.type || i4 && !t4.props.__P);
    i4 || ((f5 = t4.__c) && (f5 = f5.__z) && (u4 = V(f5, o5 = [])) && (f5 == t4.__e && o5.some(g), g(u4), g(f5)), g(t4.__e)), t4.__e = t4.__c = t4.__ = null;
  }
  function G(n3, t4, r5) {
    return this.constructor(n3, r5);
  }
  function J(t4, r5) {
    var i4, f5, u4, o5;
    n.__ && n.__(t4, r5), 9 == r5.nodeType && (r5 = r5.documentElement), f5 = (i4 = t4 && 32 & t4.__u) ? null : r5.__k, r5.__k = m($, { children: [t4] }), u4 = [], o5 = [], N(r5, r5.__k, f5 || p, p, r5.namespaceURI, f5 ? null : r5.firstChild ? d.call(r5.childNodes) : null, u4, f5 ? f5.__e : r5.firstChild, i4, o5), B(u4, r5.__k, o5), r5.__k.props.children = null;
  }
  function Q(n3) {
    function t4(n4) {
      var r5, i4;
      return this.getChildContext || (r5 = /* @__PURE__ */ new Set(), (i4 = {})[t4.__c] = this, this.getChildContext = function() {
        return i4;
      }, this.shouldComponentUpdate = function(n5) {
        this.props.value != n5.value && r5.forEach(function(n6) {
          n6.__g |= 4, C(n6);
        });
      }, this.sub = function(n5) {
        r5.add(n5);
        var t5 = n5.componentWillUnmount;
        n5.componentWillUnmount = function() {
          r5.delete(n5), t5 && t5.call(n5);
        };
      }), n4.children;
    }
    return t4.__c = "__cC" + s++, t4.__ = n3, t4.Provider = (t4.Consumer = function(n4, t5) {
      return n4.children(t5);
    }).contextType = t4, t4;
  }
  n = { __e: function(n3, t4, r5, i4) {
    for (var f5, o5, e4; t4 = t4.__; ) if ((f5 = t4.__c) && (t4 = f5.__v) && !(1 & f5.__g)) {
      f5.__g |= 4;
      try {
        if ((e4 = (o5 = f5.constructor) && o5.getDerivedStateFromError) && f5.setState(o5.getDerivedStateFromError(n3)), f5.componentDidCatch && (f5.componentDidCatch(n3, i4 || {}), e4 = 1), e4 && 8 & f5.__g) return void (f5.__g |= 2);
      } catch (t5) {
        n3 = t5;
      }
    }
    throw u = 0, n3;
  } }, t = 0, r = function(n3) {
    return null != n3 && n3.constructor === h;
  }, x.prototype.setState = function(n3, t4) {
    var r5 = this.__s;
    r5 && r5 != this.state || (r5 = this.__s = _({}, this.state)), "function" == typeof n3 && (n3 = n3(_({}, r5), this.props)), n3 && (_(r5, n3), this.__v && (t4 && this.__k.push(t4), C(this)));
  }, x.prototype.forceUpdate = function(n3) {
    this.__v && (this.__g |= 4, n3 && this.__h.push(n3), C(this));
  }, x.prototype.render = $, i = [], u = 0, o = function(n3, t4) {
    return n3.__v.__b - t4.__v.__b;
  }, e = /* @__PURE__ */ Symbol(), l = /(PointerCapture)$|Capture$/i, c = 0, a = {}, s = 0;

  // node_modules/preact/hooks/dist/hooks.mjs
  var t2;
  var r2;
  var u2;
  var o2 = Object.is;
  var i2 = 0;
  var f2 = [];
  var c2 = [];
  var e2 = n;
  var a2 = e2.__r;
  var v2 = e2.diffed;
  var l2 = e2.__c;
  var h2 = e2.unmount;
  function m2(n3) {
    var u4 = t2++;
    e2.__h && e2.__h(r2, u4, i2 || n3), i2 = 0;
    var o5 = r2.__H || (r2.__H = { __: [], __h: [] });
    return o5.__[u4] || (o5.__[u4] = {});
  }
  function y2(n3, t4) {
    var u4 = m2(3);
    !e2.__s && C2(u4.__H, t4) && (u4.__P = true, u4.__ = n3, u4.u = t4, r2.__H.__h.push(u4));
  }
  function _2(n3) {
    return i2 = 5, A2(function() {
      return { current: n3 };
    }, []);
  }
  function A2(n3, t4) {
    var r5 = m2(7);
    return C2(r5.__H, t4) && (r5.__ = n3(), r5.__H = t4), r5.__;
  }
  function T2(n3) {
    var t4 = r2.context[n3.__c], u4 = m2(9);
    return u4.c = n3, t4 ? (null == u4.__ && (u4.__ = true, t4.sub(r2)), t4.props.value) : n3.__;
  }
  function x2(n3) {
    for (var t4, r5 = [], u4 = function() {
      try {
        z2(t4);
      } catch (u5) {
        n3 ? e2.__e(u5, { __: (t4 = t4.__P) && t4.__v }) : (t4.__c = function() {
          throw u5;
        }, r5.push(t4));
      }
    }; t4 = c2.shift(); ) u4();
    c2 = r5;
  }
  function O2() {
    var n3;
    do {
      for (x2(1); n3 = f2.shift(); ) {
        var t4 = n3.__H;
        if (n3.__P && t4) try {
          t4.__h.some(z2), t4.__h.some(B2), t4.__h = [];
        } catch (r5) {
          t4.__h = [], e2.__e(r5, n3.__v);
        }
      }
    } while (c2.length);
  }
  e2.__k = x2, e2.__r = function(n3) {
    a2 && a2(n3);
    var u4 = n3.__c, o5 = u4.__H;
    o5 && (r2 == u4 ? u4.__h = [] : (o5.__h.some(z2), o5.__h.some(B2)), o5.__h = [], o5.__.some(function(n4) {
      n4.__N && (n4.__ = n4.__N), n4.u = n4.__N = void 0;
    })), r2 = u4, t2 = 0;
  }, e2.diffed = function(n3) {
    v2 && v2(n3);
    var t4 = n3.__c;
    t4 && t4.__H && (t4.__H.__h.length && k2(f2.push(t4)), t4.__H.__.some(function(n4) {
      n4.u && (n4.__H = n4.u);
    })), r2 = null;
  }, e2.__c = function(n3, t4) {
    t4.some(function(n4) {
      try {
        n4.__h.some(z2), n4.__h = n4.__h.filter(function(n5) {
          return !n5.__ || B2(n5);
        });
      } catch (t5) {
        n4.__h = [function() {
          throw t5;
        }];
      }
    }), l2 && l2(n3, t4);
  }, e2.unmount = function(n3) {
    h2 && h2(n3);
    var t4, r5, u4 = n3.__c;
    u4 && u4.__H && (u4.__H.__.some(function(u5) {
      try {
        if (u5.__P && u5.__c) {
          if (void 0 === r5) {
            for (r5 = n3.__; r5 && (!r5.__c || !r5.__c.__P); ) r5 = r5.__;
            r5 = r5 && r5.__c;
          }
          u5.__P = r5, k2(c2.push(u5));
        } else z2(u5);
      } catch (n4) {
        t4 = n4;
      }
    }), u4.__H = void 0, t4 && e2.__e(t4, u4.__v));
  };
  var P2 = "function" == typeof requestAnimationFrame;
  function g2(n3) {
    var t4 = function() {
      clearTimeout(r5), P2 && cancelAnimationFrame(u4), setTimeout(n3);
    }, r5 = setTimeout(t4, 35), u4 = P2 && requestAnimationFrame(t4);
  }
  function k2(n3) {
    1 != n3 && u2 == e2.requestAnimationFrame || ((u2 = e2.requestAnimationFrame) || g2)(O2);
  }
  function z2(n3) {
    var t4 = n3.__c;
    "function" == typeof t4 && (n3.__c = void 0, t4());
  }
  function B2(n3) {
    n3.__c = n3.__();
  }
  function C2(n3, t4) {
    return !n3 || n3.length != t4.length || t4.some(function(t5, r5) {
      return !o2(t5, n3[r5]);
    });
  }

  // node_modules/@preact/signals-core/dist/signals-core.module.js
  var i3 = /* @__PURE__ */ Symbol.for("preact-signals");
  function t3() {
    if (!(e3 > 1)) {
      var i4, t4 = false;
      !(function() {
        var i5 = c3;
        c3 = void 0;
        while (void 0 !== i5) {
          var t5 = i5.S;
          if (t5.v === i5.v) {
            for (var n4 = t5.t; void 0 !== n4; n4 = n4.x) if (n4.i === i5.i) n4.i = t5.i;
          }
          i5 = i5.o;
        }
      })();
      while (void 0 !== v3) {
        var n3 = v3;
        v3 = void 0;
        h3++;
        while (void 0 !== n3) {
          var r5 = n3.u;
          n3.u = void 0;
          n3.f &= -3;
          if (!(8 & n3.f) && w2(n3)) try {
            n3.c();
          } catch (n4) {
            if (!t4) {
              i4 = n4;
              t4 = true;
            }
          }
          n3 = r5;
        }
      }
      h3 = 0;
      e3--;
      if (t4) throw i4;
    } else e3--;
  }
  function n2(i4) {
    if (e3 > 0) return i4();
    u3 = ++s2;
    e3++;
    try {
      return i4();
    } finally {
      t3();
    }
  }
  var r3;
  var o3 = void 0;
  function f3(i4) {
    var t4 = o3, n3 = r3;
    o3 = void 0;
    r3 = void 0;
    try {
      return i4();
    } finally {
      o3 = t4;
      r3 = n3;
    }
  }
  var v3 = void 0;
  var e3 = 0;
  var h3 = 0;
  var s2 = 0;
  var u3 = 0;
  var c3 = void 0;
  var a3 = 0;
  function d2(i4) {
    if (void 0 !== o3) {
      var t4 = i4.n;
      if (void 0 === t4 || t4.t !== o3) {
        t4 = { i: 0, S: i4, p: o3.s, n: void 0, t: o3, e: void 0, x: void 0, r: t4 };
        if (void 0 !== o3.s) o3.s.n = t4;
        o3.s = t4;
        i4.n = t4;
        if (32 & o3.f) i4.S(t4);
        return t4;
      } else if (-1 === t4.i) {
        t4.i = 0;
        if (void 0 !== t4.n) {
          t4.n.p = t4.p;
          if (void 0 !== t4.p) t4.p.n = t4.n;
          t4.p = o3.s;
          t4.n = void 0;
          o3.s.n = t4;
          o3.s = t4;
        }
        return t4;
      }
    }
  }
  function l3(i4, t4) {
    this.v = i4;
    this.i = 0;
    this.n = void 0;
    this.t = void 0;
    this.l = 0;
    this.W = null == t4 ? void 0 : t4.watched;
    this.Z = null == t4 ? void 0 : t4.unwatched;
    this.name = null == t4 ? void 0 : t4.name;
  }
  l3.prototype.brand = i3;
  l3.prototype.h = function() {
    return true;
  };
  l3.prototype.S = function(i4) {
    var t4 = this, n3 = this.t;
    if (n3 !== i4 && void 0 === i4.e) {
      i4.x = n3;
      this.t = i4;
      if (void 0 !== n3) n3.e = i4;
      else f3(function() {
        var i5;
        null == (i5 = t4.W) || i5.call(t4);
      });
    }
  };
  l3.prototype.U = function(i4) {
    var t4 = this;
    if (void 0 !== this.t) {
      var n3 = i4.e, r5 = i4.x;
      if (void 0 !== n3) {
        n3.x = r5;
        i4.e = void 0;
      }
      if (void 0 !== r5) {
        r5.e = n3;
        i4.x = void 0;
      }
      if (i4 === this.t) {
        this.t = r5;
        if (void 0 === r5) f3(function() {
          var i5;
          null == (i5 = t4.Z) || i5.call(t4);
        });
      }
    }
  };
  l3.prototype.subscribe = function(i4) {
    var t4 = this;
    return x3(function() {
      var n3 = t4.value;
      f3(function() {
        return i4(n3);
      });
    }, { name: "sub" });
  };
  l3.prototype.valueOf = function() {
    return this.value;
  };
  l3.prototype.toString = function() {
    return this.value + "";
  };
  l3.prototype.toJSON = function() {
    return this.value;
  };
  l3.prototype.peek = function() {
    var i4 = this;
    return f3(function() {
      return i4.value;
    });
  };
  Object.defineProperty(l3.prototype, "value", { get: function() {
    var i4 = d2(this);
    if (void 0 !== i4) i4.i = this.i;
    return this.v;
  }, set: function(i4) {
    if (i4 !== this.v) {
      if (h3 > 100) throw new Error("Cycle detected");
      !(function(i5) {
        if (0 !== e3 && 0 === h3) {
          if (i5.l !== u3) {
            i5.l = u3;
            c3 = { S: i5, v: i5.v, i: i5.i, o: c3 };
          }
        }
      })(this);
      this.v = i4;
      this.i++;
      a3++;
      e3++;
      try {
        for (var n3 = this.t; void 0 !== n3; n3 = n3.x) n3.t.N();
      } finally {
        t3();
      }
    }
  } });
  function y3(i4, t4) {
    return new l3(i4, t4);
  }
  function w2(i4) {
    for (var t4 = i4.s; void 0 !== t4; t4 = t4.n) if (t4.S.i !== t4.i || !t4.S.h() || t4.S.i !== t4.i) return true;
    return false;
  }
  function b(i4) {
    for (var t4 = i4.s; void 0 !== t4; t4 = t4.n) {
      var n3 = t4.S.n;
      if (void 0 !== n3) t4.r = n3;
      t4.S.n = t4;
      t4.i = -1;
      if (void 0 === t4.n) {
        i4.s = t4;
        break;
      }
    }
  }
  function _3(i4) {
    var t4 = i4.s, n3 = void 0;
    while (void 0 !== t4) {
      var r5 = t4.p;
      if (-1 === t4.i) {
        t4.S.U(t4);
        if (void 0 !== r5) r5.n = t4.n;
        if (void 0 !== t4.n) t4.n.p = r5;
      } else n3 = t4;
      t4.S.n = t4.r;
      if (void 0 !== t4.r) t4.r = void 0;
      t4 = r5;
    }
    i4.s = n3;
  }
  function j2(i4, t4) {
    l3.call(this, void 0, t4);
    this.x = i4;
    this.s = void 0;
    this.g = a3 - 1;
    this.f = 4;
  }
  j2.prototype = new l3();
  j2.prototype.h = function() {
    this.f &= -3;
    if (1 & this.f) return false;
    if (32 == (36 & this.f)) return true;
    this.f &= -5;
    if (this.g === a3) return true;
    this.g = a3;
    this.f |= 1;
    if (this.i > 0 && !w2(this)) {
      this.f &= -2;
      return true;
    }
    var i4 = o3;
    try {
      b(this);
      o3 = this;
      var t4 = this.x();
      if (16 & this.f || this.v !== t4 || 0 === this.i) {
        this.v = t4;
        this.f &= -17;
        this.i++;
      }
    } catch (i5) {
      this.v = i5;
      this.f |= 16;
      this.i++;
    }
    o3 = i4;
    _3(this);
    this.f &= -2;
    return true;
  };
  j2.prototype.S = function(i4) {
    if (void 0 === this.t) {
      this.f |= 36;
      for (var t4 = this.s; void 0 !== t4; t4 = t4.n) t4.S.S(t4);
    }
    l3.prototype.S.call(this, i4);
  };
  j2.prototype.U = function(i4) {
    if (void 0 !== this.t) {
      l3.prototype.U.call(this, i4);
      if (void 0 === this.t) {
        this.f &= -33;
        for (var t4 = this.s; void 0 !== t4; t4 = t4.n) t4.S.U(t4);
      }
    }
  };
  j2.prototype.N = function() {
    if (!(2 & this.f)) {
      this.f |= 6;
      for (var i4 = this.t; void 0 !== i4; i4 = i4.x) i4.t.N();
    }
  };
  Object.defineProperty(j2.prototype, "value", { get: function() {
    if (1 & this.f) throw new Error("Cycle detected");
    var i4 = d2(this);
    this.h();
    if (void 0 !== i4) i4.i = this.i;
    if (16 & this.f) throw this.v;
    return this.v;
  } });
  function p2(i4, t4) {
    return new j2(i4, t4);
  }
  function O3(i4) {
    var n3 = i4.j;
    i4.j = void 0;
    if ("function" == typeof n3) {
      e3++;
      var r5 = o3;
      o3 = void 0;
      try {
        n3();
      } catch (t4) {
        i4.x = void 0;
        i4.f &= -2;
        i4.f |= 8;
        m3(i4);
        throw t4;
      } finally {
        o3 = r5;
        t3();
      }
    }
  }
  function m3(i4) {
    for (var t4 = i4.s; void 0 !== t4; t4 = t4.n) t4.S.U(t4);
    i4.s = void 0;
    O3(i4);
  }
  function g3(i4) {
    if (o3 !== this) throw new Error("Out-of-order effect");
    _3(this);
    o3 = i4;
    this.f &= -2;
    try {
      if (8 & this.f) m3(this);
    } finally {
      t3();
    }
  }
  function S2(i4, t4) {
    this.x = i4;
    this.j = void 0;
    this.s = void 0;
    this.u = void 0;
    this.f = 32;
    this.name = null == t4 ? void 0 : t4.name;
    if (r3) r3.push(this);
  }
  S2.prototype.c = function() {
    var i4 = this.S();
    try {
      if (8 & this.f) return;
      if (void 0 === this.x) return;
      var t4 = this.x();
      if ("function" == typeof t4) this.j = t4;
    } finally {
      i4();
    }
  };
  S2.prototype.S = function() {
    if (1 & this.f) throw new Error("Cycle detected");
    this.f |= 1;
    this.f &= -9;
    O3(this);
    b(this);
    e3++;
    var i4 = o3;
    o3 = this;
    return g3.bind(this, i4);
  };
  S2.prototype.N = function() {
    if (!(2 & this.f)) {
      this.f |= 2;
      this.u = v3;
      v3 = this;
    }
  };
  S2.prototype.d = function() {
    this.x = void 0;
    this.f |= 8;
    if (!(1 & this.f)) m3(this);
  };
  S2.prototype.dispose = function() {
    this.d();
  };
  function x3(i4, t4) {
    var n3 = new S2(i4, t4);
    try {
      n3.c();
    } catch (i5) {
      n3.d();
      throw i5;
    }
    var r5 = n3.d.bind(n3);
    r5[Symbol.dispose] = r5;
    return r5;
  }

  // node_modules/@preact/signals/dist/signals.module.js
  var m4;
  var y4;
  var _4;
  var b2 = "undefined" != typeof window && !!window.__PREACT_SIGNALS_DEVTOOLS__;
  var w3 = [];
  x3(function() {
    m4 = this.N;
  })();
  function k3(n3, i4) {
    n[n3] = i4.bind(null, n[n3] || function() {
    });
  }
  function A3(n3) {
    if (_4) {
      var i4 = _4;
      _4 = void 0;
      i4();
    }
    _4 = n3 && n3.S();
  }
  function q2(n3) {
    var i4 = this, r5 = n3.data, t4 = useSignal(r5);
    t4.name = "ReactiveDom";
    t4.value = r5;
    var e4 = A2(function() {
      var n4 = i4, r6 = i4.__v;
      while (r6 = r6.__) if (r6.__c) {
        r6.__c.__$f |= 4;
        break;
      }
      var f5 = p2(function() {
        var n5 = t4.value.value;
        return 0 === n5 ? 0 : true === n5 ? "" : n5 || "";
      }), e5 = p2(function() {
        return !Array.isArray(f5.value) && !r(f5.value);
      }), u5 = x3(function() {
        this.N = C3;
        if (e5.value) {
          var i5 = f5.value;
          if (n4.__v && n4.__v.__e && 3 === n4.__v.__e.nodeType) n4.__v.__e.data = i5;
        }
      }), a6 = i4.__$u.d;
      i4.__$u.d = function() {
        u5();
        a6.call(this);
      };
      return [e5, f5];
    }, []), u4 = e4[0], a5 = e4[1];
    return u4.value ? a5.peek() : a5.value;
  }
  q2.displayName = "ReactiveTextNode";
  Object.defineProperties(l3.prototype, { constructor: { configurable: true, value: k($, null).constructor }, type: { configurable: true, value: q2 }, props: { configurable: true, get: function() {
    var n3 = this;
    return { data: { get value() {
      return n3.value;
    } } };
  } }, __b: { configurable: true, value: 1 } });
  k3("__b", function(n3, i4) {
    A3();
    y4 = void 0;
    if ("string" == typeof i4.type) {
      var r5, t4 = i4.props;
      for (var o5 in t4) if ("children" !== o5) {
        var f5 = t4[o5];
        if (f5 instanceof l3) {
          if (!r5) i4.__np = r5 = {};
          r5[o5] = f5;
          t4[o5] = f5.peek();
        }
      }
    }
    n3(i4);
  });
  k3("__r", function(n3, r5) {
    n3(r5);
    if (r5.type !== $) {
      A3();
      var t4, o5 = r5.__c;
      if (o5) {
        o5.__$f &= -2;
        if (void 0 === (t4 = o5.__$u)) o5.__$u = t4 = (function(n4, i4) {
          var r6;
          x3(function() {
            r6 = this;
          }, { name: i4 });
          r6.c = n4;
          return r6;
        })(/* @__PURE__ */ (function(n4) {
          return function() {
            var i4;
            if (b2) null == (i4 = this.y) || i4.call(this);
            n4.__$f |= 1;
            n4.setState({});
          };
        })(o5), "function" == typeof r5.type ? r5.type.displayName || r5.type.name : "");
      }
      y4 = o5;
      A3(t4);
    }
  });
  k3("__e", function(n3, i4, r5, t4) {
    A3();
    y4 = void 0;
    n3(i4, r5, t4);
  });
  k3("diffed", function(n3, i4) {
    A3();
    y4 = void 0;
    var r5;
    if ("string" == typeof i4.type && (r5 = i4.__e)) {
      var t4 = i4.__np, o5 = i4.props, f5 = r5.U;
      if (f5) for (var e4 in f5) {
        var u4 = f5[e4];
        if (!(void 0 === u4 || t4 && e4 in t4)) {
          u4.d();
          f5[e4] = void 0;
        }
      }
      if (t4) {
        if (!f5) {
          f5 = {};
          r5.U = f5;
        }
        for (var a5 in t4) {
          var c4 = f5[a5], v4 = t4[a5];
          if (void 0 === c4) {
            c4 = S3(r5, a5, v4, o5);
            f5[a5] = c4;
          } else c4.o(v4, o5);
        }
      }
    }
    n3(i4);
  });
  function S3(n3, i4, r5, t4) {
    var o5 = i4 in n3 && void 0 === n3.ownerSVGElement, f5 = y3(r5);
    return { o: function(n4, i5) {
      f5.value = n4;
      t4 = i5;
    }, d: x3(function() {
      this.N = C3;
      var r6 = f5.value.value;
      if (t4[i4] !== r6) {
        t4[i4] = r6;
        if (o5) n3[i4] = r6;
        else if (null != r6 && (false !== r6 || "-" === i4[4])) n3.setAttribute(i4, r6);
        else n3.removeAttribute(i4);
      }
    }) };
  }
  k3("unmount", function(n3, i4) {
    if ("string" == typeof i4.type) {
      var r5 = i4.__e;
      if (r5) {
        var t4 = r5.U;
        if (t4) {
          r5.U = void 0;
          for (var o5 in t4) {
            var f5 = t4[o5];
            if (f5) f5.d();
          }
        }
      }
      var e4 = i4.__np;
      if (e4) {
        var u4 = i4.props;
        for (var a5 in e4) u4[a5] = e4[a5];
      }
      i4.__np = void 0;
    } else {
      var c4 = i4.__c;
      if (c4) {
        c4.__$f |= 8;
        var v4 = c4.__$u;
        if (v4) {
          c4.__$u = void 0;
          v4.d();
        }
        var s3 = c4.__$m;
        if (s3) {
          c4.__$m = void 0;
          var l4;
          while (l4 = s3.pop()) if (l4[Symbol.dispose]) l4[Symbol.dispose]();
        }
      }
    }
    n3(i4);
  });
  k3("__k", function(n3) {
    return f3(n3);
  });
  k3("__h", function(n3, i4, r5, t4) {
    if (t4 < 3) i4.__$f |= 2;
    n3(i4, r5, t4);
  });
  x.prototype.shouldComponentUpdate = function(n3, i4) {
    if (this.__R) return true;
    var r5 = this.__$u, t4 = r5 && void 0 !== r5.s;
    for (var o5 in i4) return true;
    if (this.__f || "boolean" == typeof this.u && true === this.u) {
      var f5 = 2 & this.__$f;
      if (!(t4 || f5 || 4 & this.__$f)) return true;
      if (1 & this.__$f) return true;
    } else {
      if (!(t4 || 4 & this.__$f)) return true;
      if (3 & this.__$f) return true;
    }
    for (var e4 in n3) if ("__source" !== e4 && n3[e4] !== this.props[e4]) return true;
    for (var u4 in this.props) if (!(u4 in n3)) return true;
    return false;
  };
  function useSignal(n3, i4) {
    return A2(function() {
      return y3(n3, i4);
    }, []);
  }
  var F2 = function(n3) {
    queueMicrotask(function() {
      queueMicrotask(n3);
    });
  };
  function j3() {
    n2(function() {
      var n3;
      while (n3 = w3.shift()) m4.call(n3);
    });
  }
  function C3() {
    if (1 === w3.push(this)) (n.requestAnimationFrame || F2)(j3);
  }

  // src/lib/commands.ts
  var normalize = (s3) => s3.toLowerCase().replace(/ß/g, "ss").normalize("NFKD").replace(/[̀-ͯ]/g, "").replace(/[.,!?;:"'„“]/g, "").replace(/\s+/g, " ").trim();
  var COMMANDS = [
    { id: "start", re: /^(start|starten|los|los gehts|lernen|session starten|fang an|beginnen)$/ },
    { id: "pause", re: /^(pause|stopp?|anhalten|aufhoren|beenden|mikro aus|ruhe)$/ },
    { id: "repeat", re: /^(vorlesen|nochmal vorlesen|wiederholen|frage wiederholen|frage nochmal|was war die frage|lies vor)$/ },
    { id: "reveal", re: /^(ich weiss (es )?nicht|weiss ich nicht|keine ahnung|keinen plan|aufdecken|antwort zeigen|losung( zeigen)?|zeig( mir)? die (antwort|losung)|passe|ich passe)$/ },
    { id: "readback", re: /^(ruckseite( vorlesen)?|antwort vorlesen|lies die (antwort|losung) vor|was ist die (antwort|losung))$/ },
    { id: "explain", re: /^(erklar(e|en)?( das| es| mir das)?|warum|wieso|erklarung|mehr dazu)$/ },
    { id: "confirm", re: /^(ok(ay)?|ja|passt|weiter|nachste( karte)?|bestatigen|einverstanden|richtig so|alles klar)$/ },
    { id: "cancel", re: /^(nein|stimmt nicht|korrektur|falsch bewertet|warte|moment)$/ },
    { id: "rate:again", re: /^((bewert(e|ung)|setze?|mach) )?(again|nochmal|neu)$/ },
    { id: "rate:hard", re: /^((bewert(e|ung)|setze?|mach) )?(hard|schwer|schwierig)$/ },
    { id: "rate:good", re: /^((bewert(e|ung)|setze?|mach) )?(good|gut)$/ },
    { id: "rate:easy", re: /^((bewert(e|ung)|setze?|mach) )?(easy|einfach|leicht)$/ },
    { id: "help", re: /^(hilfe|befehle|was kann ich sagen)$/ },
    { id: "settings", re: /^(einstellungen( offnen)?)$/ }
  ];
  var ASKING_COMMANDS = ["start", "pause", "repeat", "reveal", "help", "settings"];
  function matchCommand(text) {
    const n3 = normalize(text).replace(/^(hey |ok )?(claude|coach) /, "");
    return COMMANDS.find((c4) => c4.re.test(n3))?.id ?? null;
  }
  var FEEDBACK_RE = /^\s*(?:hey |ok )?(?:claude[, ]+)?(?:merk(?:e)? dir|notiz|feedback|lerne?|regel|hinweis|korrektur)\s*[:,-]?\s+(.{3,})$/i;
  function matchFeedback(text) {
    return text.match(FEEDBACK_RE)?.[1]?.trim() ?? null;
  }

  // src/lib/session.ts
  var TRANSITIONS = {
    idle: ["asking", "confirming"],
    asking: ["grading", "idle"],
    grading: ["confirming", "rating", "idle"],
    confirming: ["rating", "learning", "idle"],
    learning: ["confirming", "idle"],
    // "confirming" when the next card is already revealed by hand.
    rating: ["asking", "confirming", "idle"]
  };
  var PHASES = Object.keys(TRANSITIONS);
  function canGo(from, to) {
    return TRANSITIONS[from].includes(to);
  }
  var canRate = (phase) => phase === "grading" || phase === "confirming";
  function createSession(onPhaseChange = () => {
  }) {
    let phase = "idle";
    return {
      get phase() {
        return phase;
      },
      // Returns false for a transition the table does not allow, so a late
      // timer or a second click cannot act on a card that has moved on.
      go(to) {
        if (to !== "idle" && !canGo(phase, to)) return false;
        phase = to;
        onPhaseChange(phase);
        return true;
      },
      // For async results: only move on if nothing else changed the phase
      // while waiting, e.g. Claude's grade arriving after the user rated.
      leave(from, to) {
        return phase === from && this.go(to);
      },
      active: false,
      front: "",
      back: "",
      shownAt: 0,
      answeredAt: 0,
      answerParts: [],
      lastResult: null
    };
  }
  function routeInput(phase, text, { typed = false, hasResult = false } = {}) {
    const command = matchCommand(text);
    const canTeach = phase === "confirming" && hasResult;
    if (typed && phase === "asking") return { kind: "answer" };
    if (typed && canTeach && !command) return { kind: "feedback", text: matchFeedback(text) || text };
    if (command && (phase !== "asking" || ASKING_COMMANDS.includes(command))) return { kind: "command", id: command };
    const feedback = matchFeedback(text);
    if (feedback && canTeach) return { kind: "feedback", text: feedback };
    if (phase === "asking") return { kind: "answer" };
    return { kind: "ignore" };
  }

  // src/content/coach.ts
  var HELP = "Sag einfach deine Antwort. Befehle: vorlesen, ich wei\xDF nicht, erkl\xE4ren, okay, nein, nochmal, schwer, gut, einfach, Pause und Start. Nach einer Bewertung kannst du mit merk dir, gefolgt von deinem Hinweis, Claude eine Regel beibringen.";
  var DONT_KNOW = {
    rating: "again",
    correct: false,
    reason: "Die Antwort war nicht bekannt \u2013 deshalb \u201EAgain\u201C, die Karte kommt bald wieder.",
    improve: "\u2022 Die L\xF6sung aufmerksam lesen und einmal in eigenen Worten sagen.\n\u2022 Das Schl\xFCsselwort der L\xF6sung als Anker merken.",
    feedback: "Kein Problem. Hier ist die L\xF6sung.",
    explanation: "",
    rulesApplied: 0
  };
  function createCoach({ page, speech, state, send, getSettings }) {
    const session = createSession((phase) => state.phase.value = phase);
    let answerTimer;
    let confirmTimer;
    const speak = (text) => speech.speak(text);
    const setStatus = (text) => state.status.value = text;
    const answerText = () => session.answerParts.join(" ").trim();
    const thinkingSeconds = () => ((session.answeredAt || Date.now()) - session.shownAt) / 1e3;
    function handleInput(text, { typed = false } = {}) {
      if (!text) return;
      if (!typed) state.heard.value = { text, interim: false };
      const route = routeInput(session.phase, text, { typed, hasResult: Boolean(session.lastResult) });
      switch (route.kind) {
        case "command":
          return runCommand(route.id);
        case "feedback":
          return teach(route.text);
        case "answer":
          return addAnswer(text, typed);
      }
    }
    function addAnswer(text, typed) {
      session.answerParts.push(text);
      state.answer.value = answerText();
      clearTimeout(answerTimer);
      if (typed) return submitAnswer();
      answerTimer = setTimeout(submitAnswer, (Number(getSettings().answerPauseSeconds) || 2.5) * 1e3);
    }
    function onTyping() {
      if (session.phase === "asking") clearTimeout(answerTimer);
      holdCountdown();
    }
    async function runCommand(command) {
      if (command.startsWith("rate:")) return rate(command.slice(5), true);
      switch (command) {
        case "start":
          return start();
        case "pause":
          return pause();
        case "help":
          return speak(HELP);
        case "settings":
          return send({ type: "openOptions" });
        case "repeat":
          return speak(session.front);
        case "readback":
          return speak(session.back);
        case "explain":
          if (!session.lastResult?.explanation) return;
          cancelCountdown();
          await speak(session.lastResult.explanation);
          setStatus("\u201EOkay\u201C oder eine Bewertung sagen.");
          return;
        case "reveal":
          if (session.phase !== "asking") return;
          session.answerParts = [];
          return submitAnswer({ dontKnow: true });
        case "confirm":
          if (session.phase === "confirming" && session.lastResult) return rate(session.lastResult.rating, false);
          if (!session.active) return start();
          return;
        case "cancel":
          if (session.phase !== "confirming") return;
          cancelCountdown();
          setStatus("Welche Bewertung? Nochmal, schwer, gut oder einfach.");
          return speak("Welche Bewertung?");
      }
    }
    async function start() {
      if (session.active && session.phase !== "idle") return;
      setActive(true);
      speech.start();
      if (!getSettings().apiKey) {
        setStatus("Zuerst den API-Key in den Einstellungen eintragen.");
        return speak("Bitte hinterlege zuerst deinen API-Key in den Einstellungen.");
      }
      return nextCard();
    }
    function pause() {
      setActive(false);
      session.go("idle");
      clearTimeout(answerTimer);
      cancelCountdown();
      speech.stopSpeaking();
      setStatus("\u201EStart\u201C sagen, um weiterzumachen.");
    }
    function setActive(active) {
      session.active = active;
      state.active.value = active;
    }
    const toggle = () => session.active ? pause() : start();
    async function nextCard() {
      if (!session.active) return;
      const pageState2 = await page.waitFor(() => {
        const current = page.pageState();
        return current === "none" ? null : current;
      }, 8e3);
      if (!session.active) return;
      if (!pageState2) {
        session.go("idle");
        setStatus("Keine Karte gefunden. In AnkiWeb einen Stapel zum Lernen \xF6ffnen.");
        return speak("Ich finde keine Karte. Vielleicht bist du f\xFCr heute fertig.");
      }
      const card = page.readCard();
      if (pageState2 === "answer") {
        showCard(card.front ?? card.full);
        session.back = card.back ?? "";
        state.back.value = session.back;
        session.go("confirming");
        setStatus("Antwort ist schon aufgedeckt \u2013 Bewertung sagen.");
        return;
      }
      if (!session.go("asking")) return;
      showCard(card.front ?? card.full);
      if (getSettings().readQuestion) await speak(session.front);
      session.shownAt = Date.now();
    }
    function showCard(front) {
      Object.assign(session, { front, back: "", answerParts: [], lastResult: null });
      n2(() => {
        state.front.value = front;
        state.back.value = "";
        state.answer.value = "";
        state.heard.value = { text: "", interim: false };
        state.result.value = null;
        state.learned.value = null;
        state.status.value = "Antwort sprechen oder tippen.";
      });
    }
    function showResult(result) {
      session.lastResult = result;
      n2(() => {
        state.result.value = result;
        state.learned.value = null;
      });
    }
    async function submitAnswer({ dontKnow = false } = {}) {
      clearTimeout(answerTimer);
      if (!session.go("grading")) return;
      session.answeredAt = Date.now();
      try {
        setStatus("Deckt die Antwort auf \u2026");
        session.back = await page.revealAnswer(session.front);
        state.back.value = session.back;
        if (dontKnow) return await showSolution();
        setStatus("Claude bewertet die Antwort.");
        const request = { front: session.front, back: session.back, answer: answerText(), seconds: thinkingSeconds() };
        const response = await send({ type: "grade", payload: request });
        if (!response.ok) throw new Error(response.error);
        if (!session.active || !session.leave("grading", "confirming")) return;
        showResult(response.result);
        await readOutResult(response.result);
        if (session.phase === "confirming") startCountdown();
      } catch (err) {
        if (!session.leave("grading", "confirming")) return;
        setStatus(`${errorText(err)} Bewertung selbst w\xE4hlen.`);
        await speak("Das hat nicht geklappt. Sag selbst eine Bewertung.");
      }
    }
    async function showSolution() {
      if (!session.leave("grading", "confirming")) return;
      showResult(DONT_KNOW);
      await speak(`Die L\xF6sung: ${session.back}`);
      if (session.phase === "confirming") startCountdown();
    }
    async function readOutResult(result) {
      const { speakFeedback, readAnswer } = getSettings();
      if (speakFeedback) await speak(`${result.feedback} ${RATING_SPOKEN[result.rating]}.`);
      if (readAnswer && !result.correct) await speak(session.back);
    }
    async function teach(feedback) {
      cancelCountdown();
      const previous = session.lastResult;
      if (!session.go("learning")) return;
      setStatus("Claude merkt sich das Feedback und bewertet neu.");
      try {
        const request = { front: session.front, back: session.back, answer: answerText(), seconds: thinkingSeconds(), feedback, previous };
        const response = await send({ type: "learn", payload: request });
        if (!response.ok) throw new Error(response.error);
        if (!session.leave("learning", "confirming")) return;
        showResult(response.result);
        state.learned.value = response.learned;
        const { rating } = response.result;
        setStatus(`\u201EOkay\u201C \xFCbernimmt ${RATING_NAME[rating]}.`);
        const verdict = previous?.rating !== rating ? `Neue Bewertung: ${RATING_SPOKEN[rating]}.` : `Bewertung bleibt ${RATING_SPOKEN[rating]}.`;
        await speak(`${response.learned.ack} ${verdict}`);
      } catch (err) {
        if (!session.leave("learning", "confirming")) return;
        setStatus(`Feedback nicht gespeichert: ${errorText(err)}`);
      }
    }
    function startCountdown() {
      cancelCountdown();
      const total = Number(getSettings().autoConfirmSeconds);
      if (!total || total <= 0) {
        const suggested = session.lastResult?.rating;
        setStatus(suggested ? `\u201EOkay\u201C \xFCbernimmt ${RATING_NAME[suggested]}.` : "Bewertung sagen oder w\xE4hlen.");
        return;
      }
      setStatus("\u201ENein\u201C oder ein Klick h\xE4lt an.");
      state.countdown.value = { total, left: total };
      confirmTimer = setInterval(() => {
        const left = (state.countdown.value?.left ?? 0) - 1;
        if (left > 0) {
          state.countdown.value = { total, left };
          return;
        }
        cancelCountdown();
        if (session.lastResult) rate(session.lastResult.rating, false);
      }, 1e3);
    }
    function cancelCountdown() {
      clearInterval(confirmTimer);
      confirmTimer = void 0;
      state.countdown.value = null;
    }
    function holdCountdown() {
      if (session.phase !== "confirming" || !confirmTimer) return;
      cancelCountdown();
      setStatus("Angehalten. Bewertung w\xE4hlen oder \u201Eokay\u201C sagen.");
    }
    async function rate(rating, manual) {
      if (!canRate(session.phase) || !session.go("rating")) return;
      cancelCountdown();
      if (page.pageState() !== "answer") {
        try {
          session.back = await page.revealAnswer(session.front);
        } catch {
        }
      }
      page.pressRating(rating);
      state.stats.value = { ...state.stats.value, [rating]: state.stats.value[rating] + 1 };
      setStatus(`Bewertet: ${RATING_NAME[rating]}${manual ? " (selbst gew\xE4hlt)" : ""}`);
      speech.stopSpeaking();
      if (manual) await speak(RATING_SPOKEN[rating]);
      await page.waitFor(() => page.pageState() !== "answer", 5e3);
      await page.sleep(300);
      return nextCard();
    }
    const rateByClick = (rating) => rate(rating, rating !== session.lastResult?.rating);
    return { session, handleInput, onTyping, holdCountdown, rateByClick, start, pause, toggle };
  }
  var errorText = (err) => err instanceof Error ? err.message : String(err);

  // inline-css:/Users/I750962/Documents/anki-voice-coach/src/content/panel/panel.css
  var panel_default = ':root,:host{--paper: #ffffff;--grouped: #f2f1f3;--label: #1d1a1b;--label-2: #5f585a;--separator: rgb(60 50 52 / .14);--fill: rgb(120 110 112 / .12);--fill-strong: rgb(120 110 112 / .2);--wine: #8d192b;--signal: #b71f36;--on-signal: #ffffff;--blush: #f4e8e5;--glass: rgb(255 255 255 / .88);--glass-edge: rgb(255 255 255 / .9);--shadow: 0 18px 50px rgb(45 20 25 / .18), 0 2px 6px rgb(45 20 25 / .08);--focus: #1e58a6;--again: #b3261e;--again-tint: #fbeae9;--hard: #8a5400;--hard-tint: #fbf1df;--good: #1c6b3a;--good-tint: #e6f3ea;--easy: #1e58a6;--easy-tint: #e7eef9;--font: -apple-system, BlinkMacSystemFont, "SF Pro Text", system-ui, "Segoe UI", sans-serif;--font-display: -apple-system, BlinkMacSystemFont, "SF Pro Display", system-ui, "Segoe UI", sans-serif;--font-mono: ui-monospace, "SF Mono", Menlo, monospace;--radius-s: 8px;--radius-m: 12px;--radius-l: 20px;--ease: cubic-bezier(.32, .72, 0, 1);color-scheme:light dark}@media(prefers-color-scheme:dark){:root,:host{--paper: #1f1b1c;--grouped: #141112;--label: #f5efee;--label-2: #b8aeb0;--separator: rgb(255 240 242 / .12);--fill: rgb(255 240 242 / .1);--fill-strong: rgb(255 240 242 / .18);--wine: #f2a3af;--signal: #c8344a;--blush: #2b1f21;--glass: rgb(31 27 28 / .88);--glass-edge: rgb(255 255 255 / .08);--shadow: 0 18px 50px rgb(0 0 0 / .5), 0 2px 6px rgb(0 0 0 / .3);--focus: #93bcff;--again: #ff948a;--again-tint: #3a1e1f;--hard: #f2c25b;--hard-tint: #382c17;--good: #7fd99b;--good-tint: #18301f;--easy: #93bcff;--easy-tint: #1b2738}}:host{all:initial}*{box-sizing:border-box}p,h2,ul{margin:0}button{font:inherit;color:inherit;cursor:pointer}:focus-visible{outline:2px solid var(--focus);outline-offset:2px}.panel{position:fixed;right:16px;bottom:16px;z-index:2147483647;width:min(380px,calc(100vw - 32px));max-height:calc(100vh - 32px);display:flex;flex-direction:column;overflow:hidden;font:15px/20px var(--font);color:var(--label);background:var(--glass);backdrop-filter:blur(28px) saturate(1.4);border-radius:var(--radius-l);box-shadow:var(--shadow),inset 0 0 0 .5px var(--glass-edge)}@media(prefers-reduced-transparency:reduce),(prefers-contrast:more){.panel{background:var(--paper);backdrop-filter:none}}@media(prefers-contrast:more){.panel{box-shadow:var(--shadow),inset 0 0 0 1px var(--label-2)}}.head{flex:none;display:flex;align-items:center;gap:8px;padding:12px 12px 12px 10px}.mic{display:flex;align-items:center;gap:3px;height:32px;padding:0 6px;border:0;border-radius:var(--radius-s);background:none}.mic i{width:3px;height:6px;border-radius:2px;background:var(--label-2);opacity:.5}.mic[aria-pressed=true] i{background:var(--signal);opacity:1;animation:level 1.1s var(--ease) infinite alternate}.mic[aria-pressed=true] i:nth-child(2){animation-delay:-.3s}.mic[aria-pressed=true] i:nth-child(3){animation-delay:-.6s}.mic[aria-pressed=true] i:nth-child(4){animation-delay:-.2s}.mic[aria-pressed=true] i:nth-child(5){animation-delay:-.8s}@keyframes level{0%{height:6px}to{height:22px}}.phase{flex:1;min-width:0;display:grid}.phase strong{font:600 15px/20px var(--font);font-variant-numeric:tabular-nums}.phase span{font:13px/18px var(--font);color:var(--label-2)}.icon-button{flex:none;display:grid;place-items:center;width:32px;height:32px;border:0;border-radius:50%;background:var(--fill)}.icon-button:hover{background:var(--fill-strong)}.icon-button.prominent{background:var(--signal);color:var(--on-signal)}.body{flex:1 1 auto;min-height:0;overflow:auto;display:grid;align-content:start;gap:14px;padding:4px 16px 16px}.panel[data-minimized=true] .head{padding-bottom:12px}.empty{color:var(--label-2)}.card{display:grid;gap:12px}.eyebrow{margin-bottom:2px;font:13px/18px var(--font);color:var(--label-2)}.question{font:600 17px/22px var(--font);white-space:pre-wrap}.answer,.solution,.reason,.rule p,.disclosure-body{white-space:pre-wrap;overflow-wrap:anywhere}.solution{padding-left:10px;border-left:2px solid var(--separator)}.heard{color:var(--label-2)}.heard[data-interim=true]:after{content:"";display:inline-block;width:2px;height:16px;margin-left:2px;vertical-align:-2px;background:var(--signal)}.footnote{font:13px/18px var(--font);color:var(--label-2)}[data-rating=again]{--rating: var(--again);--rating-tint: var(--again-tint)}[data-rating=hard]{--rating: var(--hard);--rating-tint: var(--hard-tint)}[data-rating=good]{--rating: var(--good);--rating-tint: var(--good-tint)}[data-rating=easy]{--rating: var(--easy);--rating-tint: var(--easy-tint)}.verdict{display:grid;gap:10px;padding-top:14px;border-top:.5px solid var(--separator)}.grade{display:flex;align-items:baseline;gap:10px}.grade-word{font:700 30px/34px var(--font-display);letter-spacing:-.01em;color:var(--rating)}.grade-check{margin-left:auto;display:inline-flex;align-items:center;gap:4px;font:600 13px/18px var(--font);color:var(--rating)}.rule{padding:10px 12px;border-radius:var(--radius-m);background:var(--blush)}.rule .eyebrow{font-weight:600;color:var(--wine)}.disclosure{border-radius:var(--radius-m);background:var(--fill)}.disclosure summary{display:flex;align-items:center;justify-content:space-between;padding:10px 12px;list-style:none;cursor:pointer}.disclosure summary::-webkit-details-marker{display:none}.disclosure-hint{display:inline-flex;align-items:center;gap:4px;font:13px/18px var(--font);color:var(--label-2)}.disclosure-hint svg{transition:transform .3s var(--ease)}.disclosure[open] .disclosure-hint svg{transform:rotate(90deg)}.disclosure-body{padding:0 12px 12px}.disclosure-body ul{padding-left:18px;white-space:normal}.rating-bar{flex:none;display:grid;grid-template-columns:repeat(4,1fr);gap:6px;padding:0 16px 12px}.rating{position:relative;overflow:hidden;height:44px;border:0;border-radius:var(--radius-m);background:var(--fill);color:var(--rating);font-weight:600;isolation:isolate}.rating:hover{background:var(--fill-strong)}.rating.suggested{background:var(--rating-tint);box-shadow:inset 0 0 0 1.5px var(--rating)}.rating:before{content:"";position:absolute;inset:0 auto 0 0;width:var(--progress, 0%);z-index:-1;background:color-mix(in srgb,var(--rating) 22%,transparent);transition:width 1s linear}.composer{flex:none;display:flex;align-items:flex-end;gap:8px;padding:10px 12px 12px;border-top:.5px solid var(--separator)}.composer textarea{flex:1;min-width:0;min-height:36px;max-height:40vh;field-sizing:content;resize:none;padding:8px 14px;border:0;border-radius:18px;background:var(--fill);color:var(--label);font:15px/20px var(--font)}.composer textarea::placeholder{color:var(--label-2)}.send{flex:none;display:grid;place-items:center;width:36px;height:36px;border:0;border-radius:50%;background:var(--signal);color:var(--on-signal)}.send:disabled{background:var(--fill);color:var(--label-2);cursor:default}@media(prefers-reduced-motion:reduce){*,*:before{animation:none!important;transition:none!important}.mic[aria-pressed=true] i{height:14px}}\n';

  // node_modules/preact/jsx-runtime/dist/jsxRuntime.mjs
  var f4 = /* @__PURE__ */ Symbol.for("pv");
  var o4 = 0;
  function a4(t4, e4, n3, u4, a5, i4) {
    e4 || (e4 = {});
    var c4, l4, p3 = e4;
    if ("ref" in p3 && "function" != typeof t4) for (l4 in p3 = {}, e4) "ref" == l4 ? c4 = e4[l4] : p3[l4] = e4[l4];
    var s3 = { type: t4, props: p3, key: n3, ref: c4, __k: null, __: null, __b: 0, __e: null, __c: null, constructor: f4, __v: --o4, __i: -1, __u: 0 };
    return (a5 || i4) && (s3.__source = a5, s3.__self = i4), n.vnode && n.vnode(s3), s3;
  }

  // src/content/panel/CardView.tsx
  function CardView({ state }) {
    const front = state.front.value;
    const heard = state.heard.value;
    const answer = state.answer.value;
    const back = state.back.value;
    const answering = state.phase.value === "asking";
    const showHeard = answering && heard.text;
    if (!front) {
      return /* @__PURE__ */ a4("p", { class: "empty", children: "Der Coach liest die Karte vor, h\xF6rt die Antwort und l\xE4sst Claude bewerten." });
    }
    return /* @__PURE__ */ a4("section", { class: "card", "aria-label": "Karte", children: [
      /* @__PURE__ */ a4("div", { children: [
        /* @__PURE__ */ a4("p", { class: "eyebrow", children: "Frage" }),
        /* @__PURE__ */ a4("p", { class: "question", children: front })
      ] }),
      showHeard && /* @__PURE__ */ a4("p", { class: "heard", "data-interim": heard.interim, children: [
        "\u201E",
        heard.text,
        "\u201C"
      ] }),
      answer && !showHeard && /* @__PURE__ */ a4("div", { children: [
        /* @__PURE__ */ a4("p", { class: "eyebrow", children: "Antwort" }),
        /* @__PURE__ */ a4("p", { class: "answer", children: answer })
      ] }),
      back && /* @__PURE__ */ a4("div", { children: [
        /* @__PURE__ */ a4("p", { class: "eyebrow", children: "L\xF6sung" }),
        /* @__PURE__ */ a4("p", { class: "solution", children: back })
      ] }),
      !answering && heard.text && heard.text !== answer && /* @__PURE__ */ a4("p", { class: "heard", "data-interim": heard.interim, children: [
        "Geh\xF6rt: \u201E",
        heard.text,
        "\u201C"
      ] })
    ] });
  }

  // node_modules/lucide-preact/dist/esm/shared/src/utils/toKebabCase.mjs
  var toKebabCase = (value) => (value.match(/\d+[xX]\d+|[A-Z]?[a-z]+|[A-Z]|\d+/g) ?? []).join("-").toLowerCase();

  // node_modules/lucide-preact/dist/esm/shared/src/utils/toLucideIconData.mjs
  function toLucideIconData(iconName, iconNode, aliases = []) {
    if (iconNode == null) {
      throw new Error("[lucide]: iconNode is required when icon name is used");
    }
    return {
      name: toKebabCase(iconName),
      size: 24,
      node: iconNode,
      ...aliases.length > 0 ? { aliases } : {}
    };
  }

  // node_modules/lucide-preact/dist/esm/shared/src/utils/toCamelCase.mjs
  var toCamelCase = (string) => {
    let out = "";
    let upperNext = false;
    for (const ch of string) {
      if (ch === "-" || ch === "_" || ch <= " ") {
        upperNext = out.length > 0;
        continue;
      }
      if (out.length === 0) {
        out += ch.toLowerCase();
      } else {
        out += upperNext ? ch.toUpperCase() : ch;
      }
      upperNext = false;
    }
    return out;
  };

  // node_modules/lucide-preact/dist/esm/shared/src/utils/toPascalCase.mjs
  var toPascalCase = (string) => {
    const camelCase = toCamelCase(string);
    return camelCase.charAt(0).toUpperCase() + camelCase.slice(1);
  };

  // node_modules/lucide-preact/dist/esm/shared/src/build/defaultAttributes.mjs
  var defaultAttributes = {
    xmlns: "http://www.w3.org/2000/svg",
    width: 24,
    height: 24,
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    "stroke-width": 2,
    "stroke-linecap": "round",
    "stroke-linejoin": "round"
  };

  // node_modules/lucide-preact/dist/esm/shared/src/utils/mergeClasses.mjs
  var mergeClasses = (...classes) => {
    const tokens = /* @__PURE__ */ new Set();
    for (const cls of classes) {
      if (typeof cls !== "string") continue;
      for (const token of cls.split(/\s+/)) {
        if (token) tokens.add(token);
      }
    }
    return [...tokens].join(" ");
  };

  // node_modules/lucide-preact/dist/esm/shared/src/build/buildLucideIconNode.mjs
  function isDefined(value) {
    return value !== null && value !== void 0;
  }
  function buildLucideIconNode(icon, params = {}) {
    const attributeNames = params.attributeNames ?? {};
    const getAttributeName = (attributeName) => attributeNames[attributeName] ?? attributeName;
    const viewBoxWidth = icon.size ?? icon.width ?? defaultAttributes["width"];
    const viewBoxHeight = icon.size ?? icon.height ?? defaultAttributes["height"];
    const aliasClassNames = icon.aliases?.filter((alias) => typeof alias === "string" && alias.trim() !== "").map((alias) => `lucide-${alias}`) ?? [];
    const iconClassNames = [...icon.name ? [`lucide-${icon.name}`] : [], ...aliasClassNames];
    const classNamesFromClassName = params.className?.split(" ").filter(Boolean) ?? [];
    const className = params.includeDefaultClasses === false ? mergeClasses(...classNamesFromClassName) : mergeClasses("lucide", ...iconClassNames, ...classNamesFromClassName);
    let calculatedStrokeWidth = params.strokeWidth ?? defaultAttributes["stroke-width"];
    if (params.absoluteStrokeWidth) {
      const scaled = Number(calculatedStrokeWidth) * Number(icon.size ?? icon.width ?? defaultAttributes["width"]) / Number(params.size ?? params.width ?? defaultAttributes["width"]);
      if (Number.isFinite(scaled)) calculatedStrokeWidth = scaled;
    }
    const attributes = {
      ...Object.entries(defaultAttributes).reduce((attrs, [attrName, value]) => {
        attrs[getAttributeName(attrName)] = value;
        return attrs;
      }, {}),
      ..."color" in params && params.color && {
        [getAttributeName("stroke")]: params.color
      },
      ..."size" in params && isDefined(params.size) && {
        [getAttributeName("width")]: params.size,
        [getAttributeName("height")]: params.size
      },
      ..."width" in params && isDefined(params.width) && {
        [getAttributeName("width")]: params.width
      },
      ..."height" in params && isDefined(params.height) && {
        [getAttributeName("height")]: params.height
      },
      [getAttributeName("stroke-width")]: calculatedStrokeWidth,
      ...className && {
        [getAttributeName("class")]: className
      },
      [getAttributeName("viewBox")]: `0 0 ${viewBoxWidth} ${viewBoxHeight}`,
      ...params.hasA11yProp === false ? {
        [getAttributeName("aria-hidden")]: "true"
      } : {},
      ..."attributes" in params && params.attributes
    };
    return [
      "svg",
      attributes,
      icon.node.map((child) => {
        const [name, attrs, children] = child;
        const nextAttrs = params.nonScalingStroke ? { [getAttributeName("vector-effect")]: "non-scaling-stroke", ...attrs } : attrs;
        return children ? [name, nextAttrs, children] : [name, nextAttrs];
      })
    ];
  }

  // node_modules/lucide-preact/dist/esm/shared/src/utils/hasA11yProp.mjs
  var hasA11yProp = (props) => {
    if (props == null || typeof props !== "object") {
      return false;
    }
    for (const prop in props) {
      if (Object.prototype.hasOwnProperty.call(props, prop) && (prop.startsWith("aria-") || prop === "role" || prop === "title") && props[prop] != null) {
        return true;
      }
    }
    return false;
  };

  // node_modules/lucide-preact/dist/esm/context.mjs
  var LucideContext = Q({
    size: 24,
    color: "currentColor",
    strokeWidth: 2,
    absoluteStrokeWidth: false,
    nonScalingStroke: false,
    class: ""
  });
  var useLucideContext = () => T2(LucideContext);

  // node_modules/lucide-preact/dist/esm/Icon.mjs
  var resolveClassName = (value) => typeof value === "object" ? value?.value : value;
  var Icon = ({
    color,
    size,
    width,
    height,
    strokeWidth,
    absoluteStrokeWidth,
    nonScalingStroke,
    children,
    iconNode = [],
    icon = {
      node: iconNode,
      aliases: [],
      size: 24
    },
    class: classes = "",
    className = "",
    ...rest
  }) => {
    const {
      size: contextSize = 24,
      strokeWidth: contextStrokeWidth = 2,
      absoluteStrokeWidth: contextAbsoluteStrokeWidth = false,
      nonScalingStroke: contextNonScalingStroke = false,
      color: contextColor = "currentColor",
      class: contextClass = ""
    } = useLucideContext() ?? {};
    const [name, svgAttributes, builtIconNode = []] = buildLucideIconNode(icon, {
      color: color ?? contextColor,
      width: width ?? size ?? contextSize,
      height: height ?? size ?? contextSize,
      strokeWidth: strokeWidth ?? contextStrokeWidth,
      absoluteStrokeWidth: absoluteStrokeWidth ?? contextAbsoluteStrokeWidth,
      nonScalingStroke: nonScalingStroke ?? contextNonScalingStroke,
      className: mergeClasses(contextClass, resolveClassName(classes), resolveClassName(className)),
      hasA11yProp: hasA11yProp(rest),
      attributes: rest
    });
    return k(name, { ...svgAttributes }, [
      ...builtIconNode.map(([tag, attrs]) => k(tag, attrs)),
      ...q(children)
    ]);
  };

  // node_modules/lucide-preact/dist/esm/createLucideIcon.mjs
  function createLucideIcon(iconDataOrName, iconNode, aliases = []) {
    const iconData = typeof iconDataOrName === "string" ? toLucideIconData(iconDataOrName, iconNode, aliases) : iconDataOrName;
    const Component = ({ children, ...props }) => k(
      Icon,
      {
        ...props,
        icon: iconData
      },
      children
    );
    if (iconData.name) {
      Component.displayName = toPascalCase(iconData.name);
    }
    return Component;
  }

  // node_modules/lucide-preact/dist/esm/icons/arrow-up.mjs
  var __iconData = {
    name: "arrow-up",
    size: 24,
    node: [
      ["path", { d: "m5 12 7-7 7 7", key: "hav0vg" }],
      ["path", { d: "M12 19V5", key: "x0mq9r" }]
    ]
  };
  __iconData.node;
  var ArrowUp = createLucideIcon(__iconData);

  // node_modules/lucide-preact/dist/esm/icons/check.mjs
  var __iconData2 = {
    name: "check",
    size: 24,
    node: [["path", { d: "M20 6 9 17l-5-5", key: "1gmf2c" }]]
  };
  __iconData2.node;
  var Check = createLucideIcon(__iconData2);

  // node_modules/lucide-preact/dist/esm/icons/chevron-right.mjs
  var __iconData3 = {
    name: "chevron-right",
    size: 24,
    node: [["path", { d: "m9 18 6-6-6-6", key: "mthhwq" }]]
  };
  __iconData3.node;
  var ChevronRight = createLucideIcon(__iconData3);

  // node_modules/lucide-preact/dist/esm/icons/chevron-up.mjs
  var __iconData4 = {
    name: "chevron-up",
    size: 24,
    node: [["path", { d: "m18 15-6-6-6 6", key: "153udz" }]]
  };
  __iconData4.node;
  var ChevronUp = createLucideIcon(__iconData4);

  // node_modules/lucide-preact/dist/esm/icons/minus.mjs
  var __iconData5 = {
    name: "minus",
    size: 24,
    node: [["path", { d: "M5 12h14", key: "1ays0h" }]]
  };
  __iconData5.node;
  var Minus = createLucideIcon(__iconData5);

  // node_modules/lucide-preact/dist/esm/icons/pause.mjs
  var __iconData6 = {
    name: "pause",
    size: 24,
    node: [
      ["rect", { x: "14", y: "3", width: "5", height: "18", rx: "1", key: "kaeet6" }],
      ["rect", { x: "5", y: "3", width: "5", height: "18", rx: "1", key: "1wsw3u" }]
    ]
  };
  __iconData6.node;
  var Pause = createLucideIcon(__iconData6);

  // node_modules/lucide-preact/dist/esm/icons/play.mjs
  var __iconData7 = {
    name: "play",
    size: 24,
    node: [
      [
        "path",
        {
          d: "M5 5a2 2 0 0 1 3.008-1.728l11.997 6.998a2 2 0 0 1 .003 3.458l-12 7A2 2 0 0 1 5 19z",
          key: "10ikf1"
        }
      ]
    ]
  };
  __iconData7.node;
  var Play = createLucideIcon(__iconData7);

  // node_modules/lucide-preact/dist/esm/icons/settings.mjs
  var __iconData8 = {
    name: "settings",
    size: 24,
    node: [
      [
        "path",
        {
          d: "M9.671 4.136a2.34 2.34 0 0 1 4.659 0 2.34 2.34 0 0 0 3.319 1.915 2.34 2.34 0 0 1 2.33 4.033 2.34 2.34 0 0 0 0 3.831 2.34 2.34 0 0 1-2.33 4.033 2.34 2.34 0 0 0-3.319 1.915 2.34 2.34 0 0 1-4.659 0 2.34 2.34 0 0 0-3.32-1.915 2.34 2.34 0 0 1-2.33-4.033 2.34 2.34 0 0 0 0-3.831A2.34 2.34 0 0 1 6.35 6.051a2.34 2.34 0 0 0 3.319-1.915",
          key: "1i5ecw"
        }
      ],
      ["circle", { cx: "12", cy: "12", r: "3", key: "1v7zrd" }]
    ]
  };
  __iconData8.node;
  var Settings = createLucideIcon(__iconData8);

  // node_modules/lucide-preact/dist/esm/icons/x.mjs
  var __iconData9 = {
    name: "x",
    size: 24,
    node: [
      ["path", { d: "M18 6 6 18", key: "1bl5f8" }],
      ["path", { d: "m6 6 12 12", key: "d8bk6v" }]
    ]
  };
  __iconData9.node;
  var X = createLucideIcon(__iconData9);

  // src/content/panel/Composer.tsx
  var keepKeysInField = (event) => event.stopPropagation();
  function Composer({ phase, onTyping, onFocus, onSubmit }) {
    const text = useSignal("");
    const submit = () => {
      const value = text.value.trim();
      text.value = "";
      if (value) onSubmit(value);
    };
    const onKeyDown = (event) => {
      keepKeysInField(event);
      if (event.key === "Enter" && !event.shiftKey && !event.isComposing) {
        event.preventDefault();
        submit();
      }
    };
    return /* @__PURE__ */ a4("div", { class: "composer", children: [
      /* @__PURE__ */ a4(
        "textarea",
        {
          rows: 1,
          "aria-label": "Antwort oder Feedback tippen",
          placeholder: phase === "confirming" ? "Feedback an Claude oder Befehl \u2026" : "Antwort tippen \u2026",
          value: text.value,
          onInput: (event) => {
            text.value = event.currentTarget.value;
            onTyping();
          },
          onFocus,
          onKeyDown,
          onKeyUp: keepKeysInField,
          onKeyPress: keepKeysInField
        }
      ),
      /* @__PURE__ */ a4("button", { type: "button", class: "send", "aria-label": "Abschicken (Enter)", title: "Abschicken (Enter)", disabled: !text.value.trim(), onClick: submit, children: /* @__PURE__ */ a4(ArrowUp, { size: 16, strokeWidth: 2.5, "aria-hidden": "true" }) })
    ] });
  }

  // node_modules/clsx/dist/clsx.mjs
  function r4(e4) {
    var t4, f5, n3 = "";
    if ("string" == typeof e4 || "number" == typeof e4) n3 += e4;
    else if ("object" == typeof e4) if (Array.isArray(e4)) {
      var o5 = e4.length;
      for (t4 = 0; t4 < o5; t4++) e4[t4] && (f5 = r4(e4[t4])) && (n3 && (n3 += " "), n3 += f5);
    } else for (f5 in e4) e4[f5] && (n3 && (n3 += " "), n3 += f5);
    return n3;
  }
  function clsx() {
    for (var e4, t4, f5 = 0, n3 = "", o5 = arguments.length; f5 < o5; f5++) (e4 = arguments[f5]) && (t4 = r4(e4)) && (n3 && (n3 += " "), n3 += t4);
    return n3;
  }
  var clsx_default = clsx;

  // src/content/panel/IconButton.tsx
  function IconButton({ label, icon: Icon2, onClick, prominent = false }) {
    return /* @__PURE__ */ a4("button", { type: "button", class: clsx_default("icon-button", prominent && "prominent"), "aria-label": label, title: label, onClick, children: /* @__PURE__ */ a4(Icon2, { size: 16, strokeWidth: 2.25, "aria-hidden": "true" }) });
  }

  // src/content/panel/Header.tsx
  function phaseTitle(state) {
    const countdown = state.countdown.value;
    switch (state.phase.value) {
      case "idle":
        return state.active.value ? "Keine Karte" : "Bereit";
      case "asking":
        return state.listening.value ? "H\xF6rt zu" : "Mikrofon aus";
      case "grading":
        return "Bewertet \u2026";
      case "learning":
        return "Lernt dazu \u2026";
      case "rating":
        return "N\xE4chste Karte \u2026";
      case "confirming":
        if (countdown) return `\xDCbernimmt in ${countdown.left} s`;
        return state.learned.value ? "Regel gemerkt" : "Bewertung pr\xFCfen";
    }
  }
  function MicMeter({ listening, onToggle }) {
    return /* @__PURE__ */ a4(
      "button",
      {
        class: "mic",
        type: "button",
        "aria-pressed": listening,
        "aria-label": listening ? "Mikrofon ausschalten" : "Mikrofon einschalten",
        title: listening ? "Mikrofon ausschalten" : "Mikrofon einschalten",
        onClick: onToggle,
        children: [0, 1, 2, 3, 4].map((bar) => /* @__PURE__ */ a4("i", {}, bar))
      }
    );
  }
  function Header({ state, actions }) {
    const minimized = state.minimized.value;
    const active = state.active.value;
    return /* @__PURE__ */ a4("header", { class: "head", children: [
      /* @__PURE__ */ a4(MicMeter, { listening: state.listening.value, onToggle: actions.onToggleMic }),
      /* @__PURE__ */ a4("div", { class: "phase", children: [
        /* @__PURE__ */ a4("strong", { children: phaseTitle(state) }),
        /* @__PURE__ */ a4("span", { role: "status", children: state.status.value })
      ] }),
      /* @__PURE__ */ a4(IconButton, { label: "Einstellungen", icon: Settings, onClick: actions.onOpenOptions }),
      /* @__PURE__ */ a4(
        IconButton,
        {
          label: minimized ? "Aufklappen" : "Minimieren",
          icon: minimized ? ChevronUp : Minus,
          onClick: () => state.minimized.value = !minimized
        }
      ),
      /* @__PURE__ */ a4(IconButton, { label: active ? "Pause" : "Start", icon: active ? Pause : Play, onClick: actions.onStartPause, prominent: !active })
    ] });
  }

  // src/content/panel/RatingBar.tsx
  var progressAfterTick = ({ total, left }) => (total - left + 1) / total * 100;
  function RatingBar({ suggested, countdown, onRate }) {
    return /* @__PURE__ */ a4("div", { class: "rating-bar", role: "group", "aria-label": "Bewertung w\xE4hlen", children: RATINGS.map((rating) => {
      const isSuggested = rating === suggested;
      const progress = isSuggested && countdown ? progressAfterTick(countdown) : 0;
      return /* @__PURE__ */ a4(
        "button",
        {
          type: "button",
          class: clsx_default("rating", isSuggested && "suggested"),
          "data-rating": rating,
          "aria-label": isSuggested ? `${RATING_NAME[rating]}, Vorschlag von Claude` : RATING_NAME[rating],
          style: { "--progress": `${progress}%` },
          onClick: () => onRate(rating),
          children: RATING_NAME[rating]
        },
        rating
      );
    }) });
  }

  // src/content/panel/Stats.tsx
  function Stats({ stats }) {
    const total = RATINGS.reduce((sum, rating) => sum + stats[rating], 0);
    if (!total) return null;
    const breakdown = RATINGS.filter((rating) => stats[rating] > 0).map((rating) => `${RATING_NAME[rating]} ${stats[rating]}`);
    return /* @__PURE__ */ a4("p", { class: "footnote stats", children: [
      "Heute ",
      total === 1 ? "1 Karte" : `${total} Karten`,
      " \xB7 ",
      breakdown.join(" \xB7 ")
    ] });
  }

  // src/content/panel/Verdict.tsx
  var tipsOf = (text) => text.split("\n").map((line) => line.replace(/^\s*[•\-*]\s*/, "").trim()).filter(Boolean);
  function Disclosure({ title, hint, children }) {
    return /* @__PURE__ */ a4("details", { class: "disclosure", children: [
      /* @__PURE__ */ a4("summary", { children: [
        title,
        /* @__PURE__ */ a4("span", { class: "disclosure-hint", children: [
          hint,
          /* @__PURE__ */ a4(ChevronRight, { size: 14, "aria-hidden": "true" })
        ] })
      ] }),
      /* @__PURE__ */ a4("div", { class: "disclosure-body", children })
    ] });
  }
  function Verdict({ result, learned }) {
    const section = _2(null);
    y2(() => section.current?.scrollIntoView({ block: "start", behavior: "smooth" }), [result]);
    const tips = tipsOf(result.improve);
    const reason = result.reason || result.feedback;
    return /* @__PURE__ */ a4("section", { ref: section, class: "verdict", "data-rating": result.rating, "aria-label": "Bewertung von Claude", children: [
      /* @__PURE__ */ a4("div", { class: "grade", children: [
        /* @__PURE__ */ a4("h2", { class: "grade-word", children: RATING_NAME[result.rating] }),
        /* @__PURE__ */ a4("span", { class: "grade-check", children: [
          result.correct ? /* @__PURE__ */ a4(Check, { size: 14, "aria-hidden": "true" }) : /* @__PURE__ */ a4(X, { size: 14, "aria-hidden": "true" }),
          result.correct ? "richtig" : "noch nicht richtig"
        ] })
      ] }),
      learned && /* @__PURE__ */ a4("div", { class: "rule", children: [
        /* @__PURE__ */ a4("p", { class: "eyebrow", children: [
          "Neue Regel f\xFCr ",
          learned.scope === "global" ? "alle Karten" : "diese Karte"
        ] }),
        /* @__PURE__ */ a4("p", { children: learned.rule })
      ] }),
      reason && /* @__PURE__ */ a4("p", { class: "reason", children: reason }),
      result.rulesApplied > 0 && /* @__PURE__ */ a4("p", { class: "footnote", children: result.rulesApplied === 1 ? "1 gemerkte Regel ber\xFCcksichtigt" : `${result.rulesApplied} gemerkte Regeln ber\xFCcksichtigt` }),
      tips.length > 0 && /* @__PURE__ */ a4(Disclosure, { title: "Verbesserungen", hint: tips.length === 1 ? "1 Tipp" : `${tips.length} Tipps`, children: /* @__PURE__ */ a4("ul", { children: tips.map((tip) => /* @__PURE__ */ a4("li", { children: tip }, tip)) }) }),
      result.explanation && /* @__PURE__ */ a4(Disclosure, { title: "Erkl\xE4rung", children: /* @__PURE__ */ a4("p", { children: result.explanation }) })
    ] });
  }

  // src/content/panel/Panel.tsx
  function Panel({ state, actions }) {
    const result = state.result.value;
    return /* @__PURE__ */ a4("div", { class: "panel", "data-minimized": state.minimized.value, children: [
      /* @__PURE__ */ a4(Header, { state, actions }),
      !state.minimized.value && /* @__PURE__ */ a4($, { children: [
        /* @__PURE__ */ a4("div", { class: "body", onWheel: actions.onHold, onPointerDown: actions.onHold, children: [
          /* @__PURE__ */ a4(CardView, { state }),
          result && /* @__PURE__ */ a4(Verdict, { result, learned: state.learned.value }),
          /* @__PURE__ */ a4(Stats, { stats: state.stats.value })
        ] }),
        canRate(state.phase.value) && /* @__PURE__ */ a4(RatingBar, { suggested: result?.rating ?? null, countdown: state.countdown.value, onRate: actions.onRate }),
        /* @__PURE__ */ a4(Composer, { phase: state.phase.value, onTyping: actions.onTyping, onFocus: actions.onHold, onSubmit: actions.onSubmit })
      ] })
    ] });
  }
  function createPanelHost(state, actions) {
    const host = document.createElement("div");
    host.id = "anki-voice-coach-host";
    const shadow = host.attachShadow({ mode: "open" });
    J(
      /* @__PURE__ */ a4($, { children: [
        /* @__PURE__ */ a4("style", { children: panel_default }),
        /* @__PURE__ */ a4(Panel, { state, actions })
      ] }),
      shadow
    );
    return host;
  }

  // src/content/speech.ts
  var speakingTimeout = (text, rate) => text.split(/\s+/).length / (2.2 * (rate || 1)) * 1e3 + 4e3;
  function pickVoice(lang) {
    const voices = speechSynthesis.getVoices();
    return voices.find((v4) => v4.lang === lang && /google|premium|enhanced/i.test(v4.name)) ?? voices.find((v4) => v4.lang === lang) ?? voices.find((v4) => v4.lang.startsWith(lang.slice(0, 2))) ?? null;
  }
  function createSpeech({ getSettings, onFinal, onInterim, onBlocked, onListeningChange }) {
    const Recognition = window.SpeechRecognition ?? window.webkitSpeechRecognition;
    let recognition = null;
    let listening = false;
    let speaking = false;
    const setListening = (value) => {
      listening = value;
      onListeningChange(value);
    };
    const resume = () => {
      if (!listening || speaking) return;
      try {
        recognition?.start();
      } catch {
      }
    };
    function setup() {
      const rec = new Recognition();
      rec.lang = getSettings().lang;
      rec.continuous = true;
      rec.interimResults = true;
      rec.onresult = (event) => {
        if (speaking) return;
        let interim = "";
        for (const result of Array.from(event.results).slice(event.resultIndex)) {
          const transcript = result[0]?.transcript ?? "";
          if (result.isFinal) onFinal(transcript.trim());
          else interim += transcript;
        }
        if (interim) onInterim(interim);
      };
      rec.onerror = (event) => {
        if (event.error === "not-allowed" || event.error === "service-not-allowed") {
          setListening(false);
          onBlocked("Mikrofon blockiert \u2013 Zugriff in der Adressleiste erlauben.");
        }
      };
      rec.onend = resume;
      return rec;
    }
    function start() {
      if (!Recognition) {
        onBlocked("Dieser Browser unterst\xFCtzt keine Spracherkennung. Bitte Chrome nutzen.");
        return;
      }
      recognition ??= setup();
      setListening(true);
      resume();
    }
    function stop() {
      setListening(false);
      recognition?.abort();
    }
    function speak(text) {
      return new Promise((resolve) => {
        if (!text) return resolve();
        const { lang, speechRate } = getSettings();
        speechSynthesis.cancel();
        speaking = true;
        recognition?.abort();
        const utterance = new SpeechSynthesisUtterance(text);
        utterance.lang = lang;
        utterance.rate = speechRate;
        utterance.voice = pickVoice(lang);
        let finished = false;
        const done = () => {
          if (finished) return;
          finished = true;
          clearTimeout(safety);
          speaking = false;
          resume();
          resolve();
        };
        const safety = setTimeout(() => {
          speechSynthesis.cancel();
          done();
        }, speakingTimeout(text, speechRate));
        utterance.onend = done;
        utterance.onerror = done;
        speechSynthesis.speak(utterance);
      });
    }
    return {
      start,
      stop,
      toggle: () => listening ? stop() : start(),
      speak,
      stopSpeaking: () => speechSynthesis.cancel(),
      get listening() {
        return listening;
      },
      setLang(lang) {
        if (recognition) recognition.lang = lang;
      }
    };
  }

  // src/content/state.ts
  function createCoachState() {
    return {
      phase: y3("idle"),
      active: y3(false),
      listening: y3(false),
      minimized: y3(false),
      // One line under the phase in the header: what happens next.
      status: y3("\u201EStart\u201C sagen oder auf Start klicken."),
      heard: y3({ text: "", interim: false }),
      front: y3(""),
      back: y3(""),
      answer: y3(""),
      result: y3(null),
      learned: y3(null),
      countdown: y3(null),
      stats: y3({ again: 0, hard: 0, good: 0, easy: 0 })
    };
  }

  // src/lib/settings.ts
  var DEFAULT_SETTINGS = {
    apiKey: "",
    connection: "direct",
    baseUrl: "",
    model: "claude-opus-5-5",
    effort: "low",
    lang: "de-DE",
    autoConfirmSeconds: 4,
    answerPauseSeconds: 2.5,
    readQuestion: true,
    readAnswer: false,
    speakFeedback: true,
    speechRate: 1.1
  };

  // src/messages.ts
  function sendMessage(message) {
    return chrome.runtime.sendMessage(message);
  }

  // src/content.tsx
  if (!window.__ankiVoiceCoachLoaded) {
    window.__ankiVoiceCoachLoaded = true;
    main();
  }
  function main() {
    let settings = { ...DEFAULT_SETTINGS, apiKey: "" };
    const getSettings = () => settings;
    const state = createCoachState();
    const speech = createSpeech({
      getSettings,
      onFinal: (text) => coach.handleInput(text),
      onInterim: (text) => state.heard.value = { text, interim: true },
      onBlocked: (message) => state.status.value = message,
      onListeningChange: (listening) => state.listening.value = listening
    });
    const coach = createCoach({ page: page_exports, speech, state, send: sendMessage, getSettings });
    const host = createPanelHost(state, {
      onToggleMic: speech.toggle,
      onStartPause: coach.toggle,
      onOpenOptions: () => sendMessage({ type: "openOptions" }),
      onRate: coach.rateByClick,
      onHold: coach.holdCountdown,
      onTyping: coach.onTyping,
      onSubmit: (text) => coach.handleInput(text, { typed: true })
    });
    async function loadSettings() {
      try {
        settings = { ...settings, ...await sendMessage({ type: "getSettings" }) };
        speech.setLang(settings.lang);
      } catch {
      }
    }
    chrome.storage.onChanged.addListener(loadSettings);
    loadSettings();
    const mount = () => {
      if (!document.body.contains(host)) document.body.appendChild(host);
    };
    const mountOnStudyScreen = () => {
      if (pageState() !== "none" || /\/study/.test(location.pathname)) mount();
    };
    mountOnStudyScreen();
    setInterval(mountOnStudyScreen, 1500);
    speechSynthesis.getVoices();
    chrome.runtime.onMessage.addListener((message, _sender, sendResponse) => {
      if (message.type !== "toggle") return false;
      mount();
      state.minimized.value = false;
      loadSettings().then(coach.toggle);
      sendResponse({ ok: true });
      return false;
    });
    if (location.protocol === "file:" || ["localhost", "127.0.0.1"].includes(location.hostname)) {
      window.__avc = { onUtterance: coach.handleInput, session: coach.session, pageState, readCard, settings: getSettings };
    }
  }
})();
