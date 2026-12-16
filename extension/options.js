"use strict";
(() => {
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
  function k(n3, t4, r4) {
    var i4, f5, u4, o5 = {}, e4 = arguments.length;
    for (u4 in t4) "key" == u4 ? i4 = t4[u4] : "ref" == u4 && "function" != typeof n3 ? f5 = t4[u4] : o5[u4] = t4[u4];
    return e4 > 2 && (o5.children = e4 > 3 ? d.call(arguments, 2) : r4), m(n3, o5, i4, f5, null);
  }
  function m(r4, i4, f5, u4, o5) {
    var e4 = { type: r4, props: i4, key: f5, ref: u4, __k: null, __: null, __b: 0, __e: null, __c: null, constructor: h, __v: o5 || ++t, __i: -1, __u: 0 };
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
      for (var r4; t4 < n3.__k.length; t4++) if ((r4 = n3.__k[t4]) && r4.__e) return r4.__e;
      if ("function" != typeof n3.type || n3.props.__P) return null;
    }
    return n3.__ && S(n3.__, n3.__i + 1);
  }
  function C(t4) {
    (8 & t4.__g || (t4.__g |= 8, i.push(t4), u++)) && f == n.debounceRendering || ((f = n.debounceRendering) || queueMicrotask)(j);
  }
  function j() {
    try {
      for (var t4, r4, e4, l4, c4, a5, s3, p3 = 1; i.length; ) if (n.__k && n.__k(), i.length > p3 && i.sort(o), t4 = i.shift(), p3 = i.length, t4 && 8 & t4.__g && (c4 = t4.__P) && (l4 = (r4 = t4.__v).__e, a5 = [], s3 = [], (e4 = _({ constructor: h }, r4)).__v = r4.__v + 1, n.vnode && n.vnode(e4), N(c4, e4, r4, t4.__n, c4.namespaceURI, 32 & r4.__u ? [l4] : null, a5, l4 || S(r4), 32 & r4.__u, s3), e4.__v = r4.__v, e4.__.__k[e4.__i] = e4, B(a5, e4, s3), r4.__ = r4.__e = null, e4.__e != l4)) for (; (e4 = e4.__) && e4.__c && !e4.props.__P; ) e4.__e = null, e4.__k.some(function(n3) {
        return n3 && (e4.__e = n3.__e);
      });
    } finally {
      (u = i.length) && (f || queueMicrotask)(j);
    }
  }
  function L(n3, t4, r4, i4, f5, u4, o5, e4, l4, c4, a5) {
    var s3, h4, v4, d4, _5, g4, k4, b3 = i4.__k || y;
    for (w(t4) || (t4 = [t4]), l4 = H(r4, t4, b3, l4, g4 = t4.length), s3 = 0; s3 < g4; s3++) null != (v4 = r4.__k[s3]) && (h4 = ~v4.__i && b3[v4.__i] || p, v4.__i = s3, k4 = N(n3, v4, h4, f5, u4, o5, e4, l4, c4, a5), d4 = v4.__e, (h4.ref != v4.ref || 8 & h4.__u) && (h4.ref && E(h4.ref, null, v4, h4), v4.ref && a5.push(v4.ref, v4.__c || d4, v4)), _5 = _5 || d4, !(4 & v4.__u) || v4.__v && l4 && l4 == h4.__e && "function" == typeof v4.type ? "function" == typeof v4.type && void 0 !== k4 ? l4 = k4 : d4 && (l4 = d4.nextSibling) : l4 = I(v4, l4, n3, !h4.__v), h4.__ && (h4.__ = h4.__e = null), v4.__u &= -21);
    return r4.__e = _5, l4;
  }
  function H(n3, t4, r4, i4, f5) {
    var u4, o5, e4, l4, c4, a5, s3, p3, y5, v4 = r4.length, d4 = v4, _5 = 0, g4 = 0, k4 = n3.__k = Array(f5);
    for (u4 = 0; u4 < f5; u4++) null != (o5 = t4[u4]) && "boolean" != typeof o5 && "function" != typeof o5 ? ("object" != typeof o5 || o5.constructor === String ? o5 = k4[u4] = m(null, o5) : w(o5) ? o5 = k4[u4] = m($, { children: o5 }) : o5.constructor === h && o5.__b ? o5 = k4[u4] = m(o5.type, o5.props, o5.key, o5.ref, o5.__v) : k4[u4] = o5, l4 = u4 + _5, o5.__ = n3, o5.__b = n3.__b + 1, e4 = null, ~(c4 = o5.__i = A(o5, r4, l4, d4)) && (d4--, (e4 = r4[c4]) && (e4.__u |= 2)), e4 && e4.__v ? (o5.__u |= 16, c4 == l4 - 1 ? _5-- : c4 == l4 + 1 ? _5++ : c4 != l4 && (c4 > l4 ? _5-- : _5++, g4 = 1)) : (~c4 || (f5 > v4 ? _5-- : f5 < v4 && _5++), "function" != typeof o5.type && (o5.__u |= 4))) : k4[u4] = null;
    if (g4) {
      for (a5 = [], s3 = [], u4 = 0; u4 < f5; u4++) if ((o5 = k4[u4]) && 16 & o5.__u) {
        for (_5 = 0, p3 = a5.length; _5 < p3; ) a5[y5 = _5 + p3 >> 1] < o5.__i ? _5 = y5 + 1 : p3 = y5;
        a5[_5] = o5.__i, s3[u4] = _5 + 1;
      }
      for (_5 = a5.length; u4--; ) s3[u4] && (s3[u4] == _5 ? _5-- : k4[u4].__u |= 4);
    }
    if (d4) for (u4 = 0; u4 < v4; u4++) !(e4 = r4[u4]) || 2 & e4.__u || (e4.__e == i4 && (i4 = S(e4)), F(e4, e4));
    return i4;
  }
  function I(n3, t4, r4, i4) {
    var f5, u4, o5, e4, l4;
    if ("function" == typeof n3.type) {
      if (n3.props.__P) return t4;
      if (f5 = n3.__k) for (u4 = 0; u4 < f5.length; u4++) (o5 = f5[u4]) && (o5.__ = n3, t4 = I(o5, t4, r4, false));
      return t4;
    }
    for (t4 && !t4.parentNode && (t4 = S(n3)) && !t4.parentNode && (t4 = null), e4 = n3.__e, l4 = t4; l4 && 8 == l4.nodeType; ) l4 = l4.nextSibling;
    for (e4 != l4 && (!i4 && r4.moveBefore && e4.parentNode ? r4.moveBefore(e4, t4) : r4.insertBefore(e4, t4 || null)), t4 = e4; (t4 = t4 && t4.nextSibling) && 8 == t4.nodeType && !t4.data.startsWith("$s"); ) ;
    return t4;
  }
  function q(n3, t4) {
    return t4 = t4 || [], null != n3 && "boolean" != typeof n3 && (w(n3) ? n3.some(function(n4) {
      q(n4, t4);
    }) : t4.push(n3)), t4;
  }
  function A(n3, t4, r4, i4) {
    var f5, u4 = n3.key, o5 = n3.type, e4 = t4[r4], l4 = e4 && !(2 & e4.__u);
    if (null === e4 && null == u4 || l4 && u4 == e4.key && o5 == e4.type) return r4;
    if (i4 > (l4 ? 1 : 0)) {
      for (f5 = r4 - 1; f5 >= 0; f5--) if ((e4 = t4[f5]) && !(2 & e4.__u) && u4 == e4.key && o5 == e4.type) return f5;
      for (f5 = r4 + 1; f5 < t4.length; f5++) if ((e4 = t4[f5]) && !(2 & e4.__u) && u4 == e4.key && o5 == e4.type) return f5;
    }
    return -1;
  }
  function O(n3, t4, r4) {
    null == r4 && (r4 = ""), "-" == t4[0] ? n3.setProperty(t4, r4) : n3[t4] = r4;
  }
  function P(n3, t4, r4, i4, f5) {
    var u4, o5;
    if ("style" == t4) if ("string" == typeof r4) n3.style.cssText = r4;
    else {
      if ("string" == typeof i4 && (n3.style.cssText = i4 = ""), i4) for (t4 in i4) r4 && t4 in r4 || O(n3.style, t4);
      if (r4) for (t4 in r4) i4 && r4[t4] === i4[t4] || O(n3.style, t4, r4[t4]);
    }
    else if ("o" == t4[0] && "n" == t4[1]) "function" != typeof r4 && (r4 = null), (n3.__e || (n3.__e = {}))[t4] = r4, r4 && "function" == typeof i4 || (o5 = a[t4] || (a[t4] = T(t4)), (n3.__a || (n3.__a = {}))[t4] = c, u4 = t4 != (t4 = t4.replace(l, "$1")), (t4 = t4.slice(2))[0] < "a" && (t4 = t4.toLowerCase()), r4 ? n3.addEventListener(t4, o5, u4) : n3.removeEventListener(t4, o5, u4));
    else {
      if ("http://www.w3.org/2000/svg" == f5) t4 = t4.replace(/xlink(H|:h)/, "h").replace(/sName$/, "s");
      else if ("width" != t4 && "height" != t4 && "href" != t4 && "list" != t4 && "form" != t4 && "tabIndex" != t4 && "download" != t4 && "rowSpan" != t4 && "colSpan" != t4 && "role" != t4 && "popover" != t4 && t4 in n3) try {
        return void (n3[t4] = null == r4 ? "" : r4);
      } catch (n4) {
      }
      if ("function" == typeof r4) return;
      null == r4 || false === r4 && "-" != t4[4] ? n3.removeAttribute(t4) : n3.setAttribute(t4, "popover" == t4 && 1 == r4 ? "" : r4);
    }
  }
  function T(t4) {
    return function(r4) {
      var i4 = this.__e;
      if (i4) {
        if (i4 = i4[t4], null == r4[e]) r4[e] = c++;
        else if (r4[e] < this.__a[t4]) return;
        return i4(n.event ? n.event(r4) : r4);
      }
    };
  }
  function N(t4, r4, i4, f5, u4, o5, e4, l4, c4, a5) {
    var s3, p3, v4, w4, d4, k4, b3, m5, M, C4, j5, H2, I2, q3, A4, O4, P4, T4, N2 = r4.type;
    if (r4.constructor !== h) return null;
    128 & i4.__u && (c4 = 32 & i4.__u, s3 = i4.__c.__z) && (r4.__u |= c4, p3 = o5 = [], 8 == s3.nodeType ? l4 = V(s3, o5) : o5.push(s3), l4 = o5[0] || l4), (s3 = n.__b) && s3(r4);
    n: if ("function" == typeof N2) {
      v4 = e4.length;
      try {
        if (m5 = r4.props, M = (s3 = N2.prototype) && s3.render, C4 = (s3 = N2.contextType) && f5[s3.__c], j5 = s3 ? C4 ? C4.props.value : s3.__ : f5, (w4 = i4.__c) ? (r4.__c = w4, 2 & w4.__g && (w4.__g |= 1)) : (M ? r4.__c = w4 = new N2(m5, j5) : (r4.__c = w4 = new x(m5, j5), w4.constructor = N2, w4.render = G), C4 && C4.sub(w4), w4.state || (w4.state = {}), w4.__n = f5, w4.__g |= 8, w4.__h = [], w4.__k = []), M && (w4.__s || (w4.__s = w4.state), N2.getDerivedStateFromProps && (w4.__s == w4.state && (w4.__s = _({}, w4.__s)), _(w4.__s, N2.getDerivedStateFromProps(m5, w4.__s)))), d4 = w4.props, k4 = w4.state, w4.__v = r4, i4.__c) {
          if (m5 !== d4 && M && !N2.getDerivedStateFromProps && w4.componentWillReceiveProps && w4.componentWillReceiveProps(m5, j5), r4.__v == i4.__v && !(8 & w4.__g) || !(4 & w4.__g) && w4.shouldComponentUpdate && false === w4.shouldComponentUpdate(m5, w4.__s, j5)) {
            r4.__v != i4.__v && (w4.props = m5, w4.state = w4.__s, w4.__g &= -9), r4.__e = i4.__e, r4.__k = i4.__k, r4.__k.some(function(n3) {
              n3 && (n3.__ = r4);
            }), y.push.apply(w4.__h, w4.__k), w4.__k = [], w4.__h.length && e4.push(w4), l4 = S(i4);
            break n;
          }
          w4.componentWillUpdate && w4.componentWillUpdate(m5, w4.__s, j5), M && w4.componentDidUpdate && w4.__h.push(function() {
            w4.componentDidUpdate(d4, k4, b3);
          });
        } else M && !N2.getDerivedStateFromProps && w4.componentWillMount && w4.componentWillMount(), M && w4.componentDidMount && w4.__h.push(w4.componentDidMount);
        w4.context = j5, w4.props = m5, w4.__P = t4, w4.__g &= -5, H2 = n.__r, I2 = M ? 1 : 25;
        do {
          w4.__g &= -9, H2 && H2(r4), s3 = w4.render(w4.props, w4.state = w4.__s, w4.context);
        } while (8 & w4.__g && --I2);
        M && (y.push.apply(w4.__h, w4.__k), w4.__k = []), w4.state = w4.__s, w4.getChildContext && (f5 = _({}, f5, w4.getChildContext())), M && i4.__c && w4.getSnapshotBeforeUpdate && (b3 = w4.getSnapshotBeforeUpdate(d4, k4)), q3 = s3 && s3.type === $ && null == s3.key ? s3.props.children : s3, m5.__P && (s3 = l4, u4 = (t4 = m5.__P).namespaceURI, c4 = o5 = null, i4.props && i4.props.__P != t4 && (i4.__k.some(function(n3) {
          n3 && F(n3, n3);
        }), i4.__k = null), l4 = i4.__k && S(i4, 0)), l4 = L(t4, q3, r4, i4, f5, u4, o5, e4, l4, c4, a5), m5.__P && (r4.__e = null, l4 = s3), r4.__u &= -161, p3 && p3.some(g), w4.__h.length && e4.push(w4), 1 & w4.__g && (w4.__g &= -4);
      } catch (t5) {
        if (e4.length = v4, r4.__v = null, c4 || o5) if (t5 && t5.then) {
          if (r4.__u |= 128 | c4, o5) {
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
          (s3 = V(A4 = r4.__c.__z || (r4.__c.__z = A4))) ? (r4.__e = A4, l4 = s3) : r4.__e = l4, l4 = l4 && l4.nextSibling;
        } else o5 && o5.some(g);
        else r4.__e = i4.__e;
        r4.__k || (r4.__k = i4.__k || []), r4.__k.some(function(n3) {
          n3 && (n3.__ = r4);
        }), t5 && t5.then || z(r4), (s3 = i4.__c) && s3.__v != r4 && ((r4.__c = s3).__v = r4), n.__e(t5, r4, i4);
      }
    } else l4 = r4.__e = D(i4.__e, r4, i4, f5, u4, o5, e4, c4, a5, t4);
    return (s3 = n.diffed) && s3(r4), l4;
  }
  function V(n3, t4) {
    if (n3 && 8 == n3.nodeType && n3.data.startsWith("$s")) for (var r4 = 1; n3 = n3.nextSibling; ) {
      if (8 == n3.nodeType) {
        if (n3.data.startsWith("$s")) r4++;
        else if (n3.data.startsWith("/$s") && !--r4) return n3;
      }
      t4 && t4.push(n3);
    }
  }
  function z(n3) {
    n3 && (n3.__c && (n3.__c.__g |= 4), n3.__k && n3.__k.some(z));
  }
  function B(t4, r4, i4) {
    for (var f5 = 0; f5 < i4.length; ) E(i4[f5++], i4[f5++], i4[f5++]);
    n.__c && n.__c(r4, t4), t4.some(function(r5) {
      try {
        t4 = r5.__h, r5.__h = [], t4.some(function(n3) {
          n3.call(r5);
        });
      } catch (t5) {
        n.__e(t5, r5.__v);
      }
    });
  }
  function D(t4, r4, i4, f5, u4, o5, e4, l4, c4, a5) {
    var s3, h4, y5, w4, _5, k4, b3, m5, M = i4.props || p, $2 = r4.props, x4 = r4.type;
    if ("svg" == x4 ? u4 = "http://www.w3.org/2000/svg" : "math" == x4 ? u4 = "http://www.w3.org/1998/Math/MathML" : u4 || (u4 = "http://www.w3.org/1999/xhtml"), o5) {
      for (s3 = 0; s3 < o5.length; s3++) if ((_5 = o5[s3]) && (x4 ? _5.localName == x4 : 3 == _5.nodeType)) {
        t4 = _5, o5[s3] = null;
        break;
      }
    }
    if (!t4) {
      if (m5 = a5.ownerDocument || document, !x4) return m5.createTextNode($2);
      t4 = m5.createElementNS(u4, x4, $2.is ? $2 : a5), l4 && (n.__m && n.__m(r4, o5), l4 = false), o5 = null;
    }
    if (x4) {
      if (a5 = "template" == x4 && t4.content || t4, o5 = "textarea" == x4 && null != $2.defaultValue ? null : o5 && d.call(a5.childNodes), !l4 && o5) for (M = {}, s3 = 0; s3 < t4.attributes.length; s3++) M[(_5 = t4.attributes[s3]).name] = _5.value;
      for (s3 in M) _5 = M[s3], "dangerouslySetInnerHTML" == s3 ? y5 = _5 : "children" == s3 || s3 in $2 || "value" == s3 && "defaultValue" in $2 || "checked" == s3 && "defaultChecked" in $2 || P(t4, s3, null, _5, u4);
      for (s3 in $2) _5 = $2[s3], "children" == s3 ? w4 = _5 : "dangerouslySetInnerHTML" == s3 ? h4 = _5 : "value" == s3 ? k4 = _5 : "checked" == s3 ? b3 = _5 : l4 && "function" != typeof _5 || M[s3] === _5 || P(t4, s3, _5, M[s3], u4);
      h4 ? (l4 || y5 && (h4.__html == y5.__html || h4.__html == t4.innerHTML) || (t4.innerHTML = h4.__html), r4.__k = []) : (y5 && (t4.textContent = ""), ("foreignObject" == x4 || "http://www.w3.org/1998/Math/MathML" == u4 && v.test(x4)) && (u4 = "http://www.w3.org/1999/xhtml"), L(a5, w4, r4, i4, f5, u4, o5, e4, o5 ? o5[0] : i4.__k && S(i4, 0), l4, c4), o5 && o5.some(g)), l4 && "textarea" != x4 || (s3 = "value", "progress" == x4 && null == k4 ? t4.removeAttribute(s3) : null == k4 || k4 === t4[s3] && ("progress" != x4 || k4) || P(t4, s3, k4, M[s3], u4), s3 = "checked", null != b3 && b3 != t4[s3] && P(t4, s3, b3, M[s3], u4));
    } else M === $2 || l4 && t4.data == $2 || (t4.data = $2);
    return t4;
  }
  function E(t4, r4, i4, f5) {
    try {
      "function" == typeof t4 ? r4 ? r4.__x = t4(r4) || 1 : f5 && (f5 = f5.__c || f5.__e) && (r4 = f5.__x) && (f5.__x = null, "function" == typeof r4 ? r4() : t4(null)) : t4.current = r4;
    } catch (t5) {
      n.__e(t5, i4);
    }
  }
  function F(t4, r4, i4) {
    var f5, u4, o5, e4;
    if (n.unmount && n.unmount(t4), !(f5 = t4.ref) || f5.current && f5.current != t4.__e || E(f5, null, r4, t4), f5 = t4.__c) {
      if (f5.componentWillUnmount) try {
        f5.componentWillUnmount();
      } catch (t5) {
        n.__e(t5, r4);
      }
      f5.__P = f5.__n = null;
    }
    if (f5 = t4.__k) for (e4 = 0; e4 < f5.length; e4++) f5[e4] && F(f5[e4], r4, "function" != typeof t4.type || i4 && !t4.props.__P);
    i4 || ((f5 = t4.__c) && (f5 = f5.__z) && (u4 = V(f5, o5 = [])) && (f5 == t4.__e && o5.some(g), g(u4), g(f5)), g(t4.__e)), t4.__e = t4.__c = t4.__ = null;
  }
  function G(n3, t4, r4) {
    return this.constructor(n3, r4);
  }
  function J(t4, r4) {
    var i4, f5, u4, o5;
    n.__ && n.__(t4, r4), 9 == r4.nodeType && (r4 = r4.documentElement), f5 = (i4 = t4 && 32 & t4.__u) ? null : r4.__k, r4.__k = m($, { children: [t4] }), u4 = [], o5 = [], N(r4, r4.__k, f5 || p, p, r4.namespaceURI, f5 ? null : r4.firstChild ? d.call(r4.childNodes) : null, u4, f5 ? f5.__e : r4.firstChild, i4, o5), B(u4, r4.__k, o5), r4.__k.props.children = null;
  }
  function Q(n3) {
    function t4(n4) {
      var r4, i4;
      return this.getChildContext || (r4 = /* @__PURE__ */ new Set(), (i4 = {})[t4.__c] = this, this.getChildContext = function() {
        return i4;
      }, this.shouldComponentUpdate = function(n5) {
        this.props.value != n5.value && r4.forEach(function(n6) {
          n6.__g |= 4, C(n6);
        });
      }, this.sub = function(n5) {
        r4.add(n5);
        var t5 = n5.componentWillUnmount;
        n5.componentWillUnmount = function() {
          r4.delete(n5), t5 && t5.call(n5);
        };
      }), n4.children;
    }
    return t4.__c = "__cC" + s++, t4.__ = n3, t4.Provider = (t4.Consumer = function(n4, t5) {
      return n4.children(t5);
    }).contextType = t4, t4;
  }
  n = { __e: function(n3, t4, r4, i4) {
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
    var r4 = this.__s;
    r4 && r4 != this.state || (r4 = this.__s = _({}, this.state)), "function" == typeof n3 && (n3 = n3(_({}, r4), this.props)), n3 && (_(r4, n3), this.__v && (t4 && this.__k.push(t4), C(this)));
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
  function A2(n3, t4) {
    var r4 = m2(7);
    return C2(r4.__H, t4) && (r4.__ = n3(), r4.__H = t4), r4.__;
  }
  function T2(n3) {
    var t4 = r2.context[n3.__c], u4 = m2(9);
    return u4.c = n3, t4 ? (null == u4.__ && (u4.__ = true, t4.sub(r2)), t4.props.value) : n3.__;
  }
  function j2() {
    for (var n3 = m2(11), t4 = r2.__v; !n3.__; ) {
      var u4 = t4.__c || t4, o5 = u4.__m || !t4.__ && (u4.__m = ["P0", 0]);
      o5 && (n3.__ = o5[0] + "-" + o5[1]++), t4 = t4.__;
    }
    return n3.__;
  }
  function x2(n3) {
    for (var t4, r4 = [], u4 = function() {
      try {
        z2(t4);
      } catch (u5) {
        n3 ? e2.__e(u5, { __: (t4 = t4.__P) && t4.__v }) : (t4.__c = function() {
          throw u5;
        }, r4.push(t4));
      }
    }; t4 = c2.shift(); ) u4();
    c2 = r4;
  }
  function O2() {
    var n3;
    do {
      for (x2(1); n3 = f2.shift(); ) {
        var t4 = n3.__H;
        if (n3.__P && t4) try {
          t4.__h.some(z2), t4.__h.some(B2), t4.__h = [];
        } catch (r4) {
          t4.__h = [], e2.__e(r4, n3.__v);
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
    var t4, r4, u4 = n3.__c;
    u4 && u4.__H && (u4.__H.__.some(function(u5) {
      try {
        if (u5.__P && u5.__c) {
          if (void 0 === r4) {
            for (r4 = n3.__; r4 && (!r4.__c || !r4.__c.__P); ) r4 = r4.__;
            r4 = r4 && r4.__c;
          }
          u5.__P = r4, k2(c2.push(u5));
        } else z2(u5);
      } catch (n4) {
        t4 = n4;
      }
    }), u4.__H = void 0, t4 && e2.__e(t4, u4.__v));
  };
  var P2 = "function" == typeof requestAnimationFrame;
  function g2(n3) {
    var t4 = function() {
      clearTimeout(r4), P2 && cancelAnimationFrame(u4), setTimeout(n3);
    }, r4 = setTimeout(t4, 35), u4 = P2 && requestAnimationFrame(t4);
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
    return !n3 || n3.length != t4.length || t4.some(function(t5, r4) {
      return !o2(t5, n3[r4]);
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
          var r4 = n3.u;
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
          n3 = r4;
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
      var n3 = i4.e, r4 = i4.x;
      if (void 0 !== n3) {
        n3.x = r4;
        i4.e = void 0;
      }
      if (void 0 !== r4) {
        r4.e = n3;
        i4.x = void 0;
      }
      if (i4 === this.t) {
        this.t = r4;
        if (void 0 === r4) f3(function() {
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
  function y2(i4, t4) {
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
  function _2(i4) {
    var t4 = i4.s, n3 = void 0;
    while (void 0 !== t4) {
      var r4 = t4.p;
      if (-1 === t4.i) {
        t4.S.U(t4);
        if (void 0 !== r4) r4.n = t4.n;
        if (void 0 !== t4.n) t4.n.p = r4;
      } else n3 = t4;
      t4.S.n = t4.r;
      if (void 0 !== t4.r) t4.r = void 0;
      t4 = r4;
    }
    i4.s = n3;
  }
  function j3(i4, t4) {
    l3.call(this, void 0, t4);
    this.x = i4;
    this.s = void 0;
    this.g = a3 - 1;
    this.f = 4;
  }
  j3.prototype = new l3();
  j3.prototype.h = function() {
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
    _2(this);
    this.f &= -2;
    return true;
  };
  j3.prototype.S = function(i4) {
    if (void 0 === this.t) {
      this.f |= 36;
      for (var t4 = this.s; void 0 !== t4; t4 = t4.n) t4.S.S(t4);
    }
    l3.prototype.S.call(this, i4);
  };
  j3.prototype.U = function(i4) {
    if (void 0 !== this.t) {
      l3.prototype.U.call(this, i4);
      if (void 0 === this.t) {
        this.f &= -33;
        for (var t4 = this.s; void 0 !== t4; t4 = t4.n) t4.S.U(t4);
      }
    }
  };
  j3.prototype.N = function() {
    if (!(2 & this.f)) {
      this.f |= 6;
      for (var i4 = this.t; void 0 !== i4; i4 = i4.x) i4.t.N();
    }
  };
  Object.defineProperty(j3.prototype, "value", { get: function() {
    if (1 & this.f) throw new Error("Cycle detected");
    var i4 = d2(this);
    this.h();
    if (void 0 !== i4) i4.i = this.i;
    if (16 & this.f) throw this.v;
    return this.v;
  } });
  function p2(i4, t4) {
    return new j3(i4, t4);
  }
  function O3(i4) {
    var n3 = i4.j;
    i4.j = void 0;
    if ("function" == typeof n3) {
      e3++;
      var r4 = o3;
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
        o3 = r4;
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
    _2(this);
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
    var r4 = n3.d.bind(n3);
    r4[Symbol.dispose] = r4;
    return r4;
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
    var i4 = this, r4 = n3.data, t4 = useSignal(r4);
    t4.name = "ReactiveDom";
    t4.value = r4;
    var e4 = A2(function() {
      var n4 = i4, r5 = i4.__v;
      while (r5 = r5.__) if (r5.__c) {
        r5.__c.__$f |= 4;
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
      var r4, t4 = i4.props;
      for (var o5 in t4) if ("children" !== o5) {
        var f5 = t4[o5];
        if (f5 instanceof l3) {
          if (!r4) i4.__np = r4 = {};
          r4[o5] = f5;
          t4[o5] = f5.peek();
        }
      }
    }
    n3(i4);
  });
  k3("__r", function(n3, r4) {
    n3(r4);
    if (r4.type !== $) {
      A3();
      var t4, o5 = r4.__c;
      if (o5) {
        o5.__$f &= -2;
        if (void 0 === (t4 = o5.__$u)) o5.__$u = t4 = (function(n4, i4) {
          var r5;
          x3(function() {
            r5 = this;
          }, { name: i4 });
          r5.c = n4;
          return r5;
        })(/* @__PURE__ */ (function(n4) {
          return function() {
            var i4;
            if (b2) null == (i4 = this.y) || i4.call(this);
            n4.__$f |= 1;
            n4.setState({});
          };
        })(o5), "function" == typeof r4.type ? r4.type.displayName || r4.type.name : "");
      }
      y4 = o5;
      A3(t4);
    }
  });
  k3("__e", function(n3, i4, r4, t4) {
    A3();
    y4 = void 0;
    n3(i4, r4, t4);
  });
  k3("diffed", function(n3, i4) {
    A3();
    y4 = void 0;
    var r4;
    if ("string" == typeof i4.type && (r4 = i4.__e)) {
      var t4 = i4.__np, o5 = i4.props, f5 = r4.U;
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
          r4.U = f5;
        }
        for (var a5 in t4) {
          var c4 = f5[a5], v4 = t4[a5];
          if (void 0 === c4) {
            c4 = S3(r4, a5, v4, o5);
            f5[a5] = c4;
          } else c4.o(v4, o5);
        }
      }
    }
    n3(i4);
  });
  function S3(n3, i4, r4, t4) {
    var o5 = i4 in n3 && void 0 === n3.ownerSVGElement, f5 = y2(r4);
    return { o: function(n4, i5) {
      f5.value = n4;
      t4 = i5;
    }, d: x3(function() {
      this.N = C3;
      var r5 = f5.value.value;
      if (t4[i4] !== r5) {
        t4[i4] = r5;
        if (o5) n3[i4] = r5;
        else if (null != r5 && (false !== r5 || "-" === i4[4])) n3.setAttribute(i4, r5);
        else n3.removeAttribute(i4);
      }
    }) };
  }
  k3("unmount", function(n3, i4) {
    if ("string" == typeof i4.type) {
      var r4 = i4.__e;
      if (r4) {
        var t4 = r4.U;
        if (t4) {
          r4.U = void 0;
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
  k3("__h", function(n3, i4, r4, t4) {
    if (t4 < 3) i4.__$f |= 2;
    n3(i4, r4, t4);
  });
  x.prototype.shouldComponentUpdate = function(n3, i4) {
    if (this.__R) return true;
    var r4 = this.__$u, t4 = r4 && void 0 !== r4.s;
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
      return y2(n3, i4);
    }, []);
  }
  var F2 = function(n3) {
    queueMicrotask(function() {
      queueMicrotask(n3);
    });
  };
  function j4() {
    n2(function() {
      var n3;
      while (n3 = w3.shift()) m4.call(n3);
    });
  }
  function C3() {
    if (1 === w3.push(this)) (n.requestAnimationFrame || F2)(j4);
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

  // node_modules/lucide-preact/dist/esm/icons/check.mjs
  var __iconData = {
    name: "check",
    size: 24,
    node: [["path", { d: "M20 6 9 17l-5-5", key: "1gmf2c" }]]
  };
  __iconData.node;
  var Check = createLucideIcon(__iconData);

  // node_modules/lucide-preact/dist/esm/icons/chevrons-up-down.mjs
  var __iconData2 = {
    name: "chevrons-up-down",
    size: 24,
    node: [
      ["path", { d: "m7 15 5 5 5-5", key: "1hf1tw" }],
      ["path", { d: "m7 9 5-5 5 5", key: "sgt6xg" }]
    ]
  };
  __iconData2.node;
  var ChevronsUpDown = createLucideIcon(__iconData2);

  // node_modules/lucide-preact/dist/esm/icons/minus.mjs
  var __iconData3 = {
    name: "minus",
    size: 24,
    node: [["path", { d: "M5 12h14", key: "1ays0h" }]]
  };
  __iconData3.node;
  var Minus = createLucideIcon(__iconData3);

  // node_modules/lucide-preact/dist/esm/icons/plus.mjs
  var __iconData4 = {
    name: "plus",
    size: 24,
    node: [
      ["path", { d: "M5 12h14", key: "1ays0h" }],
      ["path", { d: "M12 5v14", key: "s699le" }]
    ]
  };
  __iconData4.node;
  var Plus = createLucideIcon(__iconData4);

  // node_modules/lucide-preact/dist/esm/icons/x.mjs
  var __iconData5 = {
    name: "x",
    size: 24,
    node: [
      ["path", { d: "M18 6 6 18", key: "1bl5f8" }],
      ["path", { d: "m6 6 12 12", key: "d8bk6v" }]
    ]
  };
  __iconData5.node;
  var X = createLucideIcon(__iconData5);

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
  var MODELS = {
    direct: [
      { value: "claude-opus-5-5", label: "Claude Opus 5.5" },
      { value: "claude-sonnet-5-5", label: "Claude Sonnet 5.5" },
      { value: "claude-haiku-5-5", label: "Claude Haiku 5.5" }
    ],
    // Gateways often lag behind the API, so older models are offered too.
    proxy: [
      { value: "claude-opus-5-5", label: "Claude Opus 5.5" },
      { value: "claude-sonnet-5-5", label: "Claude Sonnet 5.5" },
      { value: "claude-haiku-5-5", label: "Claude Haiku 5.5" },
      { value: "claude-opus-4-8", label: "Claude Opus 4.8" },
      { value: "claude-sonnet-4-6", label: "Claude Sonnet 4.6" },
      { value: "claude-haiku-4-5", label: "Claude Haiku 4.5" }
    ]
  };
  var LANGUAGES = [
    { value: "de-DE", label: "Deutsch" },
    { value: "en-US", label: "Englisch (US)" },
    { value: "en-GB", label: "Englisch (UK)" },
    { value: "es-ES", label: "Spanisch" },
    { value: "fr-FR", label: "Franz\xF6sisch" },
    { value: "it-IT", label: "Italienisch" }
  ];
  var modelLabel = (model) => [...MODELS.direct, ...MODELS.proxy].find((m5) => m5.value === model)?.label ?? model;
  function apiKeyProblem(key) {
    const trimmed = key.trim();
    if (!trimmed) return null;
    if (!trimmed.startsWith("sk-ant-api")) return "Ein Claude-API-Key beginnt mit \u201Esk-ant-api\u2026\u201C. F\xFCr den Token eines Proxys \u201ELokaler Proxy\u201C w\xE4hlen.";
    if (trimmed.length < 80) return `Der Key ist mit ${trimmed.length} Zeichen zu kurz. Wurde er vollst\xE4ndig kopiert?`;
    return null;
  }

  // src/messages.ts
  function sendMessage(message) {
    return chrome.runtime.sendMessage(message);
  }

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

  // src/options/controls.tsx
  function Group({ title, note, actions, children }) {
    const titleId = j2();
    return /* @__PURE__ */ a4("section", { class: "group", "aria-labelledby": titleId, children: [
      /* @__PURE__ */ a4("h2", { id: titleId, class: "group-title", children: title }),
      /* @__PURE__ */ a4("div", { class: "group-rows", children }),
      note && /* @__PURE__ */ a4("p", { class: "group-note", children: note }),
      actions && /* @__PURE__ */ a4("div", { class: "actions", children: actions })
    ] });
  }
  function Row({ label, detail, htmlFor, children }) {
    return /* @__PURE__ */ a4("div", { class: "row", children: [
      /* @__PURE__ */ a4("div", { class: "row-label", children: [
        htmlFor ? /* @__PURE__ */ a4("label", { for: htmlFor, children: label }) : /* @__PURE__ */ a4("span", { children: label }),
        detail && /* @__PURE__ */ a4("small", { children: detail })
      ] }),
      children
    ] });
  }
  function Segmented({ label, options, value, onChange }) {
    const name = j2();
    return /* @__PURE__ */ a4("div", { class: "segmented", role: "radiogroup", "aria-label": label, children: options.map((option) => /* @__PURE__ */ a4("label", { children: [
      /* @__PURE__ */ a4(
        "input",
        {
          type: "radio",
          name,
          value: option.value,
          checked: option.value === value,
          onChange: () => onChange(option.value)
        }
      ),
      /* @__PURE__ */ a4("span", { children: option.label })
    ] }, option.value)) });
  }
  function Toggle({ id, checked, onChange }) {
    return /* @__PURE__ */ a4("input", { id, class: "toggle", type: "checkbox", role: "switch", checked, onChange: (e4) => onChange(e4.currentTarget.checked) });
  }
  var decimalsOf = (step) => String(step).split(".")[1]?.length ?? 0;
  var roundToStep = (value, step) => Number(value.toFixed(decimalsOf(step)));
  function Stepper({ label, value, min, max, step, format, onChange }) {
    const change = (direction) => {
      const next = roundToStep(value + direction * step, step);
      onChange(Math.min(max, Math.max(min, next)));
    };
    return /* @__PURE__ */ a4("div", { class: "stepper", role: "group", "aria-label": label, children: [
      /* @__PURE__ */ a4("button", { type: "button", "aria-label": `${label} verringern`, disabled: value <= min, onClick: () => change(-1), children: /* @__PURE__ */ a4(Minus, { size: 14, "aria-hidden": "true" }) }),
      /* @__PURE__ */ a4("output", { children: format(value) }),
      /* @__PURE__ */ a4("button", { type: "button", "aria-label": `${label} erh\xF6hen`, disabled: value >= max, onClick: () => change(1), children: /* @__PURE__ */ a4(Plus, { size: 14, "aria-hidden": "true" }) })
    ] });
  }
  function Select({ id, options, value, onChange }) {
    return /* @__PURE__ */ a4("span", { class: "select", children: [
      /* @__PURE__ */ a4("select", { id, value, onChange: (e4) => onChange(e4.currentTarget.value), children: options.map((option) => /* @__PURE__ */ a4("option", { value: option.value, children: option.label }, option.value)) }),
      /* @__PURE__ */ a4(ChevronsUpDown, { size: 14, "aria-hidden": "true" })
    ] });
  }
  function Button({ onClick, children }) {
    return /* @__PURE__ */ a4("button", { type: "button", class: "button", onClick, children });
  }

  // src/lib/claudeMd.ts
  var CLAUDE_MD_TEMPLATE = `# CLAUDE.md \u2013 Bewertungsregeln f\xFCr Anki Voice Coach

Diese Regeln hat Claude aus deinem Feedback gelernt. Sie haben Vorrang vor dem genauen Wortlaut der Karten.
Du kannst sie hier frei bearbeiten. Lass die \xDCberschriften (##, ###) so stehen.

## Allgemeine Regeln

## Karten-Regeln
`;
  var GLOBAL_HEADING = /^##\s+Allgemeine Regeln/i;
  var CARDS_HEADING = /^##\s+Karten-Regeln/i;
  var CARD_HEADING = /^###\s+(.*)$/;
  var BULLET = /^\s*[-*•]\s*/;
  var isBullet = (line) => BULLET.test(line);
  var headingLevel = (line) => line.match(/^(#+)\s/)?.[1]?.length ?? 0;
  function listRules(md) {
    const rules = [];
    let scope = null;
    let card = null;
    for (const line of md.split("\n")) {
      if (GLOBAL_HEADING.test(line)) [scope, card] = ["global", null];
      else if (CARDS_HEADING.test(line)) [scope, card] = ["card", null];
      else if (CARD_HEADING.test(line) && scope === "card") card = line.match(CARD_HEADING)?.[1]?.trim() ?? null;
      else if (headingLevel(line) > 0) [scope, card] = [null, null];
      else if (isBullet(line) && scope) rules.push({ scope, card, text: line.replace(BULLET, "").trim() });
    }
    return rules;
  }

  // src/storage.ts
  async function readSettings() {
    return { ...DEFAULT_SETTINGS, ...await chrome.storage.local.get(DEFAULT_SETTINGS) };
  }
  function saveSettings(changes) {
    return chrome.storage.local.set(changes);
  }
  async function readClaudeMd() {
    const { claudeMd: claudeMd2 } = await chrome.storage.local.get({ claudeMd: "" });
    return claudeMd2 || CLAUDE_MD_TEMPLATE;
  }
  function saveClaudeMd(claudeMd2) {
    return chrome.storage.local.set({ claudeMd: claudeMd2 });
  }

  // src/options/store.ts
  var settings = y2(null);
  var claudeMd = y2("");
  var justSaved = y2(false);
  var savedTimer;
  function flashSaved() {
    justSaved.value = true;
    clearTimeout(savedTimer);
    savedTimer = setTimeout(() => justSaved.value = false, 2e3);
  }
  async function load() {
    [settings.value, claudeMd.value] = await Promise.all([readSettings(), readClaudeMd()]);
    chrome.storage.onChanged.addListener((changes) => {
      if (changes.claudeMd) claudeMd.value = String(changes.claudeMd.newValue ?? "");
    });
  }
  async function update(changes) {
    if (!settings.value) return;
    settings.value = { ...settings.value, ...changes };
    await saveSettings(changes);
    flashSaved();
  }
  function setConnection(connection) {
    const models = MODELS[connection];
    const model = models.some((m5) => m5.value === settings.value?.model) ? settings.value?.model : models[0]?.value;
    return update({ connection, model });
  }
  async function updateClaudeMd(md) {
    claudeMd.value = md;
    await saveClaudeMd(md);
    flashSaved();
  }

  // src/options/ConnectionSection.tsx
  var CONNECTIONS = [
    { value: "direct", label: "Anthropic-API" },
    { value: "proxy", label: "Lokaler Proxy" }
  ];
  var EFFORTS = [
    { value: "low", label: "Niedrig" },
    { value: "medium", label: "Mittel" },
    { value: "high", label: "Hoch" }
  ];
  function TestResult({ test }) {
    switch (test.kind) {
      case "idle":
        return /* @__PURE__ */ a4("span", { class: "muted", children: "Noch nicht getestet" });
      case "running":
        return /* @__PURE__ */ a4("span", { class: "muted", children: "Teste \u2026" });
      case "ok":
        return /* @__PURE__ */ a4("span", { class: "status-ok", children: [
          /* @__PURE__ */ a4(Check, { size: 14, "aria-hidden": "true" }),
          "Verbunden mit ",
          test.model
        ] });
      case "failed":
        return /* @__PURE__ */ a4("span", { class: "status-failed", children: [
          /* @__PURE__ */ a4(X, { size: 14, "aria-hidden": "true" }),
          test.error
        ] });
    }
  }
  function ConnectionSection({ settings: settings2 }) {
    const test = useSignal({ kind: "idle" });
    const proxy = settings2.connection === "proxy";
    const keyProblem = proxy ? null : apiKeyProblem(settings2.apiKey);
    const testConnection = async () => {
      test.value = { kind: "running" };
      const response = await sendMessage({ type: "testKey", settings: settings2 });
      test.value = response.ok ? { kind: "ok", model: modelLabel(settings2.model) } : { kind: "failed", error: response.error };
    };
    const privacyNote = proxy ? "Der Token geht als \u201EAuthorization: Bearer \u2026\u201C nur an die Proxy-Adresse, zum Beispiel ein LiteLLM-Gateway auf diesem Rechner." : "Der Key bleibt in dieser Erweiterung und geht nur an api.anthropic.com. Ein Claude-Pro-Abo enth\xE4lt keinen API-Zugang; Keys gibt es unter console.anthropic.com.";
    return /* @__PURE__ */ a4(Group, { title: "Verbindung zu Claude", note: privacyNote, children: [
      /* @__PURE__ */ a4(Row, { label: "Verbindung", children: /* @__PURE__ */ a4(Segmented, { label: "Verbindung", options: CONNECTIONS, value: settings2.connection, onChange: setConnection }) }),
      proxy && /* @__PURE__ */ a4(Row, { label: "Proxy-Adresse", detail: "Ohne /v1, wie ANTHROPIC_BASE_URL in Claude Code", htmlFor: "baseUrl", children: /* @__PURE__ */ a4(
        "input",
        {
          id: "baseUrl",
          class: "field",
          type: "url",
          placeholder: "http://localhost:4000",
          value: settings2.baseUrl,
          onChange: (e4) => update({ baseUrl: e4.currentTarget.value.trim() })
        }
      ) }),
      /* @__PURE__ */ a4(Row, { label: proxy ? "Proxy-Token" : "API-Key", detail: keyProblem, htmlFor: "apiKey", children: /* @__PURE__ */ a4(
        "input",
        {
          id: "apiKey",
          class: "field secret",
          type: "password",
          autocomplete: "off",
          placeholder: proxy ? "Token f\xFCr den Proxy" : "sk-ant-api03-\u2026",
          value: settings2.apiKey,
          onChange: (e4) => update({ apiKey: e4.currentTarget.value.trim() })
        }
      ) }),
      /* @__PURE__ */ a4(Row, { label: "Modell", htmlFor: "model", children: /* @__PURE__ */ a4(Select, { id: "model", options: MODELS[settings2.connection], value: settings2.model, onChange: (model) => update({ model }) }) }),
      /* @__PURE__ */ a4(Row, { label: "Denk-Aufwand", detail: "Niedrig antwortet am schnellsten", children: /* @__PURE__ */ a4(Segmented, { label: "Denk-Aufwand", options: EFFORTS, value: settings2.effort, onChange: (effort) => update({ effort }) }) }),
      /* @__PURE__ */ a4(Row, { label: /* @__PURE__ */ a4(TestResult, { test: test.value }), children: /* @__PURE__ */ a4(Button, { onClick: testConnection, children: "Verbindung testen" }) })
    ] });
  }

  // src/options/RulesSection.tsx
  function downloadText(filename, text) {
    const link = document.createElement("a");
    link.href = URL.createObjectURL(new Blob([text], { type: "text/markdown" }));
    link.download = filename;
    link.click();
    setTimeout(() => URL.revokeObjectURL(link.href), 1e3);
  }
  function RuleList() {
    const rules = listRules(claudeMd.value);
    if (!rules.length) {
      return /* @__PURE__ */ a4("p", { class: "row empty-rules", children: "Noch keine Regeln. Nach einer Bewertung \u201EMerk dir: \u2026\u201C sagen oder ins Panel tippen." });
    }
    return /* @__PURE__ */ a4("ul", { class: "rules", children: rules.map((rule, i4) => /* @__PURE__ */ a4("li", { class: "row", children: [
      /* @__PURE__ */ a4("div", { class: "row-label", children: [
        /* @__PURE__ */ a4("span", { children: rule.text }),
        rule.card && /* @__PURE__ */ a4("small", { children: rule.card })
      ] }),
      /* @__PURE__ */ a4("span", { class: "chip", children: rule.scope === "global" ? "Alle Karten" : "Diese Karte" })
    ] }, i4)) });
  }
  function RulesSection() {
    const editing = useSignal(false);
    const draft = useSignal("");
    const toggleEditing = () => {
      if (!editing.value) draft.value = claudeMd.value;
      editing.value = !editing.value;
    };
    const count = listRules(claudeMd.value).length;
    const importFile = async (input) => {
      const file = input.files?.[0];
      if (file) await updateClaudeMd(await file.text());
      input.value = "";
    };
    return /* @__PURE__ */ a4(
      Group,
      {
        title: `Gelernte Regeln \xB7 ${count}`,
        note: "Claude formuliert aus Feedback wie \u201EMerk dir: die Jahreszahl ist egal\u201C eine Regel und h\xE4lt sich bei sp\xE4teren Bewertungen daran.",
        actions: /* @__PURE__ */ a4($, { children: [
          /* @__PURE__ */ a4(Button, { onClick: toggleEditing, children: editing.value ? "Als Liste anzeigen" : "Als Text bearbeiten" }),
          /* @__PURE__ */ a4(Button, { onClick: () => downloadText("CLAUDE.md", claudeMd.value), children: "CLAUDE.md exportieren" }),
          /* @__PURE__ */ a4("label", { class: "button", children: [
            "Importieren \u2026",
            /* @__PURE__ */ a4("input", { type: "file", accept: ".md,text/markdown,text/plain", hidden: true, onChange: (e4) => importFile(e4.currentTarget) })
          ] })
        ] }),
        children: editing.value ? /* @__PURE__ */ a4(
          "textarea",
          {
            class: "markdown",
            "aria-label": "CLAUDE.md bearbeiten",
            spellcheck: false,
            value: draft.value,
            onInput: (e4) => draft.value = e4.currentTarget.value,
            onChange: () => updateClaudeMd(draft.value)
          }
        ) : /* @__PURE__ */ a4(RuleList, {})
      }
    );
  }

  // src/options/StudySections.tsx
  var seconds = (value) => `${value.toLocaleString("de-DE")} s`;
  var factor = (value) => `${value.toLocaleString("de-DE", { minimumFractionDigits: 1 })}\xD7`;
  function StudySection({ settings: settings2 }) {
    return /* @__PURE__ */ a4(Group, { title: "Abfrage", children: [
      /* @__PURE__ */ a4(Row, { label: "Sprache", detail: "Spracherkennung und Vorlesen", htmlFor: "lang", children: /* @__PURE__ */ a4(Select, { id: "lang", options: LANGUAGES, value: settings2.lang, onChange: (lang) => update({ lang }) }) }),
      /* @__PURE__ */ a4(Row, { label: "Antwort abschicken nach Sprechpause", children: /* @__PURE__ */ a4(
        Stepper,
        {
          label: "Sprechpause",
          value: settings2.answerPauseSeconds,
          min: 1,
          max: 10,
          step: 0.5,
          format: seconds,
          onChange: (answerPauseSeconds) => update({ answerPauseSeconds })
        }
      ) }),
      /* @__PURE__ */ a4(Row, { label: "Bewertung automatisch \xFCbernehmen", detail: "0 s = nur mit \u201Eokay\u201C", children: /* @__PURE__ */ a4(
        Stepper,
        {
          label: "Automatisch \xFCbernehmen",
          value: settings2.autoConfirmSeconds,
          min: 0,
          max: 30,
          step: 1,
          format: seconds,
          onChange: (autoConfirmSeconds) => update({ autoConfirmSeconds })
        }
      ) })
    ] });
  }
  function ReadAloudSection({ settings: settings2 }) {
    return /* @__PURE__ */ a4(Group, { title: "Vorlesen", children: [
      /* @__PURE__ */ a4(Row, { label: "Frage vorlesen", htmlFor: "readQuestion", children: /* @__PURE__ */ a4(Toggle, { id: "readQuestion", checked: settings2.readQuestion, onChange: (readQuestion) => update({ readQuestion }) }) }),
      /* @__PURE__ */ a4(Row, { label: "Claudes Feedback vorlesen", htmlFor: "speakFeedback", children: /* @__PURE__ */ a4(Toggle, { id: "speakFeedback", checked: settings2.speakFeedback, onChange: (speakFeedback) => update({ speakFeedback }) }) }),
      /* @__PURE__ */ a4(Row, { label: "L\xF6sung vorlesen, wenn die Antwort falsch war", htmlFor: "readAnswer", children: /* @__PURE__ */ a4(Toggle, { id: "readAnswer", checked: settings2.readAnswer, onChange: (readAnswer) => update({ readAnswer }) }) }),
      /* @__PURE__ */ a4(Row, { label: "Tempo", children: /* @__PURE__ */ a4(
        Stepper,
        {
          label: "Vorlese-Tempo",
          value: settings2.speechRate,
          min: 0.5,
          max: 2,
          step: 0.1,
          format: factor,
          onChange: (speechRate) => update({ speechRate })
        }
      ) })
    ] });
  }

  // src/options.tsx
  function OptionsPage() {
    const current = settings.value;
    return /* @__PURE__ */ a4($, { children: [
      /* @__PURE__ */ a4("header", { class: "toolbar", children: [
        /* @__PURE__ */ a4("img", { src: "icons/icon-128.png", alt: "", width: 32, height: 32 }),
        /* @__PURE__ */ a4("h1", { children: "Anki Voice Coach" }),
        /* @__PURE__ */ a4("span", { class: "saved", role: "status", "data-visible": justSaved.value, children: "Gespeichert" })
      ] }),
      current && /* @__PURE__ */ a4("main", { children: [
        /* @__PURE__ */ a4(ConnectionSection, { settings: current }),
        /* @__PURE__ */ a4(StudySection, { settings: current }),
        /* @__PURE__ */ a4(ReadAloudSection, { settings: current }),
        /* @__PURE__ */ a4(RulesSection, {})
      ] })
    ] });
  }
  load();
  J(/* @__PURE__ */ a4(OptionsPage, {}), document.getElementById("app"));
})();
