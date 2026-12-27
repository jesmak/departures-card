/*! departures-card 3.0.0 | MIT License */
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __decorateClass = (decorators, target, key, kind) => {
  var result = kind > 1 ? void 0 : kind ? __getOwnPropDesc(target, key) : target;
  for (var i7 = decorators.length - 1, decorator; i7 >= 0; i7--)
    if (decorator = decorators[i7])
      result = (kind ? decorator(target, key, result) : decorator(result)) || result;
  if (kind && result) __defProp(target, key, result);
  return result;
};

// ../departures-card/node_modules/@lit/reactive-element/css-tag.js
var t = globalThis;
var e = t.ShadowRoot && (void 0 === t.ShadyCSS || t.ShadyCSS.nativeShadow) && "adoptedStyleSheets" in Document.prototype && "replace" in CSSStyleSheet.prototype;
var s = /* @__PURE__ */ Symbol();
var o = /* @__PURE__ */ new WeakMap();
var n = class {
  constructor(t6, e6, o6) {
    if (this._$cssResult$ = true, o6 !== s) throw Error("CSSResult is not constructable. Use `unsafeCSS` or `css` instead.");
    this.cssText = t6, this.t = e6;
  }
  get styleSheet() {
    let t6 = this.o;
    const s5 = this.t;
    if (e && void 0 === t6) {
      const e6 = void 0 !== s5 && 1 === s5.length;
      e6 && (t6 = o.get(s5)), void 0 === t6 && ((this.o = t6 = new CSSStyleSheet()).replaceSync(this.cssText), e6 && o.set(s5, t6));
    }
    return t6;
  }
  toString() {
    return this.cssText;
  }
};
var r = (t6) => new n("string" == typeof t6 ? t6 : t6 + "", void 0, s);
var i = (t6, ...e6) => {
  const o6 = 1 === t6.length ? t6[0] : e6.reduce((e7, s5, o7) => e7 + ((t7) => {
    if (true === t7._$cssResult$) return t7.cssText;
    if ("number" == typeof t7) return t7;
    throw Error("Value passed to 'css' function must be a 'css' function result: " + t7 + ". Use 'unsafeCSS' to pass non-literal values, but take care to ensure page security.");
  })(s5) + t6[o7 + 1], t6[0]);
  return new n(o6, t6, s);
};
var S = (s5, o6) => {
  if (e) s5.adoptedStyleSheets = o6.map((t6) => t6 instanceof CSSStyleSheet ? t6 : t6.styleSheet);
  else for (const e6 of o6) {
    const o7 = document.createElement("style"), n5 = t.litNonce;
    void 0 !== n5 && o7.setAttribute("nonce", n5), o7.textContent = e6.cssText, s5.appendChild(o7);
  }
};
var c = e ? (t6) => t6 : (t6) => t6 instanceof CSSStyleSheet ? ((t7) => {
  let e6 = "";
  for (const s5 of t7.cssRules) e6 += s5.cssText;
  return r(e6);
})(t6) : t6;

// ../departures-card/node_modules/@lit/reactive-element/reactive-element.js
var { is: i2, defineProperty: e2, getOwnPropertyDescriptor: h, getOwnPropertyNames: r2, getOwnPropertySymbols: o2, getPrototypeOf: n2 } = Object;
var a = globalThis;
var c2 = a.trustedTypes;
var l = c2 ? c2.emptyScript : "";
var p = a.reactiveElementPolyfillSupport;
var d = (t6, s5) => t6;
var u = { toAttribute(t6, s5) {
  switch (s5) {
    case Boolean:
      t6 = t6 ? l : null;
      break;
    case Object:
    case Array:
      t6 = null == t6 ? t6 : JSON.stringify(t6);
  }
  return t6;
}, fromAttribute(t6, s5) {
  let i7 = t6;
  switch (s5) {
    case Boolean:
      i7 = null !== t6;
      break;
    case Number:
      i7 = null === t6 ? null : Number(t6);
      break;
    case Object:
    case Array:
      try {
        i7 = JSON.parse(t6);
      } catch (t7) {
        i7 = null;
      }
  }
  return i7;
} };
var f = (t6, s5) => !i2(t6, s5);
var b = { attribute: true, type: String, converter: u, reflect: false, useDefault: false, hasChanged: f };
Symbol.metadata ?? (Symbol.metadata = /* @__PURE__ */ Symbol("metadata")), a.litPropertyMetadata ?? (a.litPropertyMetadata = /* @__PURE__ */ new WeakMap());
var y = class extends HTMLElement {
  static addInitializer(t6) {
    this._$Ei(), (this.l ?? (this.l = [])).push(t6);
  }
  static get observedAttributes() {
    return this.finalize(), this._$Eh && [...this._$Eh.keys()];
  }
  static createProperty(t6, s5 = b) {
    if (s5.state && (s5.attribute = false), this._$Ei(), this.prototype.hasOwnProperty(t6) && ((s5 = Object.create(s5)).wrapped = true), this.elementProperties.set(t6, s5), !s5.noAccessor) {
      const i7 = /* @__PURE__ */ Symbol(), h4 = this.getPropertyDescriptor(t6, i7, s5);
      void 0 !== h4 && e2(this.prototype, t6, h4);
    }
  }
  static getPropertyDescriptor(t6, s5, i7) {
    const { get: e6, set: r6 } = h(this.prototype, t6) ?? { get() {
      return this[s5];
    }, set(t7) {
      this[s5] = t7;
    } };
    return { get: e6, set(s6) {
      const h4 = e6?.call(this);
      r6?.call(this, s6), this.requestUpdate(t6, h4, i7);
    }, configurable: true, enumerable: true };
  }
  static getPropertyOptions(t6) {
    return this.elementProperties.get(t6) ?? b;
  }
  static _$Ei() {
    if (this.hasOwnProperty(d("elementProperties"))) return;
    const t6 = n2(this);
    t6.finalize(), void 0 !== t6.l && (this.l = [...t6.l]), this.elementProperties = new Map(t6.elementProperties);
  }
  static finalize() {
    if (this.hasOwnProperty(d("finalized"))) return;
    if (this.finalized = true, this._$Ei(), this.hasOwnProperty(d("properties"))) {
      const t7 = this.properties, s5 = [...r2(t7), ...o2(t7)];
      for (const i7 of s5) this.createProperty(i7, t7[i7]);
    }
    const t6 = this[Symbol.metadata];
    if (null !== t6) {
      const s5 = litPropertyMetadata.get(t6);
      if (void 0 !== s5) for (const [t7, i7] of s5) this.elementProperties.set(t7, i7);
    }
    this._$Eh = /* @__PURE__ */ new Map();
    for (const [t7, s5] of this.elementProperties) {
      const i7 = this._$Eu(t7, s5);
      void 0 !== i7 && this._$Eh.set(i7, t7);
    }
    this.elementStyles = this.finalizeStyles(this.styles);
  }
  static finalizeStyles(s5) {
    const i7 = [];
    if (Array.isArray(s5)) {
      const e6 = new Set(s5.flat(1 / 0).reverse());
      for (const s6 of e6) i7.unshift(c(s6));
    } else void 0 !== s5 && i7.push(c(s5));
    return i7;
  }
  static _$Eu(t6, s5) {
    const i7 = s5.attribute;
    return false === i7 ? void 0 : "string" == typeof i7 ? i7 : "string" == typeof t6 ? t6.toLowerCase() : void 0;
  }
  constructor() {
    super(), this._$Ep = void 0, this.isUpdatePending = false, this.hasUpdated = false, this._$Em = null, this._$Ev();
  }
  _$Ev() {
    this._$ES = new Promise((t6) => this.enableUpdating = t6), this._$AL = /* @__PURE__ */ new Map(), this._$E_(), this.requestUpdate(), this.constructor.l?.forEach((t6) => t6(this));
  }
  addController(t6) {
    (this._$EO ?? (this._$EO = /* @__PURE__ */ new Set())).add(t6), void 0 !== this.renderRoot && this.isConnected && t6.hostConnected?.();
  }
  removeController(t6) {
    this._$EO?.delete(t6);
  }
  _$E_() {
    const t6 = /* @__PURE__ */ new Map(), s5 = this.constructor.elementProperties;
    for (const i7 of s5.keys()) this.hasOwnProperty(i7) && (t6.set(i7, this[i7]), delete this[i7]);
    t6.size > 0 && (this._$Ep = t6);
  }
  createRenderRoot() {
    const t6 = this.shadowRoot ?? this.attachShadow(this.constructor.shadowRootOptions);
    return S(t6, this.constructor.elementStyles), t6;
  }
  connectedCallback() {
    this.renderRoot ?? (this.renderRoot = this.createRenderRoot()), this.enableUpdating(true), this._$EO?.forEach((t6) => t6.hostConnected?.());
  }
  enableUpdating(t6) {
  }
  disconnectedCallback() {
    this._$EO?.forEach((t6) => t6.hostDisconnected?.());
  }
  attributeChangedCallback(t6, s5, i7) {
    this._$AK(t6, i7);
  }
  _$ET(t6, s5) {
    const i7 = this.constructor.elementProperties.get(t6), e6 = this.constructor._$Eu(t6, i7);
    if (void 0 !== e6 && true === i7.reflect) {
      const h4 = (void 0 !== i7.converter?.toAttribute ? i7.converter : u).toAttribute(s5, i7.type);
      this._$Em = t6, null == h4 ? this.removeAttribute(e6) : this.setAttribute(e6, h4), this._$Em = null;
    }
  }
  _$AK(t6, s5) {
    const i7 = this.constructor, e6 = i7._$Eh.get(t6);
    if (void 0 !== e6 && this._$Em !== e6) {
      const t7 = i7.getPropertyOptions(e6), h4 = "function" == typeof t7.converter ? { fromAttribute: t7.converter } : void 0 !== t7.converter?.fromAttribute ? t7.converter : u;
      this._$Em = e6;
      const r6 = h4.fromAttribute(s5, t7.type);
      this[e6] = r6 ?? this._$Ej?.get(e6) ?? r6, this._$Em = null;
    }
  }
  requestUpdate(t6, s5, i7, e6 = false, h4) {
    if (void 0 !== t6) {
      const r6 = this.constructor;
      if (false === e6 && (h4 = this[t6]), i7 ?? (i7 = r6.getPropertyOptions(t6)), !((i7.hasChanged ?? f)(h4, s5) || i7.useDefault && i7.reflect && h4 === this._$Ej?.get(t6) && !this.hasAttribute(r6._$Eu(t6, i7)))) return;
      this.C(t6, s5, i7);
    }
    false === this.isUpdatePending && (this._$ES = this._$EP());
  }
  C(t6, s5, { useDefault: i7, reflect: e6, wrapped: h4 }, r6) {
    i7 && !(this._$Ej ?? (this._$Ej = /* @__PURE__ */ new Map())).has(t6) && (this._$Ej.set(t6, r6 ?? s5 ?? this[t6]), true !== h4 || void 0 !== r6) || (this._$AL.has(t6) || (this.hasUpdated || i7 || (s5 = void 0), this._$AL.set(t6, s5)), true === e6 && this._$Em !== t6 && (this._$Eq ?? (this._$Eq = /* @__PURE__ */ new Set())).add(t6));
  }
  async _$EP() {
    this.isUpdatePending = true;
    try {
      await this._$ES;
    } catch (t7) {
      Promise.reject(t7);
    }
    const t6 = this.scheduleUpdate();
    return null != t6 && await t6, !this.isUpdatePending;
  }
  scheduleUpdate() {
    return this.performUpdate();
  }
  performUpdate() {
    if (!this.isUpdatePending) return;
    if (!this.hasUpdated) {
      if (this.renderRoot ?? (this.renderRoot = this.createRenderRoot()), this._$Ep) {
        for (const [t8, s6] of this._$Ep) this[t8] = s6;
        this._$Ep = void 0;
      }
      const t7 = this.constructor.elementProperties;
      if (t7.size > 0) for (const [s6, i7] of t7) {
        const { wrapped: t8 } = i7, e6 = this[s6];
        true !== t8 || this._$AL.has(s6) || void 0 === e6 || this.C(s6, void 0, i7, e6);
      }
    }
    let t6 = false;
    const s5 = this._$AL;
    try {
      t6 = this.shouldUpdate(s5), t6 ? (this.willUpdate(s5), this._$EO?.forEach((t7) => t7.hostUpdate?.()), this.update(s5)) : this._$EM();
    } catch (s6) {
      throw t6 = false, this._$EM(), s6;
    }
    t6 && this._$AE(s5);
  }
  willUpdate(t6) {
  }
  _$AE(t6) {
    this._$EO?.forEach((t7) => t7.hostUpdated?.()), this.hasUpdated || (this.hasUpdated = true, this.firstUpdated(t6)), this.updated(t6);
  }
  _$EM() {
    this._$AL = /* @__PURE__ */ new Map(), this.isUpdatePending = false;
  }
  get updateComplete() {
    return this.getUpdateComplete();
  }
  getUpdateComplete() {
    return this._$ES;
  }
  shouldUpdate(t6) {
    return true;
  }
  update(t6) {
    this._$Eq && (this._$Eq = this._$Eq.forEach((t7) => this._$ET(t7, this[t7]))), this._$EM();
  }
  updated(t6) {
  }
  firstUpdated(t6) {
  }
};
y.elementStyles = [], y.shadowRootOptions = { mode: "open" }, y[d("elementProperties")] = /* @__PURE__ */ new Map(), y[d("finalized")] = /* @__PURE__ */ new Map(), p?.({ ReactiveElement: y }), (a.reactiveElementVersions ?? (a.reactiveElementVersions = [])).push("2.1.2");

// ../departures-card/node_modules/lit-html/lit-html.js
var t2 = globalThis;
var i3 = (t6) => t6;
var s2 = t2.trustedTypes;
var e3 = s2 ? s2.createPolicy("lit-html", { createHTML: (t6) => t6 }) : void 0;
var h2 = "$lit$";
var o3 = `lit$${Math.random().toFixed(9).slice(2)}$`;
var n3 = "?" + o3;
var r3 = `<${n3}>`;
var l2 = document;
var c3 = () => l2.createComment("");
var a2 = (t6) => null === t6 || "object" != typeof t6 && "function" != typeof t6;
var u2 = Array.isArray;
var d2 = (t6) => u2(t6) || "function" == typeof t6?.[Symbol.iterator];
var f2 = "[ 	\n\f\r]";
var v = /<(?:(!--|\/[^a-zA-Z])|(\/?[a-zA-Z][^>\s]*)|(\/?$))/g;
var _ = /-->/g;
var m = />/g;
var p2 = RegExp(`>|${f2}(?:([^\\s"'>=/]+)(${f2}*=${f2}*(?:[^ 	
\f\r"'\`<>=]|("|')|))|$)`, "g");
var g = /'/g;
var $ = /"/g;
var y2 = /^(?:script|style|textarea|title)$/i;
var x = (t6) => (i7, ...s5) => ({ _$litType$: t6, strings: i7, values: s5 });
var b2 = x(1);
var w = x(2);
var T = x(3);
var E = /* @__PURE__ */ Symbol.for("lit-noChange");
var A = /* @__PURE__ */ Symbol.for("lit-nothing");
var C = /* @__PURE__ */ new WeakMap();
var P = l2.createTreeWalker(l2, 129);
function V(t6, i7) {
  if (!u2(t6) || !t6.hasOwnProperty("raw")) throw Error("invalid template strings array");
  return void 0 !== e3 ? e3.createHTML(i7) : i7;
}
var N = (t6, i7) => {
  const s5 = t6.length - 1, e6 = [];
  let n5, l3 = 2 === i7 ? "<svg>" : 3 === i7 ? "<math>" : "", c5 = v;
  for (let i8 = 0; i8 < s5; i8++) {
    const s6 = t6[i8];
    let a3, u5, d3 = -1, f3 = 0;
    for (; f3 < s6.length && (c5.lastIndex = f3, u5 = c5.exec(s6), null !== u5); ) f3 = c5.lastIndex, c5 === v ? "!--" === u5[1] ? c5 = _ : void 0 !== u5[1] ? c5 = m : void 0 !== u5[2] ? (y2.test(u5[2]) && (n5 = RegExp("</" + u5[2], "g")), c5 = p2) : void 0 !== u5[3] && (c5 = p2) : c5 === p2 ? ">" === u5[0] ? (c5 = n5 ?? v, d3 = -1) : void 0 === u5[1] ? d3 = -2 : (d3 = c5.lastIndex - u5[2].length, a3 = u5[1], c5 = void 0 === u5[3] ? p2 : '"' === u5[3] ? $ : g) : c5 === $ || c5 === g ? c5 = p2 : c5 === _ || c5 === m ? c5 = v : (c5 = p2, n5 = void 0);
    const x2 = c5 === p2 && t6[i8 + 1].startsWith("/>") ? " " : "";
    l3 += c5 === v ? s6 + r3 : d3 >= 0 ? (e6.push(a3), s6.slice(0, d3) + h2 + s6.slice(d3) + o3 + x2) : s6 + o3 + (-2 === d3 ? i8 : x2);
  }
  return [V(t6, l3 + (t6[s5] || "<?>") + (2 === i7 ? "</svg>" : 3 === i7 ? "</math>" : "")), e6];
};
var S2 = class _S {
  constructor({ strings: t6, _$litType$: i7 }, e6) {
    let r6;
    this.parts = [];
    let l3 = 0, a3 = 0;
    const u5 = t6.length - 1, d3 = this.parts, [f3, v3] = N(t6, i7);
    if (this.el = _S.createElement(f3, e6), P.currentNode = this.el.content, 2 === i7 || 3 === i7) {
      const t7 = this.el.content.firstChild;
      t7.replaceWith(...t7.childNodes);
    }
    for (; null !== (r6 = P.nextNode()) && d3.length < u5; ) {
      if (1 === r6.nodeType) {
        if (r6.hasAttributes()) for (const t7 of r6.getAttributeNames()) if (t7.endsWith(h2)) {
          const i8 = v3[a3++], s5 = r6.getAttribute(t7).split(o3), e7 = /([.?@])?(.*)/.exec(i8);
          d3.push({ type: 1, index: l3, name: e7[2], strings: s5, ctor: "." === e7[1] ? I : "?" === e7[1] ? L : "@" === e7[1] ? z : H }), r6.removeAttribute(t7);
        } else t7.startsWith(o3) && (d3.push({ type: 6, index: l3 }), r6.removeAttribute(t7));
        if (y2.test(r6.tagName)) {
          const t7 = r6.textContent.split(o3), i8 = t7.length - 1;
          if (i8 > 0) {
            r6.textContent = s2 ? s2.emptyScript : "";
            for (let s5 = 0; s5 < i8; s5++) r6.append(t7[s5], c3()), P.nextNode(), d3.push({ type: 2, index: ++l3 });
            r6.append(t7[i8], c3());
          }
        }
      } else if (8 === r6.nodeType) if (r6.data === n3) d3.push({ type: 2, index: l3 });
      else {
        let t7 = -1;
        for (; -1 !== (t7 = r6.data.indexOf(o3, t7 + 1)); ) d3.push({ type: 7, index: l3 }), t7 += o3.length - 1;
      }
      l3++;
    }
  }
  static createElement(t6, i7) {
    const s5 = l2.createElement("template");
    return s5.innerHTML = t6, s5;
  }
};
function M(t6, i7, s5 = t6, e6) {
  if (i7 === E) return i7;
  let h4 = void 0 !== e6 ? s5._$Co?.[e6] : s5._$Cl;
  const o6 = a2(i7) ? void 0 : i7._$litDirective$;
  return h4?.constructor !== o6 && (h4?._$AO?.(false), void 0 === o6 ? h4 = void 0 : (h4 = new o6(t6), h4._$AT(t6, s5, e6)), void 0 !== e6 ? (s5._$Co ?? (s5._$Co = []))[e6] = h4 : s5._$Cl = h4), void 0 !== h4 && (i7 = M(t6, h4._$AS(t6, i7.values), h4, e6)), i7;
}
var R = class {
  constructor(t6, i7) {
    this._$AV = [], this._$AN = void 0, this._$AD = t6, this._$AM = i7;
  }
  get parentNode() {
    return this._$AM.parentNode;
  }
  get _$AU() {
    return this._$AM._$AU;
  }
  u(t6) {
    const { el: { content: i7 }, parts: s5 } = this._$AD, e6 = (t6?.creationScope ?? l2).importNode(i7, true);
    P.currentNode = e6;
    let h4 = P.nextNode(), o6 = 0, n5 = 0, r6 = s5[0];
    for (; void 0 !== r6; ) {
      if (o6 === r6.index) {
        let i8;
        2 === r6.type ? i8 = new k(h4, h4.nextSibling, this, t6) : 1 === r6.type ? i8 = new r6.ctor(h4, r6.name, r6.strings, this, t6) : 6 === r6.type && (i8 = new Z(h4, this, t6)), this._$AV.push(i8), r6 = s5[++n5];
      }
      o6 !== r6?.index && (h4 = P.nextNode(), o6++);
    }
    return P.currentNode = l2, e6;
  }
  p(t6) {
    let i7 = 0;
    for (const s5 of this._$AV) void 0 !== s5 && (void 0 !== s5.strings ? (s5._$AI(t6, s5, i7), i7 += s5.strings.length - 2) : s5._$AI(t6[i7])), i7++;
  }
};
var k = class _k {
  get _$AU() {
    return this._$AM?._$AU ?? this._$Cv;
  }
  constructor(t6, i7, s5, e6) {
    this.type = 2, this._$AH = A, this._$AN = void 0, this._$AA = t6, this._$AB = i7, this._$AM = s5, this.options = e6, this._$Cv = e6?.isConnected ?? true;
  }
  get parentNode() {
    let t6 = this._$AA.parentNode;
    const i7 = this._$AM;
    return void 0 !== i7 && 11 === t6?.nodeType && (t6 = i7.parentNode), t6;
  }
  get startNode() {
    return this._$AA;
  }
  get endNode() {
    return this._$AB;
  }
  _$AI(t6, i7 = this) {
    t6 = M(this, t6, i7), a2(t6) ? t6 === A || null == t6 || "" === t6 ? (this._$AH !== A && this._$AR(), this._$AH = A) : t6 !== this._$AH && t6 !== E && this._(t6) : void 0 !== t6._$litType$ ? this.$(t6) : void 0 !== t6.nodeType ? this.T(t6) : d2(t6) ? this.k(t6) : this._(t6);
  }
  O(t6) {
    return this._$AA.parentNode.insertBefore(t6, this._$AB);
  }
  T(t6) {
    this._$AH !== t6 && (this._$AR(), this._$AH = this.O(t6));
  }
  _(t6) {
    this._$AH !== A && a2(this._$AH) ? this._$AA.nextSibling.data = t6 : this.T(l2.createTextNode(t6)), this._$AH = t6;
  }
  $(t6) {
    const { values: i7, _$litType$: s5 } = t6, e6 = "number" == typeof s5 ? this._$AC(t6) : (void 0 === s5.el && (s5.el = S2.createElement(V(s5.h, s5.h[0]), this.options)), s5);
    if (this._$AH?._$AD === e6) this._$AH.p(i7);
    else {
      const t7 = new R(e6, this), s6 = t7.u(this.options);
      t7.p(i7), this.T(s6), this._$AH = t7;
    }
  }
  _$AC(t6) {
    let i7 = C.get(t6.strings);
    return void 0 === i7 && C.set(t6.strings, i7 = new S2(t6)), i7;
  }
  k(t6) {
    u2(this._$AH) || (this._$AH = [], this._$AR());
    const i7 = this._$AH;
    let s5, e6 = 0;
    for (const h4 of t6) e6 === i7.length ? i7.push(s5 = new _k(this.O(c3()), this.O(c3()), this, this.options)) : s5 = i7[e6], s5._$AI(h4), e6++;
    e6 < i7.length && (this._$AR(s5 && s5._$AB.nextSibling, e6), i7.length = e6);
  }
  _$AR(t6 = this._$AA.nextSibling, s5) {
    for (this._$AP?.(false, true, s5); t6 !== this._$AB; ) {
      const s6 = i3(t6).nextSibling;
      i3(t6).remove(), t6 = s6;
    }
  }
  setConnected(t6) {
    void 0 === this._$AM && (this._$Cv = t6, this._$AP?.(t6));
  }
};
var H = class {
  get tagName() {
    return this.element.tagName;
  }
  get _$AU() {
    return this._$AM._$AU;
  }
  constructor(t6, i7, s5, e6, h4) {
    this.type = 1, this._$AH = A, this._$AN = void 0, this.element = t6, this.name = i7, this._$AM = e6, this.options = h4, s5.length > 2 || "" !== s5[0] || "" !== s5[1] ? (this._$AH = Array(s5.length - 1).fill(new String()), this.strings = s5) : this._$AH = A;
  }
  _$AI(t6, i7 = this, s5, e6) {
    const h4 = this.strings;
    let o6 = false;
    if (void 0 === h4) t6 = M(this, t6, i7, 0), o6 = !a2(t6) || t6 !== this._$AH && t6 !== E, o6 && (this._$AH = t6);
    else {
      const e7 = t6;
      let n5, r6;
      for (t6 = h4[0], n5 = 0; n5 < h4.length - 1; n5++) r6 = M(this, e7[s5 + n5], i7, n5), r6 === E && (r6 = this._$AH[n5]), o6 || (o6 = !a2(r6) || r6 !== this._$AH[n5]), r6 === A ? t6 = A : t6 !== A && (t6 += (r6 ?? "") + h4[n5 + 1]), this._$AH[n5] = r6;
    }
    o6 && !e6 && this.j(t6);
  }
  j(t6) {
    t6 === A ? this.element.removeAttribute(this.name) : this.element.setAttribute(this.name, t6 ?? "");
  }
};
var I = class extends H {
  constructor() {
    super(...arguments), this.type = 3;
  }
  j(t6) {
    this.element[this.name] = t6 === A ? void 0 : t6;
  }
};
var L = class extends H {
  constructor() {
    super(...arguments), this.type = 4;
  }
  j(t6) {
    this.element.toggleAttribute(this.name, !!t6 && t6 !== A);
  }
};
var z = class extends H {
  constructor(t6, i7, s5, e6, h4) {
    super(t6, i7, s5, e6, h4), this.type = 5;
  }
  _$AI(t6, i7 = this) {
    if ((t6 = M(this, t6, i7, 0) ?? A) === E) return;
    const s5 = this._$AH, e6 = t6 === A && s5 !== A || t6.capture !== s5.capture || t6.once !== s5.once || t6.passive !== s5.passive, h4 = t6 !== A && (s5 === A || e6);
    e6 && this.element.removeEventListener(this.name, this, s5), h4 && this.element.addEventListener(this.name, this, t6), this._$AH = t6;
  }
  handleEvent(t6) {
    "function" == typeof this._$AH ? this._$AH.call(this.options?.host ?? this.element, t6) : this._$AH.handleEvent(t6);
  }
};
var Z = class {
  constructor(t6, i7, s5) {
    this.element = t6, this.type = 6, this._$AN = void 0, this._$AM = i7, this.options = s5;
  }
  get _$AU() {
    return this._$AM._$AU;
  }
  _$AI(t6) {
    M(this, t6);
  }
};
var j = { M: h2, P: o3, A: n3, C: 1, L: N, R, D: d2, V: M, I: k, H, N: L, U: z, B: I, F: Z };
var B = t2.litHtmlPolyfillSupport;
B?.(S2, k), (t2.litHtmlVersions ?? (t2.litHtmlVersions = [])).push("3.3.3");
var D = (t6, i7, s5) => {
  const e6 = s5?.renderBefore ?? i7;
  let h4 = e6._$litPart$;
  if (void 0 === h4) {
    const t7 = s5?.renderBefore ?? null;
    e6._$litPart$ = h4 = new k(i7.insertBefore(c3(), t7), t7, void 0, s5 ?? {});
  }
  return h4._$AI(t6), h4;
};

// ../departures-card/node_modules/lit-element/lit-element.js
var s3 = globalThis;
var i4 = class extends y {
  constructor() {
    super(...arguments), this.renderOptions = { host: this }, this._$Do = void 0;
  }
  createRenderRoot() {
    var _a;
    const t6 = super.createRenderRoot();
    return (_a = this.renderOptions).renderBefore ?? (_a.renderBefore = t6.firstChild), t6;
  }
  update(t6) {
    const r6 = this.render();
    this.hasUpdated || (this.renderOptions.isConnected = this.isConnected), super.update(t6), this._$Do = D(r6, this.renderRoot, this.renderOptions);
  }
  connectedCallback() {
    super.connectedCallback(), this._$Do?.setConnected(true);
  }
  disconnectedCallback() {
    super.disconnectedCallback(), this._$Do?.setConnected(false);
  }
  render() {
    return E;
  }
};
i4._$litElement$ = true, i4["finalized"] = true, s3.litElementHydrateSupport?.({ LitElement: i4 });
var o4 = s3.litElementPolyfillSupport;
o4?.({ LitElement: i4 });
(s3.litElementVersions ?? (s3.litElementVersions = [])).push("4.2.2");

// ../departures-card/node_modules/@lit/reactive-element/decorators/custom-element.js
var t3 = (t6) => (e6, o6) => {
  void 0 !== o6 ? o6.addInitializer(() => {
    customElements.define(t6, e6);
  }) : customElements.define(t6, e6);
};

// ../departures-card/node_modules/@lit/reactive-element/decorators/property.js
var o5 = { attribute: true, type: String, converter: u, reflect: false, hasChanged: f };
var r4 = (t6 = o5, e6, r6) => {
  const { kind: n5, metadata: i7 } = r6;
  let s5 = globalThis.litPropertyMetadata.get(i7);
  if (void 0 === s5 && globalThis.litPropertyMetadata.set(i7, s5 = /* @__PURE__ */ new Map()), "setter" === n5 && ((t6 = Object.create(t6)).wrapped = true), s5.set(r6.name, t6), "accessor" === n5) {
    const { name: o6 } = r6;
    return { set(r7) {
      const n6 = e6.get.call(this);
      e6.set.call(this, r7), this.requestUpdate(o6, n6, t6, true, r7);
    }, init(e7) {
      return void 0 !== e7 && this.C(o6, void 0, t6, e7), e7;
    } };
  }
  if ("setter" === n5) {
    const { name: o6 } = r6;
    return function(r7) {
      const n6 = this[o6];
      e6.call(this, r7), this.requestUpdate(o6, n6, t6, true, r7);
    };
  }
  throw Error("Unsupported decorator location: " + n5);
};
function n4(t6) {
  return (e6, o6) => "object" == typeof o6 ? r4(t6, e6, o6) : ((t7, e7, o7) => {
    const r6 = e7.hasOwnProperty(o7);
    return e7.constructor.createProperty(o7, t7), r6 ? Object.getOwnPropertyDescriptor(e7, o7) : void 0;
  })(t6, e6, o6);
}

// ../departures-card/node_modules/@lit/reactive-element/decorators/state.js
function r5(r6) {
  return n4({ ...r6, state: true, attribute: false });
}

// ../departures-card/node_modules/lit-html/directive.js
var t4 = { ATTRIBUTE: 1, CHILD: 2, PROPERTY: 3, BOOLEAN_ATTRIBUTE: 4, EVENT: 5, ELEMENT: 6 };
var e5 = (t6) => (...e6) => ({ _$litDirective$: t6, values: e6 });
var i5 = class {
  constructor(t6) {
  }
  get _$AU() {
    return this._$AM._$AU;
  }
  _$AT(t6, e6, i7) {
    this._$Ct = t6, this._$AM = e6, this._$Ci = i7;
  }
  _$AS(t6, e6) {
    return this.update(t6, e6);
  }
  update(t6, e6) {
    return this.render(...e6);
  }
};

// ../departures-card/node_modules/lit-html/directive-helpers.js
var { I: t5 } = j;
var i6 = (o6) => o6;
var s4 = () => document.createComment("");
var v2 = (o6, n5, e6) => {
  const l3 = o6._$AA.parentNode, d3 = void 0 === n5 ? o6._$AB : n5._$AA;
  if (void 0 === e6) {
    const i7 = l3.insertBefore(s4(), d3), n6 = l3.insertBefore(s4(), d3);
    e6 = new t5(i7, n6, o6, o6.options);
  } else {
    const t6 = e6._$AB.nextSibling, n6 = e6._$AM, c5 = n6 !== o6;
    if (c5) {
      let t7;
      e6._$AQ?.(o6), e6._$AM = o6, void 0 !== e6._$AP && (t7 = o6._$AU) !== n6._$AU && e6._$AP(t7);
    }
    if (t6 !== d3 || c5) {
      let o7 = e6._$AA;
      for (; o7 !== t6; ) {
        const t7 = i6(o7).nextSibling;
        i6(l3).insertBefore(o7, d3), o7 = t7;
      }
    }
  }
  return e6;
};
var u3 = (o6, t6, i7 = o6) => (o6._$AI(t6, i7), o6);
var m2 = {};
var p3 = (o6, t6 = m2) => o6._$AH = t6;
var M2 = (o6) => o6._$AH;
var h3 = (o6) => {
  o6._$AR(), o6._$AA.remove();
};

// ../departures-card/node_modules/lit-html/directives/repeat.js
var u4 = (e6, s5, t6) => {
  const r6 = /* @__PURE__ */ new Map();
  for (let l3 = s5; l3 <= t6; l3++) r6.set(e6[l3], l3);
  return r6;
};
var c4 = e5(class extends i5 {
  constructor(e6) {
    if (super(e6), e6.type !== t4.CHILD) throw Error("repeat() can only be used in text expressions");
  }
  dt(e6, s5, t6) {
    let r6;
    void 0 === t6 ? t6 = s5 : void 0 !== s5 && (r6 = s5);
    const l3 = [], o6 = [];
    let i7 = 0;
    for (const s6 of e6) l3[i7] = r6 ? r6(s6, i7) : i7, o6[i7] = t6(s6, i7), i7++;
    return { values: o6, keys: l3 };
  }
  render(e6, s5, t6) {
    return this.dt(e6, s5, t6).values;
  }
  update(s5, [t6, r6, c5]) {
    const d3 = M2(s5), { values: p4, keys: a3 } = this.dt(t6, r6, c5);
    if (!Array.isArray(d3)) return this.ut = a3, p4;
    const h4 = this.ut ?? (this.ut = []), v3 = [];
    let m3, y3, x2 = 0, j2 = d3.length - 1, k2 = 0, w2 = p4.length - 1;
    for (; x2 <= j2 && k2 <= w2; ) if (null === d3[x2]) x2++;
    else if (null === d3[j2]) j2--;
    else if (h4[x2] === a3[k2]) v3[k2] = u3(d3[x2], p4[k2]), x2++, k2++;
    else if (h4[j2] === a3[w2]) v3[w2] = u3(d3[j2], p4[w2]), j2--, w2--;
    else if (h4[x2] === a3[w2]) v3[w2] = u3(d3[x2], p4[w2]), v2(s5, v3[w2 + 1], d3[x2]), x2++, w2--;
    else if (h4[j2] === a3[k2]) v3[k2] = u3(d3[j2], p4[k2]), v2(s5, d3[x2], d3[j2]), j2--, k2++;
    else if (void 0 === m3 && (m3 = u4(a3, k2, w2), y3 = u4(h4, x2, j2)), m3.has(h4[x2])) if (m3.has(h4[j2])) {
      const e6 = y3.get(a3[k2]), t7 = void 0 !== e6 ? d3[e6] : null;
      if (null === t7) {
        const e7 = v2(s5, d3[x2]);
        u3(e7, p4[k2]), v3[k2] = e7;
      } else v3[k2] = u3(t7, p4[k2]), v2(s5, d3[x2], t7), d3[e6] = null;
      k2++;
    } else h3(d3[j2]), j2--;
    else h3(d3[x2]), x2++;
    for (; k2 <= w2; ) {
      const e6 = v2(s5, v3[w2 + 1]);
      u3(e6, p4[k2]), v3[k2++] = e6;
    }
    for (; x2 <= j2; ) {
      const e6 = d3[x2++];
      null !== e6 && h3(e6);
    }
    return this.ut = a3, p3(s5, v3), E;
  }
});

// src/const.ts
var CARD_VERSION = "3.0.0";
var DEPARTURES_VERSION = 1;
var DEFAULT_DEPARTURES = 4;
var GONE_AFTER_MS = 6e4;
var ARRIVED_KEPT_MS = 30 * 6e4;
var ARRIVED_ROWS = 2;
var TICK_MS = 15e3;
var MODE_ICONS = {
  bus: "mdi:bus",
  tram: "mdi:tram",
  metro: "mdi:subway-variant",
  train: "mdi:train",
  ferry: "mdi:ferry",
  ship: "mdi:ship-wheel",
  plane: "mdi:airplane",
  other: "mdi:transit-connection-variant"
};
var MODE_COLORS = {
  bus: "var(--departures-bus-color, #0b6aa2)",
  tram: "var(--departures-tram-color, #00845a)",
  metro: "var(--departures-metro-color, #d9480f)",
  train: "var(--departures-train-color, #1b7a3e)",
  ferry: "var(--departures-ferry-color, #00639a)",
  ship: "var(--departures-ship-color, #0b7285)",
  plane: "var(--departures-plane-color, #6741d9)",
  other: "var(--departures-other-color, #5f6b76)"
};

// src/departures.ts
function sectionsOf(entities) {
  return (entities ?? []).map((entry) => typeof entry === "string" ? { entity: entry } : entry).filter((section) => typeof section?.entity === "string" && section.entity !== "");
}
function stopNotices(value) {
  return Array.isArray(value) ? value.filter((notice) => typeof notice === "string" && notice.trim() !== "") : [];
}
function isDeparturesSensor(entity) {
  return entity?.attributes?.departures_version === DEPARTURES_VERSION && Array.isArray(entity.attributes.departures);
}
function statedDirection(entity) {
  const direction = entity?.attributes?.direction;
  return direction === "departures" || direction === "arrivals" ? direction : void 0;
}
function shownDepartures(entityId, entity, withEntity) {
  const direction = statedDirection(entity) ?? "departures";
  const list = Array.isArray(entity.attributes.departures) ? entity.attributes.departures : [];
  return list.filter(isDeparture).map((departure) => ({
    ...departure,
    direction,
    key: withEntity ? `${entityId}|${departure.id}` : departure.id
  }));
}
function departuresSensors(hass) {
  return Object.keys(hass.states).filter((id) => isDeparturesSensor(hass.states[id])).sort();
}
function visibleDepartures(departures, now, count, showCancelled) {
  const upcoming = departures.filter(
    (departure) => Date.parse(departure.estimated) >= now - (departure.direction === "arrivals" ? ARRIVED_KEPT_MS : GONE_AFTER_MS)
  ).filter((departure) => showCancelled || !departure.cancelled).sort((a3, b3) => Date.parse(a3.estimated) - Date.parse(b3.estimated));
  const over = (departure) => departure.direction === "arrivals" && (departure.cancelled ? Date.parse(departure.estimated) < now : !!departure.arrived);
  const coming = upcoming.filter((departure) => !over(departure));
  const next = coming.find((departure) => !departure.cancelled);
  const rows = Math.max(0, next ? count - 1 : count);
  const overs = upcoming.filter(over);
  const arrived = overs.slice(overs.length - Math.min(ARRIVED_ROWS, rows, overs.length));
  const listed = coming.filter((departure) => departure !== next).slice(0, rows - arrived.length);
  const rest = [...arrived, ...listed].sort((a3, b3) => Date.parse(a3.estimated) - Date.parse(b3.estimated));
  return { next, rest };
}
function isDeparture(value) {
  const departure = value;
  return typeof departure === "object" && departure !== null && typeof departure.id === "string" && departure.id !== "" && typeof departure.line === "string" && !Number.isNaN(Date.parse(departure.estimated)) && !Number.isNaN(Date.parse(departure.scheduled));
}
function minutesUntil(estimated, now) {
  const minutes = Math.floor((Date.parse(estimated) - now) / 6e4);
  return minutes < 60 ? Math.max(minutes, 0) : null;
}
function delayMinutes(departure) {
  if (!departure.realtime) {
    return 0;
  }
  return Math.floor(Date.parse(departure.estimated) / 6e4) - Math.floor(Date.parse(departure.scheduled) / 6e4);
}
var formatters = /* @__PURE__ */ new Map();
function formatter(language, options) {
  const key = `${language} ${JSON.stringify(options)}`;
  const kept = formatters.get(key) ?? new Intl.DateTimeFormat(language, options);
  formatters.set(key, kept);
  return kept;
}
function clock(time, language, timeZone) {
  return formatter(language, { hour: "2-digit", minute: "2-digit", hourCycle: "h23", timeZone }).format(new Date(time));
}
function dayLabel(time, now, language, timeZone) {
  const date = (value) => formatter("en-CA", { timeZone }).format(value);
  const day = date(new Date(time));
  const daysAway = (Date.parse(`${day}T00:00:00Z`) - Date.parse(`${date(now)}T00:00:00Z`)) / 864e5;
  if (daysAway <= 0) {
    return "";
  }
  const options = daysAway < 7 ? { weekday: "short" } : { day: "numeric", month: "numeric" };
  return formatter(language, { ...options, timeZone }).format(new Date(time));
}
var HEX_COLOR = /^#([0-9a-f]{6})$/i;
function badgeColors(departure) {
  const match = HEX_COLOR.exec(departure.color ?? "");
  if (!match) {
    return { background: MODE_COLORS[departure.mode] ?? MODE_COLORS.other, text: "#ffffff" };
  }
  return { background: `#${match[1]}`, text: isLight(match[1]) ? "#1f1f1f" : "#ffffff" };
}
function isLight(hex) {
  const [r6, g2, b3] = [0, 2, 4].map((at) => {
    const channel = parseInt(hex.slice(at, at + 2), 16) / 255;
    return channel <= 0.03928 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4;
  });
  const luminance = 0.2126 * r6 + 0.7152 * g2 + 0.0722 * b3;
  return 1.05 / (luminance + 0.05) < 4.5;
}

// src/editor-parts.ts
function helperOf(text, name, title = "") {
  const key = `editor.${name}_helper`;
  const helper = text(key);
  return helper === key ? void 0 : helper.replace("{title}", () => title);
}
function dropdown(name, values, text) {
  return {
    name,
    required: true,
    selector: { select: { mode: "dropdown", options: values.map((value) => ({ value, label: text(`editor.${name}_${value}`) })) } }
  };
}
function layoutField(layouts, text) {
  return dropdown("layout", layouts, text);
}
var editorHelperStyle = /* @__PURE__ */ (() => i`
    .editor-helper {
        margin: 8px 0 24px;
        padding: 0 16px;
        font-size: 12px;
        line-height: 1.4;
        color: var(--secondary-text-color);
    }
`)();

// src/localize/languages/en.json
var en_default = {
  common: {
    name: "Departures",
    description: "The next departures from stops, railway stations, airports and harbours",
    invalid_configuration: "Invalid configuration. Add at least one departures sensor.",
    invalid_title: "Invalid title. It must be text.",
    invalid_icon: "Invalid icon. It must be text, such as mdi:bus.",
    invalid_icon_mode: "Invalid icon_mode. It must be auto or custom.",
    invalid_time_display: "Invalid default_time_display. It must be clock or relative.",
    invalid_departures: "Invalid configuration. The number of departures must be a whole number, at least 1.",
    removed_options: "These options are no longer in use, {options}. Remove them. The README's section on upgrading tells more.",
    invalid_layout: "Invalid layout. It must be full, compact or line.",
    invalid_destination: "Invalid destination. It must be same_line or own_line.",
    invalid_notices: "Invalid notices. It must be shown, button or hidden.",
    invalid_rows: "Invalid rows. It must be a whole number of at least {min}.",
    invalid_height: "Invalid height. It must be a number of pixels, at least {min}.",
    stops: "Stops",
    no_entities: "Add the stops in the card's settings",
    missing: "{n} departures sensors not found",
    missing_one: "Departures sensor not found",
    wrong: "{n} selected sensors are not departures sensors",
    wrong_one: "The selected sensor is not a departures sensor",
    unavailable: "The departures are not available right now",
    away: "The data of {n} sensors is not available right now",
    away_one: "The data of one sensor is not available right now",
    no_departures: "No upcoming departures",
    now: "Now",
    show_clock_time: "Show clock time",
    show_relative_time: "Show relative time",
    min: "min",
    cancelled: "Cancelled",
    track: "Track",
    platform: "Platform",
    gate: "Gate",
    berth: "Berth",
    realtime: "Real-time estimate",
    departures: "Departures",
    arrivals: "Arrivals",
    no_arrivals: "No arrivals",
    area: "Area",
    landed: "Landed",
    arrived: "Arrived",
    departing: "Departing",
    arriving: "Arriving",
    status: "Status",
    scheduled: "Scheduled",
    estimated: "Estimate",
    on_time: "On time",
    close: "Close",
    notices: "Notices",
    then: "then"
  },
  editor: {
    layout: "Layout",
    layout_helper: "Full shows each stop's departures. Compact is a row for each stop with its next departure. Line is a single row with the soonest one.",
    layout_full: "Full",
    layout_compact: "Compact",
    layout_line: "Line",
    title: "Title",
    title_helper: "Left empty, the title shown is the stop's name when the card has only one sensor, or {title} when it has more. If a space is set as its content, the title is hidden. With no title and no icon the whole header is hidden.",
    icon_mode: "Icon",
    icon_mode_auto: "Automatic",
    icon_mode_custom: "Custom",
    icon: "Custom icon",
    icon_helper: "Left empty, no icon is shown",
    entities: "Stops",
    entities_helper: "Departures sensors, each shown as a section of its own, or all as one list. Both sides of a street fit in one card.",
    entity: "Departures sensor",
    name: "Name",
    name_helper: "Replaces the stop's own name",
    subtitle: "Subtitle",
    subtitle_helper: "Such as the direction, towards the centre. Not used in one list.",
    departures: "Departures shown",
    departures_helper: "Per stop, or in total when the stops are one list. Arrivals show at most the latest two that have come in or were cancelled.",
    show_cancelled: "Show cancelled departures",
    default_time_display: "Default time display",
    default_time_display_helper: "Choose which format departure times start with. Tap a departure time to switch that trip between clock and relative time. The main countdown follows this setting; popup details always show exact times.",
    default_time_display_clock: "Clock time",
    default_time_display_relative: "Relative time",
    notices: "Notices",
    notices_helper: "Track works and other notices for the whole stop",
    notices_shown: "In full under the stop's name",
    notices_button: "Behind a button by the stop's name",
    notices_hidden: "Hidden",
    destination: "Destination",
    destination_helper: "On a line of its own, long names fit on a narrow card",
    destination_same_line: "On the same line",
    destination_own_line: "On a line of its own",
    combine: "Show as one list",
    combine_helper: "Every stop's departures and arrivals in one list in time order"
  }
};

// src/localize/languages/fi.json
var fi_default = {
  common: {
    name: "L\xE4hd\xF6t",
    description: "Seuraavat l\xE4hd\xF6t pys\xE4keilt\xE4, rautatieasemilta, lentoasemilta ja satamista",
    invalid_configuration: "Virheellinen konfiguraatio. Lis\xE4\xE4 v\xE4hint\xE4\xE4n yksi pys\xE4kkianturi.",
    invalid_title: "Virheellinen otsikko (title). Sen on oltava teksti\xE4.",
    invalid_icon: "Virheellinen kuvake (icon). Sen on oltava teksti\xE4, esimerkiksi mdi:bus.",
    invalid_icon_mode: "Virheellinen kuvakkeen valinta (icon_mode). Sen on oltava auto tai custom.",
    invalid_time_display: "Virheellinen oletusaikan\xE4ytt\xF6 (default_time_display). Sen on oltava clock tai relative.",
    invalid_departures: "Virheellinen konfiguraatio. L\xE4ht\xF6jen m\xE4\xE4r\xE4n pit\xE4\xE4 olla kokonaisluku, v\xE4hint\xE4\xE4n 1.",
    removed_options: "N\xE4m\xE4 asetukset eiv\xE4t ole en\xE4\xE4 k\xE4yt\xF6ss\xE4, {options}. Poista ne. README kertoo lis\xE4\xE4 p\xE4ivitt\xE4misest\xE4.",
    invalid_layout: "Virheellinen asettelu (layout). Sen on oltava full, compact tai line.",
    invalid_destination: "Virheellinen m\xE4\xE4r\xE4np\xE4\xE4n paikka (destination). Sen on oltava same_line tai own_line.",
    invalid_notices: "Virheellinen tiedotteiden n\xE4ytt\xF6tapa (notices). Sen on oltava shown, button tai hidden.",
    invalid_rows: "Virheellinen rivim\xE4\xE4r\xE4 (rows). Sen on oltava kokonaisluku, v\xE4hint\xE4\xE4n {min}.",
    invalid_height: "Virheellinen korkeus (height). Sen on oltava luku pikselein\xE4, v\xE4hint\xE4\xE4n {min}.",
    stops: "Pys\xE4kit",
    no_entities: "Lis\xE4\xE4 pys\xE4kit kortin asetuksista",
    missing: "{n} pys\xE4kkianturia ei l\xF6ydy",
    missing_one: "Pys\xE4kkianturia ei l\xF6ydy",
    wrong: "{n} valituista antureista ei ole pys\xE4kkiantureita",
    wrong_one: "Valittu anturi ei ole pys\xE4kkianturi",
    unavailable: "L\xE4ht\xF6tiedot eiv\xE4t ole juuri nyt saatavilla",
    away: "{n} anturin tiedot eiv\xE4t ole juuri nyt saatavilla",
    away_one: "Yhden anturin tiedot eiv\xE4t ole juuri nyt saatavilla",
    no_departures: "Ei tulevia l\xE4ht\xF6j\xE4",
    now: "Nyt",
    show_clock_time: "N\xE4yt\xE4 kellonaika",
    show_relative_time: "N\xE4yt\xE4 suhteellinen aika",
    min: "min",
    cancelled: "Peruttu",
    track: "Raide",
    platform: "Laituri",
    gate: "Portti",
    berth: "Laituri",
    realtime: "Reaaliaikainen arvio",
    departures: "L\xE4htev\xE4t",
    arrivals: "Saapuvat",
    no_arrivals: "Ei saapuvia",
    area: "Alue",
    landed: "Maassa",
    arrived: "Saapunut",
    departing: "L\xE4htev\xE4",
    arriving: "Saapuva",
    status: "Tila",
    scheduled: "Aikataulu",
    estimated: "Arvio",
    on_time: "Aikataulussa",
    close: "Sulje",
    notices: "Tiedotteet",
    then: "sitten"
  },
  editor: {
    layout: "Asettelu",
    layout_helper: "T\xE4ysi n\xE4ytt\xE4\xE4 kunkin pys\xE4kin l\xE4hd\xF6t. Tiivis on rivi pys\xE4kki\xE4 kohden seuraavine l\xE4ht\xF6ineen. Rivi on yksi ainoa rivi, jossa on l\xE4hin l\xE4ht\xF6.",
    layout_full: "T\xE4ysi",
    layout_compact: "Tiivis",
    layout_line: "Rivi",
    title: "Otsikko",
    title_helper: "Tyhj\xE4ksi j\xE4tettyn\xE4 otsikkona n\xE4ytet\xE4\xE4n pys\xE4kin nimi, kun kortilla on vain yksi anturi, tai {title}, kun antureita on enemm\xE4n. Jos sis\xE4ll\xF6ksi asetetaan v\xE4lily\xF6nti, otsikko piilotetaan. Ilman otsikkoa ja kuvaketta koko otsikkorivi piilotetaan.",
    icon_mode: "Kuvake",
    icon_mode_auto: "Automaattinen",
    icon_mode_custom: "Oma",
    icon: "Oma kuvake",
    icon_helper: "Tyhj\xE4ksi j\xE4tettyn\xE4 kuvaketta ei n\xE4ytet\xE4",
    entities: "Pys\xE4kit",
    entities_helper: "Pys\xE4kkianturit, kukin omana osionaan tai kaikki yhten\xE4 listana. Kadun molemmat puolet mahtuvat samaan korttiin.",
    entity: "Pys\xE4kkianturi",
    name: "Nimi",
    name_helper: "Korvaa pys\xE4kin oman nimen",
    subtitle: "Alaotsikko",
    subtitle_helper: "Esimerkiksi suunta, keskustaan p\xE4in. Ei k\xE4yt\xF6ss\xE4 yhten\xE4 listana.",
    departures: "N\xE4ytett\xE4vi\xE4 l\xE4ht\xF6j\xE4",
    departures_helper: "Pys\xE4kki\xE4 kohden, tai yhteens\xE4, kun pys\xE4kit ovat yhten\xE4 listana. Saapuvissa n\xE4ytet\xE4\xE4n enint\xE4\xE4n kaksi viimeksi saapunutta tai peruttua.",
    show_cancelled: "N\xE4yt\xE4 perutut l\xE4hd\xF6t",
    default_time_display: "Oletusaikan\xE4ytt\xF6",
    default_time_display_helper: "Valitse, miss\xE4 muodossa l\xE4ht\xF6ajat n\xE4ytet\xE4\xE4n aluksi. Napauta l\xE4ht\xF6aikaa vaihtaaksesi vuoron kellonajan ja suhteellisen ajan v\xE4lill\xE4. P\xE4\xE4asiallinen l\xE4ht\xF6laskenta noudattaa t\xE4t\xE4 asetusta; tarkat ajat n\xE4kyv\xE4t aina ponnahdusikkunassa.",
    default_time_display_clock: "Kellonaika",
    default_time_display_relative: "Suhteellinen aika",
    notices: "Tiedotteet",
    notices_helper: "Rataty\xF6t ja muut koko pys\xE4kki\xE4 koskevat tiedotteet",
    notices_shown: "Kokonaan pys\xE4kin nimen alla",
    notices_button: "Painikkeen takana pys\xE4kin nimen vieress\xE4",
    notices_hidden: "Piilotettu",
    destination: "M\xE4\xE4r\xE4np\xE4\xE4",
    destination_helper: "Omalla rivill\xE4\xE4n pitk\xE4tkin nimet mahtuvat kapeaan korttiin",
    destination_same_line: "Samalla rivill\xE4",
    destination_own_line: "Omalla rivill\xE4\xE4n",
    combine: "N\xE4yt\xE4 yhten\xE4 listana",
    combine_helper: "Kaikkien pys\xE4kkien l\xE4hd\xF6t ja saapumiset yhdess\xE4 listassa aikaj\xE4rjestyksess\xE4"
  }
};

// src/localize/localize.ts
var FILES = { "./languages/en.json": en_default, "./languages/fi.json": fi_default };
var LANGUAGES = Object.fromEntries(
  Object.entries(FILES).map(([path, table]) => [path.replace(/^.*\/|\.json$/g, "").toLowerCase(), table])
);
var LANGUAGE_CODES = Object.keys(LANGUAGES).sort();
function translate(language, key) {
  for (const code of languageCodes(language)) {
    const text = read(LANGUAGES[code], key);
    if (text !== void 0) {
      return text;
    }
  }
  return read(LANGUAGES.en, key) ?? key;
}
function languageCodes(language) {
  const tag = (language ?? "en").trim().toLowerCase().replace(/_/g, "-");
  const base = tag.split("-")[0];
  return tag === base ? [base] : [tag, base];
}
function read(table, key) {
  let value = table;
  for (const part of key.split(".")) {
    if (value === null || typeof value !== "object") {
      return void 0;
    }
    value = value[part];
  }
  return typeof value === "string" ? value : void 0;
}
function browserLanguage() {
  return document.documentElement.lang || navigator.language || "en";
}

// src/types.ts
var ICON_MODES = ["auto", "custom"];
function iconModeOf(config) {
  return config.icon_mode ?? (config.icon ? "custom" : "auto");
}
var LAYOUTS = ["full", "compact", "line"];
var DESTINATIONS = ["same_line", "own_line"];
var NOTICE_MODES = ["shown", "button", "hidden"];
var DEFAULT_TIME_DISPLAYS = ["clock", "relative"];

// src/editor.ts
var DEFAULTS = {
  layout: "full",
  icon_mode: ICON_MODES[0],
  departures: DEFAULT_DEPARTURES,
  show_cancelled: true,
  default_time_display: "clock",
  notices: "shown",
  destination: "same_line",
  combine: false
};
var FULL_ONLY = ["departures", "destination", "show_cancelled", "notices"];
function stopsSchema(hass, text, layout, customIcon) {
  return [
    layoutField(LAYOUTS, text),
    ...layout === "line" ? [] : [{ name: "title", selector: { text: {} } }],
    dropdown("icon_mode", ICON_MODES, text),
    ...customIcon ? [{ name: "icon", selector: { icon: {} } }] : [],
    {
      name: "entities",
      required: true,
      selector: {
        object: {
          multiple: true,
          label_field: "entity",
          description_field: "subtitle",
          fields: {
            entity: {
              label: text("editor.entity"),
              required: true,
              selector: { entity: { include_entities: departuresSensors(hass) } }
            },
            name: { label: text("editor.name"), description: text("editor.name_helper"), selector: { text: {} } },
            subtitle: { label: text("editor.subtitle"), description: text("editor.subtitle_helper"), selector: { text: {} } }
          }
        }
      }
    }
  ];
}
function optionsSchema(text, layout) {
  const schema = [
    { name: "departures", selector: { number: { min: 1, max: 20, step: 1, mode: "box" } } },
    dropdown("destination", DESTINATIONS, text),
    { name: "show_cancelled", selector: { boolean: {} } },
    dropdown("default_time_display", DEFAULT_TIME_DISPLAYS, text),
    dropdown("notices", NOTICE_MODES, text),
    { name: "combine", selector: { boolean: {} } }
  ];
  return layout === "full" ? schema : schema.filter((entry) => !FULL_ONLY.includes(entry.name));
}
function formData(config) {
  const set = Object.fromEntries(Object.entries(config).filter(([, value]) => value != null));
  const entities = typeof config.entities === "string" ? [config.entities] : config.entities;
  return { ...DEFAULTS, ...set, icon_mode: iconModeOf(config), entities: sectionsOf(entities) };
}
function compactSections(sections) {
  return sectionsOf(sections).map((section) => {
    const entry = { entity: section.entity };
    if (section.name) {
      entry.name = section.name;
    }
    if (section.subtitle) {
      entry.subtitle = section.subtitle;
    }
    return entry.name || entry.subtitle ? entry : entry.entity;
  });
}
function configFromForm(value) {
  const config = { ...value };
  config.entities = compactSections(config.entities ?? []);
  if (config.icon_mode === ICON_MODES[0]) {
    delete config.icon;
  }
  for (const key of ["title", "icon"]) {
    if (!config[key]) {
      delete config[key];
    }
  }
  for (const [key, defaultValue] of Object.entries(DEFAULTS)) {
    if (config[key] === defaultValue || config[key] === void 0 || config[key] === null || config[key] === "") {
      delete config[key];
    }
  }
  return config;
}
var DeparturesCardEditor = class extends i4 {
  constructor() {
    super(...arguments);
    this.config = { type: "custom:departures-card", entities: [] };
  }
  setConfig(config) {
    this.config = { ...config };
  }
  render() {
    if (!this.hass) {
      return A;
    }
    const data = formData(this.config);
    return b2`
            <ha-form
                .hass=${this.hass}
                .data=${data}
                .schema=${stopsSchema(this.hass, (key) => this.text(key), data.layout, data.icon_mode === "custom")}
                .computeLabel=${(entry) => this.text(`editor.${entry.name}`)}
                .computeHelper=${(entry) => ["title", "icon", "layout"].includes(entry.name) ? this.helper(entry.name) : void 0}
                @value-changed=${this.valueChanged}
            ></ha-form>
            <p class="editor-helper">${this.text("editor.entities_helper")}</p>
            <ha-form
                .hass=${this.hass}
                .data=${data}
                .schema=${optionsSchema((key) => this.text(key), data.layout)}
                .computeLabel=${(entry) => this.text(`editor.${entry.name}`)}
                .computeHelper=${(entry) => this.helper(entry.name)}
                @value-changed=${this.valueChanged}
            ></ha-form>
        `;
  }
  static get styles() {
    return [editorHelperStyle];
  }
  valueChanged(event) {
    const config = configFromForm(event.detail.value);
    this.dispatchEvent(new CustomEvent("config-changed", { detail: { config }, bubbles: true, composed: true }));
  }
  text(key) {
    return translate(this.language(), key);
  }
  helper(name) {
    return helperOf((key) => this.text(key), name, this.text("common.stops"));
  }
  language() {
    return this.hass?.locale?.language ?? this.hass?.language ?? browserLanguage();
  }
};
__decorateClass([
  n4({ attribute: false })
], DeparturesCardEditor.prototype, "hass", 2);
__decorateClass([
  r5()
], DeparturesCardEditor.prototype, "config", 2);
DeparturesCardEditor = __decorateClass([
  t3("departures-card-editor")
], DeparturesCardEditor);

// src/fade.ts
var fadeStyles = i`
    .fades {
        --fade-length: min(24px, 25%);
        scroll-padding-block: calc(var(--fade-top-offset, 0px) + var(--fade-length, 24px)) var(--fade-length, 24px);
    }

    .fade-top {
        mask-image:
            linear-gradient(
                to bottom,
                #000 var(--fade-top-offset, 0px),
                transparent var(--fade-top-offset, 0px),
                #000 calc(var(--fade-top-offset, 0px) + var(--fade-length, 24px))
            ),
            linear-gradient(#000, #000);
    }

    .fade-bottom {
        mask-image: linear-gradient(to top, transparent, #000 var(--fade-length, 24px)), linear-gradient(#000, #000);
    }

    .fade-top.fade-bottom {
        mask-image:
            linear-gradient(
                to bottom,
                #000 var(--fade-top-offset, 0px),
                transparent var(--fade-top-offset, 0px),
                #000 calc(var(--fade-top-offset, 0px) + var(--fade-length, 24px)),
                #000 calc(100% - var(--fade-length, 24px)),
                transparent
            ),
            linear-gradient(#000, #000);
    }

    /*
     * The fade stops short of the part's own scrollbar, which a second layer keeps whole. --look-bar is what the bar
     * takes, from look.ts, and nothing in a card without it.
     */
    .fade-top,
    .fade-bottom {
        mask-size:
            calc(100% - var(--look-bar, 0px)) 100%,
            var(--look-bar, 0px) 100%;
        mask-position:
            0 0,
            100% 0;
        mask-repeat: no-repeat;
    }

    /* Over the card's own scrollbar style, whatever its selector. */
    .scroll-hidden {
        scrollbar-width: none !important;
    }

    .scroll-hidden::-webkit-scrollbar {
        display: none;
    }
`;
function markFade(part) {
  const hidden = part.scrollHeight - part.clientHeight;
  part.classList.toggle("fade-top", hidden > 1 && part.scrollTop > 1);
  part.classList.toggle("fade-bottom", hidden > 1 && hidden - part.scrollTop > 1);
}
var onScroll = (event) => markFade(event.currentTarget);
var ScrollFade = class {
  constructor(host, parts, hidesBar = () => false) {
    this.host = host;
    this.parts = parts;
    this.hidesBar = hidesBar;
    /** Each followed part with the children whose size it watches. */
    this.followed = /* @__PURE__ */ new Map();
    this.resized = typeof ResizeObserver === "undefined" ? void 0 : new ResizeObserver((entries) => {
      for (const { target } of entries) {
        const part = this.followed.has(target) ? target : target.parentElement;
        if (part && this.followed.has(part)) {
          markFade(part);
        }
      }
    });
    host.addController(this);
  }
  hostConnected() {
    if (this.host.hasUpdated) {
      this.follow();
    }
  }
  hostUpdated() {
    if (this.host.isConnected) {
      this.follow();
    }
  }
  hostDisconnected() {
    for (const part of [...this.followed.keys()]) {
      this.forget(part);
    }
  }
  follow() {
    const hidesBar = this.hidesBar();
    const now = new Set(this.parts());
    for (const part of [...this.followed.keys()]) {
      if (!now.has(part)) {
        this.forget(part);
      }
    }
    for (const part of now) {
      if (!this.followed.has(part)) {
        part.addEventListener("scroll", onScroll, { passive: true });
        this.resized?.observe(part);
      }
      part.classList.add("fades");
      part.classList.toggle("scroll-hidden", hidesBar);
      const before = this.followed.get(part) ?? [];
      const children = [...part.children];
      before.filter((child) => !children.includes(child)).forEach((child) => this.resized?.unobserve(child));
      children.filter((child) => !before.includes(child)).forEach((child) => this.resized?.observe(child));
      this.followed.set(part, children);
      markFade(part);
    }
  }
  forget(part) {
    this.followed.get(part)?.forEach((child) => this.resized?.unobserve(child));
    this.followed.delete(part);
    part.removeEventListener("scroll", onScroll);
    this.resized?.unobserve(part);
    part.classList.remove("fades", "fade-top", "fade-bottom", "scroll-hidden");
  }
};

// src/list-size.ts
var ROW_PX = 56;
var ROW_GAP_PX = 8;
var DEFAULT_LIST_ROWS = 4;
var REMOVED_OPTIONS = ["height_mode", "max_height", "row_step", "scroll_indicator"];
function removedOptions(config) {
  return REMOVED_OPTIONS.filter((name) => name in config);
}
function rowsHeight(rows) {
  return rows * (ROW_PX + ROW_GAP_PX) - ROW_GAP_PX;
}
function rowsOf(height) {
  return Math.max(1, Math.ceil((height + ROW_GAP_PX) / (ROW_PX + ROW_GAP_PX)));
}
function validRows(config, minRows) {
  const rows = config.rows;
  return rows === void 0 || rows === null || Number.isInteger(rows) && rows >= minRows;
}
function validHeight(config, minRows) {
  const height = config.height;
  return height === void 0 || height === null || typeof height === "number" && height >= rowsHeight(minRows);
}
function layoutRows(config) {
  return config.grid_options ? config.grid_options.rows : config.layout_options?.grid_rows;
}
function wholeRows(height) {
  return rowsHeight(rowsOf(height));
}
function listHeight(config) {
  return (config.list_rows ?? DEFAULT_LIST_ROWS) * (ROW_PX + ROW_GAP_PX);
}
function ownHeight(config) {
  if (typeof config.rows === "number") {
    return rowsHeight(config.rows);
  }
  return typeof config.height === "number" ? config.height : void 0;
}
function gridRows(config) {
  const height = ownHeight(config);
  return height === void 0 ? void 0 : rowsOf(height);
}
function heightStyle(config, layout) {
  if (layout === "grid" && typeof layoutRows(config) === "number") {
    return "height: 100%";
  }
  const height = ownHeight(config);
  return height === void 0 ? "" : `height: ${height}px`;
}
function cardSize(config, rest = 2) {
  const set = layoutRows(config);
  const held = typeof set === "number" ? rowsHeight(set) : ownHeight(config);
  return Math.ceil((held ?? wholeRows(listHeight(config) + rest * (ROW_PX + ROW_GAP_PX))) / 50);
}
function filledHeights(rest, list, most) {
  const content = rest + Math.min(list, most);
  const card = wholeRows(content - 0.01);
  return list > most ? { card, list: most + card - content } : { card };
}

// src/layouts.ts
var MIN_COLUMNS = { full: 12, compact: 9, line: 6 };
var ROW_PX2 = 48;
var HEADER_PX = 32;
var HEADER_GAP_PX = 4;
var PADDING_PX = 16;
var BORDER_PX = 1;
var DIVIDER_PX = 1;
function compactRows(stops, titled) {
  const count = Math.max(1, stops);
  const need = 2 * BORDER_PX + 2 * PADDING_PX + (titled ? HEADER_PX + HEADER_GAP_PX : 0) + count * ROW_PX2 + (count - 1) * DIVIDER_PX;
  return Math.ceil((need + 8) / 64);
}
function rowsPx(rows) {
  return rows * 64 - 8;
}
function soonest(nexts) {
  let best = -1;
  nexts.forEach((next, index) => {
    if (next && (best < 0 || Date.parse(next.estimated) < Date.parse(nexts[best].estimated))) {
      best = index;
    }
  });
  return best;
}
var layoutStyles = /* @__PURE__ */ (() => i`
    /* compact: the header row, then a row a stop that fills its share of the card. */
    ha-card.compact {
        display: flex;
        flex-direction: column;
        box-sizing: border-box;
        overflow: hidden;
    }

    .compact .c-stops {
        flex: 1 1 auto;
        min-height: 0;
        display: flex;
        flex-direction: column;
    }

    .compact.titled .c-stops {
        margin-top: ${HEADER_GAP_PX}px;
    }

    .c-row {
        flex: 1 1 0;
        min-height: ${ROW_PX2}px;
        display: flex;
        align-items: center;
        gap: 12px;
        min-width: 0;
        position: relative;
        isolation: isolate;
        width: 100%;
        padding: 0;
        border: none;
        background: none;
        color: inherit;
        font: inherit;
        text-align: start;
        cursor: pointer;
    }

    .c-row + .c-row {
        border-top: ${DIVIDER_PX}px solid var(--divider-color);
    }

    .c-row::before {
        content: "";
        position: absolute;
        z-index: -1;
        inset: 2px -4px;
        border-radius: 8px;
    }

    @media (hover: hover) {
        .c-row:hover::before {
            background: color-mix(in srgb, var(--secondary-text-color) 12%, transparent);
        }
    }

    .c-row:focus-visible,
    .c-row:has(> .c-row-details:focus-visible, > .c-when .time-toggle:focus-visible) {
        outline: none;
    }

    .c-row:focus-visible::before,
    .c-row:has(> .c-row-details:focus-visible, > .c-when .time-toggle:focus-visible)::before {
        outline: 2px solid var(--primary-color);
    }

    .c-row-details {
        flex: 1 1 auto;
        min-width: 0;
        height: 100%;
        display: flex;
        align-items: center;
        gap: 12px;
        padding: 0;
        border: 0;
        border-radius: 0;
        background: none;
        color: inherit;
        font: inherit;
        text-align: start;
        cursor: pointer;
    }

    .c-what {
        flex: 1 1 auto;
        min-width: 0;
        display: flex;
        flex-direction: column;
    }

    .c-dest,
    .c-sub,
    .c-then {
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
    }

    .c-dest {
        font-size: 16px;
        line-height: 20px;
        font-weight: 600;
    }

    .c-sub,
    .c-then {
        font-size: 12px;
        line-height: 16px;
        min-height: 16px;
        color: var(--secondary-text-color);
    }

    .c-then-time {
        font-size: inherit;
        line-height: inherit;
        font-weight: var(--ha-font-weight-bold, 700);
    }

    .compact .time-toggle {
        min-width: 0;
    }

    .c-relative {
        font-weight: var(--ha-font-weight-bold, 700);
    }

    .c-when {
        flex: none;
        display: flex;
        flex-direction: column;
        align-items: flex-end;
    }

    .c-count {
        font-size: 24px;
        line-height: 28px;
        font-weight: var(--ha-font-weight-bold, 700);
        white-space: nowrap;
        font-variant-numeric: proportional-nums;
    }

    .c-msg {
        --mdc-icon-size: 20px;
        cursor: default;
        color: var(--secondary-text-color);
    }

    /* In the column of the other rows' badges. */
    .c-msg > ha-icon {
        flex: none;
        display: flex;
        justify-content: center;
        min-width: var(--badge-width, 0);
    }

    /* A sensor that can't be shown while others can. */
    .c-alert {
        --mdc-icon-size: 20px;
        flex: none;
        align-self: center;
        color: var(--secondary-text-color);
    }

    /* line: one row of a sections view, as package-tracker-card's. */
    ha-card.line {
        box-sizing: border-box;
        height: 56px;
        padding: 0;
        overflow: hidden;
    }

    /* The row is the shared look-line, drawn as a button, as a tap opens the departure. */
    .l-row {
        width: 100%;
        border: none;
        background: none;
        color: inherit;
        font: inherit;
        text-align: start;
        cursor: pointer;
        border-radius: inherit;
    }

    .l-row-details {
        flex: 0 1 auto;
        min-width: 0;
        display: flex;
        align-items: center;
        gap: 10px;
        margin: 0;
        padding: 0;
        border: 0;
        border-radius: 0;
        background: none;
        color: inherit;
        font: inherit;
        text-align: start;
        cursor: pointer;
    }

    @media (hover: hover) {
        .l-row:hover {
            background: color-mix(in srgb, var(--secondary-text-color) 12%, transparent);
        }
    }

    .l-row:focus-visible,
    .l-row:has(> .l-row-details:focus-visible, > .time-toggle:focus-visible) {
        outline: 2px solid var(--primary-color);
        outline-offset: -2px;
    }

    .l-row-details:focus-visible,
    .l-row .time-toggle:focus-visible {
        outline: none;
    }

    .l-msg {
        color: var(--secondary-text-color);
    }

    /* The countdown is what the line is for, so it is never cut. */
    .l-count {
        flex: none;
        margin-inline-start: -4px;
        font-size: 16px;
        line-height: 24px;
        font-weight: var(--ha-font-weight-bold, 700);
        white-space: nowrap;
    }
`)();

// src/look.ts
var lookHeader = /* @__PURE__ */ (() => i`
    .look-header {
        flex: none;
        display: flex;
        align-items: center;
        gap: 8px;
        height: 32px;
        min-width: 0;
    }

    .look-title {
        flex: 1 1 auto;
        min-width: 0;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
        font-size: 20px;
        line-height: 24px;
        font-weight: 400;
        color: var(--primary-text-color);
    }

    /* Flex boxes without a line height: an inline icon's line box sits it below the disc's centre. */
    .look-disc {
        flex: none;
        display: flex;
        align-items: center;
        justify-content: center;
        line-height: 0;
        width: 32px;
        height: 32px;
        border-radius: 50%;
        background: color-mix(in srgb, var(--look-state, var(--secondary-text-color)) 16%, transparent);
        color: var(--look-state, var(--state-icon-color, var(--secondary-text-color)));
        --mdc-icon-size: 20px;
    }

    .look-disc ha-icon {
        display: flex;
    }

    /* The title's 24 px line ends 4 px above the row's end, so this line starts 2 px under it. */
    .look-sub {
        flex: none;
        min-width: 0;
        margin-top: -2px;
        font-size: 12px;
        line-height: 16px;
        color: var(--secondary-text-color);
    }

    /* Indented to the title: the disc and the gap. */
    .look-header:has(.look-disc) + .look-sub {
        padding-inline-start: 40px;
    }
`)();
var lookScroll = /* @__PURE__ */ (() => i`
    .look-scroll {
        overflow-y: auto;
        scrollbar-gutter: stable;
        scrollbar-color: auto;
        --look-before-bar: max(4px, (var(--look-pad, 16px) - var(--look-bar, 0px)) / 2);
        margin-inline-end: calc(-1 * (var(--look-before-bar) + var(--look-bar, 0px)));
        padding-inline-end: var(--look-before-bar);
    }

    .look-scroll::-webkit-scrollbar {
        width: 4px;
    }

    .look-scroll::-webkit-scrollbar-thumb {
        border-radius: 999px;
        background: color-mix(in srgb, var(--secondary-text-color) 45%, transparent);
    }

    .look-scroll::-webkit-scrollbar-thumb:hover {
        background: var(--secondary-text-color);
    }

    /* While a fold slides, set by the card on an ancestor, the thumb would change size on every frame. */
    .look-sliding .look-scroll::-webkit-scrollbar-thumb {
        background: transparent;
    }

    @supports not selector(::-webkit-scrollbar) {
        .look-scroll {
            scrollbar-width: thin;
            scrollbar-color: color-mix(in srgb, var(--secondary-text-color) 45%, transparent) transparent;
        }
    }
`)();
function markBar(host, scroller) {
  host.style.setProperty("--look-bar", `${scroller ? scroller.offsetWidth - scroller.clientWidth : 0}px`);
}
var lookLine = /* @__PURE__ */ (() => i`
    .look-line {
        display: flex;
        flex-direction: row;
        align-items: center;
        gap: 10px;
        box-sizing: border-box;
        height: 56px;
        padding: 12px;
    }

    /* A line inside a card of 56 px, rather than the card itself, has what the card's border leaves, or it runs past the
       card's inside and its content sits below the middle. A panel view and some themes set the border's width to a 0
       without a unit, which makes the sum invalid, so the least height fills the card where a line has no disc. */
    .look-line.look-line-inset {
        height: calc(56px - 2 * var(--ha-card-border-width, 1px));
        min-height: min(56px, 100%);
    }

    .look-line-main {
        flex: 0 1 auto;
        min-width: 0;
        font-size: 16px;
        line-height: 24px;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
    }

    /* Its basis is 0, so the main text has the first claim on the room. The words and the icons lie in one cell, the
       hidden one keeping its width, so each can be measured whichever is shown. */
    .look-line-rest {
        flex: 1 1 0;
        min-width: 0;
        display: grid;
        justify-items: end;
        font-size: 13px;
        line-height: 20px;
        color: var(--secondary-text-color);
    }

    .look-rest-long,
    .look-rest-short {
        grid-area: 1 / 1;
        max-width: 100%;
        min-width: 0;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
    }

    .look-rest-short {
        display: flex;
        align-items: center;
        gap: 10px;
        visibility: hidden;
    }

    .look-fit-icons .look-rest-long,
    .look-fit-none .look-rest-long {
        visibility: hidden;
    }

    .look-fit-icons .look-rest-short {
        visibility: visible;
    }

    .look-rest-item {
        display: inline-flex;
        align-items: center;
        gap: 3px;
        --mdc-icon-size: 16px;
    }

    .look-rest-item ha-icon {
        display: flex;
    }

    /* A part that is only an icon, in the words before the rest. */
    .look-rest-icon {
        display: inline-flex;
        vertical-align: -3px;
        margin-inline-end: 6px;
        --mdc-icon-size: 16px;
    }

    .look-rest-short .look-rest-icon {
        margin-inline-end: 0;
    }

    /* Hidden but still laid out, out of the flow at the row's end, so measureLine() can read the room it needs. */
    .look-line-iconic .look-line-label {
        position: absolute;
        inset-inline-end: 0;
        visibility: hidden;
        white-space: nowrap;
        pointer-events: none;
    }
`)();
function lineRest(parts, fit) {
  const icon = (part) => {
    const title = part.title ?? part.long ?? "";
    return b2`<ha-icon
            class="look-rest-icon ${part.tone ?? ""}"
            icon=${part.icon ?? ""}
            title=${title}
            aria-label=${title}
        ></ha-icon>`;
  };
  const worded = parts.filter((part) => part.long);
  return b2`<span class="look-line-rest">
        <span class="look-rest-long" aria-hidden=${fit.rest === "words" ? "false" : "true"}
            >${parts.filter((part) => !part.long && part.icon).map(icon)}${worded.map(
    (part, index) => b2`${index ? " \xB7 " : ""}<span class=${part.tone ?? ""} title=${part.title ?? A}>${part.long}</span>`
  )}</span
        >
        <span class="look-rest-short" aria-hidden=${fit.rest === "icons" ? "false" : "true"}>
            ${parts.filter((part) => part.icon && !part.minor).map(
    (part) => part.long || part.short !== void 0 ? b2`<span
                              class="look-rest-item ${part.tone ?? ""}"
                              title=${part.title ?? part.long ?? ""}
                              aria-label=${part.title ?? part.long ?? ""}
                              ><ha-icon icon=${part.icon}></ha-icon>${part.short ?? A}</span
                          >` : icon(part)
  )}
        </span>
    </span>`;
}
var SLACK_PX = 0.01;
var LABEL_ROOM_PX = 24;
function measureLine(root, drawn) {
  const cut = (part) => !!part && part.scrollWidth > part.clientWidth + SLACK_PX;
  const empty = (part) => !part || !part.textContent?.trim() && !part.childElementCount;
  const main = root.querySelector(".look-line-main");
  const text = root.querySelector(".look-line-label");
  let label = true;
  if (text && main) {
    if (drawn.label) {
      label = !cut(main);
    } else {
      const free = root.querySelector(".look-line-rest")?.clientWidth ?? 0;
      label = !cut(main) && free >= text.offsetWidth + LABEL_ROOM_PX;
    }
  }
  const long = root.querySelector(".look-rest-long");
  const short = root.querySelector(".look-rest-short");
  const rest = empty(long) || !cut(long) ? "words" : !empty(short) && !cut(short) ? "icons" : "none";
  return { rest, label };
}
var PROBLEM_ICONS = {
  /** Nothing has been chosen in the card's settings yet. */
  setup: "mdi:cog-outline",
  /** What is chosen doesn't exist, or the card can't draw it. */
  missing: "mdi:help-circle-outline",
  /** It exists, but has no data right now. */
  unavailable: "mdi:cloud-off-outline"
};
var IDS_GAP_PX = 6;
var IDS_EDGE_PX = 8;
var lookMessage = /* @__PURE__ */ (() => i`
    .look-message {
        flex: none;
        display: flex;
        align-items: center;
        gap: 8px;
        min-width: 0;
        font-size: 13px;
        line-height: 18px;
        color: var(--secondary-text-color);
        --mdc-icon-size: 20px;
    }

    .look-message > ha-icon {
        flex: none;
        display: flex;
    }

    .look-message-text {
        min-width: 0;
        overflow-wrap: anywhere;
    }

    .look-header + .look-message:not(.look-middle) {
        margin-top: 8px;
    }

    .look-message.look-middle {
        flex: 1 1 auto;
        box-sizing: border-box;
        justify-content: center;
        text-align: center;
    }

    .look-message.look-middle:not(.look-beside) {
        flex-direction: column;
        gap: 6px;
        --mdc-icon-size: 24px;
    }

    .look-plot > .look-message.look-middle {
        position: absolute;
        inset: 0;
        padding: 0 12px;
    }

    /* Beside its icon the text has one line, and the button after it stays whole. */
    .look-message.look-beside .look-message-text {
        display: flex;
        align-items: center;
        gap: 4px;
    }

    .look-message.look-beside .look-message-words {
        min-width: 0;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
    }

    /* A 24 px target that leaves the line 18 px high. */
    .look-ids-button {
        flex: none;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        box-sizing: border-box;
        width: 24px;
        height: 24px;
        margin: -3px 0;
        padding: 0;
        border: 0;
        border-radius: 50%;
        vertical-align: middle;
        line-height: 0;
        background: none;
        color: inherit;
        cursor: pointer;
        --mdc-icon-size: 16px;
    }

    .look-ids-button ha-icon {
        display: flex;
    }

    .look-ids-button.look-pinned {
        background: color-mix(in srgb, var(--secondary-text-color) 16%, transparent);
    }

    .look-ids-button:focus-visible {
        outline: 2px solid var(--primary-color);
    }

    @media (hover: hover) {
        .look-ids-button:hover {
            background: color-mix(in srgb, var(--secondary-text-color) 16%, transparent);
        }
    }

    /* The tooltip's box, in the top layer, where no card clips it. */
    .look-ids {
        position: fixed;
        inset: auto;
        margin: 0;
        box-sizing: border-box;
        max-width: calc(100vw - 16px);
        padding: 6px 8px;
        border-radius: 8px;
        border: 1px solid var(--divider-color, rgba(127, 127, 127, 0.25));
        background: var(--card-background-color, #fff);
        box-shadow: 0 2px 8px rgba(0, 0, 0, 0.3);
        color: var(--primary-text-color);
        font-size: 11px;
        line-height: 15px;
        text-align: start;
        overflow-wrap: anywhere;
        user-select: text;
    }
`)();
var shownIds;
function hideIds() {
  shownIds?.togglePopover(false);
}
function showIds(button) {
  const popup = button.nextElementSibling;
  popup.togglePopover(true);
  const at = button.getBoundingClientRect();
  const { offsetWidth: width, offsetHeight: height } = popup;
  const left = Math.min(at.left + at.width / 2 - width / 2, window.innerWidth - width - IDS_EDGE_PX);
  const above = at.top - IDS_GAP_PX - height;
  popup.style.left = `${Math.max(left, IDS_EDGE_PX)}px`;
  popup.style.top = `${above >= IDS_EDGE_PX ? above : at.bottom + IDS_GAP_PX}px`;
  shownIds = popup;
  window.addEventListener("scroll", hideIds, true);
}
function enterIds(event) {
  const button = event.currentTarget;
  button.popoverTargetElement = button.nextElementSibling;
  if (event.pointerType === "mouse" && !button.classList.contains("look-pinned")) showIds(button);
}
function leaveIds(event) {
  const button = event.currentTarget;
  if (event.pointerType === "mouse" && !button.classList.contains("look-pinned")) {
    button.nextElementSibling.togglePopover(false);
  }
}
function pinIds(event) {
  event.preventDefault();
  event.stopPropagation();
  const button = event.currentTarget;
  if (button.classList.toggle("look-pinned")) showIds(button);
  else button.nextElementSibling.togglePopover(false);
}
function closingIds(event) {
  if (event.newState !== "closed") return;
  const popup = event.currentTarget;
  popup.previousElementSibling?.classList.remove("look-pinned");
  if (shownIds === popup) {
    shownIds = void 0;
    window.removeEventListener("scroll", hideIds, true);
  }
}
function idsInfo(ids) {
  return b2`<button
            class="look-ids-button"
            type="button"
            aria-label=${ids.join(", ")}
            @pointerenter=${enterIds}
            @pointerleave=${leaveIds}
            @click=${pinIds}
        >
            <ha-icon icon="mdi:information-outline"></ha-icon>
        </button>
        <div class="look-ids" popover="auto" @beforetoggle=${closingIds} @click=${(event) => event.stopPropagation()}>
            ${ids.map((id) => b2`<div>${id}</div>`)}
        </div>`;
}
function message(classes, icon, text, ids) {
  return b2`<div class="look-message ${classes}">
        <ha-icon icon=${icon}></ha-icon>
        <div class="look-message-text">
            <span class="look-message-words" title=${classes.includes("look-beside") ? text : A}>${text}</span>
            ${ids.length ? idsInfo(ids) : A}
        </div>
    </div>`;
}
function problem(kind, text, { ids = [], beside = false } = {}) {
  return message(beside ? "look-middle look-beside" : "look-middle", PROBLEM_ICONS[kind], text, ids);
}
function nothingToShow(icon, text, { middle = false, beside = false } = {}) {
  return message(`${middle ? "look-middle" : ""} ${middle && beside ? "look-beside" : ""}`.trim(), icon, text, []);
}

// src/departures-card.ts
var MIN_ROWS = 2;
var NARROW_PX = 400;
var SLACK_PX2 = 0.01;
var px = (value) => parseFloat(value) || 0;
function hasPopovers() {
  return "showPopover" in HTMLElement.prototype;
}
function shownPlatform(departure) {
  return departure.cancelled ? void 0 : departure.platform || void 0;
}
var DOORS = { departing: "mdi:arrow-up-circle-outline", arriving: "mdi:arrow-down-circle-outline" };
var DIRECTION_ICONS = {
  plane: { departing: "mdi:airplane-takeoff", arriving: "mdi:airplane-landing" },
  train: DOORS
};
var OWN_REMOVED_OPTIONS = ["full_texts", "show_notices"];
var NOTHING_ICON = "mdi:timetable";
var REASONS = ["missing", "wrong", "unavailable"];
var REASON_ICONS = {
  missing: "mdi:help-circle-outline",
  wrong: "mdi:help-circle-outline",
  unavailable: "mdi:cloud-off-outline"
};
console.info(
  `%c  DEPARTURES-CARD 
%c  ${CARD_VERSION}    `,
  "color: orange; font-weight: bold; background: black",
  "color: white; font-weight: bold; background: dimgray"
);
var registry = window;
registry.customCards = registry.customCards ?? [];
registry.customCards.push({
  type: "departures-card",
  name: translate(browserLanguage(), "common.name"),
  description: translate(browserLanguage(), "common.description"),
  documentationURL: "https://github.com/jesmak/departures-card",
  preview: true
});
var DeparturesCard = class extends i4 {
  constructor() {
    super();
    this.narrow = false;
    this.lineFit = { rest: "words", label: true };
    this.subBelow = false;
    this.toggledTimes = /* @__PURE__ */ new Set();
    /** The departures drawn, by their keys, for the popup. */
    this.shown = /* @__PURE__ */ new Map();
    /** The stops' notices behind their buttons, by their popups' keys. */
    this.noticeSets = /* @__PURE__ */ new Map();
    this.hideDetails = () => this.renderRoot.querySelector(".details")?.hidePopover();
    // A new width may fit compact's subtitle in the header again, so it goes back there to be measured.
    this.resizes = new ResizeObserver(() => {
      this.subBelow = false;
      this.measureSoon();
    });
    /**
     * A click outside closes the popup before the click itself arrives. One on the popup's own line would open it
     * again, so that line is remembered until the click is over.
     */
    this.detailsToggled = (event) => {
      if (event.newState !== "closed") {
        return;
      }
      window.removeEventListener("scroll", this.hideDetails, true);
      this.dismissed = this.open;
      this.open = void 0;
      setTimeout(() => this.dismissed = void 0);
    };
    new ScrollFade(
      this,
      () => this.renderRoot.querySelectorAll(".look-scroll"),
      () => this.config?.hide_scrollbar === true
    );
  }
  static getConfigElement() {
    return document.createElement("departures-card-editor");
  }
  /** Offers the first departures sensor there is when the card is added from the picker. */
  static getStubConfig(hass) {
    return { entities: hass ? departuresSensors(hass).slice(0, 1) : [] };
  }
  setConfig(config) {
    const entities = typeof config?.entities === "string" ? [config.entities] : config?.entities;
    if (!config || !Array.isArray(entities) || entities.length > 0 && sectionsOf(entities).length === 0) {
      throw new Error(translate(browserLanguage(), "common.invalid_configuration"));
    }
    if (config.title != null && typeof config.title !== "string") {
      throw new Error(translate(browserLanguage(), "common.invalid_title"));
    }
    if (config.icon != null && typeof config.icon !== "string") {
      throw new Error(translate(browserLanguage(), "common.invalid_icon"));
    }
    if (config.icon_mode != null && !ICON_MODES.includes(config.icon_mode)) {
      throw new Error(translate(browserLanguage(), "common.invalid_icon_mode"));
    }
    if (config.default_time_display != null && !DEFAULT_TIME_DISPLAYS.includes(config.default_time_display)) {
      throw new Error(translate(browserLanguage(), "common.invalid_time_display"));
    }
    if (config.departures != null && !(Number.isInteger(config.departures) && config.departures >= 1)) {
      throw new Error(translate(browserLanguage(), "common.invalid_departures"));
    }
    const removed = [...removedOptions(config), ...OWN_REMOVED_OPTIONS.filter((name) => name in config)];
    if (removed.length > 0) {
      throw new Error(translate(browserLanguage(), "common.removed_options").replace("{options}", removed.join(", ")));
    }
    if (config.layout != null && !LAYOUTS.includes(config.layout)) {
      throw new Error(translate(browserLanguage(), "common.invalid_layout"));
    }
    if (config.destination != null && !DESTINATIONS.includes(config.destination)) {
      throw new Error(translate(browserLanguage(), "common.invalid_destination"));
    }
    if (config.notices != null && !NOTICE_MODES.includes(config.notices)) {
      throw new Error(translate(browserLanguage(), "common.invalid_notices"));
    }
    const full = (config.layout ?? "full") === "full";
    if (full && !validRows(config, MIN_ROWS)) {
      throw new Error(translate(browserLanguage(), "common.invalid_rows").replace("{min}", String(MIN_ROWS)));
    }
    if (full && !validHeight(config, MIN_ROWS)) {
      throw new Error(translate(browserLanguage(), "common.invalid_height").replace("{min}", String(rowsHeight(MIN_ROWS))));
    }
    this.toggledTimes = /* @__PURE__ */ new Set();
    this.config = { ...config, entities };
  }
  /** One list only from two different sensors or more: one sensor given twice has nothing to merge. */
  get combines() {
    return !!this.config?.combine && new Set(sectionsOf(this.config.entities).map((section) => section.entity)).size > 1;
  }
  /** Two stops or more, each in a panel of its own. */
  get panels() {
    return !this.combines && sectionsOf(this.config?.entities).length > 1;
  }
  /** Behind a button only where a popup can show them, as without the Popover API the button could open nothing. */
  get noticeMode() {
    const mode = this.config?.notices ?? "shown";
    return mode === "button" && !hasPopovers() ? "shown" : mode;
  }
  /**
   * In a masonry view's units of 50 px. Held, the height it is held to; otherwise the title, and each stop's heading,
   * next departure and later rows, with what a panel adds.
   */
  getCardSize() {
    if (!this.config) {
      return 1;
    }
    const layout = this.layoutOf();
    if (layout !== "full") {
      return Math.ceil((layout === "line" ? 56 : rowsPx(this.compactRowsOf())) / 50);
    }
    if (heightStyle(this.config, this.layout) !== "") {
      return cardSize(this.config);
    }
    const rows = this.config.departures ?? DEFAULT_DEPARTURES;
    const stops = this.combines ? 1 : Math.max(1, sectionsOf(this.config.entities).length);
    const two = this.config.destination === "own_line";
    const stop = 30 + (two ? 68 : 44) + (rows > 1 ? 10 + (two ? 48 : 32) * (rows - 1) : 0) + (this.panels ? 18 : 0);
    return Math.ceil((32 + 40 + stops * stop) / 50);
  }
  /**
   * In a sections view `full` takes a whole section and is never narrower: a departure keeps to one line, and narrower
   * than a section a flight's number, delay and gate leave its destination no room. With no rows or height of its own
   * it follows its content, which the layout tab calls automatic. Compact and line have fixed rows and narrower minimums.
   */
  getGridOptions() {
    const layout = this.layoutOf();
    if (layout !== "full") {
      const fixed = layout === "line" ? 1 : this.compactRowsOf();
      return { columns: 12, min_columns: MIN_COLUMNS[layout], rows: fixed, min_rows: fixed, max_rows: fixed };
    }
    const rows = gridRows(this.config ?? {});
    return { columns: 12, min_columns: MIN_COLUMNS.full, min_rows: MIN_ROWS, ...rows === void 0 ? {} : { rows } };
  }
  /** The countdowns run on between the sensor's updates, so the card redraws itself while it is on the page. */
  connectedCallback() {
    super.connectedCallback();
    this.requestUpdate();
    this.ticker = setInterval(() => this.requestUpdate(), TICK_MS);
  }
  disconnectedCallback() {
    super.disconnectedCallback();
    clearInterval(this.ticker);
    this.resizes.disconnect();
    cancelAnimationFrame(this.frame ?? 0);
    window.removeEventListener("scroll", this.hideDetails, true);
    this.open = void 0;
    this.dismissed = void 0;
  }
  updated() {
    if (!this.isConnected) {
      return;
    }
    const card = this.renderRoot.querySelector("ha-card");
    if (card) {
      this.resizes.observe(card);
    }
    this.measureSoon();
    if (this.open && !this.shown.has(this.open) && !this.noticeSets.has(this.open)) {
      this.hideDetails();
    }
  }
  /**
   * Measured after every render and every change in the card's size, on the next frame and once however often it is
   * asked. ha-card draws the slot the content sits in only after this card's update, and until then nothing in it has
   * a size. A hidden card measures nothing, and measures again when it is shown, as its size changes.
   */
  measureSoon() {
    cancelAnimationFrame(this.frame ?? 0);
    this.frame = requestAnimationFrame(() => {
      markBar(this, this.renderRoot.querySelector(".look-scroll"));
      const width = this.renderRoot.querySelector("ha-card")?.offsetWidth ?? 0;
      if (width > 0 && width < NARROW_PX !== this.narrow) {
        this.narrow = !this.narrow;
        return;
      }
      if (this.fitLine() || this.fitHeader()) {
        return;
      }
      this.alignBadges();
      this.alignEnds();
      this.fillRows();
    });
  }
  /**
   * Following its content in a sections view, the card ends on a whole row, so the cards under it stay on the rows. The
   * room that leaves is under the stops. Held, by rows or a height, it is that tall and its stops scroll.
   */
  fillRows() {
    const card = this.renderRoot.querySelector("ha-card");
    const stops = card?.querySelector(":scope > .stops");
    if (!card) {
      return;
    }
    if (this.layout !== "grid" || heightStyle(this.config ?? {}, this.layout) !== "" || this.layoutOf() !== "full") {
      card.style.minHeight = "";
      return;
    }
    if (!stops) {
      card.style.minHeight = "";
      card.style.minHeight = `${wholeRows(card.getBoundingClientRect().height - SLACK_PX2)}px`;
      return;
    }
    const box = card.getBoundingClientRect();
    const style = getComputedStyle(card);
    const listBox = stops.getBoundingClientRect();
    const tall = stops.scrollHeight > stops.clientHeight ? stops.scrollHeight : listBox.height;
    const rest = listBox.top - box.top + px(style.paddingBottom) + px(style.borderBottomWidth) - SLACK_PX2;
    card.style.minHeight = `${filledHeights(rest, tall, Infinity).card}px`;
  }
  /**
   * A stop's later departures get times and badges as wide as its widest, so their lines and destinations line up:
   * a time with its day in front is wider than one without, and line names such as AY907 and SK9709 differ in width.
   * Measured afresh each time, so the columns can also get narrower.
   */
  alignBadges() {
    for (const rows of this.renderRoot.querySelectorAll(".rows, .c-stops")) {
      for (const [part, property] of [
        [".time, .time-toggle", "--time-width"],
        [".badge", "--badge-width"]
      ]) {
        rows.style.removeProperty(property);
        const widths = [...rows.querySelectorAll(part)].map((each) => parseFloat(getComputedStyle(each).width) || 0);
        const widest = Math.ceil(Math.max(0, ...widths));
        if (widest > 0) {
          rows.style.setProperty(property, `${widest}px`);
        }
      }
    }
  }
  /**
   * The next departure's countdown and the rows' last column, each pulled out past its box by the room the font leaves
   * after its last character, so its last stroke ends at the card's edge. At 32 px a 1 leaves 3 px, which shows
   * against the edge, and no CSS trims text from the side.
   */
  alignEnds() {
    const context = document.createElement("canvas").getContext("2d");
    for (const end of this.renderRoot.querySelectorAll(".next .countdown, .row .end, .c-count")) {
      end.style.removeProperty("margin-inline-end");
      const walker = document.createTreeWalker(end, NodeFilter.SHOW_TEXT);
      let last;
      for (let node = walker.nextNode(); node; node = walker.nextNode()) {
        if (node.textContent?.trim()) {
          last = node;
        }
      }
      const text = last?.textContent?.trimEnd() ?? "";
      if (!context || !last?.parentElement || !text) {
        continue;
      }
      const range = document.createRange();
      range.setStart(last, text.length - 1);
      range.setEnd(last, text.length);
      const style = getComputedStyle(last.parentElement);
      context.font = `${style.fontWeight} ${style.fontSize} ${style.fontFamily}`;
      const room = range.getBoundingClientRect().width - context.measureText(text.slice(-1)).actualBoundingBoxRight;
      if (room > 0) {
        end.style.marginInlineEnd = `${-room}px`;
      }
    }
  }
  shouldUpdate(changed) {
    const previous = changed.get("hass");
    if (changed.size > 1 || !this.config || !changed.has("hass") || !previous) {
      return true;
    }
    return previous.locale !== this.hass?.locale || previous.language !== this.hass?.language || sectionsOf(this.config.entities).some(({ entity }) => previous.states[entity] !== this.hass?.states[entity]);
  }
  /**
   * The title the card shows: its own, nothing for one of spaces, and when left empty the stop's name for one stop or
   * one list, which then has no heading of its own, or a word for stops, as for one whose sensor isn't there to name it.
   */
  titleOf(stops) {
    const title = this.config?.title;
    if (typeof title === "string" && title !== "") {
      return title.trim() ? { title } : {};
    }
    if (title === "") {
      return {};
    }
    return stops.length === 1 && stops[0].name ? { stop: stops[0] } : { title: this.text("common.stops") };
  }
  render() {
    if (!this.hass || !this.config) {
      return A;
    }
    const sections = sectionsOf(this.config.entities);
    this.shown.clear();
    this.noticeSets.clear();
    const stops = sections.length === 0 ? [] : this.combines ? [this.combined(sections)] : sections.map((section) => this.section(section));
    const { title, stop } = this.titleOf(stops);
    const layout = this.layoutOf();
    const trouble = this.wholeTrouble(stops, layout === "line");
    if (layout === "line") {
      return b2`${trouble ? b2`<ha-card class="line look-line">${trouble}</ha-card>` : this.renderLine(stops)}${this.details()}`;
    }
    const icon = this.headerIcon(this.soonestOf(stops));
    const header = !stop && (title || icon !== A) ? title ?? "" : void 0;
    const headerRow = stop ? b2`<div class="look-header">
                  ${icon}
                  <div class="head-text">
                      <span class="look-title" title=${stop.name}>${stop.name}</span>
                      ${!trouble && stop.subtitle && (layout === "full" || !this.subBelow) ? b2`<span class="head-sub" title=${stop.subtitle}>${stop.subtitle}</span>` : A}
                  </div>
                  ${layout === "full" ? this.noticeButton(stop) : A}
              </div>` : header !== void 0 ? b2`<div class="look-header">${icon}<span class="look-title" title=${header}>${header}</span></div>` : A;
    const titled = headerRow !== A;
    if (layout === "compact") {
      return b2`
                <ha-card
                    class="compact ${this.narrow ? "narrow" : ""} ${titled ? "titled" : ""}"
                    style="height:${rowsPx(this.compactRowsOf())}px"
                >
                    ${headerRow} ${trouble ?? b2`<div class="c-stops">${stops.map((each) => this.compactRow(each, each === stop))}</div>`}
                </ha-card>
                ${this.details()}
            `;
    }
    const classes = [
      heightStyle(this.config, this.layout) ? "held" : "follows",
      this.config.destination === "own_line" && "two-lines",
      this.narrow && "narrow",
      this.panels && "panels",
      titled && "titled",
      stop && "stop-title"
    ].filter(Boolean).join(" ");
    return b2`
            <ha-card class=${classes} style=${heightStyle(this.config, this.layout)}>
                ${headerRow}
                ${trouble ?? b2`<div class="stops ${this.panels ? "look-scroll" : ""}">
                        ${stops.map(
      (each) => b2`<section class=${this.panels ? "panel" : ""}>
                                    ${each === stop || !each.name ? A : this.heading(each)} ${each.body()}
                                </section>`
    )}
                    </div>`}
            </ha-card>
            ${this.details()}
        `;
  }
  /**
   * What keeps the whole card from showing anything: no stops yet, or none that can be shown. Stops that can't be shown
   * for different reasons are told of by the reason that takes a change in the card's settings.
   */
  wholeTrouble(stops, beside) {
    if (stops.length === 0) {
      return problem("setup", this.text("common.no_entities"), { beside });
    }
    if (!stops.every((stop) => stop.broken)) {
      return void 0;
    }
    const [{ reason, ids }] = this.byReason(stops.flatMap((stop) => stop.troubles));
    return reason === "unavailable" ? problem("unavailable", this.text("common.unavailable"), { beside }) : problem("missing", this.troubleText({ reason, ids }), { ids, beside });
  }
  /** The troubles with one for each reason, each sensor once. */
  byReason(troubles) {
    return REASONS.map((reason) => ({
      reason,
      ids: [...new Set(troubles.filter((trouble) => trouble.reason === reason).flatMap((trouble) => trouble.ids))]
    })).filter(({ ids }) => ids.length > 0);
  }
  section(section) {
    const entity = this.hass?.states[section.entity];
    const direction = statedDirection(entity);
    const subtitle = section.subtitle || (direction ? this.text(`common.${direction}`) : "");
    const arrivals = direction === "arrivals";
    const stop = {
      name: this.stopName(section),
      subtitle,
      entity: section.entity,
      notices: [],
      keyEntity: section.entity,
      arrivals,
      departures: [],
      attributionFor: () => void 0
    };
    const reason = this.reasonFor(entity);
    if (reason || !entity) {
      const trouble = { reason: reason ?? "missing", ids: [section.entity] };
      return {
        ...stop,
        troubles: [trouble],
        broken: true,
        body: () => this.troubleLine(trouble, this.stopTrouble(trouble), this.stopIds(stop.name, trouble))
      };
    }
    const attribution = this.attributionOf(entity);
    const notices = this.noticesOf([entity]);
    const departures = shownDepartures(section.entity, entity, false);
    return {
      ...stop,
      notices,
      attribution,
      departures,
      attributionFor: () => attribution,
      troubles: [],
      broken: false,
      body: () => this.list([entity], notices, departures, () => attribution, arrivals)
    };
  }
  /** A stop's notices, each once, unless they are hidden. */
  noticesOf(entities) {
    return this.config?.notices === "hidden" ? [] : [...new Set(entities.flatMap((entity) => stopNotices(entity.attributes.notices)))];
  }
  /**
   * Every sensor as one list by time, each once however often it is listed. It is named by the stops it shows once
   * each, and their direction when they all state the same one; the sections' own subtitles belong to sections. Sensors
   * that can't be shown are counted on a line over the list, one for each reason. Rows say which way they go only when
   * both directions are in the list.
   */
  combined(sections) {
    const unique = sections.filter((section, index) => sections.findIndex((other) => other.entity === section.entity) === index);
    const shown = [];
    const found = [];
    for (const section of unique) {
      const entity = this.hass?.states[section.entity];
      const reason = this.reasonFor(entity);
      if (entity && !reason) {
        shown.push({ section, entity });
      } else {
        found.push({ reason: reason ?? "missing", ids: [section.entity] });
      }
    }
    const troubles = this.byReason(found);
    const entities = shown.map(({ entity }) => entity);
    const directions = new Set(entities.map((entity) => statedDirection(entity)));
    const [direction] = directions;
    const subtitle = directions.size === 1 && direction ? this.text(`common.${direction}`) : "";
    const names = [
      ...new Set(
        (shown.length ? shown.map(({ section }) => section) : unique).map((section) => this.stopName(section)).filter(Boolean)
      )
    ];
    const first = (shown[0]?.section ?? unique[0]).entity;
    const arrivals = directions.size === 1 && direction === "arrivals";
    const stop = {
      name: names.join(", "),
      subtitle,
      entity: first,
      notices: [],
      keyEntity: first,
      arrivals,
      troubles,
      broken: !shown.length
    };
    if (!shown.length) {
      return { ...stop, departures: [], attributionFor: () => void 0, body: () => [] };
    }
    const attributions = /* @__PURE__ */ new Map();
    const departures = shown.flatMap(({ section, entity }) => {
      const list = shownDepartures(section.entity, entity, true);
      list.forEach((departure) => attributions.set(departure.key, this.attributionOf(entity)));
      return list;
    });
    const both = new Set(departures.map((departure) => departure.direction)).size > 1;
    const notices = this.noticesOf(entities);
    const attribution = [...new Set(entities.map((entity) => this.attributionOf(entity)).filter(Boolean))].join(" \xB7 ") || void 0;
    return {
      ...stop,
      notices,
      attribution,
      departures,
      attributionFor: (departure) => attributions.get(departure.key),
      body: () => [
        ...troubles.map((trouble) => this.troubleLine(trouble, this.troubleText(trouble))),
        this.list(entities, notices, departures, (departure) => attributions.get(departure.key), arrivals, both)
      ]
    };
  }
  attributionOf(entity) {
    const attribution = entity.attributes.attribution;
    return typeof attribution === "string" && attribution.trim() ? attribution : void 0;
  }
  /** A stop's name: the section's own, the stop's, the sensor's, or none when there is no sensor to name it. */
  stopName(section) {
    const state = this.hass?.states[section.entity];
    return section.name || state?.attributes.stop_name || state && this.hass?.formatEntityName?.(state, [{ type: "device" }, { type: "entity" }]) || state?.attributes.friendly_name || "";
  }
  /** The departure that leaves first of all the stops, whose mode is the automatic icon. */
  soonestOf(stops) {
    const nexts = stops.map((stop) => visibleDepartures(stop.departures, Date.now(), 1, true).next);
    return nexts[soonest(nexts)];
  }
  /**
   * The icon before the title, in the header row whenever there is one, and alone in it when the card has no title. The
   * line has the same. Its picture is the next departure's mode unless the user has chosen one, or none.
   */
  headerIcon(next) {
    const config = this.config;
    const icon = config && iconModeOf(config) === "custom" ? config.icon : (next && MODE_ICONS[next.mode]) ?? MODE_ICONS.other;
    return icon ? b2`<span class="look-disc"><ha-icon icon=${icon}></ha-icon></span>` : A;
  }
  /** A stop's heading, which names it and opens nothing: the first line of its panel, or under the card's own title. */
  heading(stop) {
    return b2`
            <div class="heading-row">
                <div class="heading">
                    <span class="name" title=${stop.name}>${stop.name}</span>
                    ${stop.subtitle ? b2`<span class="subtitle" title=${stop.subtitle}>${stop.subtitle}</span>` : A}
                </div>
                ${this.noticeButton(stop)}
            </div>
        `;
  }
  /**
   * With `notices: button`, a stop's notices behind a button at the end of its heading, which opens them in a popup as a
   * departure's line opens its own. It takes no room of its own, so a notice coming or going never moves the departures.
   */
  noticeButton(stop) {
    if (this.noticeMode !== "button" || !stop.notices.length) {
      return A;
    }
    const key = `notices#${stop.entity}`;
    this.noticeSets.set(key, { name: stop.name, notices: stop.notices, attribution: stop.attribution });
    const label = this.text("common.notices");
    return b2`<button
            class="notice-button"
            title=${label}
            aria-label=${label}
            @click=${(event) => this.showDetails(key, event.currentTarget)}
        >
            <ha-icon icon="mdi:alert-outline"></ha-icon>${stop.notices.length > 1 ? b2`<span>${stop.notices.length}</span>` : A}
        </button>`;
  }
  /** Why a sensor can't be shown, or nothing when it can. */
  reasonFor(entity) {
    if (!entity) {
      return "missing";
    }
    return entity.state === "unavailable" ? "unavailable" : isDeparturesSensor(entity) ? void 0 : "wrong";
  }
  /** What is wrong with sensors, which are counted as the title doesn't name them. Their IDs are behind its info button. */
  troubleText({ reason, ids }) {
    return ids.length === 1 ? this.text(`common.${reason === "unavailable" ? "away" : reason}_one`) : this.text(`common.${reason === "unavailable" ? "away" : reason}`, { n: String(ids.length) });
  }
  /** The same for a stop that is already named, whose departures are then what isn't available. */
  stopTrouble(trouble) {
    return trouble.reason === "unavailable" ? this.text("common.unavailable") : this.troubleText(trouble);
  }
  /** The IDs told of for one stop: none when it has its name and only lacks its data, as there is nothing to look up. */
  stopIds(name, { reason, ids }) {
    return name && reason === "unavailable" ? [] : ids;
  }
  troubleLine({ reason, ids }, text, shownIds2 = ids) {
    return b2`<div class="look-message">
            <ha-icon icon=${REASON_ICONS[reason]}></ha-icon>
            <div class="look-message-text">
                <span class="look-message-words">${text}</span> ${shownIds2.length ? idsInfo(shownIds2) : A}
            </div>
        </div>`;
  }
  /**
   * A stop's notices, its next departure large and the rest as rows. `mixed` is a list of both directions, where every
   * departure shows which way it goes.
   */
  list(entities, notices, departures, attribution, arrivals, mixed = false) {
    const shownNotices = this.noticeMode === "button" ? [] : notices;
    const { next, rest } = visibleDepartures(
      departures,
      Date.now(),
      this.config?.departures ?? DEFAULT_DEPARTURES,
      this.config?.show_cancelled !== false
    );
    const keyOf = (departure) => `${entities[0].entity_id}#${departure.key}`;
    for (const departure of next ? [next, ...rest] : rest) {
      this.shown.set(keyOf(departure), { departure, attribution: attribution(departure) });
    }
    const labels = new Set(rest.filter(shownPlatform).map((departure) => this.platformLabel(departure)));
    return b2`
            ${shownNotices.map(
      (notice) => b2`<div class="stop-notice"><ha-icon icon="mdi:alert-outline"></ha-icon><span>${notice}</span></div>`
    )}
            ${next ? this.next(next, keyOf(next), mixed) : A}
            ${rest.length ? b2`<div class="rule">${labels.size === 1 ? b2`<span>${[...labels][0]}</span>` : A}</div>
                          <div class="rows ${this.panels ? "" : "look-scroll"}">
                              ${c4(
      rest,
      (departure) => departure.key,
      (departure) => this.row(departure, keyOf(departure), mixed)
    )}
                          </div>` : A}
            ${!next && !rest.length ? nothingToShow(NOTHING_ICON, this.text(arrivals ? "common.no_arrivals" : "common.no_departures")) : A}
        `;
  }
  /**
   * The next departure: what, where to, and how soon, with its delay and gate under its destination. The rest is in
   * its popup, as a later departure's is.
   */
  next(departure, key, mixed) {
    const countdown = this.countdown(departure);
    const beside = this.config?.destination === "own_line";
    return b2`
            <button class="next" @click=${(event) => this.showDetails(key, event.currentTarget)}>
                <span class="countdown">${countdown}</span>
                ${this.badge(departure, "large")}
                <span class="next-text">
                    <span class="headsign" title=${departure.headsign ?? A}
                        >${this.destination(departure, true, mixed, !beside)}</span
                    >
                    <span class="meta"
                        >${beside ? this.statusIcon(departure, true, mixed) : A}${this.live(departure)}${this.end(departure, true)}</span
                    >
                </span>
            </button>
        `;
  }
  /**
   * A later departure's time, line and destination, and at its end how late it is and where it leaves from. Its time
   * button switches between the configured default and the other mode. One that has come in is dimmed.
   */
  row(departure, key, mixed) {
    const cancelled = !!departure.cancelled;
    const arrived = !cancelled && !!departure.arrived;
    const beside = this.config?.destination === "own_line";
    const details = b2`
            ${this.end(departure)} ${this.badge(departure, "small")} ${beside ? this.statusIcon(departure, mixed, mixed) : A}
            <span class="headsign" title=${departure.headsign ?? A}>${this.destination(departure, mixed, mixed, !beside)}</span>
        `;
    if (!cancelled) {
      return b2`
                <div class="row toggling-time ${arrived ? "came-in" : ""}">
                    ${this.timeToggle(departure, key)}
                    <button class="row-details" @click=${(event) => this.showDetails(key, event.currentTarget)}>
                        ${details}
                    </button>
                </div>
            `;
    }
    return b2`
            <button
                class="row ${cancelled ? "cancelled" : ""} ${arrived ? "came-in" : ""}"
                @click=${(event) => this.showDetails(key, event.currentTarget)}
            >
                ${this.end(departure)}
                <span class="time">${cancelled ? this.when(departure.scheduled, true) : this.when(departure.estimated)}</span>
                ${details}
            </button>
        `;
  }
  /** Switch one departure between its localized relative time and its estimated clock time. */
  toggleTime(key) {
    const toggledTimes = new Set(this.toggledTimes);
    if (toggledTimes.has(key)) {
      toggledTimes.delete(key);
    } else {
      toggledTimes.add(key);
    }
    this.toggledTimes = toggledTimes;
  }
  /** A departure's current time and an accessible action to switch between relative and clock time. */
  timeToggle(departure, key, className = "time-toggle") {
    const defaultClock = this.config?.default_time_display !== "relative";
    const showingClock = this.toggledTimes.has(key) ? !defaultClock : defaultClock;
    const time = showingClock ? this.when(departure.estimated) : this.relativeTime(departure.estimated);
    const action = this.text(showingClock ? "common.show_relative_time" : "common.show_clock_time");
    const classes = className === "time-toggle" ? className : `${className} time-toggle`;
    return b2`<button class=${classes} title=${action} aria-label=${`${time}; ${action}`} @click=${() => this.toggleTime(key)}>
            ${time}
        </button>`;
  }
  /**
   * What ends a departure's line: that it is cancelled, or its delay and its gate or track, the numbers without their
   * words. The large departure also says that it is on time, where a row has only its live icon's place to say it in.
   */
  end(departure, large = false) {
    if (departure.cancelled) {
      return b2`<span class="end"><span class="alert">${this.text("common.cancelled")}</span></span>`;
    }
    const minutes = delayMinutes(departure);
    const delay = large && departure.realtime && minutes === 0 ? b2`<span class="on-time">${this.text("common.on_time")}</span>` : this.delay(minutes);
    const platform = shownPlatform(departure);
    if (delay === A && !platform) {
      return A;
    }
    return b2`<span class="end"
            >${delay}${delay !== A && platform ? b2`<span class="separator">·</span>` : A}${platform ? b2`<span class="platform">${platform}</span>` : A}</span
        >`;
  }
  /**
   * A destination with its icon, which stays with its first word when the text wraps. On two lines the icon is beside
   * the badge on the line above instead, so `icon` is false there.
   */
  destination(departure, direction, mixed = false, icon = true) {
    const [first, ...rest] = (departure.headsign ?? "").split(" ");
    return b2`<span class="first">${icon ? this.statusIcon(departure, direction, mixed) : A}${first}</span
            >${rest.length ? ` ${rest.join(" ")}` : ""}`;
  }
  /**
   * Which way a departure goes, in front of its destination or origin: a plane takes off or lands, a train leaves or
   * comes in by its arrow. Buses and the rest say it only in a list of both directions (`mixed`), by the arrow too.
   * The icon also tells of what is in the popup: in the info colour for a departure with a notice, in green for one
   * that has come in. A departure with a notice and no direction icon gets an info sign instead.
   */
  statusIcon(departure, direction, mixed) {
    const icons = direction ? DIRECTION_ICONS[departure.mode] ?? (mixed ? DOORS : void 0) : void 0;
    const tone = departure.cancelled ? "" : departure.notice ? "noted" : departure.arrived ? "landed" : "";
    if (icons) {
      const arriving = departure.direction === "arrivals";
      return b2`<ha-icon
                class="direction ${tone}"
                icon=${arriving ? icons.arriving : icons.departing}
                title=${this.text(arriving ? "common.arriving" : "common.departing")}
            ></ha-icon>`;
    }
    return tone === "noted" ? b2`<ha-icon class="direction noted" icon="mdi:information-outline" title=${departure.notice ?? ""}></ha-icon>` : A;
  }
  /**
   * Everything about a departure, in the popup its line opens: what it says in words, its times, where it leaves from,
   * and where the data comes from.
   */
  details() {
    if (!hasPopovers()) {
      return A;
    }
    const shown = this.open ? this.shown.get(this.open) : void 0;
    const notices = this.open ? this.noticeSets.get(this.open) : void 0;
    return b2`<div class="details" popover="auto" @beforetoggle=${this.detailsToggled}>
            ${shown ? this.detailsOf(shown) : notices ? this.noticesPopup(notices) : A}
        </div>`;
  }
  /** A stop's notices in full, opened from its heading's button. */
  noticesPopup({ name, notices, attribution }) {
    return b2`
            <div class="details-title">
                <ha-icon class="notice-icon" icon="mdi:alert-outline"></ha-icon>
                <span class="headsign">${name}</span>
                <button class="close" title=${this.text("common.close")} aria-label=${this.text("common.close")} @click=${this.hideDetails}>
                    <ha-icon icon="mdi:close"></ha-icon>
                </button>
            </div>
            ${notices.map((notice) => b2`<p class="notice-text">${notice}</p>`)}
            ${attribution ? b2`<div class="attribution">${attribution}</div>` : A}
        `;
  }
  detailsOf({ departure, attribution }) {
    const cancelled = !!departure.cancelled;
    const landed = !cancelled && !!departure.arrived;
    const words = [];
    if (cancelled) {
      words.push(b2`<span class="alert">${this.text("common.cancelled")}</span>`);
    }
    if (landed) {
      words.push(b2`<span class="arrived">${this.text(departure.mode === "plane" ? "common.landed" : "common.arrived")}</span>`);
    }
    if (departure.notice) {
      words.push(b2`<span class=${cancelled ? "alert" : "noted"}>${departure.notice}</span>`);
    }
    return b2`
            <div class="details-title">
                ${this.badge(departure, "small")} <span class="headsign">${this.destination(departure, true)}</span>
                <button class="close" title=${this.text("common.close")} aria-label=${this.text("common.close")} @click=${this.hideDetails}>
                    <ha-icon icon="mdi:close"></ha-icon>
                </button>
            </div>
            <dl>
                ${words.length ? b2`<dt>${this.text("common.status")}</dt>
                              <dd>${words.map((word, index) => b2`${index ? ", " : A}${word}`)}</dd>` : A}
                <dt>${this.text("common.scheduled")}</dt>
                <dd>${this.when(departure.scheduled)}</dd>
                ${!cancelled && departure.realtime ? b2`<dt>${this.text("common.estimated")}</dt>
                              <dd>${this.live(departure)} ${this.when(departure.estimated)} ${this.delay(delayMinutes(departure))}</dd>` : A}
                ${!cancelled && departure.platform ? b2`<dt>${this.platformLabel(departure)}</dt>
                              <dd>${departure.platform}</dd>` : A}
            </dl>
            ${attribution ? b2`<div class="attribution">${attribution}</div>` : A}
        `;
  }
  /**
   * Opens a departure's popup under its line, or over it when there is no room under. It is in the top layer, so a
   * card held to a height doesn't clip it and nothing in the card moves. Without the Popover API there is no popup.
   */
  async showDetails(key, line) {
    if (!hasPopovers() || this.dismissed === key) {
      return;
    }
    if (this.open === key) {
      this.hideDetails();
      return;
    }
    const showing = this.open !== void 0;
    this.open = key;
    await this.updateComplete;
    const popup = this.renderRoot.querySelector(".details");
    const card = this.renderRoot.querySelector("ha-card");
    if (!popup || !card) {
      return;
    }
    if (!showing) {
      popup.showPopover();
    }
    const margin = 8;
    const at = line.getBoundingClientRect();
    const box = card.getBoundingClientRect();
    const width = Math.min(box.width - 32, 360);
    popup.style.width = `${width}px`;
    const side = this.panels && line.closest("section.panel")?.getBoundingClientRect() || box;
    const left = side.left + (side.width - width) / 2;
    popup.style.left = `${Math.max(margin, Math.min(left, window.innerWidth - width - margin))}px`;
    const height = popup.offsetHeight;
    const under = at.bottom + 4;
    popup.style.top = `${under + height > window.innerHeight - margin ? Math.max(margin, at.top - height - 4) : under}px`;
    window.addEventListener("scroll", this.hideDetails, { capture: true, passive: true });
  }
  layoutOf() {
    return this.config?.layout ?? "full";
  }
  /** The rows compact is fixed to: a row a stop, one for a list of them all, under the header row when there is one. */
  compactRowsOf() {
    const config = this.config;
    if (!config) {
      return compactRows(1, true);
    }
    const title = config.title;
    const titled = !(typeof title === "string" && !title.trim()) || iconModeOf(config) === "auto" || !!config.icon;
    return compactRows(this.combines ? 1 : sectionsOf(config.entities).length, titled);
  }
  /** A stop's next departure and the one after it, the next kept for its popup. */
  picked(stop) {
    const { next, rest } = visibleDepartures(stop.departures, Date.now(), 4, this.config?.show_cancelled !== false);
    if (!next) {
      return {};
    }
    const key = `${stop.keyEntity}#${next.key}`;
    this.shown.set(key, { departure: next, attribution: stop.attributionFor(next) });
    const then = rest.find(
      (departure) => !departure.cancelled && !departure.arrived && Date.parse(departure.estimated) >= Date.parse(next.estimated)
    );
    return { next, then, key };
  }
  /**
   * A compact row with no departure: why the stop can't be shown, or that nothing is coming, with the stop's name under
   * it where the header doesn't have it.
   */
  emptyRow(stop, sub) {
    const [trouble] = stop.broken ? stop.troubles : [];
    const ids = trouble ? this.stopIds(stop.name, trouble) : [];
    const text = trouble ? this.stopTrouble(trouble) : this.text(stop.arrivals ? "common.no_arrivals" : "common.no_departures");
    return b2`<div class="c-row c-msg">
            <ha-icon icon=${trouble ? REASON_ICONS[trouble.reason] : NOTHING_ICON}></ha-icon>
            <div class="c-what">
                <div class="look-message look-beside">
                    <div class="look-message-text">
                        <span class="look-message-words" title=${text}>${text}</span>
                        ${ids.length ? idsInfo(ids) : A}
                    </div>
                </div>
                ${sub ? b2`<span class="c-sub" title=${sub}>${sub}</span>` : A}
            </div>
            ${stop.broken ? A : this.alert(stop.troubles)}
        </div>`;
  }
  /**
   * A compact row: the next departure's badge, its destination with the stop's name and subtitle under it, and its
   * countdown with the next time under it. The stop is named only where the header doesn't already.
   */
  compactRow(stop, named) {
    const { next, then, key } = this.picked(stop);
    const sub = named ? this.subBelow ? stop.subtitle : "" : [stop.name, stop.subtitle].filter(Boolean).join(" \xB7 ");
    if (!next || !key) {
      return this.emptyRow(stop, sub);
    }
    const details = b2`
            ${this.badge(next, "large")}
            <span class="c-what">
                <span class="c-dest" title=${next.headsign ?? A}>${next.headsign ?? ""}</span>
                ${sub ? b2`<span class="c-sub" title=${sub}>${sub}</span>` : A}
            </span>
            ${this.alert(stop.troubles)}
        `;
    const thenKey = then ? `${stop.keyEntity}#${then.key}` : void 0;
    return b2`
            <div class="c-row">
                <button class="c-row-details" @click=${(event) => this.showDetails(key, event.currentTarget)}>
                    ${details}
                </button>
                <span class="c-when">
                    ${this.timeToggle(next, key, "c-count")}
                    <span class="c-then">
                        ${then ? b2`${this.text("common.then")} ${this.timeToggle(then, thenKey, "c-then-time")}` : A}
                    </span>
                </span>
            </div>
        `;
  }
  /**
   * `line`: one row, the soonest departure's destination and its countdown, with the other stops' countdowns at its
   * end while they fit, or for one stop the time after it. A tap opens the soonest departure's popup.
   */
  renderLine(stops) {
    const picks = stops.map((stop) => this.picked(stop));
    const first = soonest(picks.map((pick) => pick.next));
    const fit = `look-fit-${this.lineFit.rest}`;
    const troubles = this.byReason(stops.flatMap((stop) => stop.troubles));
    const alerts = troubles.map((trouble) => ({ icon: REASON_ICONS[trouble.reason], title: this.troubleTitle(trouble) }));
    const { next, then, key } = first < 0 ? {} : picks[first];
    if (!next || !key) {
      const text = this.text(stops.every((stop) => stop.arrivals) ? "common.no_arrivals" : "common.no_departures");
      return b2`<ha-card class="line">
                <div class="l-row look-line ${fit}">
                    ${this.headerIcon()}<span class="look-line-main l-msg" title=${text}>${text}</span> ${lineRest(alerts, this.lineFit)}
                </div>
            </ha-card>`;
    }
    const others = picks.filter((pick, index) => index !== first && pick.next).map((pick) => pick.next);
    const parts = others.length ? others.map((other) => ({
      long: `${other.headsign ?? ""} ${this.countdownText(other)}`.trim(),
      short: this.countdownText(other),
      icon: MODE_ICONS[other.mode] ?? MODE_ICONS.other
    })) : then ? [{ long: `${this.text("common.then")} ${this.countdownText(then)}` }] : [];
    const details = b2`
            ${this.headerIcon(next)}
            <span class="look-line-main" title=${next.headsign ?? A}>${next.headsign ?? ""}</span>
        `;
    const rest = lineRest([...alerts, ...parts], this.lineFit);
    return b2`<ha-card class="line">
            <div class="l-row look-line ${fit}">
                <button class="l-row-details" @click=${(event) => this.showDetails(key, event.currentTarget)}>
                    ${details}
                </button>
                ${this.timeToggle(next, key, "l-count")} ${rest}
            </div>
        </ha-card>`;
  }
  /**
   * Moves compact's subtitle under the destination when the header row cuts it or the stop's name beside it. True
   * when it moved, as the next render measures again.
   */
  fitHeader() {
    if (this.layoutOf() !== "compact" || this.subBelow) {
      return false;
    }
    const cut = (part) => !!part && part.scrollWidth > part.clientWidth + SLACK_PX2;
    const sub = this.renderRoot.querySelector(".look-header .head-sub");
    if (sub && (cut(sub) || cut(this.renderRoot.querySelector(".look-header .look-title")))) {
      this.subBelow = true;
      return true;
    }
    return false;
  }
  /** Measures the line, as `measureLine()` says. True when its fit changed, as the next render measures again. */
  fitLine() {
    if (this.layoutOf() !== "line") {
      return false;
    }
    const fit = measureLine(this.renderRoot, this.lineFit);
    if (fit.rest !== this.lineFit.rest || fit.label !== this.lineFit.label) {
      this.lineFit = fit;
      return true;
    }
    return false;
  }
  /** In a compact row that shows the list's other sensors, an icon for the ones that can't be shown. */
  alert(troubles) {
    if (!troubles.length) {
      return A;
    }
    const why = troubles.map((trouble) => this.troubleTitle(trouble)).join("\n");
    return b2`<ha-icon class="c-alert" icon=${REASON_ICONS[troubles[0].reason]} title=${why} aria-label=${why}></ha-icon>`;
  }
  /** The tooltip of an icon that tells of sensors that can't be shown, which has no room for the info button. */
  troubleTitle(trouble) {
    return `${this.troubleText(trouble)}
${trouble.ids.join(", ")}`;
  }
  /** How soon a departure leaves: "now", minutes under an hour, otherwise its clock time with its day when not today. */
  countdown(departure) {
    if (this.config?.default_time_display === "relative") {
      return this.relativeTime(departure.estimated);
    }
    const minutes = minutesUntil(departure.estimated, Date.now());
    return minutes === null ? this.when(departure.estimated) : minutes < 1 ? this.text("common.now") : b2`${minutes}<span class="unit"> ${this.text("common.min")}</span>`;
  }
  countdownText(departure) {
    if (this.config?.default_time_display === "relative") {
      return this.relativeTime(departure.estimated);
    }
    const minutes = minutesUntil(departure.estimated, Date.now());
    return minutes === null ? this.whenText(departure.estimated) : minutes < 1 ? this.text("common.now") : `${minutes} ${this.text("common.min")}`;
  }
  /** A localized, concise time relative to now, using the largest useful unit. */
  relativeTime(time) {
    const seconds = (Date.parse(time) - Date.now()) / 1e3;
    if (!Number.isFinite(seconds)) {
      return this.whenText(time);
    }
    if (Math.abs(seconds) < 60) {
      return this.text("common.now");
    }
    const absoluteSeconds = Math.abs(seconds);
    const unit = absoluteSeconds < 60 * 60 ? "minute" : absoluteSeconds < 24 * 60 * 60 ? "hour" : "day";
    const divisor = unit === "minute" ? 60 : unit === "hour" ? 60 * 60 : 24 * 60 * 60;
    return new Intl.RelativeTimeFormat(this.language(), { numeric: "auto", style: "narrow" }).format(
      Math.trunc(seconds / divisor),
      unit
    );
  }
  whenText(time) {
    const day = dayLabel(time, Date.now(), this.language(), this.timeZone());
    return `${day ? `${day} ` : ""}${this.clock(time)}`;
  }
  /** A cancelled departure's badge is an outline in the theme's own text colour, which every theme makes readable. */
  badge(departure, size) {
    if (departure.cancelled) {
      return b2`<span class="badge ${size} cancelled">${this.lineName(departure)}</span>`;
    }
    const colors = badgeColors(departure);
    return b2`<span class="badge ${size}" style="background:${colors.background};color:${colors.text}"
            >${this.lineName(departure)}</span
        >`;
  }
  /** A line with no name of its own, such as a rural route known only by its stops, shows its mode's icon. */
  lineName(departure) {
    const line = departure.line.trim();
    if (line) {
      return b2`<span class="line">${line}</span>`;
    }
    return b2`<span class="line icon"><ha-icon icon=${MODE_ICONS[departure.mode] ?? MODE_ICONS.other}></ha-icon></span>`;
  }
  live(departure) {
    return departure.realtime ? b2`<ha-icon class="live" icon="mdi:access-point" title="${this.text("common.realtime")}"></ha-icon>` : A;
  }
  delay(minutes) {
    if (minutes === 0) {
      return A;
    }
    return b2`<span class="${minutes > 0 ? "late" : "early"}"
            >${minutes > 0 ? "+" : "\u2212"}${Math.abs(minutes)} ${this.text("common.min")}</span
        >`;
  }
  /** A train leaves from a track, a plane from a gate, a ship from a berth, everything else from a platform. A landing plane is met in an area. */
  platformLabel(departure) {
    const labels = {
      train: "common.track",
      plane: departure.direction === "arrivals" ? "common.area" : "common.gate",
      ferry: "common.berth",
      ship: "common.berth"
    };
    return this.text(labels[departure.mode] ?? "common.platform");
  }
  /**
   * A clock time, with its day in front when it isn't today: "ma 06.15". A cancelled one has only its time struck
   * through, as one line over the day's smaller text and the time's would bend at the step between them.
   */
  when(time, struck = false) {
    const day = dayLabel(time, Date.now(), this.language(), this.timeZone());
    const clock2 = struck ? b2`<span class="struck">${this.clock(time)}</span>` : this.clock(time);
    return b2`${day ? b2`<span class="day">${day}</span> ` : A}${clock2}`;
  }
  timeZone() {
    return this.hass?.locale?.time_zone === "server" ? this.hass.config?.time_zone : void 0;
  }
  clock(time) {
    return clock(time, this.language(), this.timeZone());
  }
  /** A text in the viewer's language, with `{name}` in it replaced, so a translation can put the value where it reads right. */
  text(key, values = {}) {
    return translate(this.language(), key).replace(/\{(\w+)\}/g, (match, name) => values[name] ?? match);
  }
  language() {
    return this.hass?.locale?.language ?? this.hass?.language ?? browserLanguage();
  }
  static get styles() {
    return [
      lookHeader,
      lookScroll,
      lookLine,
      lookMessage,
      layoutStyles,
      i`
                /* The card is the container its stops measure, so two sit side by side by the card's own width. */
                ha-card {
                    /* ha-card's own transition covers every property, so a change of its height would animate. */
                    transition: none;
                    box-sizing: border-box;
                    display: flex;
                    flex-direction: column;
                    overflow: hidden;
                    padding: 16px;
                    container-type: inline-size;
                    font-variant-numeric: tabular-nums;
                }

                ha-card.narrow {
                    padding: 12px;
                    --look-pad: 12px;
                }

                /* The scrollbar is 1 px out of the padding's middle, so it stays off a row's lit area. */
                .narrow .look-scroll {
                    --look-before-bar: 5px;
                }

                /* The stop's name and subtitle as the title fill the header row but for the notice button at its end. */
                .head-text {
                    flex: 1 1 auto;
                    display: flex;
                    align-items: center;
                    gap: 8px;
                    min-width: 0;
                }

                /* A stop's heading in a panel, with the notice button at the far end. */
                .heading-row {
                    display: flex;
                    align-items: center;
                    gap: 8px;
                    min-width: 0;
                }

                .heading-row > .heading {
                    flex: 0 1 auto;
                }

                /*
                 * A stop's notices behind a button, in the warning colour of a notice shown in full. 20 px high, as the
                 * heading's line, so a notice coming or going never moves anything, and with the count when there are
                 * several.
                 */
                .notice-button {
                    --mdc-icon-size: 16px;
                    flex: none;
                    display: inline-flex;
                    align-items: center;
                    gap: 2px;
                    height: 20px;
                    margin-inline-start: auto;
                    padding: 0 6px;
                    border: none;
                    border-radius: 10px;
                    background: color-mix(in srgb, var(--warning-color, #ffa600) 16%, transparent);
                    color: var(--warning-color, #ffa600);
                    font: inherit;
                    font-size: 12px;
                    font-weight: var(--ha-font-weight-bold, 700);
                    line-height: 16px;
                    cursor: pointer;
                }

                .notice-button ha-icon {
                    display: flex;
                }

                @media (hover: hover) {
                    .notice-button:hover {
                        background: color-mix(in srgb, var(--warning-color, #ffa600) 28%, transparent);
                    }
                }

                .notice-button:focus-visible {
                    outline: 2px solid var(--primary-color);
                    outline-offset: 1px;
                }

                .head-sub {
                    flex: 0 1 auto;
                    min-width: 0;
                    font-size: 13px;
                    line-height: 18px;
                    color: var(--secondary-text-color);
                    white-space: nowrap;
                    overflow: hidden;
                    text-overflow: ellipsis;
                }

                /*
                 * The stops, which scroll as one under the title while the card is held. A lit line reaches 4 px past its
                 * text at its start, into the card's padding, and the scroller with it, as it clips at its sides too.
                 */
                .stops {
                    flex: 0 1 auto;
                    min-height: 0;
                    display: grid;
                    grid-template-columns: minmax(0, 1fr);
                    align-content: start;
                    /* Room inside the scroller for the light around a line at its start and top, which it would cut off. */
                    margin-inline-start: -4px;
                    padding-inline-start: 4px;
                    margin-top: -4px;
                    padding-top: 4px;
                    /* A line's end reaches into the end padding by its last character's room, which would scroll sideways. */
                    overflow-x: hidden;
                }

                /* Held, the stops take the room the title leaves, from nothing, so their content never makes the card taller. */
                .held > .stops {
                    flex: 1 1 0;
                }

                .titled:not(.stop-title) > .stops {
                    margin-top: 4px;
                }

                /* Panels start 4 px under the title row, as its icon fills the row, and a panel's next departure 4 px under
                   its heading, which its light stays 2 px off. A panel then takes 32 px more than a stop under its name as
                   the title, so the card ends on a sections view's row every two departures. */
                .titled.panels > .stops {
                    margin-top: 0;
                }

                .panels section > .heading-row + .next {
                    margin-top: 4px;
                }

                /* Two stops or more are panels, 10 px apart, side by side once the card is 620 px wide. */
                .panels .stops {
                    gap: 10px;
                }

                @container (min-width: 586px) {
                    .panels .stops:has(.panel + .panel) {
                        grid-template-columns: repeat(2, minmax(0, 1fr));
                    }
                }

                /*
                 * A panel's padding leaves a lit line 4 px from its sides and bottom, and its name as much room under it,
                 * down to the next departure's lit area, as above it.
                 */
                .panel {
                    padding: 6px 8px 2px;
                    border-radius: 10px;
                    background: color-mix(in srgb, var(--secondary-text-color) 6%, transparent);
                }

                .panel > .next:last-child,
                .panel > .look-message:last-child {
                    margin-bottom: 4px;
                }

                .heading {
                    display: flex;
                    flex-wrap: wrap;
                    align-items: baseline;
                    align-self: start;
                    gap: 0 8px;
                    min-width: 0;
                    max-width: 100%;
                    line-height: 20px;
                }

                section {
                    display: flex;
                    flex-direction: column;
                    min-width: 0;
                }

                .name {
                    font-size: 14px;
                    font-weight: var(--ha-font-weight-medium, 500);
                    overflow-wrap: anywhere;
                }

                .panel .name {
                    font-weight: 600;
                }

                /* A secondary text, cut short. Its tooltip has it in full. */
                /* On a line 2 px shorter than the name's, so on the name's baseline it stays inside the name's line in any
                   font. On the same 20 px, Roboto put it 1 px lower, which made the heading 21 px and cost a card its rows. */
                .subtitle {
                    color: var(--secondary-text-color);
                    min-width: 0;
                    font-size: 13px;
                    line-height: 18px;
                    white-space: nowrap;
                    overflow: hidden;
                    text-overflow: ellipsis;
                }

                /* Why a stop has nothing to show, where its next departure would be, 8 px under its name. */
                section > .look-message {
                    margin-top: 8px;
                }

                /* Alone in its panel, as the stop has no name, it is in the panel's middle. */
                .panel > .look-message:only-child {
                    margin-block: 4px 8px;
                }

                /* A departure's line is a button that opens its popup. */
                .next,
                .row {
                    width: 100%;
                    border: none;
                    background: none;
                    color: inherit;
                    font: inherit;
                    text-align: start;
                    cursor: pointer;
                }

                .row-details,
                .time-toggle {
                    margin: 0;
                    padding: 0;
                    border: 0;
                    border-radius: 0;
                    background: none;
                    color: inherit;
                    font: inherit;
                    text-align: start;
                    cursor: pointer;
                }

                /* Under the pointer a line is lit with the same 4 px around its text on every side, so the light reaches into
                   the card's padding at the sides, and stops 2 px short of the row above and below, clear of the divider's
                   label. Keyboard focus rings the same shape. */
                .next,
                .row {
                    position: relative;
                    isolation: isolate;
                }

                :is(.next, .row)::before {
                    content: "";
                    position: absolute;
                    z-index: -1;
                    inset: 2px -4px;
                    border-radius: 8px;
                }

                /* 2 px above and below the next departure, so its light stays off the title row, and 4 px at its sides as a
                   later row's. */
                .next::before {
                    inset: -2px -4px;
                }

                /* One stop scrolls only its later departures, and its notices and next departure stay over them. The rows
                   take the room those leave, and reach 4 px past a line's start for its lit area, as the panels do. */
                .held > .stops:not(.look-scroll) {
                    grid-template-rows: minmax(0, 1fr);
                    overflow: visible;
                }

                .held > .stops:not(.look-scroll) > section {
                    display: flex;
                    flex-direction: column;
                    min-height: 0;
                }

                .held > .stops:not(.look-scroll) > section > * {
                    flex: none;
                }

                .held > .stops:not(.look-scroll) .rows {
                    flex: 1 1 0;
                    min-height: 0;
                }

                .rows.look-scroll {
                    margin-inline-start: -4px;
                    padding-inline-start: 4px;
                    overflow-x: hidden;
                }

                /* The bar spans the rows' content: under the rows' 1 px padding and a row's own 6 px, and a row's 6 px short
                   of the end. */
                .rows.look-scroll::-webkit-scrollbar-track {
                    margin-block: 7px 6px;
                }

                .two-lines .rows.look-scroll::-webkit-scrollbar-track {
                    margin-block: 6px 5px;
                }

                /* The stops reach 4 px up into the title row for the next departure's lit area, so the bar starts where
                   their content does, level with a panel's top edge. */
                .stops::-webkit-scrollbar-track {
                    margin-top: 4px;
                }

                @media (hover: hover) {
                    :is(.next, .row):hover::before {
                        background: color-mix(in srgb, var(--secondary-text-color) 12%, transparent);
                    }
                }

                :is(.next, .row):focus-visible {
                    outline: none;
                }

                :is(.next, .row):focus-visible::before,
                .row:has(> .time-toggle:focus-visible, > .row-details:focus-visible)::before {
                    outline: 2px solid var(--primary-color);
                    outline-offset: -2px;
                }

                /* The next departure is always 40 px: its destination is cut short rather than moved to a line of its own, so
                   the card's height never comes from what a departure says. As tall with nothing under its destination,
                   which is then centred, so its height doesn't follow its data. */
                .next {
                    display: flex;
                    align-items: center;
                    gap: 14px;
                    min-height: 40px;
                    margin-top: 14px;
                    padding: 0;
                }

                /* Under the stop's name as the title, the title row's own room under its text stands for most of the gap. The
                   rest keeps the next departure's lit area 2 px off the title row and its icon. */
                .stops > section:first-child > .next:first-child {
                    margin-top: 4px;
                }

                /* The narrow card's padding is 4 px less at the top and the bottom, which would leave those 8 px under the
                   last row, as the rows end on a sections view's row every two departures. Half of them go under the title.
                   Departures on two lines are 48 px, so their room under the last row changes with the height. */
                .narrow.stop-title:not(.two-lines) > .stops > section:first-child > .next:first-child {
                    margin-top: 8px;
                }

                /* A lone value at the card's edge has its figures in their own widths, as a 1 in a digit's full width
                   leaves its room at the edge. The times keep the card's equal widths, so they stack in their column. */
                .next .countdown {
                    order: 1;
                    font-variant-numeric: proportional-nums;
                }

                .row .end {
                    font-variant-numeric: proportional-nums;
                }

                .next-text {
                    flex: 1;
                    min-width: 0;
                }

                .next .headsign {
                    display: block;
                    font-size: 18px;
                    font-weight: var(--ha-font-weight-medium, 500);
                    line-height: 22px;
                }

                :is(.next, .row) .headsign {
                    white-space: nowrap;
                    overflow: hidden;
                    text-overflow: ellipsis;
                }

                .first {
                    white-space: nowrap;
                }

                .meta {
                    display: flex;
                    align-items: center;
                    gap: 6px;
                    line-height: 18px;
                }

                /* A line's end: how late it is and where it leaves from, never cut. Its own line height, so its two sizes of
                   text on one baseline are no taller than the line they end. */
                .end {
                    flex: none;
                    display: flex;
                    align-items: baseline;
                    gap: 5px;
                    font-size: 12px;
                    line-height: 16px;
                    white-space: nowrap;
                }

                .meta .end {
                    font-size: 13px;
                    line-height: 18px;
                }

                .end .platform {
                    font-size: 13px;
                    font-weight: var(--ha-font-weight-medium, 500);
                }

                .separator {
                    color: var(--secondary-text-color);
                }

                /*
                 * On two lines a departure's destination has a line of its own under the rest, the width of the card, so
                 * every departure is as tall as the next whatever its destination says. The next one's line, its delay and
                 * gate, and its countdown are on top, with its destination large under them; a later one's time, line and
                 * end are on top, with its destination small and quiet under its line.
                 */
                .two-lines .next {
                    display: grid;
                    grid-template-columns: auto minmax(0, 1fr) auto;
                    grid-template-areas: "badge meta countdown" "headsign headsign headsign";
                    align-items: center;
                    gap: 4px 14px;
                    min-height: 64px;
                }

                .two-lines .next-text {
                    display: contents;
                }

                .two-lines .next .badge {
                    grid-area: badge;
                }

                .two-lines .next .meta {
                    grid-area: meta;
                    min-width: 0;
                }

                .two-lines .next .countdown {
                    grid-area: countdown;
                }

                .two-lines .next .headsign {
                    grid-area: headsign;
                }

                /* Beside the badge, on the line it shares, rather than in front of the destination under it. Centred as the
                   line's other parts are, so without the lift that centres it on a text's capitals. */
                .two-lines .next .meta .direction,
                .two-lines .row > .direction {
                    top: 0;
                    margin: 0;
                }

                .two-lines .row > .direction {
                    grid-area: icon;
                    align-self: center;
                }

                .two-lines .row {
                    display: grid;
                    grid-template-columns: auto auto minmax(0, 1fr) auto auto;
                    grid-template-areas: "time badge icon end relative" ". headsign headsign headsign headsign";
                    gap: 0 10px;
                    padding: 5px 0;
                }

                .two-lines .row .time {
                    grid-area: time;
                }

                .two-lines .row .badge {
                    grid-area: badge;
                    justify-self: start;
                }

                .two-lines .row .end {
                    grid-area: end;
                    align-self: center;
                }

                .two-lines .row .relative-time {
                    grid-area: relative;
                    align-self: center;
                }

                .two-lines .row .headsign {
                    grid-area: headsign;
                    font-size: 13px;
                    line-height: 18px;
                    color: var(--secondary-text-color);
                }

                .two-lines .row.toggling-time {
                    grid-template-columns: auto minmax(0, 1fr);
                    grid-template-areas: "time details";
                    gap: 0 10px;
                    padding: 5px 0;
                }

                .two-lines .row.toggling-time .time-toggle {
                    grid-area: time;
                    align-self: center;
                }

                .two-lines .row.toggling-time .row-details {
                    grid-area: details;
                    width: 100%;
                    display: grid;
                    grid-template-columns: auto minmax(0, 1fr) auto;
                    grid-template-areas: "badge icon end" "headsign headsign headsign";
                    gap: 0 10px;
                    align-items: center;
                }

                .two-lines .row.toggling-time .row-details > .badge {
                    grid-area: badge;
                    justify-self: start;
                }

                .two-lines .row.toggling-time .row-details > .direction {
                    grid-area: icon;
                    align-self: center;
                }

                .two-lines .row.toggling-time .row-details > .end {
                    grid-area: end;
                    align-self: center;
                }

                .two-lines .row.toggling-time .row-details > .headsign {
                    grid-area: headsign;
                    font-size: 13px;
                    line-height: 18px;
                    color: var(--secondary-text-color);
                }

                .countdown {
                    flex: none;
                    font-size: 32px;
                    font-weight: var(--ha-font-weight-bold, 700);
                    line-height: 1.1;
                    white-space: nowrap;
                }

                /* Its own line height, so the smaller text doesn't make the countdown's line taller. */
                .unit {
                    line-height: 1;
                    font-size: 16px;
                    font-weight: var(--ha-font-weight-medium, 500);
                }

                /* A line known by a long name rather than a number wraps inside its badge at its spaces. A word never splits:
                   the badge is at least as wide as its longest word, as a flight number cut in two reads as another flight. */
                .badge {
                    flex: none;
                    box-sizing: border-box;
                    min-width: min-content;
                    max-width: 40cqw;
                    text-align: center;
                    font-weight: var(--ha-font-weight-bold, 700);
                    overflow-wrap: break-word;
                }

                .badge .line {
                    display: inline-block;
                    min-width: 24px;
                }

                /* As tall as a line of the badge's text and centred in it, so a badge with an icon is the same height as the
                   ones with a number, the large one's line being taller than the icon. A line box around the icon, its own on
                   the baseline or ha-icon's around the inline svg, would add room for descenders. */
                .badge .line.icon {
                    display: inline-flex;
                    align-items: center;
                    justify-content: center;
                    height: 1lh;
                    vertical-align: top;
                }

                .badge .line ha-icon {
                    display: flex;
                    --mdc-icon-size: 18px;
                }

                /* A number centred by its capitals rather than by the font's line box, which leaves room for descenders under
                   it. Trimmed to the capitals, the padding puts back exactly the room trimmed, so the badge keeps its height, and
                   the top is rounded down to a whole pixel, so every badge's number rounds the same way. Without text-box the
                   padding would only add to the line, so it waits for support. On the badge's baseline the trimmed number would
                   sit lower in the badge's own line, which would grow by it, so it hangs from the top as the icon does. */
                @supports (text-box: trim-both cap alphabetic) {
                    .badge .line:not(.icon) {
                        vertical-align: top;
                        text-box: trim-both cap alphabetic;
                        padding-top: round(down, (1lh - 1cap) / 2, 1px);
                        padding-bottom: calc(1lh - 1cap - round(down, (1lh - 1cap) / 2, 1px));
                    }
                }

                .badge.large {
                    padding: 4px 9px;
                    border-radius: 9px;
                    font-size: 17px;
                    line-height: 24px;
                }

                .badge.small {
                    padding: 1px 6px;
                    border-radius: 8px;
                    font-size: 13px;
                    line-height: 18px;
                }

                .rows .badge.small,
                .c-stops .badge {
                    min-width: var(--badge-width, min-content);
                }

                /* The divider over the later departures stops short of the card's edge when their last column has a name,
                   such as Gate or Track, which ends its line. */
                .rule {
                    display: flex;
                    align-items: center;
                    gap: 8px;
                    height: 1px;
                    margin-top: 8px;
                    font-size: 11px;
                    line-height: 1;
                    color: var(--secondary-text-color);
                }

                /* Centred between the next departure's lit area and the first row's, which the line itself is not. */
                .rule > span {
                    position: relative;
                    top: -1px;
                }

                .rule::before {
                    content: "";
                    flex: 1;
                    height: 1px;
                    background: var(--divider-color);
                }

                /* The next departure, the divider and this padding take 53 px, and with the stop's name as the title, the
                   card's padding and its title row it ends on a sections view's row every two departures, at any width. */
                .rows {
                    padding-top: 1px;
                }

                /* A later departure is one line, 32 px, with its destination taking the room left and cut short when it is
                   longer. On two lines it is 48 px. */
                .row {
                    box-sizing: border-box;
                    display: flex;
                    align-items: center;
                    gap: 10px;
                    min-height: 32px;
                    padding: 6px 0;
                    font-size: 14px;
                    line-height: 20px;
                }

                .row .end {
                    order: 1;
                }

                .row .relative-time {
                    order: 2;
                    flex: none;
                    color: var(--secondary-text-color);
                    font-size: 12px;
                    font-weight: var(--ha-font-weight-bold, 700);
                    line-height: 16px;
                    text-align: end;
                    white-space: nowrap;
                }

                /* As wide as the widest time in its list, its day included, which alignBadges measures, so the widest starts at
                   the card's edge as the next departure's badge does. Ending at the column's end, so every time is as far from
                   its line and the clock times line up, with a day standing out in front. */
                .time,
                .time-toggle {
                    flex: none;
                    min-width: var(--time-width, 0);
                    text-align: end;
                    font-weight: var(--ha-font-weight-bold, 700);
                    white-space: nowrap;
                    font-variant-numeric: proportional-nums;
                }

                .row-details {
                    flex: 1 1 auto;
                    min-width: 0;
                    display: flex;
                    align-items: center;
                    gap: 10px;
                }

                /* The day in front of a time that isn't today: quieter than the time, but there. Its own line height, so the
                   smaller text doesn't make its row taller. */
                .day {
                    line-height: 1;
                    font-size: 11px;
                    font-weight: var(--ha-font-weight-medium, 500);
                    color: var(--secondary-text-color);
                }

                .row .headsign {
                    flex: 1 1 auto;
                    min-width: 0;
                }

                /* A departure's popup, in the top layer over the page, placed by showDetails. */
                .details {
                    box-sizing: border-box;
                    inset: auto;
                    margin: 0;
                    padding: 12px 14px;
                    border: 1px solid var(--divider-color);
                    border-radius: 12px;
                    /* The card's colour over the page's, as a theme's card may be see-through and the popup lies over rows. */
                    background:
                        linear-gradient(var(--ha-card-background, var(--card-background-color, #fff)) 0 0),
                        var(--primary-background-color, #fff);
                    color: var(--primary-text-color);
                    box-shadow: 0 8px 24px rgba(0, 0, 0, 0.35);
                    font-size: 13px;
                    line-height: 20px;
                    font-variant-numeric: tabular-nums;
                }

                .details-title {
                    display: flex;
                    align-items: center;
                    gap: 8px;
                    margin-bottom: 6px;
                    font-size: 14px;
                    font-weight: var(--ha-font-weight-medium, 500);
                }

                .details-title .headsign {
                    flex: 1;
                    min-width: 0;
                    overflow-wrap: break-word;
                }

                /* A round icon button, standing out of the popup's padding by as much as its disc is larger than its icon. */
                .close {
                    --mdc-icon-size: 20px;
                    flex: none;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    width: 32px;
                    height: 32px;
                    margin: -6px -6px -6px 0;
                    padding: 0;
                    border: 0;
                    border-radius: 50%;
                    background: none;
                    color: var(--secondary-text-color);
                    cursor: pointer;
                }

                .close ha-icon {
                    display: flex;
                }

                @media (hover: hover) {
                    .close:hover {
                        background: color-mix(in srgb, var(--secondary-text-color) 12%, transparent);
                        color: var(--primary-text-color);
                    }
                }

                .close:focus-visible {
                    outline: 2px solid var(--primary-color);
                    outline-offset: 1px;
                }

                .details dl {
                    display: grid;
                    grid-template-columns: auto minmax(0, 1fr);
                    gap: 0 12px;
                    margin: 0;
                }

                .details dt {
                    color: var(--secondary-text-color);
                }

                .details dd {
                    margin: 0;
                    overflow-wrap: break-word;
                }

                .details .live {
                    vertical-align: -2px;
                }

                /* Where the data comes from, as its terms ask, under what it says. */
                .notice-icon {
                    --mdc-icon-size: 18px;
                    display: flex;
                    flex: none;
                    color: var(--warning-color, #ffa600);
                }

                .notice-text {
                    margin: 0 0 6px;
                    font-size: 13px;
                    line-height: 18px;
                    overflow-wrap: anywhere;
                }

                .details .attribution {
                    margin-top: 8px;
                    font-size: 11px;
                    line-height: 15px;
                    color: var(--secondary-text-color);
                    overflow-wrap: anywhere;
                }

                .late,
                .early,
                .on-time {
                    white-space: nowrap;
                }

                .on-time {
                    color: var(--success-color, #43a047);
                }

                .row.cancelled .headsign,
                .row.cancelled .time,
                .row.came-in .headsign,
                .row.came-in .time,
                .row.came-in .time-toggle {
                    color: var(--secondary-text-color);
                }

                /* A cancelled line's badge is a ring in the theme's own text colours, readable on any card, light or dark. */
                .badge.cancelled {
                    background: none;
                    color: var(--secondary-text-color);
                    box-shadow: inset 0 0 0 2px var(--secondary-text-color);
                }

                .row.came-in .badge {
                    opacity: 0.55;
                }

                /* One that has come in is good news, not a problem, so not in a notice's red. */
                .arrived {
                    color: var(--success-color, #43a047);
                    font-weight: var(--ha-font-weight-medium, 500);
                }

                /* A direction icon is a size larger than the text around it, so its arrow reads at a glance. Centred on the
                   capitals by the font's own measure, which in a row is also the badge's and the row's centre: middle puts
                   it on the lowercase letters, and the offset lifts it by half the difference. With 2 px of it above and
                   below left out of the line, a row with one is as tall as one without, on two lines too. */
                .direction {
                    --mdc-icon-size: 17px;
                    position: relative;
                    top: calc(0.5ex - 0.5cap);
                    width: 17px;
                    height: 17px;
                    display: inline-flex;
                    vertical-align: middle;
                    margin-block: -2px;
                    margin-inline-end: 4px;
                    color: var(--secondary-text-color);
                }

                /* A departure with a notice in its popup is information, not a choice, so not in the primary colour. */
                .direction.noted,
                .noted {
                    color: var(--info-color, #039be5);
                }

                .noted {
                    font-weight: var(--ha-font-weight-medium, 500);
                }

                .direction.landed {
                    color: var(--success-color, #43a047);
                }

                /* MDI leaves a margin inside an icon's box, at this size about a pixel more than the text or icon under it
                   has, so the icon starts a pixel early and its drawing lines up with the line under it. */
                .next .direction {
                    margin-inline-start: -1px;
                    --mdc-icon-size: 21px;
                    width: 21px;
                    height: 21px;
                }

                .struck {
                    text-decoration: line-through;
                }

                .live {
                    --mdc-icon-size: 14px;
                    width: 14px;
                    height: 14px;
                    display: inline-flex;
                    color: var(--success-color, #43a047);
                }

                .late {
                    color: var(--warning-color, #ffa600);
                    font-weight: var(--ha-font-weight-medium, 500);
                }

                .early {
                    color: var(--success-color, #43a047);
                    font-weight: var(--ha-font-weight-medium, 500);
                }

                .alert {
                    color: var(--error-color, #db4437);
                    font-weight: var(--ha-font-weight-medium, 500);
                }

                /* A notice for the whole stop, such as track works, is shown whole, however many lines it takes: it is what
                   a rider most needs to read. */
                .stop-notice {
                    display: flex;
                    align-items: flex-start;
                    gap: 6px;
                    margin-top: 4px;
                    padding: 4px 8px;
                    border-radius: 8px;
                    font-size: 13px;
                    line-height: 20px;
                    color: var(--primary-text-color);
                    background: color-mix(in srgb, var(--warning-color, #ffa600) 12%, transparent);
                }

                .stop-notice span {
                    min-width: 0;
                    overflow-wrap: anywhere;
                }

                /* A flex box, as the inline-flex ha-svg-icon inside it would otherwise sit on a 20 px line of its own and
                   drop 2.5 px. The margin centres the triangle on the capitals, which sit 1 px above the line's middle. */
                .stop-notice ha-icon {
                    --mdc-icon-size: 16px;
                    display: flex;
                    flex: none;
                    width: 16px;
                    height: 16px;
                    margin-top: 1px;
                    color: var(--warning-color, #ffa600);
                }

                /* Held, the stops' headings keep to one line too, cut short when they don't fit, so the least rows hold. */
                .held .heading {
                    flex-wrap: nowrap;
                }

                .held .name {
                    min-width: 0;
                    white-space: nowrap;
                    overflow: hidden;
                    text-overflow: ellipsis;
                }
            `,
      fadeStyles
    ];
  }
};
__decorateClass([
  n4({ attribute: false })
], DeparturesCard.prototype, "hass", 2);
__decorateClass([
  n4({ attribute: false })
], DeparturesCard.prototype, "layout", 2);
__decorateClass([
  r5()
], DeparturesCard.prototype, "config", 2);
__decorateClass([
  r5()
], DeparturesCard.prototype, "narrow", 2);
__decorateClass([
  r5()
], DeparturesCard.prototype, "lineFit", 2);
__decorateClass([
  r5()
], DeparturesCard.prototype, "subBelow", 2);
__decorateClass([
  r5()
], DeparturesCard.prototype, "toggledTimes", 2);
__decorateClass([
  r5()
], DeparturesCard.prototype, "open", 2);
DeparturesCard = __decorateClass([
  t3("departures-card")
], DeparturesCard);
export {
  DeparturesCard
};
