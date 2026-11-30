/* @ds-bundle: {"namespace":"RegistryHub","components":[{"name":"Breadcrumbs","sourcePath":"components/layout/Breadcrumbs/Breadcrumbs.jsx"},{"name":"CallVolume","sourcePath":"components/common/CallVolume/CallVolume.jsx"},{"name":"EmptyState","sourcePath":"components/common/EmptyState/EmptyState.jsx"},{"name":"ErrorState","sourcePath":"components/common/ErrorState/ErrorState.jsx"},{"name":"HealthDot","sourcePath":"components/common/HealthDot/HealthDot.jsx"},{"name":"Icon","sourcePath":"components/common/Icon/Icon.jsx"},{"name":"MethodBadge","sourcePath":"components/common/MethodBadge/MethodBadge.jsx"},{"name":"Modal","sourcePath":"components/common/Modal/Modal.jsx"},{"name":"Segmented","sourcePath":"components/common/Segmented/Segmented.jsx"},{"name":"ServiceRef","sourcePath":"components/common/ServiceRef/ServiceRef.jsx"},{"name":"Skeleton","sourcePath":"components/common/Skeleton/Skeleton.jsx"},{"name":"Snackbar","sourcePath":"components/common/Snackbar/Snackbar.jsx"},{"name":"SortableHeader","sourcePath":"components/common/SortableHeader/SortableHeader.jsx"},{"name":"TableSkeleton","sourcePath":"components/common/TableSkeleton/TableSkeleton.jsx"},{"name":"TopBar","sourcePath":"components/layout/TopBar/TopBar.jsx"}],"sourceHashes":{"components/layout/Breadcrumbs/Breadcrumbs.jsx":"9403bc8fd205","components/layout/Breadcrumbs/Breadcrumbs.d.ts":"61dac37f4059","components/layout/Breadcrumbs/Breadcrumbs.prompt.md":"29af6cb1a3e2","components/common/CallVolume/CallVolume.jsx":"e085ea7eeeb5","components/common/CallVolume/CallVolume.d.ts":"a3568b871ae9","components/common/CallVolume/CallVolume.prompt.md":"23864bebd91f","components/common/EmptyState/EmptyState.jsx":"aaef6f2b97f2","components/common/EmptyState/EmptyState.d.ts":"06f65a15b4bb","components/common/EmptyState/EmptyState.prompt.md":"040364392fd7","components/common/ErrorState/ErrorState.jsx":"aed6761eb81b","components/common/ErrorState/ErrorState.d.ts":"e1638eb79293","components/common/ErrorState/ErrorState.prompt.md":"8525e3cd0476","components/common/HealthDot/HealthDot.jsx":"0af5dfc239ba","components/common/HealthDot/HealthDot.d.ts":"3385e9e04a29","components/common/HealthDot/HealthDot.prompt.md":"7e78f162995d","components/common/Icon/Icon.jsx":"0ed64bce17e7","components/common/Icon/Icon.d.ts":"2451b4e994cf","components/common/Icon/Icon.prompt.md":"8225c408650e","components/common/MethodBadge/MethodBadge.jsx":"99cd924c30be","components/common/MethodBadge/MethodBadge.d.ts":"1f045d141b99","components/common/MethodBadge/MethodBadge.prompt.md":"bc1afe4de022","components/common/Modal/Modal.jsx":"67d44f49ae73","components/common/Modal/Modal.d.ts":"af632c3720f4","components/common/Modal/Modal.prompt.md":"ede3894199be","components/common/Segmented/Segmented.jsx":"e0f714cdefa6","components/common/Segmented/Segmented.d.ts":"ad394ebee694","components/common/Segmented/Segmented.prompt.md":"80014c87ddb0","components/common/ServiceRef/ServiceRef.jsx":"fd97aef2ebe3","components/common/ServiceRef/ServiceRef.d.ts":"e3af9814f710","components/common/ServiceRef/ServiceRef.prompt.md":"f7521fc6c4d3","components/common/Skeleton/Skeleton.jsx":"9b45aca60c0b","components/common/Skeleton/Skeleton.d.ts":"e444ac7ddff0","components/common/Skeleton/Skeleton.prompt.md":"6e4e13b0f3fd","components/common/Snackbar/Snackbar.jsx":"96fc2a9b7a5c","components/common/Snackbar/Snackbar.d.ts":"087346dfacdc","components/common/Snackbar/Snackbar.prompt.md":"58aea4ea8450","components/common/SortableHeader/SortableHeader.jsx":"51901307564f","components/common/SortableHeader/SortableHeader.d.ts":"f320689b923f","components/common/SortableHeader/SortableHeader.prompt.md":"6f474bed4fdd","components/common/TableSkeleton/TableSkeleton.jsx":"aa482de4496b","components/common/TableSkeleton/TableSkeleton.d.ts":"fa40e00c9c3d","components/common/TableSkeleton/TableSkeleton.prompt.md":"1934e03bdebc","components/layout/TopBar/TopBar.jsx":"b2b98ab91923","components/layout/TopBar/TopBar.d.ts":"791cbd6a8a1a","components/layout/TopBar/TopBar.prompt.md":"cc69bcc6a63e"},"inlinedExternals":[],"builtBy":"cc-design-sync"} */
"use strict";
var RegistryHub = (() => {
  var __create = Object.create;
  var __defProp = Object.defineProperty;
  var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
  var __getOwnPropNames = Object.getOwnPropertyNames;
  var __getProtoOf = Object.getPrototypeOf;
  var __hasOwnProp = Object.prototype.hasOwnProperty;
  var __esm = (fn2, res, err) => function __init() {
    if (err) throw err[0];
    try {
      return fn2 && (res = (0, fn2[__getOwnPropNames(fn2)[0]])(fn2 = 0)), res;
    } catch (e) {
      throw err = [e], e;
    }
  };
  var __commonJS = (cb, mod) => function __require() {
    try {
      return mod || (0, cb[__getOwnPropNames(cb)[0]])((mod = { exports: {} }).exports, mod), mod.exports;
    } catch (e) {
      throw mod = 0, e;
    }
  };
  var __export = (target, all) => {
    for (var name in all)
      __defProp(target, name, { get: all[name], enumerable: true });
  };
  var __copyProps = (to, from, except, desc) => {
    if (from && typeof from === "object" || typeof from === "function") {
      for (let key of __getOwnPropNames(from))
        if (!__hasOwnProp.call(to, key) && key !== except)
          __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
    }
    return to;
  };
  var __toESM = (mod, isNodeMode, target) => (target = mod != null ? __create(__getProtoOf(mod)) : {}, __copyProps(
    // If the importer is in node compatibility mode or this is not an ESM
    // file that has been converted to a CommonJS file using a Babel-
    // compatible transform (i.e. "__esModule" has not been set), then set
    // "default" to the CommonJS "module.exports" for node compatibility.
    isNodeMode || !mod || !mod.__esModule ? __defProp(target, "default", { value: mod, enumerable: true }) : target,
    mod
  ));
  var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);

  // <define:import.meta.env>
  var init_define_import_meta_env = __esm({
    "<define:import.meta.env>"() {
    }
  });

  // shim:react-shim
  var require_react_shim = __commonJS({
    "shim:react-shim"(exports, module) {
      init_define_import_meta_env();
      var R = window.React;
      function np(p, k2) {
        var o = {};
        for (var x2 in p) if (x2 !== "children") o[x2] = p[x2];
        if (k2 !== void 0) o.key = k2;
        return o;
      }
      function jsx(t, p, k2) {
        var c = p && p.children;
        return c === void 0 ? R.createElement(t, np(p, k2)) : R.createElement(t, np(p, k2), c);
      }
      function jsxs(t, p, k2) {
        return R.createElement.apply(R, [t, np(p, k2)].concat(p.children));
      }
      module.exports = R;
      module.exports.jsx = jsx;
      module.exports.jsxs = jsxs;
      module.exports.jsxDEV = function(t, p, k2, s) {
        return (s ? jsxs : jsx)(t, p, k2);
      };
      module.exports.Fragment = R.Fragment;
    }
  });

  // dist-lib/index.es.js
  var index_es_exports = {};
  __export(index_es_exports, {
    Breadcrumbs: () => yn,
    CallVolume: () => Tn,
    EmptyState: () => an,
    ErrorState: () => On,
    HealthDot: () => Nn,
    Icon: () => j,
    MethodBadge: () => Sn,
    Modal: () => Rn,
    Segmented: () => fn,
    ServiceRef: () => Cn,
    Skeleton: () => gn,
    Snackbar: () => Ln,
    SortableHeader: () => bn,
    TableSkeleton: () => An,
    TopBar: () => In
  });
  init_define_import_meta_env();
  var import_jsx_runtime = __toESM(require_react_shim(), 1);
  var import_react = __toESM(require_react_shim(), 1);
  var g = (i) => typeof i == "string";
  var B = () => {
    let i, e;
    const t = new Promise((n, s) => {
      i = n, e = s;
    });
    return t.resolve = i, t.reject = e, t;
  };
  var pe = (i) => i == null ? "" : "" + i;
  var Be = (i, e, t) => {
    i.forEach((n) => {
      e[n] && (t[n] = e[n]);
    });
  };
  var Ye = /###/g;
  var he = (i) => i && i.indexOf("###") > -1 ? i.replace(Ye, ".") : i;
  var fe = (i) => !i || g(i);
  var Y = (i, e, t) => {
    const n = g(e) ? e.split(".") : e;
    let s = 0;
    for (; s < n.length - 1; ) {
      if (fe(i)) return {};
      const a = he(n[s]);
      !i[a] && t && (i[a] = new t()), Object.prototype.hasOwnProperty.call(i, a) ? i = i[a] : i = {}, ++s;
    }
    return fe(i) ? {} : {
      obj: i,
      k: he(n[s])
    };
  };
  var ge = (i, e, t) => {
    const {
      obj: n,
      k: s
    } = Y(i, e, Object);
    if (n !== void 0 || e.length === 1) {
      n[s] = t;
      return;
    }
    let a = e[e.length - 1], o = e.slice(0, e.length - 1), r = Y(i, o, Object);
    for (; r.obj === void 0 && o.length; )
      a = `${o[o.length - 1]}.${a}`, o = o.slice(0, o.length - 1), r = Y(i, o, Object), r?.obj && typeof r.obj[`${r.k}.${a}`] < "u" && (r.obj = void 0);
    r.obj[`${r.k}.${a}`] = t;
  };
  var We = (i, e, t, n) => {
    const {
      obj: s,
      k: a
    } = Y(i, e, Object);
    s[a] = s[a] || [], s[a].push(t);
  };
  var Q = (i, e) => {
    const {
      obj: t,
      k: n
    } = Y(i, e);
    if (t && Object.prototype.hasOwnProperty.call(t, n))
      return t[n];
  };
  var je = (i, e, t) => {
    const n = Q(i, t);
    return n !== void 0 ? n : Q(e, t);
  };
  var Ie = (i, e, t) => {
    for (const n in e)
      n !== "__proto__" && n !== "constructor" && (n in i ? g(i[n]) || i[n] instanceof String || g(e[n]) || e[n] instanceof String ? t && (i[n] = e[n]) : Ie(i[n], e[n], t) : i[n] = e[n]);
    return i;
  };
  var U = (i) => i.replace(/[\-\[\]\/\{\}\(\)\*\+\?\.\\\^\$\|]/g, "\\$&");
  var Ke = {
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;",
    "/": "&#x2F;"
  };
  var qe = (i) => g(i) ? i.replace(/[&<>"'\/]/g, (e) => Ke[e]) : i;
  var ze = class {
    constructor(e) {
      this.capacity = e, this.regExpMap = /* @__PURE__ */ new Map(), this.regExpQueue = [];
    }
    getRegExp(e) {
      const t = this.regExpMap.get(e);
      if (t !== void 0)
        return t;
      const n = new RegExp(e);
      return this.regExpQueue.length === this.capacity && this.regExpMap.delete(this.regExpQueue.shift()), this.regExpMap.set(e, n), this.regExpQueue.push(e), n;
    }
  };
  var Je = [" ", ",", "?", "!", ";"];
  var Qe = new ze(20);
  var Xe = (i, e, t) => {
    e = e || "", t = t || "";
    const n = Je.filter((o) => e.indexOf(o) < 0 && t.indexOf(o) < 0);
    if (n.length === 0) return true;
    const s = Qe.getRegExp(`(${n.map((o) => o === "?" ? "\\?" : o).join("|")})`);
    let a = !s.test(i);
    if (!a) {
      const o = i.indexOf(t);
      o > 0 && !s.test(i.substring(0, o)) && (a = true);
    }
    return a;
  };
  var ie = (i, e, t = ".") => {
    if (!i) return;
    if (i[e])
      return Object.prototype.hasOwnProperty.call(i, e) ? i[e] : void 0;
    const n = e.split(t);
    let s = i;
    for (let a = 0; a < n.length; ) {
      if (!s || typeof s != "object")
        return;
      let o, r = "";
      for (let l = a; l < n.length; ++l)
        if (l !== a && (r += t), r += n[l], o = s[r], o !== void 0) {
          if (["string", "number", "boolean"].indexOf(typeof o) > -1 && l < n.length - 1)
            continue;
          a += l - a + 1;
          break;
        }
      s = o;
    }
    return s;
  };
  var K = (i) => i?.replace(/_/g, "-");
  var Ze = {
    type: "logger",
    log(i) {
      this.output("log", i);
    },
    warn(i) {
      this.output("warn", i);
    },
    error(i) {
      this.output("error", i);
    },
    output(i, e) {
      console?.[i]?.apply?.(console, e);
    }
  };
  var X = class _X {
    constructor(e, t = {}) {
      this.init(e, t);
    }
    init(e, t = {}) {
      this.prefix = t.prefix || "i18next:", this.logger = e || Ze, this.options = t, this.debug = t.debug;
    }
    log(...e) {
      return this.forward(e, "log", "", true);
    }
    warn(...e) {
      return this.forward(e, "warn", "", true);
    }
    error(...e) {
      return this.forward(e, "error", "");
    }
    deprecate(...e) {
      return this.forward(e, "warn", "WARNING DEPRECATED: ", true);
    }
    forward(e, t, n, s) {
      return s && !this.debug ? null : (g(e[0]) && (e[0] = `${n}${this.prefix} ${e[0]}`), this.logger[t](e));
    }
    create(e) {
      return new _X(this.logger, {
        prefix: `${this.prefix}:${e}:`,
        ...this.options
      });
    }
    clone(e) {
      return e = e || this.options, e.prefix = e.prefix || this.prefix, new _X(this.logger, e);
    }
  };
  var x = new X();
  var ee = class {
    constructor() {
      this.observers = {};
    }
    on(e, t) {
      return e.split(" ").forEach((n) => {
        this.observers[n] || (this.observers[n] = /* @__PURE__ */ new Map());
        const s = this.observers[n].get(t) || 0;
        this.observers[n].set(t, s + 1);
      }), this;
    }
    off(e, t) {
      if (this.observers[e]) {
        if (!t) {
          delete this.observers[e];
          return;
        }
        this.observers[e].delete(t);
      }
    }
    emit(e, ...t) {
      this.observers[e] && Array.from(this.observers[e].entries()).forEach(([s, a]) => {
        for (let o = 0; o < a; o++)
          s(...t);
      }), this.observers["*"] && Array.from(this.observers["*"].entries()).forEach(([s, a]) => {
        for (let o = 0; o < a; o++)
          s.apply(s, [e, ...t]);
      });
    }
  };
  var Ee = class extends ee {
    constructor(e, t = {
      ns: ["translation"],
      defaultNS: "translation"
    }) {
      super(), this.data = e || {}, this.options = t, this.options.keySeparator === void 0 && (this.options.keySeparator = "."), this.options.ignoreJSONStructure === void 0 && (this.options.ignoreJSONStructure = true);
    }
    addNamespaces(e) {
      this.options.ns.indexOf(e) < 0 && this.options.ns.push(e);
    }
    removeNamespaces(e) {
      const t = this.options.ns.indexOf(e);
      t > -1 && this.options.ns.splice(t, 1);
    }
    getResource(e, t, n, s = {}) {
      const a = s.keySeparator !== void 0 ? s.keySeparator : this.options.keySeparator, o = s.ignoreJSONStructure !== void 0 ? s.ignoreJSONStructure : this.options.ignoreJSONStructure;
      let r;
      e.indexOf(".") > -1 ? r = e.split(".") : (r = [e, t], n && (Array.isArray(n) ? r.push(...n) : g(n) && a ? r.push(...n.split(a)) : r.push(n)));
      const l = Q(this.data, r);
      return !l && !t && !n && e.indexOf(".") > -1 && (e = r[0], t = r[1], n = r.slice(2).join(".")), l || !o || !g(n) ? l : ie(this.data?.[e]?.[t], n, a);
    }
    addResource(e, t, n, s, a = {
      silent: false
    }) {
      const o = a.keySeparator !== void 0 ? a.keySeparator : this.options.keySeparator;
      let r = [e, t];
      n && (r = r.concat(o ? n.split(o) : n)), e.indexOf(".") > -1 && (r = e.split("."), s = t, t = r[1]), this.addNamespaces(t), ge(this.data, r, s), a.silent || this.emit("added", e, t, n, s);
    }
    addResources(e, t, n, s = {
      silent: false
    }) {
      for (const a in n)
        (g(n[a]) || Array.isArray(n[a])) && this.addResource(e, t, a, n[a], {
          silent: true
        });
      s.silent || this.emit("added", e, t, n);
    }
    addResourceBundle(e, t, n, s, a, o = {
      silent: false,
      skipCopy: false
    }) {
      let r = [e, t];
      e.indexOf(".") > -1 && (r = e.split("."), s = n, n = t, t = r[1]), this.addNamespaces(t);
      let l = Q(this.data, r) || {};
      o.skipCopy || (n = JSON.parse(JSON.stringify(n))), s ? Ie(l, n, a) : l = {
        ...l,
        ...n
      }, ge(this.data, r, l), o.silent || this.emit("added", e, t, n);
    }
    removeResourceBundle(e, t) {
      this.hasResourceBundle(e, t) && delete this.data[e][t], this.removeNamespaces(t), this.emit("removed", e, t);
    }
    hasResourceBundle(e, t) {
      return this.getResource(e, t) !== void 0;
    }
    getResourceBundle(e, t) {
      return t || (t = this.options.defaultNS), this.getResource(e, t);
    }
    getDataByLanguage(e) {
      return this.data[e];
    }
    hasLanguageSomeTranslations(e) {
      const t = this.getDataByLanguage(e);
      return !!(t && Object.keys(t) || []).find((s) => t[s] && Object.keys(t[s]).length > 0);
    }
    toJSON() {
      return this.data;
    }
  };
  var ve = {
    processors: {},
    addPostProcessor(i) {
      this.processors[i.name] = i;
    },
    handle(i, e, t, n, s) {
      return i.forEach((a) => {
        e = this.processors[a]?.process(e, t, n, s) ?? e;
      }), e;
    }
  };
  var De = /* @__PURE__ */ Symbol("i18next/PATH_KEY");
  function et() {
    const i = [], e = /* @__PURE__ */ Object.create(null);
    let t;
    return e.get = (n, s) => (t?.revoke?.(), s === De ? i : (i.push(s), t = Proxy.revocable(n, e), t.proxy)), Proxy.revocable(/* @__PURE__ */ Object.create(null), e).proxy;
  }
  function V(i, e) {
    const {
      [De]: t
    } = i(et()), n = e?.keySeparator ?? ".", s = e?.nsSeparator ?? ":";
    if (t.length > 1 && s) {
      const a = e?.ns, o = Array.isArray(a) ? a : null;
      if (o && o.length > 1 && o.slice(1).includes(t[0]))
        return `${t[0]}${s}${t.slice(1).join(n)}`;
    }
    return t.join(n);
  }
  var me = {};
  var te = (i) => !g(i) && typeof i != "boolean" && typeof i != "number";
  var Z = class _Z extends ee {
    constructor(e, t = {}) {
      super(), Be(["resourceStore", "languageUtils", "pluralResolver", "interpolator", "backendConnector", "i18nFormat", "utils"], e, this), this.options = t, this.options.keySeparator === void 0 && (this.options.keySeparator = "."), this.logger = x.create("translator");
    }
    changeLanguage(e) {
      e && (this.language = e);
    }
    exists(e, t = {
      interpolation: {}
    }) {
      const n = {
        ...t
      };
      if (e == null) return false;
      const s = this.resolve(e, n);
      if (s?.res === void 0) return false;
      const a = te(s.res);
      return !(n.returnObjects === false && a);
    }
    extractFromKey(e, t) {
      let n = t.nsSeparator !== void 0 ? t.nsSeparator : this.options.nsSeparator;
      n === void 0 && (n = ":");
      const s = t.keySeparator !== void 0 ? t.keySeparator : this.options.keySeparator;
      let a = t.ns || this.options.defaultNS || [];
      const o = n && e.indexOf(n) > -1, r = !this.options.userDefinedKeySeparator && !t.keySeparator && !this.options.userDefinedNsSeparator && !t.nsSeparator && !Xe(e, n, s);
      if (o && !r) {
        const l = e.match(this.interpolator.nestingRegexp);
        if (l && l.length > 0)
          return {
            key: e,
            namespaces: g(a) ? [a] : a
          };
        const c = e.split(n);
        (n !== s || n === s && this.options.ns.indexOf(c[0]) > -1) && (a = c.shift()), e = c.join(s);
      }
      return {
        key: e,
        namespaces: g(a) ? [a] : a
      };
    }
    translate(e, t, n) {
      let s = typeof t == "object" ? {
        ...t
      } : t;
      if (typeof s != "object" && this.options.overloadTranslationOptionHandler && (s = this.options.overloadTranslationOptionHandler(arguments)), typeof s == "object" && (s = {
        ...s
      }), s || (s = {}), e == null) return "";
      typeof e == "function" && (e = V(e, {
        ...this.options,
        ...s
      })), Array.isArray(e) || (e = [String(e)]), e = e.map((b) => typeof b == "function" ? V(b, {
        ...this.options,
        ...s
      }) : String(b));
      const a = s.returnDetails !== void 0 ? s.returnDetails : this.options.returnDetails, o = s.keySeparator !== void 0 ? s.keySeparator : this.options.keySeparator, {
        key: r,
        namespaces: l
      } = this.extractFromKey(e[e.length - 1], s), c = l[l.length - 1];
      let d = s.nsSeparator !== void 0 ? s.nsSeparator : this.options.nsSeparator;
      d === void 0 && (d = ":");
      const u = s.lng || this.language, h = s.appendNamespaceToCIMode || this.options.appendNamespaceToCIMode;
      if (u?.toLowerCase() === "cimode")
        return h ? a ? {
          res: `${c}${d}${r}`,
          usedKey: r,
          exactUsedKey: r,
          usedLng: u,
          usedNS: c,
          usedParams: this.getUsedParamsDetails(s)
        } : `${c}${d}${r}` : a ? {
          res: r,
          usedKey: r,
          exactUsedKey: r,
          usedLng: u,
          usedNS: c,
          usedParams: this.getUsedParamsDetails(s)
        } : r;
      const f = this.resolve(e, s);
      let p = f?.res;
      const T = f?.usedKey || r, O = f?.exactUsedKey || r, L = ["[object Number]", "[object Function]", "[object RegExp]"], _ = s.joinArrays !== void 0 ? s.joinArrays : this.options.joinArrays, y = !this.i18nFormat || this.i18nFormat.handleAsObject, m = s.count !== void 0 && !g(s.count), N = _Z.hasDefaultValue(s), S = m ? this.pluralResolver.getSuffix(u, s.count, s) : "", R = s.ordinal && m ? this.pluralResolver.getSuffix(u, s.count, {
        ordinal: false
      }) : "", le = m && !s.ordinal && s.count === 0, w = le && s[`defaultValue${this.options.pluralSeparator}zero`] || s[`defaultValue${S}`] || s[`defaultValue${R}`] || s.defaultValue;
      let D = p;
      y && !p && N && (D = w);
      const Ue = te(D), ke = Object.prototype.toString.apply(D);
      if (y && D && Ue && L.indexOf(ke) < 0 && !(g(_) && Array.isArray(D))) {
        if (!s.returnObjects && !this.options.returnObjects) {
          this.options.returnedObjectHandler || this.logger.warn("accessing an object - but returnObjects options is not enabled!");
          const b = this.options.returnedObjectHandler ? this.options.returnedObjectHandler(T, D, {
            ...s,
            ns: l
          }) : `key '${r} (${this.language})' returned an object instead of string.`;
          return a ? (f.res = b, f.usedParams = this.getUsedParamsDetails(s), f) : b;
        }
        if (o) {
          const b = Array.isArray(D), v = b ? [] : {}, ce = b ? O : T;
          for (const P in D)
            if (Object.prototype.hasOwnProperty.call(D, P)) {
              const M = `${ce}${o}${P}`;
              N && !p ? v[P] = this.translate(M, {
                ...s,
                defaultValue: te(w) ? w[P] : void 0,
                joinArrays: false,
                ns: l
              }) : v[P] = this.translate(M, {
                ...s,
                joinArrays: false,
                ns: l
              }), v[P] === M && (v[P] = D[P]);
            }
          p = v;
        }
      } else if (y && g(_) && Array.isArray(p))
        p = p.join(_), p && (p = this.extendTranslation(p, e, s, n));
      else {
        let b = false, v = false;
        !this.isValidLookup(p) && N && (b = true, p = w), this.isValidLookup(p) || (v = true, p = r);
        const P = (s.missingKeyNoValueFallbackToKey || this.options.missingKeyNoValueFallbackToKey) && v ? void 0 : p, M = N && w !== p && this.options.updateMissing;
        if (v || b || M) {
          if (this.logger.log(M ? "updateKey" : "missingKey", u, c, r, M ? w : p), o) {
            const I = this.resolve(r, {
              ...s,
              keySeparator: false
            });
            I && I.res && this.logger.warn("Seems the loaded translations were in flat JSON format instead of nested. Either set keySeparator: false on init or make sure your translations are published in nested format.");
          }
          let G = [];
          const q = this.languageUtils.getFallbackCodes(this.options.fallbackLng, s.lng || this.language);
          if (this.options.saveMissingTo === "fallback" && q && q[0])
            for (let I = 0; I < q.length; I++)
              G.push(q[I]);
          else this.options.saveMissingTo === "all" ? G = this.languageUtils.toResolveHierarchy(s.lng || this.language) : G.push(s.lng || this.language);
          const de = (I, H, $) => {
            const ue = N && $ !== p ? $ : P;
            this.options.missingKeyHandler ? this.options.missingKeyHandler(I, c, H, ue, M, s) : this.backendConnector?.saveMissing && this.backendConnector.saveMissing(I, c, H, ue, M, s), this.emit("missingKey", I, c, H, p);
          };
          this.options.saveMissing && (this.options.saveMissingPlurals && m ? G.forEach((I) => {
            const H = this.pluralResolver.getSuffixes(I, s);
            le && s[`defaultValue${this.options.pluralSeparator}zero`] && H.indexOf(`${this.options.pluralSeparator}zero`) < 0 && H.push(`${this.options.pluralSeparator}zero`), H.forEach(($) => {
              de([I], r + $, s[`defaultValue${$}`] || w);
            });
          }) : de(G, r, w));
        }
        p = this.extendTranslation(p, e, s, f, n), v && p === r && this.options.appendNamespaceToMissingKey && (p = `${c}${d}${r}`), (v || b) && this.options.parseMissingKeyHandler && (p = this.options.parseMissingKeyHandler(this.options.appendNamespaceToMissingKey ? `${c}${d}${r}` : r, b ? p : void 0, s));
      }
      return a ? (f.res = p, f.usedParams = this.getUsedParamsDetails(s), f) : p;
    }
    extendTranslation(e, t, n, s, a) {
      if (this.i18nFormat?.parse)
        e = this.i18nFormat.parse(e, {
          ...this.options.interpolation.defaultVariables,
          ...n
        }, n.lng || this.language || s.usedLng, s.usedNS, s.usedKey, {
          resolved: s
        });
      else if (!n.skipInterpolation) {
        n.interpolation && this.interpolator.init({
          ...n,
          interpolation: {
            ...this.options.interpolation,
            ...n.interpolation
          }
        });
        const l = g(e) && (n?.interpolation?.skipOnVariables !== void 0 ? n.interpolation.skipOnVariables : this.options.interpolation.skipOnVariables);
        let c;
        if (l) {
          const u = e.match(this.interpolator.nestingRegexp);
          c = u && u.length;
        }
        let d = n.replace && !g(n.replace) ? n.replace : n;
        if (this.options.interpolation.defaultVariables && (d = {
          ...this.options.interpolation.defaultVariables,
          ...d
        }), e = this.interpolator.interpolate(e, d, n.lng || this.language || s.usedLng, n), l) {
          const u = e.match(this.interpolator.nestingRegexp), h = u && u.length;
          c < h && (n.nest = false);
        }
        !n.lng && s && s.res && (n.lng = this.language || s.usedLng), n.nest !== false && (e = this.interpolator.nest(e, (...u) => a?.[0] === u[0] && !n.context ? (this.logger.warn(`It seems you are nesting recursively key: ${u[0]} in key: ${t[0]}`), null) : this.translate(...u, t), n)), n.interpolation && this.interpolator.reset();
      }
      const o = n.postProcess || this.options.postProcess, r = g(o) ? [o] : o;
      return e != null && r?.length && n.applyPostProcessor !== false && (e = ve.handle(r, e, t, this.options && this.options.postProcessPassResolved ? {
        i18nResolved: {
          ...s,
          usedParams: this.getUsedParamsDetails(n)
        },
        ...n
      } : n, this)), e;
    }
    resolve(e, t = {}) {
      let n, s, a, o, r;
      return g(e) && (e = [e]), Array.isArray(e) && (e = e.map((l) => typeof l == "function" ? V(l, {
        ...this.options,
        ...t
      }) : l)), e.forEach((l) => {
        if (this.isValidLookup(n)) return;
        const c = this.extractFromKey(l, t), d = c.key;
        s = d;
        let u = c.namespaces;
        this.options.fallbackNS && (u = u.concat(this.options.fallbackNS));
        const h = t.count !== void 0 && !g(t.count), f = h && !t.ordinal && t.count === 0, p = t.context !== void 0 && (g(t.context) || typeof t.context == "number") && t.context !== "", T = t.lngs ? t.lngs : this.languageUtils.toResolveHierarchy(t.lng || this.language, t.fallbackLng);
        u.forEach((O) => {
          this.isValidLookup(n) || (r = O, !me[`${T[0]}-${O}`] && this.utils?.hasLoadedNamespace && !this.utils?.hasLoadedNamespace(r) && (me[`${T[0]}-${O}`] = true, this.logger.warn(`key "${s}" for languages "${T.join(", ")}" won't get resolved as namespace "${r}" was not yet loaded`, "This means something IS WRONG in your setup. You access the t function before i18next.init / i18next.loadNamespace / i18next.changeLanguage was done. Wait for the callback or Promise to resolve before accessing it!!!")), T.forEach((L) => {
            if (this.isValidLookup(n)) return;
            o = L;
            const _ = [d];
            if (this.i18nFormat?.addLookupKeys)
              this.i18nFormat.addLookupKeys(_, d, L, O, t);
            else {
              let m;
              h && (m = this.pluralResolver.getSuffix(L, t.count, t));
              const N = `${this.options.pluralSeparator}zero`, S = `${this.options.pluralSeparator}ordinal${this.options.pluralSeparator}`;
              if (h && (t.ordinal && m.indexOf(S) === 0 && _.push(d + m.replace(S, this.options.pluralSeparator)), _.push(d + m), f && _.push(d + N)), p) {
                const R = `${d}${this.options.contextSeparator || "_"}${t.context}`;
                _.push(R), h && (t.ordinal && m.indexOf(S) === 0 && _.push(R + m.replace(S, this.options.pluralSeparator)), _.push(R + m), f && _.push(R + N));
              }
            }
            let y;
            for (; y = _.pop(); )
              this.isValidLookup(n) || (a = y, n = this.getResource(L, O, y, t));
          }));
        });
      }), {
        res: n,
        usedKey: s,
        exactUsedKey: a,
        usedLng: o,
        usedNS: r
      };
    }
    isValidLookup(e) {
      return e !== void 0 && !(!this.options.returnNull && e === null) && !(!this.options.returnEmptyString && e === "");
    }
    getResource(e, t, n, s = {}) {
      return this.i18nFormat?.getResource ? this.i18nFormat.getResource(e, t, n, s) : this.resourceStore.getResource(e, t, n, s);
    }
    getUsedParamsDetails(e = {}) {
      const t = ["defaultValue", "ordinal", "context", "replace", "lng", "lngs", "fallbackLng", "ns", "keySeparator", "nsSeparator", "returnObjects", "returnDetails", "joinArrays", "postProcess", "interpolation"], n = e.replace && !g(e.replace);
      let s = n ? e.replace : e;
      if (n && typeof e.count < "u" && (s.count = e.count), this.options.interpolation.defaultVariables && (s = {
        ...this.options.interpolation.defaultVariables,
        ...s
      }), !n) {
        s = {
          ...s
        };
        for (const a of t)
          delete s[a];
      }
      return s;
    }
    static hasDefaultValue(e) {
      const t = "defaultValue";
      for (const n in e)
        if (Object.prototype.hasOwnProperty.call(e, n) && t === n.substring(0, t.length) && e[n] !== void 0)
          return true;
      return false;
    }
  };
  var _e = class {
    constructor(e) {
      this.options = e, this.supportedLngs = this.options.supportedLngs || false, this.logger = x.create("languageUtils");
    }
    getScriptPartFromCode(e) {
      if (e = K(e), !e || e.indexOf("-") < 0) return null;
      const t = e.split("-");
      return t.length === 2 || (t.pop(), t[t.length - 1].toLowerCase() === "x") ? null : this.formatLanguageCode(t.join("-"));
    }
    getLanguagePartFromCode(e) {
      if (e = K(e), !e || e.indexOf("-") < 0) return e;
      const t = e.split("-");
      return this.formatLanguageCode(t[0]);
    }
    formatLanguageCode(e) {
      if (g(e) && e.indexOf("-") > -1) {
        let t;
        try {
          t = Intl.getCanonicalLocales(e)[0];
        } catch {
        }
        return t && this.options.lowerCaseLng && (t = t.toLowerCase()), t || (this.options.lowerCaseLng ? e.toLowerCase() : e);
      }
      return this.options.cleanCode || this.options.lowerCaseLng ? e.toLowerCase() : e;
    }
    isSupportedCode(e) {
      return (this.options.load === "languageOnly" || this.options.nonExplicitSupportedLngs) && (e = this.getLanguagePartFromCode(e)), !this.supportedLngs || !this.supportedLngs.length || this.supportedLngs.indexOf(e) > -1;
    }
    getBestMatchFromCodes(e) {
      if (!e) return null;
      let t;
      return e.forEach((n) => {
        if (t) return;
        const s = this.formatLanguageCode(n);
        (!this.options.supportedLngs || this.isSupportedCode(s)) && (t = s);
      }), !t && this.options.supportedLngs && e.forEach((n) => {
        if (t) return;
        const s = this.getScriptPartFromCode(n);
        if (this.isSupportedCode(s)) return t = s;
        const a = this.getLanguagePartFromCode(n);
        if (this.isSupportedCode(a)) return t = a;
        t = this.options.supportedLngs.find((o) => {
          if (o === a) return o;
          if (!(o.indexOf("-") < 0 && a.indexOf("-") < 0) && (o.indexOf("-") > 0 && a.indexOf("-") < 0 && o.substring(0, o.indexOf("-")) === a || o.indexOf(a) === 0 && a.length > 1))
            return o;
        });
      }), t || (t = this.getFallbackCodes(this.options.fallbackLng)[0]), t;
    }
    getFallbackCodes(e, t) {
      if (!e) return [];
      if (typeof e == "function" && (e = e(t)), g(e) && (e = [e]), Array.isArray(e)) return e;
      if (!t) return e.default || [];
      let n = e[t];
      return n || (n = e[this.getScriptPartFromCode(t)]), n || (n = e[this.formatLanguageCode(t)]), n || (n = e[this.getLanguagePartFromCode(t)]), n || (n = e.default), n || [];
    }
    toResolveHierarchy(e, t) {
      const n = this.getFallbackCodes((t === false ? [] : t) || this.options.fallbackLng || [], e), s = [], a = (o) => {
        o && (this.isSupportedCode(o) ? s.push(o) : this.logger.warn(`rejecting language code not found in supportedLngs: ${o}`));
      };
      return g(e) && (e.indexOf("-") > -1 || e.indexOf("_") > -1) ? (this.options.load !== "languageOnly" && a(this.formatLanguageCode(e)), this.options.load !== "languageOnly" && this.options.load !== "currentOnly" && a(this.getScriptPartFromCode(e)), this.options.load !== "currentOnly" && a(this.getLanguagePartFromCode(e))) : g(e) && a(this.formatLanguageCode(e)), n.forEach((o) => {
        s.indexOf(o) < 0 && a(this.formatLanguageCode(o));
      }), s;
    }
  };
  var Te = {
    zero: 0,
    one: 1,
    two: 2,
    few: 3,
    many: 4,
    other: 5
  };
  var Oe = {
    select: (i) => i === 1 ? "one" : "other",
    resolvedOptions: () => ({
      pluralCategories: ["one", "other"]
    })
  };
  var tt = class {
    constructor(e, t = {}) {
      this.languageUtils = e, this.options = t, this.logger = x.create("pluralResolver"), this.pluralRulesCache = {};
    }
    clearCache() {
      this.pluralRulesCache = {};
    }
    getRule(e, t = {}) {
      const n = K(e === "dev" ? "en" : e), s = t.ordinal ? "ordinal" : "cardinal", a = JSON.stringify({
        cleanedCode: n,
        type: s
      });
      if (a in this.pluralRulesCache)
        return this.pluralRulesCache[a];
      let o;
      try {
        o = new Intl.PluralRules(n, {
          type: s
        });
      } catch {
        if (typeof Intl > "u")
          return this.logger.error("No Intl support, please use an Intl polyfill!"), Oe;
        if (!e.match(/-|_/)) return Oe;
        const l = this.languageUtils.getLanguagePartFromCode(e);
        o = this.getRule(l, t);
      }
      return this.pluralRulesCache[a] = o, o;
    }
    needsPlural(e, t = {}) {
      let n = this.getRule(e, t);
      return n || (n = this.getRule("dev", t)), n?.resolvedOptions().pluralCategories.length > 1;
    }
    getPluralFormsOfKey(e, t, n = {}) {
      return this.getSuffixes(e, n).map((s) => `${t}${s}`);
    }
    getSuffixes(e, t = {}) {
      let n = this.getRule(e, t);
      return n || (n = this.getRule("dev", t)), n ? n.resolvedOptions().pluralCategories.sort((s, a) => Te[s] - Te[a]).map((s) => `${this.options.prepend}${t.ordinal ? `ordinal${this.options.prepend}` : ""}${s}`) : [];
    }
    getSuffix(e, t, n = {}) {
      const s = this.getRule(e, n);
      return s ? `${this.options.prepend}${n.ordinal ? `ordinal${this.options.prepend}` : ""}${s.select(t)}` : (this.logger.warn(`no plural rule found for: ${e}`), this.getSuffix("dev", t, n));
    }
  };
  var Ne = (i, e, t, n = ".", s = true) => {
    let a = je(i, e, t);
    return !a && s && g(t) && (a = ie(i, t, n), a === void 0 && (a = ie(e, t, n))), a;
  };
  var ne = (i) => i.replace(/\$/g, "$$$$");
  var Se = class {
    constructor(e = {}) {
      this.logger = x.create("interpolator"), this.options = e, this.format = e?.interpolation?.format || ((t) => t), this.init(e);
    }
    init(e = {}) {
      e.interpolation || (e.interpolation = {
        escapeValue: true
      });
      const {
        escape: t,
        escapeValue: n,
        useRawValueToEscape: s,
        prefix: a,
        prefixEscaped: o,
        suffix: r,
        suffixEscaped: l,
        formatSeparator: c,
        unescapeSuffix: d,
        unescapePrefix: u,
        nestingPrefix: h,
        nestingPrefixEscaped: f,
        nestingSuffix: p,
        nestingSuffixEscaped: T,
        nestingOptionsSeparator: O,
        maxReplaces: L,
        alwaysFormat: _
      } = e.interpolation;
      this.escape = t !== void 0 ? t : qe, this.escapeValue = n !== void 0 ? n : true, this.useRawValueToEscape = s !== void 0 ? s : false, this.prefix = a ? U(a) : o || "{{", this.suffix = r ? U(r) : l || "}}", this.formatSeparator = c || ",", this.unescapePrefix = d ? "" : u || "-", this.unescapeSuffix = this.unescapePrefix ? "" : d || "", this.nestingPrefix = h ? U(h) : f || U("$t("), this.nestingSuffix = p ? U(p) : T || U(")"), this.nestingOptionsSeparator = O || ",", this.maxReplaces = L || 1e3, this.alwaysFormat = _ !== void 0 ? _ : false, this.resetRegExp();
    }
    reset() {
      this.options && this.init(this.options);
    }
    resetRegExp() {
      const e = (t, n) => t?.source === n ? (t.lastIndex = 0, t) : new RegExp(n, "g");
      this.regexp = e(this.regexp, `${this.prefix}(.+?)${this.suffix}`), this.regexpUnescape = e(this.regexpUnescape, `${this.prefix}${this.unescapePrefix}(.+?)${this.unescapeSuffix}${this.suffix}`), this.nestingRegexp = e(this.nestingRegexp, `${this.nestingPrefix}((?:[^()"']+|"[^"]*"|'[^']*'|\\((?:[^()]|"[^"]*"|'[^']*')*\\))*?)${this.nestingSuffix}`);
    }
    interpolate(e, t, n, s) {
      let a, o, r;
      const l = this.options && this.options.interpolation && this.options.interpolation.defaultVariables || {}, c = (f) => {
        if (f.indexOf(this.formatSeparator) < 0) {
          const L = Ne(t, l, f, this.options.keySeparator, this.options.ignoreJSONStructure);
          return this.alwaysFormat ? this.format(L, void 0, n, {
            ...s,
            ...t,
            interpolationkey: f
          }) : L;
        }
        const p = f.split(this.formatSeparator), T = p.shift().trim(), O = p.join(this.formatSeparator).trim();
        return this.format(Ne(t, l, T, this.options.keySeparator, this.options.ignoreJSONStructure), O, n, {
          ...s,
          ...t,
          interpolationkey: T
        });
      };
      this.resetRegExp();
      const d = s?.missingInterpolationHandler || this.options.missingInterpolationHandler, u = s?.interpolation?.skipOnVariables !== void 0 ? s.interpolation.skipOnVariables : this.options.interpolation.skipOnVariables;
      return [{
        regex: this.regexpUnescape,
        safeValue: (f) => ne(f)
      }, {
        regex: this.regexp,
        safeValue: (f) => this.escapeValue ? ne(this.escape(f)) : ne(f)
      }].forEach((f) => {
        for (r = 0; a = f.regex.exec(e); ) {
          const p = a[1].trim();
          if (o = c(p), o === void 0)
            if (typeof d == "function") {
              const O = d(e, a, s);
              o = g(O) ? O : "";
            } else if (s && Object.prototype.hasOwnProperty.call(s, p))
              o = "";
            else if (u) {
              o = a[0];
              continue;
            } else
              this.logger.warn(`missed to pass in variable ${p} for interpolating ${e}`), o = "";
          else !g(o) && !this.useRawValueToEscape && (o = pe(o));
          const T = f.safeValue(o);
          if (e = e.replace(a[0], T), u ? (f.regex.lastIndex += o.length, f.regex.lastIndex -= a[0].length) : f.regex.lastIndex = 0, r++, r >= this.maxReplaces)
            break;
        }
      }), e;
    }
    nest(e, t, n = {}) {
      let s, a, o;
      const r = (l, c) => {
        const d = this.nestingOptionsSeparator;
        if (l.indexOf(d) < 0) return l;
        const u = l.split(new RegExp(`${U(d)}[ ]*{`));
        let h = `{${u[1]}`;
        l = u[0], h = this.interpolate(h, o);
        const f = h.match(/'/g), p = h.match(/"/g);
        ((f?.length ?? 0) % 2 === 0 && !p || (p?.length ?? 0) % 2 !== 0) && (h = h.replace(/'/g, '"'));
        try {
          o = JSON.parse(h), c && (o = {
            ...c,
            ...o
          });
        } catch (T) {
          return this.logger.warn(`failed parsing options string in nesting for key ${l}`, T), `${l}${d}${h}`;
        }
        return o.defaultValue && o.defaultValue.indexOf(this.prefix) > -1 && delete o.defaultValue, l;
      };
      for (; s = this.nestingRegexp.exec(e); ) {
        let l = [];
        o = {
          ...n
        }, o = o.replace && !g(o.replace) ? o.replace : o, o.applyPostProcessor = false, delete o.defaultValue;
        const c = /{.*}/.test(s[1]) ? s[1].lastIndexOf("}") + 1 : s[1].indexOf(this.formatSeparator);
        if (c !== -1 && (l = s[1].slice(c).split(this.formatSeparator).map((d) => d.trim()).filter(Boolean), s[1] = s[1].slice(0, c)), a = t(r.call(this, s[1].trim(), o), o), a && s[0] === e && !g(a)) return a;
        g(a) || (a = pe(a)), a || (this.logger.warn(`missed to resolve ${s[1]} for nesting ${e}`), a = ""), l.length && (a = l.reduce((d, u) => this.format(d, u, n.lng, {
          ...n,
          interpolationkey: s[1].trim()
        }), a.trim())), e = e.replace(s[0], a), this.regexp.lastIndex = 0;
      }
      return e;
    }
  };
  var nt = (i) => {
    let e = i.toLowerCase().trim();
    const t = {};
    if (i.indexOf("(") > -1) {
      const n = i.split("(");
      e = n[0].toLowerCase().trim();
      const s = n[1].substring(0, n[1].length - 1);
      e === "currency" && s.indexOf(":") < 0 ? t.currency || (t.currency = s.trim()) : e === "relativetime" && s.indexOf(":") < 0 ? t.range || (t.range = s.trim()) : s.split(";").forEach((o) => {
        if (o) {
          const [r, ...l] = o.split(":"), c = l.join(":").trim().replace(/^'+|'+$/g, ""), d = r.trim();
          t[d] || (t[d] = c), c === "false" && (t[d] = false), c === "true" && (t[d] = true), isNaN(c) || (t[d] = parseInt(c, 10));
        }
      });
    }
    return {
      formatName: e,
      formatOptions: t
    };
  };
  var Re = (i) => {
    const e = {};
    return (t, n, s) => {
      let a = s;
      s && s.interpolationkey && s.formatParams && s.formatParams[s.interpolationkey] && s[s.interpolationkey] && (a = {
        ...a,
        [s.interpolationkey]: void 0
      });
      const o = n + JSON.stringify(a);
      let r = e[o];
      return r || (r = i(K(n), s), e[o] = r), r(t);
    };
  };
  var st = (i) => (e, t, n) => i(K(t), n)(e);
  var it = class {
    constructor(e = {}) {
      this.logger = x.create("formatter"), this.options = e, this.init(e);
    }
    init(e, t = {
      interpolation: {}
    }) {
      this.formatSeparator = t.interpolation.formatSeparator || ",";
      const n = t.cacheInBuiltFormats ? Re : st;
      this.formats = {
        number: n((s, a) => {
          const o = new Intl.NumberFormat(s, {
            ...a
          });
          return (r) => o.format(r);
        }),
        currency: n((s, a) => {
          const o = new Intl.NumberFormat(s, {
            ...a,
            style: "currency"
          });
          return (r) => o.format(r);
        }),
        datetime: n((s, a) => {
          const o = new Intl.DateTimeFormat(s, {
            ...a
          });
          return (r) => o.format(r);
        }),
        relativetime: n((s, a) => {
          const o = new Intl.RelativeTimeFormat(s, {
            ...a
          });
          return (r) => o.format(r, a.range || "day");
        }),
        list: n((s, a) => {
          const o = new Intl.ListFormat(s, {
            ...a
          });
          return (r) => o.format(r);
        })
      };
    }
    add(e, t) {
      this.formats[e.toLowerCase().trim()] = t;
    }
    addCached(e, t) {
      this.formats[e.toLowerCase().trim()] = Re(t);
    }
    format(e, t, n, s = {}) {
      const a = t.split(this.formatSeparator);
      if (a.length > 1 && a[0].indexOf("(") > 1 && a[0].indexOf(")") < 0 && a.find((r) => r.indexOf(")") > -1)) {
        const r = a.findIndex((l) => l.indexOf(")") > -1);
        a[0] = [a[0], ...a.splice(1, r)].join(this.formatSeparator);
      }
      return a.reduce((r, l) => {
        const {
          formatName: c,
          formatOptions: d
        } = nt(l);
        if (this.formats[c]) {
          let u = r;
          try {
            const h = s?.formatParams?.[s.interpolationkey] || {}, f = h.locale || h.lng || s.locale || s.lng || n;
            u = this.formats[c](r, f, {
              ...d,
              ...s,
              ...h
            });
          } catch (h) {
            this.logger.warn(h);
          }
          return u;
        } else
          this.logger.warn(`there was no format function for ${c}`);
        return r;
      }, e);
    }
  };
  var at = (i, e) => {
    i.pending[e] !== void 0 && (delete i.pending[e], i.pendingCount--);
  };
  var ot = class extends ee {
    constructor(e, t, n, s = {}) {
      super(), this.backend = e, this.store = t, this.services = n, this.languageUtils = n.languageUtils, this.options = s, this.logger = x.create("backendConnector"), this.waitingReads = [], this.maxParallelReads = s.maxParallelReads || 10, this.readingCalls = 0, this.maxRetries = s.maxRetries >= 0 ? s.maxRetries : 5, this.retryTimeout = s.retryTimeout >= 1 ? s.retryTimeout : 350, this.state = {}, this.queue = [], this.backend?.init?.(n, s.backend, s);
    }
    queueLoad(e, t, n, s) {
      const a = {}, o = {}, r = {}, l = {};
      return e.forEach((c) => {
        let d = true;
        t.forEach((u) => {
          const h = `${c}|${u}`;
          !n.reload && this.store.hasResourceBundle(c, u) ? this.state[h] = 2 : this.state[h] < 0 || (this.state[h] === 1 ? o[h] === void 0 && (o[h] = true) : (this.state[h] = 1, d = false, o[h] === void 0 && (o[h] = true), a[h] === void 0 && (a[h] = true), l[u] === void 0 && (l[u] = true)));
        }), d || (r[c] = true);
      }), (Object.keys(a).length || Object.keys(o).length) && this.queue.push({
        pending: o,
        pendingCount: Object.keys(o).length,
        loaded: {},
        errors: [],
        callback: s
      }), {
        toLoad: Object.keys(a),
        pending: Object.keys(o),
        toLoadLanguages: Object.keys(r),
        toLoadNamespaces: Object.keys(l)
      };
    }
    loaded(e, t, n) {
      const s = e.split("|"), a = s[0], o = s[1];
      t && this.emit("failedLoading", a, o, t), !t && n && this.store.addResourceBundle(a, o, n, void 0, void 0, {
        skipCopy: true
      }), this.state[e] = t ? -1 : 2, t && n && (this.state[e] = 0);
      const r = {};
      this.queue.forEach((l) => {
        We(l.loaded, [a], o), at(l, e), t && l.errors.push(t), l.pendingCount === 0 && !l.done && (Object.keys(l.loaded).forEach((c) => {
          r[c] || (r[c] = {});
          const d = l.loaded[c];
          d.length && d.forEach((u) => {
            r[c][u] === void 0 && (r[c][u] = true);
          });
        }), l.done = true, l.errors.length ? l.callback(l.errors) : l.callback());
      }), this.emit("loaded", r), this.queue = this.queue.filter((l) => !l.done);
    }
    read(e, t, n, s = 0, a = this.retryTimeout, o) {
      if (!e.length) return o(null, {});
      if (this.readingCalls >= this.maxParallelReads) {
        this.waitingReads.push({
          lng: e,
          ns: t,
          fcName: n,
          tried: s,
          wait: a,
          callback: o
        });
        return;
      }
      this.readingCalls++;
      const r = (c, d) => {
        if (this.readingCalls--, this.waitingReads.length > 0) {
          const u = this.waitingReads.shift();
          this.read(u.lng, u.ns, u.fcName, u.tried, u.wait, u.callback);
        }
        if (c && d && s < this.maxRetries) {
          setTimeout(() => {
            this.read.call(this, e, t, n, s + 1, a * 2, o);
          }, a);
          return;
        }
        o(c, d);
      }, l = this.backend[n].bind(this.backend);
      if (l.length === 2) {
        try {
          const c = l(e, t);
          c && typeof c.then == "function" ? c.then((d) => r(null, d)).catch(r) : r(null, c);
        } catch (c) {
          r(c);
        }
        return;
      }
      return l(e, t, r);
    }
    prepareLoading(e, t, n = {}, s) {
      if (!this.backend)
        return this.logger.warn("No backend was added via i18next.use. Will not load resources."), s && s();
      g(e) && (e = this.languageUtils.toResolveHierarchy(e)), g(t) && (t = [t]);
      const a = this.queueLoad(e, t, n, s);
      if (!a.toLoad.length)
        return a.pending.length || s(), null;
      a.toLoad.forEach((o) => {
        this.loadOne(o);
      });
    }
    load(e, t, n) {
      this.prepareLoading(e, t, {}, n);
    }
    reload(e, t, n) {
      this.prepareLoading(e, t, {
        reload: true
      }, n);
    }
    loadOne(e, t = "") {
      const n = e.split("|"), s = n[0], a = n[1];
      this.read(s, a, "read", void 0, void 0, (o, r) => {
        o && this.logger.warn(`${t}loading namespace ${a} for language ${s} failed`, o), !o && r && this.logger.log(`${t}loaded namespace ${a} for language ${s}`, r), this.loaded(e, o, r);
      });
    }
    saveMissing(e, t, n, s, a, o = {}, r = () => {
    }) {
      if (this.services?.utils?.hasLoadedNamespace && !this.services?.utils?.hasLoadedNamespace(t)) {
        this.logger.warn(`did not save key "${n}" as the namespace "${t}" was not yet loaded`, "This means something IS WRONG in your setup. You access the t function before i18next.init / i18next.loadNamespace / i18next.changeLanguage was done. Wait for the callback or Promise to resolve before accessing it!!!");
        return;
      }
      if (!(n == null || n === "")) {
        if (this.backend?.create) {
          const l = {
            ...o,
            isUpdate: a
          }, c = this.backend.create.bind(this.backend);
          if (c.length < 6)
            try {
              let d;
              c.length === 5 ? d = c(e, t, n, s, l) : d = c(e, t, n, s), d && typeof d.then == "function" ? d.then((u) => r(null, u)).catch(r) : r(null, d);
            } catch (d) {
              r(d);
            }
          else
            c(e, t, n, s, r, l);
        }
        !e || !e[0] || this.store.addResource(e[0], t, n, s);
      }
    }
  };
  var se = () => ({
    debug: false,
    initAsync: true,
    ns: ["translation"],
    defaultNS: ["translation"],
    fallbackLng: ["dev"],
    fallbackNS: false,
    supportedLngs: false,
    nonExplicitSupportedLngs: false,
    load: "all",
    preload: false,
    simplifyPluralSuffix: true,
    keySeparator: ".",
    nsSeparator: ":",
    pluralSeparator: "_",
    contextSeparator: "_",
    partialBundledLanguages: false,
    saveMissing: false,
    updateMissing: false,
    saveMissingTo: "fallback",
    saveMissingPlurals: true,
    missingKeyHandler: false,
    missingInterpolationHandler: false,
    postProcess: false,
    postProcessPassResolved: false,
    returnNull: false,
    returnEmptyString: true,
    returnObjects: false,
    joinArrays: false,
    returnedObjectHandler: false,
    parseMissingKeyHandler: false,
    appendNamespaceToMissingKey: false,
    appendNamespaceToCIMode: false,
    overloadTranslationOptionHandler: (i) => {
      let e = {};
      if (typeof i[1] == "object" && (e = i[1]), g(i[1]) && (e.defaultValue = i[1]), g(i[2]) && (e.tDescription = i[2]), typeof i[2] == "object" || typeof i[3] == "object") {
        const t = i[3] || i[2];
        Object.keys(t).forEach((n) => {
          e[n] = t[n];
        });
      }
      return e;
    },
    interpolation: {
      escapeValue: true,
      format: (i) => i,
      prefix: "{{",
      suffix: "}}",
      formatSeparator: ",",
      unescapePrefix: "-",
      nestingPrefix: "$t(",
      nestingSuffix: ")",
      nestingOptionsSeparator: ",",
      maxReplaces: 1e3,
      skipOnVariables: true
    },
    cacheInBuiltFormats: true
  });
  var Ce = (i) => (g(i.ns) && (i.ns = [i.ns]), g(i.fallbackLng) && (i.fallbackLng = [i.fallbackLng]), g(i.fallbackNS) && (i.fallbackNS = [i.fallbackNS]), i.supportedLngs?.indexOf?.("cimode") < 0 && (i.supportedLngs = i.supportedLngs.concat(["cimode"])), typeof i.initImmediate == "boolean" && (i.initAsync = i.initImmediate), i);
  var z = () => {
  };
  var rt = (i) => {
    Object.getOwnPropertyNames(Object.getPrototypeOf(i)).forEach((t) => {
      typeof i[t] == "function" && (i[t] = i[t].bind(i));
    });
  };
  var Pe = "__i18next_supportNoticeShown";
  var lt = () => !!(typeof globalThis < "u" && globalThis[Pe] || typeof process < "u" && process.env && process.env.I18NEXT_NO_SUPPORT_NOTICE || typeof process < "u" && process.env && false);
  var ct = () => {
    typeof globalThis < "u" && (globalThis[Pe] = true);
  };
  var dt = (i) => !!(i?.modules?.backend?.name?.indexOf("Locize") > 0 || i?.modules?.backend?.constructor?.name?.indexOf("Locize") > 0 || i?.options?.backend?.backends && i.options.backend.backends.some((e) => e?.name?.indexOf("Locize") > 0 || e?.constructor?.name?.indexOf("Locize") > 0) || i?.options?.backend?.projectId || i?.options?.backend?.backendOptions && i.options.backend.backendOptions.some((e) => e?.projectId));
  var W = class _W extends ee {
    constructor(e = {}, t) {
      if (super(), this.options = Ce(e), this.services = {}, this.logger = x, this.modules = {
        external: []
      }, rt(this), t && !this.isInitialized && !e.isClone) {
        if (!this.options.initAsync)
          return this.init(e, t), this;
        setTimeout(() => {
          this.init(e, t);
        }, 0);
      }
    }
    init(e = {}, t) {
      this.isInitializing = true, typeof e == "function" && (t = e, e = {}), e.defaultNS == null && e.ns && (g(e.ns) ? e.defaultNS = e.ns : e.ns.indexOf("translation") < 0 && (e.defaultNS = e.ns[0]));
      const n = se();
      this.options = {
        ...n,
        ...this.options,
        ...Ce(e)
      }, this.options.interpolation = {
        ...n.interpolation,
        ...this.options.interpolation
      }, e.keySeparator !== void 0 && (this.options.userDefinedKeySeparator = e.keySeparator), e.nsSeparator !== void 0 && (this.options.userDefinedNsSeparator = e.nsSeparator), typeof this.options.overloadTranslationOptionHandler != "function" && (this.options.overloadTranslationOptionHandler = n.overloadTranslationOptionHandler), this.options.showSupportNotice !== false && !dt(this) && !lt() && (typeof console < "u" && typeof console.info < "u" && console.info("\u{1F310} i18next is made possible by our own product, Locize \u2014 consider powering your project with managed localization (AI, CDN, integrations): https://locize.com \u{1F499}"), ct());
      const s = (c) => c ? typeof c == "function" ? new c() : c : null;
      if (!this.options.isClone) {
        this.modules.logger ? x.init(s(this.modules.logger), this.options) : x.init(null, this.options);
        let c;
        this.modules.formatter ? c = this.modules.formatter : c = it;
        const d = new _e(this.options);
        this.store = new Ee(this.options.resources, this.options);
        const u = this.services;
        u.logger = x, u.resourceStore = this.store, u.languageUtils = d, u.pluralResolver = new tt(d, {
          prepend: this.options.pluralSeparator,
          simplifyPluralSuffix: this.options.simplifyPluralSuffix
        }), this.options.interpolation.format && this.options.interpolation.format !== n.interpolation.format && this.logger.deprecate("init: you are still using the legacy format function, please use the new approach: https://www.i18next.com/translation-function/formatting"), c && (!this.options.interpolation.format || this.options.interpolation.format === n.interpolation.format) && (u.formatter = s(c), u.formatter.init && u.formatter.init(u, this.options), this.options.interpolation.format = u.formatter.format.bind(u.formatter)), u.interpolator = new Se(this.options), u.utils = {
          hasLoadedNamespace: this.hasLoadedNamespace.bind(this)
        }, u.backendConnector = new ot(s(this.modules.backend), u.resourceStore, u, this.options), u.backendConnector.on("*", (f, ...p) => {
          this.emit(f, ...p);
        }), this.modules.languageDetector && (u.languageDetector = s(this.modules.languageDetector), u.languageDetector.init && u.languageDetector.init(u, this.options.detection, this.options)), this.modules.i18nFormat && (u.i18nFormat = s(this.modules.i18nFormat), u.i18nFormat.init && u.i18nFormat.init(this)), this.translator = new Z(this.services, this.options), this.translator.on("*", (f, ...p) => {
          this.emit(f, ...p);
        }), this.modules.external.forEach((f) => {
          f.init && f.init(this);
        });
      }
      if (this.format = this.options.interpolation.format, t || (t = z), this.options.fallbackLng && !this.services.languageDetector && !this.options.lng) {
        const c = this.services.languageUtils.getFallbackCodes(this.options.fallbackLng);
        c.length > 0 && c[0] !== "dev" && (this.options.lng = c[0]);
      }
      !this.services.languageDetector && !this.options.lng && this.logger.warn("init: no languageDetector is used and no lng is defined"), ["getResource", "hasResourceBundle", "getResourceBundle", "getDataByLanguage"].forEach((c) => {
        this[c] = (...d) => this.store[c](...d);
      }), ["addResource", "addResources", "addResourceBundle", "removeResourceBundle"].forEach((c) => {
        this[c] = (...d) => (this.store[c](...d), this);
      });
      const r = B(), l = () => {
        const c = (d, u) => {
          this.isInitializing = false, this.isInitialized && !this.initializedStoreOnce && this.logger.warn("init: i18next is already initialized. You should call init just once!"), this.isInitialized = true, this.options.isClone || this.logger.log("initialized", this.options), this.emit("initialized", this.options), r.resolve(u), t(d, u);
        };
        if (this.languages && !this.isInitialized) return c(null, this.t.bind(this));
        this.changeLanguage(this.options.lng, c);
      };
      return this.options.resources || !this.options.initAsync ? l() : setTimeout(l, 0), r;
    }
    loadResources(e, t = z) {
      let n = t;
      const s = g(e) ? e : this.language;
      if (typeof e == "function" && (n = e), !this.options.resources || this.options.partialBundledLanguages) {
        if (s?.toLowerCase() === "cimode" && (!this.options.preload || this.options.preload.length === 0)) return n();
        const a = [], o = (r) => {
          if (!r || r === "cimode") return;
          this.services.languageUtils.toResolveHierarchy(r).forEach((c) => {
            c !== "cimode" && a.indexOf(c) < 0 && a.push(c);
          });
        };
        s ? o(s) : this.services.languageUtils.getFallbackCodes(this.options.fallbackLng).forEach((l) => o(l)), this.options.preload?.forEach?.((r) => o(r)), this.services.backendConnector.load(a, this.options.ns, (r) => {
          !r && !this.resolvedLanguage && this.language && this.setResolvedLanguage(this.language), n(r);
        });
      } else
        n(null);
    }
    reloadResources(e, t, n) {
      const s = B();
      return typeof e == "function" && (n = e, e = void 0), typeof t == "function" && (n = t, t = void 0), e || (e = this.languages), t || (t = this.options.ns), n || (n = z), this.services.backendConnector.reload(e, t, (a) => {
        s.resolve(), n(a);
      }), s;
    }
    use(e) {
      if (!e) throw new Error("You are passing an undefined module! Please check the object you are passing to i18next.use()");
      if (!e.type) throw new Error("You are passing a wrong module! Please check the object you are passing to i18next.use()");
      return e.type === "backend" && (this.modules.backend = e), (e.type === "logger" || e.log && e.warn && e.error) && (this.modules.logger = e), e.type === "languageDetector" && (this.modules.languageDetector = e), e.type === "i18nFormat" && (this.modules.i18nFormat = e), e.type === "postProcessor" && ve.addPostProcessor(e), e.type === "formatter" && (this.modules.formatter = e), e.type === "3rdParty" && this.modules.external.push(e), this;
    }
    setResolvedLanguage(e) {
      if (!(!e || !this.languages) && !(["cimode", "dev"].indexOf(e) > -1)) {
        for (let t = 0; t < this.languages.length; t++) {
          const n = this.languages[t];
          if (!(["cimode", "dev"].indexOf(n) > -1) && this.store.hasLanguageSomeTranslations(n)) {
            this.resolvedLanguage = n;
            break;
          }
        }
        !this.resolvedLanguage && this.languages.indexOf(e) < 0 && this.store.hasLanguageSomeTranslations(e) && (this.resolvedLanguage = e, this.languages.unshift(e));
      }
    }
    changeLanguage(e, t) {
      this.isLanguageChangingTo = e;
      const n = B();
      this.emit("languageChanging", e);
      const s = (r) => {
        this.language = r, this.languages = this.services.languageUtils.toResolveHierarchy(r), this.resolvedLanguage = void 0, this.setResolvedLanguage(r);
      }, a = (r, l) => {
        l ? this.isLanguageChangingTo === e && (s(l), this.translator.changeLanguage(l), this.isLanguageChangingTo = void 0, this.emit("languageChanged", l), this.logger.log("languageChanged", l)) : this.isLanguageChangingTo = void 0, n.resolve((...c) => this.t(...c)), t && t(r, (...c) => this.t(...c));
      }, o = (r) => {
        !e && !r && this.services.languageDetector && (r = []);
        const l = g(r) ? r : r && r[0], c = this.store.hasLanguageSomeTranslations(l) ? l : this.services.languageUtils.getBestMatchFromCodes(g(r) ? [r] : r);
        c && (this.language || s(c), this.translator.language || this.translator.changeLanguage(c), this.services.languageDetector?.cacheUserLanguage?.(c)), this.loadResources(c, (d) => {
          a(d, c);
        });
      };
      return !e && this.services.languageDetector && !this.services.languageDetector.async ? o(this.services.languageDetector.detect()) : !e && this.services.languageDetector && this.services.languageDetector.async ? this.services.languageDetector.detect.length === 0 ? this.services.languageDetector.detect().then(o) : this.services.languageDetector.detect(o) : o(e), n;
    }
    getFixedT(e, t, n) {
      const s = (a, o, ...r) => {
        let l;
        typeof o != "object" ? l = this.options.overloadTranslationOptionHandler([a, o].concat(r)) : l = {
          ...o
        }, l.lng = l.lng || s.lng, l.lngs = l.lngs || s.lngs, l.ns = l.ns || s.ns, l.keyPrefix !== "" && (l.keyPrefix = l.keyPrefix || n || s.keyPrefix);
        const c = {
          ...this.options,
          ...l
        };
        typeof l.keyPrefix == "function" && (l.keyPrefix = V(l.keyPrefix, c));
        const d = this.options.keySeparator || ".";
        let u;
        return l.keyPrefix && Array.isArray(a) ? u = a.map((h) => (typeof h == "function" && (h = V(h, c)), `${l.keyPrefix}${d}${h}`)) : (typeof a == "function" && (a = V(a, c)), u = l.keyPrefix ? `${l.keyPrefix}${d}${a}` : a), this.t(u, l);
      };
      return g(e) ? s.lng = e : s.lngs = e, s.ns = t, s.keyPrefix = n, s;
    }
    t(...e) {
      return this.translator?.translate(...e);
    }
    exists(...e) {
      return this.translator?.exists(...e);
    }
    setDefaultNamespace(e) {
      this.options.defaultNS = e;
    }
    hasLoadedNamespace(e, t = {}) {
      if (!this.isInitialized)
        return this.logger.warn("hasLoadedNamespace: i18next was not initialized", this.languages), false;
      if (!this.languages || !this.languages.length)
        return this.logger.warn("hasLoadedNamespace: i18n.languages were undefined or empty", this.languages), false;
      const n = t.lng || this.resolvedLanguage || this.languages[0], s = this.options ? this.options.fallbackLng : false, a = this.languages[this.languages.length - 1];
      if (n.toLowerCase() === "cimode") return true;
      const o = (r, l) => {
        const c = this.services.backendConnector.state[`${r}|${l}`];
        return c === -1 || c === 0 || c === 2;
      };
      if (t.precheck) {
        const r = t.precheck(this, o);
        if (r !== void 0) return r;
      }
      return !!(this.hasResourceBundle(n, e) || !this.services.backendConnector.backend || this.options.resources && !this.options.partialBundledLanguages || o(n, e) && (!s || o(a, e)));
    }
    loadNamespaces(e, t) {
      const n = B();
      return this.options.ns ? (g(e) && (e = [e]), e.forEach((s) => {
        this.options.ns.indexOf(s) < 0 && this.options.ns.push(s);
      }), this.loadResources((s) => {
        n.resolve(), t && t(s);
      }), n) : (t && t(), Promise.resolve());
    }
    loadLanguages(e, t) {
      const n = B();
      g(e) && (e = [e]);
      const s = this.options.preload || [], a = e.filter((o) => s.indexOf(o) < 0 && this.services.languageUtils.isSupportedCode(o));
      return a.length ? (this.options.preload = s.concat(a), this.loadResources((o) => {
        n.resolve(), t && t(o);
      }), n) : (t && t(), Promise.resolve());
    }
    dir(e) {
      if (e || (e = this.resolvedLanguage || (this.languages?.length > 0 ? this.languages[0] : this.language)), !e) return "rtl";
      try {
        const s = new Intl.Locale(e);
        if (s && s.getTextInfo) {
          const a = s.getTextInfo();
          if (a && a.direction) return a.direction;
        }
      } catch {
      }
      const t = ["ar", "shu", "sqr", "ssh", "xaa", "yhd", "yud", "aao", "abh", "abv", "acm", "acq", "acw", "acx", "acy", "adf", "ads", "aeb", "aec", "afb", "ajp", "apc", "apd", "arb", "arq", "ars", "ary", "arz", "auz", "avl", "ayh", "ayl", "ayn", "ayp", "bbz", "pga", "he", "iw", "ps", "pbt", "pbu", "pst", "prp", "prd", "ug", "ur", "ydd", "yds", "yih", "ji", "yi", "hbo", "men", "xmn", "fa", "jpr", "peo", "pes", "prs", "dv", "sam", "ckb"], n = this.services?.languageUtils || new _e(se());
      return e.toLowerCase().indexOf("-latn") > 1 ? "ltr" : t.indexOf(n.getLanguagePartFromCode(e)) > -1 || e.toLowerCase().indexOf("-arab") > 1 ? "rtl" : "ltr";
    }
    static createInstance(e = {}, t) {
      const n = new _W(e, t);
      return n.createInstance = _W.createInstance, n;
    }
    cloneInstance(e = {}, t = z) {
      const n = e.forkResourceStore;
      n && delete e.forkResourceStore;
      const s = {
        ...this.options,
        ...e,
        isClone: true
      }, a = new _W(s);
      if ((e.debug !== void 0 || e.prefix !== void 0) && (a.logger = a.logger.clone(e)), ["store", "services", "language"].forEach((r) => {
        a[r] = this[r];
      }), a.services = {
        ...this.services
      }, a.services.utils = {
        hasLoadedNamespace: a.hasLoadedNamespace.bind(a)
      }, n) {
        const r = Object.keys(this.store.data).reduce((l, c) => (l[c] = {
          ...this.store.data[c]
        }, l[c] = Object.keys(l[c]).reduce((d, u) => (d[u] = {
          ...l[c][u]
        }, d), l[c]), l), {});
        a.store = new Ee(r, s), a.services.resourceStore = a.store;
      }
      if (e.interpolation) {
        const l = {
          ...se().interpolation,
          ...this.options.interpolation,
          ...e.interpolation
        }, c = {
          ...s,
          interpolation: l
        };
        a.services.interpolator = new Se(c);
      }
      return a.translator = new Z(a.services, s), a.translator.on("*", (r, ...l) => {
        a.emit(r, ...l);
      }), a.init(s, t), a.translator.options = s, a.translator.backendConnector.services.utils = {
        hasLoadedNamespace: a.hasLoadedNamespace.bind(a)
      }, a;
    }
    toJSON() {
      return {
        options: this.options,
        store: this.store,
        language: this.language,
        languages: this.languages,
        resolvedLanguage: this.resolvedLanguage
      };
    }
  };
  var C = W.createInstance();
  C.createInstance;
  C.dir;
  C.init;
  C.loadResources;
  C.reloadResources;
  C.use;
  C.changeLanguage;
  C.getFixedT;
  C.t;
  C.exists;
  C.setDefaultNamespace;
  C.hasLoadedNamespace;
  C.loadNamespaces;
  C.loadLanguages;
  var ut = (i, e, t, n) => {
    const s = [t, {
      code: e,
      ...n || {}
    }];
    if (i?.services?.logger?.forward)
      return i.services.logger.forward(s, "warn", "react-i18next::", true);
    k(s[0]) && (s[0] = `react-i18next:: ${s[0]}`), i?.services?.logger?.warn ? i.services.logger.warn(...s) : console?.warn && console.warn(...s);
  };
  var Ae = {};
  var ae = (i, e, t, n) => {
    k(t) && Ae[t] || (k(t) && (Ae[t] = /* @__PURE__ */ new Date()), ut(i, e, t, n));
  };
  var xe = (i, e) => () => {
    if (i.isInitialized)
      e();
    else {
      const t = () => {
        setTimeout(() => {
          i.off("initialized", t);
        }, 0), e();
      };
      i.on("initialized", t);
    }
  };
  var oe = (i, e, t) => {
    i.loadNamespaces(e, xe(i, t));
  };
  var Le = (i, e, t, n) => {
    if (k(t) && (t = [t]), i.options.preload && i.options.preload.indexOf(e) > -1) return oe(i, t, n);
    t.forEach((s) => {
      i.options.ns.indexOf(s) < 0 && i.options.ns.push(s);
    }), i.loadLanguages(e, xe(i, n));
  };
  var pt = (i, e, t = {}) => !e.languages || !e.languages.length ? (ae(e, "NO_LANGUAGES", "i18n.languages were undefined or empty", {
    languages: e.languages
  }), true) : e.hasLoadedNamespace(i, {
    lng: t.lng,
    precheck: (n, s) => {
      if (t.bindI18n && t.bindI18n.indexOf("languageChanging") > -1 && n.services.backendConnector.backend && n.isLanguageChangingTo && !s(n.isLanguageChangingTo, i)) return false;
    }
  });
  var k = (i) => typeof i == "string";
  var ht = (i) => typeof i == "object" && i !== null;
  var ft = /&(?:amp|#38|lt|#60|gt|#62|apos|#39|quot|#34|nbsp|#160|copy|#169|reg|#174|hellip|#8230|#x2F|#47);/g;
  var gt = {
    "&amp;": "&",
    "&#38;": "&",
    "&lt;": "<",
    "&#60;": "<",
    "&gt;": ">",
    "&#62;": ">",
    "&apos;": "'",
    "&#39;": "'",
    "&quot;": '"',
    "&#34;": '"',
    "&nbsp;": " ",
    "&#160;": " ",
    "&copy;": "\xA9",
    "&#169;": "\xA9",
    "&reg;": "\xAE",
    "&#174;": "\xAE",
    "&hellip;": "\u2026",
    "&#8230;": "\u2026",
    "&#x2F;": "/",
    "&#47;": "/"
  };
  var Et = (i) => gt[i];
  var mt = (i) => i.replace(ft, Et);
  var re = {
    bindI18n: "languageChanged",
    bindI18nStore: "",
    transEmptyNodeValue: "",
    transSupportBasicHtmlNodes: true,
    transWrapTextNodes: "",
    transKeepBasicHtmlNodesFor: ["br", "strong", "i", "p"],
    useSuspense: true,
    unescape: mt
  };
  var _t = (i = {}) => {
    re = {
      ...re,
      ...i
    };
  };
  var Tt = () => re;
  var Me;
  var Ot = (i) => {
    Me = i;
  };
  var Nt = () => Me;
  var St = {
    type: "3rdParty",
    init(i) {
      _t(i.options.react), Ot(i);
    }
  };
  var Rt = (0, import_react.createContext)();
  var Ct = class {
    constructor() {
      this.usedNamespaces = {};
    }
    addUsedNamespaces(e) {
      e.forEach((t) => {
        this.usedNamespaces[t] || (this.usedNamespaces[t] = true);
      });
    }
    getUsedNamespaces() {
      return Object.keys(this.usedNamespaces);
    }
  };
  var At = (i, e) => {
    const t = (0, import_react.useRef)();
    return (0, import_react.useEffect)(() => {
      t.current = i;
    }, [i, e]), t.current;
  };
  var we = (i, e, t, n) => i.getFixedT(e, t, n);
  var Lt = (i, e, t, n) => (0, import_react.useCallback)(we(i, e, t, n), [i, e, t, n]);
  var F = (i, e = {}) => {
    const {
      i18n: t
    } = e, {
      i18n: n,
      defaultNS: s
    } = (0, import_react.useContext)(Rt) || {}, a = t || n || Nt();
    if (a && !a.reportNamespaces && (a.reportNamespaces = new Ct()), !a) {
      ae(a, "NO_I18NEXT_INSTANCE", "useTranslation: You will need to pass in an i18next instance by using initReactI18next");
      const m = (S, R) => k(R) ? R : ht(R) && k(R.defaultValue) ? R.defaultValue : Array.isArray(S) ? S[S.length - 1] : S, N = [m, {}, false];
      return N.t = m, N.i18n = {}, N.ready = false, N;
    }
    a.options.react?.wait && ae(a, "DEPRECATED_OPTION", "useTranslation: It seems you are still using the old wait option, you may migrate to the new useSuspense behaviour.");
    const o = {
      ...Tt(),
      ...a.options.react,
      ...e
    }, {
      useSuspense: r,
      keyPrefix: l
    } = o;
    let c = s || a.options?.defaultNS;
    c = k(c) ? [c] : c || ["translation"], a.reportNamespaces.addUsedNamespaces?.(c);
    const d = (a.isInitialized || a.initializedStoreOnce) && c.every((m) => pt(m, a, o)), u = Lt(a, e.lng || null, o.nsMode === "fallback" ? c : c[0], l), h = () => u, f = () => we(a, e.lng || null, o.nsMode === "fallback" ? c : c[0], l), [p, T] = (0, import_react.useState)(h);
    let O = c.join();
    e.lng && (O = `${e.lng}${O}`);
    const L = At(O), _ = (0, import_react.useRef)(true);
    (0, import_react.useEffect)(() => {
      const {
        bindI18n: m,
        bindI18nStore: N
      } = o;
      _.current = true, !d && !r && (e.lng ? Le(a, e.lng, c, () => {
        _.current && T(f);
      }) : oe(a, c, () => {
        _.current && T(f);
      })), d && L && L !== O && _.current && T(f);
      const S = () => {
        _.current && T(f);
      };
      return m && a?.on(m, S), N && a?.store.on(N, S), () => {
        _.current = false, a && m && m?.split(" ").forEach((R) => a.off(R, S)), N && a && N.split(" ").forEach((R) => a.store.off(R, S));
      };
    }, [a, O]), (0, import_react.useEffect)(() => {
      _.current && d && T(h);
    }, [a, l, d]);
    const y = [p, a, d];
    if (y.t = p, y.i18n = a, y.ready = d, d || !d && !r) return y;
    throw new Promise((m) => {
      e.lng ? Le(a, e.lng, c, () => m()) : oe(a, c, () => m());
    });
  };
  var bt = { APP_NAME: "API Hub", SEARCH_ENDPOINTS: "Buscar endpoints", TOGGLE_THEME: "Modo claro / oscuro", COPY_LINK_HINT: "Copiar enlace \u2014 pegable en Slack", COPY: "copiar", COPIED: "copiado", COPY_PATH: "Copiar path", CLOSE: "Cerrar", RETRY: "Reintentar", CLEAR_FILTERS: "limpiar filtros", NO_RESULTS: "No se encontraron resultados con los filtros aplicados", REL_MINUTES_one: "hace {{count}} min", REL_MINUTES_other: "hace {{count}} min", REL_HOURS_one: "hace {{count}} h", REL_HOURS_other: "hace {{count}} h", REL_DAYS_one: "hace {{count}} d\xEDa", REL_DAYS_other: "hace {{count}} d\xEDas", REL_NEVER: "nunca", CALLS_EXACT: "{{count}} llamadas", CALLS_ESTIMATED: "{{count}} llamadas (estimado: muestreo al {{rate}} %)", ALL: "todo", DAYS_SHORT: "{{count}} d" };
  var yt = { TITLE: "No se pudo leer el hub", NETWORK: "No hay respuesta del hub. Revisa que el backend est\xE9 levantado y que VITE_API_BASE_URL apunte a \xE9l.", NOT_FOUND: "El hub respondi\xF3 que ese recurso no existe.", FORBIDDEN: "El hub rechaz\xF3 la lectura por falta de autorizaci\xF3n.", SERVER: "El hub respondi\xF3 con un error interno.", UNKNOWN: "El hub respondi\xF3 algo que este cliente no sabe interpretar." };
  var It = { STATES: "Estados", SYSTEM: "Sistema", SERVICES: "Servicios", DEPENDENCIES: "Dependencias" };
  var vt = { EYEBROW: "Entorno sin datos", TITLE: "Ning\xFAn servicio reporta en {{env}}", BODY: "No hay manifests ni lotes de tr\xE1fico en este entorno. No es que el ecosistema est\xE9 vac\xEDo: es que el runtime del hub no est\xE1 activado aqu\xED. Act\xEDvalo en el settings de {{env}} de cada servicio.", BACK_TO_PROD: "Volver a prod" };
  var Dt = { TITLE: "Servicios", SUMMARY: "{{instrumented}} servicios instrumentados \xB7 {{uninstrumented}} hosts detectados sin instrumentar \xB7 entorno {{env}}", FILTER_NAME: "Filtrar por nombre\u2026", ALL_TEAMS: "Todos los equipos", ALL_HEALTH: "Toda la salud", COL_SERVICE: "Servicio", COL_TEAM: "Equipo", COL_ENDPOINTS: "Endpoints", COL_CONSUMERS: "Consumidores", COL_DEPENDS_ON: "Depende de", COL_CALLS: "Llamadas {{days}} d", COL_HEALTH: "Salud del Dato", UNINSTRUMENTED_TITLE: "Sin instrumentar", UNINSTRUMENTED_HINT: "Hosts detectados porque alguien los llama, pero que ning\xFAn servicio reclama. Este es el backlog de adopci\xF3n.", UNINSTRUMENTED_COUNT_one: "{{count}} host", UNINSTRUMENTED_COUNT_other: "{{count}} hosts", UNINSTRUMENTED_MISSING: "falta manifest", UNINSTRUMENTED_EMPTY: "Todos los hosts observados tienen due\xF1o en este entorno.", COL_HOST: "Host Observado", COL_HOST_CALLS: "Llamadas" };
  var Pt = { OK: "ok", INCOMPLETE: "incompleto", NO_REPORTING: "sin reporte", NO_DATA: "sin datos", TIP_OK: "ok \u2014 reporta y el reporte es completo. \xDAltimo lote {{last}}. Acci\xF3n: ninguna.", TIP_INCOMPLETE: "incompleto \u2014 lo que ves subestima el tr\xE1fico real. Acci\xF3n: subir MAX_KEYS o revisar el muestreo del servicio.", TIP_NO_REPORTING: "sin reporte \u2014 hay manifest reciente pero no llegan lotes desde {{last}}. Acci\xF3n: runtime apagado o hilo de flush ca\xEDdo.", TIP_NO_DATA: "sin datos \u2014 el hub no tiene fila de salud para este servicio en este entorno.", TIP_SUFFIX: " Click para el diagn\xF3stico completo.", PANEL_TITLE: "Salud del dato \xB7 {{name}}", WHAT_HUB_REPORTS: "Lo que reporta el hub", WHAT_TO_DO: "Qu\xE9 hacer", WHAT_BREAKS: "Qu\xE9 vistas quedan incompletas", GO_TO_SERVICE: "Ir a la ficha de {{slug}}", FOOTNOTE: "La salud se muestra donde se usa el dato: este panel se abre desde cualquier punto de color o banda de advertencia.", ROW_LAST_BATCH: "last_batch_at", ROW_LAST_MANIFEST: "last_manifest_at", ROW_BATCHES: "batches_24h", ROW_INSTANCES: "instances_24h", ROW_CALLS: "calls_24h", ROW_DROPPED: "dropped_24h", ROW_SAMPLE: "sample_rate", ROW_RELIABLE: "reliable", ACTION_OK: "Ninguna. El servicio reporta y el reporte est\xE1 completo.", ACTION_NO_REPORTING: "El runtime est\xE1 apagado o el hilo de flush se cay\xF3. Revisa el proceso del servicio: si hay manifest reciente pero no llegan lotes, el cat\xE1logo se sigue publicando en el arranque y el reporte de tr\xE1fico no.", ACTION_DROPPED: "Subir MAX_KEYS: el buffer se satur\xF3 y descart\xF3 {{dropped}} eventos antes de mandarlos. Mientras siga as\xED, todos los vol\xFAmenes de este servicio son un piso.", ACTION_SAMPLING: "Revisar settings: el muestreo est\xE1 al {{rate}} % en este entorno. Sirve para carga, pero esconde dependencias de bajo tr\xE1fico.", ACTION_NO_DATA: "El hub no ha recibido ni manifest ni lotes de este servicio en este entorno. Revisa que el runtime est\xE9 activado y que el token corresponda al entorno.", AFFECTS_OK: "Nada. Las cifras de este servicio se pueden leer tal cual.", AFFECTS_NO_REPORTING: "Todas las vistas de {{name}} y cualquier lista de dependencias donde aparezca. Un \xABsin consumidores\xBB que dependa de {{slug}} no es evidencia de nada.", AFFECTS_INCOMPLETE: "Los vol\xFAmenes de {{name}} y las dependencias de bajo tr\xE1fico que salgan de \xE9l.", WARN_NO_REPORTING: "{{name}} no reporta desde {{last}}", WARN_INCOMPLETE: "{{name}} reporta incompleto", WARN_DETAIL_DROPPED: "{{dropped}} eventos descartados en 24 h: los vol\xFAmenes de esta lista son un piso, y las dependencias de bajo tr\xE1fico pueden faltar.", WARN_DETAIL_SAMPLING: "Muestreo al {{rate}} % en {{env}}: los vol\xFAmenes de esta lista son un piso, y las dependencias de bajo tr\xE1fico pueden faltar.", WARN_DETAIL_NO_REPORTING: "Lo que ves est\xE1 incompleto: cualquier consumidor nuevo de {{name}} ser\xEDa invisible.", WARN_ACTION: "Ver salud de {{slug}}" };
  var xt = { TAB_ENDPOINTS: "Endpoints", TAB_DEPENDENCIES: "Dependencias del servicio", TEAM: "Equipo", MANIFEST: "\xDAltimo manifest", REPO: "Repositorio", HOSTS: "Alias de red", LAST_BATCH: "\xFAltimo lote {{value}}", WARN_NO_REPORTING: "{{name}} no reporta desde {{last}}. Hay manifest reciente, as\xED que el cat\xE1logo de endpoints es v\xE1lido, pero todas las cifras de tr\xE1fico y todas las dependencias de esta ficha est\xE1n incompletas. Un \xABsin consumidores\xBB aqu\xED no significa nada todav\xEDa.", WARN_DROPPED: "Reporte incompleto: {{dropped}} eventos descartados en 24 h (MAX_KEYS saturado). Los vol\xFAmenes que ves son un piso, no el total.", WARN_SAMPLING: "Reporte muestreado al {{rate}} % en {{env}}. Los vol\xFAmenes son estimados; las dependencias de bajo tr\xE1fico pueden no aparecer.", WARN_NO_DATA: "El hub no tiene fila de salud para este servicio en {{env}}. Todo lo que ves aqu\xED sale del cat\xE1logo, no del tr\xE1fico.", CONSUMED_BY: "Consumido por", CONSUMED_BY_HINT: "qui\xE9n llama a {{slug}}", CONSUMES: "Consume", CONSUMES_HINT: "a qu\xE9 llama {{slug}}", TOUCH_OPERATIONS_one: "{{count}} operaci\xF3n", TOUCH_OPERATIONS_other: "{{count}} operaciones", DEPS_FOOTNOTE: "Este es el nivel grueso. El detalle endpoint a endpoint vive en la ficha de cada endpoint.", NO_INCOMING: "Ning\xFAn servicio instrumentado llama a {{slug}} en esta ventana.", NO_OUTGOING: "{{slug}} no llama a ning\xFAn servicio instrumentado en esta ventana.", NOT_REPORTING_BADGE: "no reporta", STALE_BADGE: "stale" };
  var Mt = { FILTER_PLACEHOLDER: "path o summary\u2026", ALL_TAGS: "Todos los tags", ONLY_DEPRECATED: "solo deprecados", ONLY_UNDOCUMENTED: "solo sin documentar", INCLUDE_RETIRED: "incluir retirados", COL_METHOD: "M\xE9todo", COL_PATH: "Path", COL_SUMMARY: "Summary", COL_TAGS: "Tags", COL_CONSUMERS: "Consum.", COL_CALLS: "{{days}} d", COL_STATE: "Estado", COUNT_LABEL: "{{visible}} endpoints visibles de {{total}} en el cat\xE1logo \xB7 ordenado por {{sort}}", SORT_CONSUMERS: "consumidores", SORT_CALLS: "llamadas", SORT_PATH: "path", NONE_MATCH: "Ning\xFAn endpoint cumple estos filtros", NONE_MATCH_HINT_RETIRED: "Prueba quitando alg\xFAn chip de m\xE9todo.", NONE_MATCH_HINT: "Los retirados est\xE1n ocultos: activa \xABincluir retirados\xBB si buscas uno viejo.", MARK_RETIRED_HOT: "retirado \xB7 {{calls}} llamadas", MARK_RETIRED: "retirado", MARK_DEPRECATED: "deprecado", MARK_UNDOCUMENTED: "sin doc", TIP_RETIRED_HOT: "Retirado el {{date}} y todav\xEDa recibe {{calls}} llamadas de {{consumers}} consumidores. Alguien va a romperse.", TIP_RETIRED: "Retirado el {{date}}. Sin tr\xE1fico reciente.", TIP_DEPRECATED: "Marcado deprecated en el spec. Sigue respondiendo.", TIP_UNDOCUMENTED: "Sin descripci\xF3n ni caso de uso: invisible para la b\xFAsqueda sem\xE1ntica.", TIP_NO_CONSUMERS: "Sin consumidores conocidos \u2014 puede significar que nadie lo llama o que nadie reporta", TIP_CONSUMERS: "{{count}} or\xEDgenes distintos lo llaman" };
  var wt = { CALLS_WINDOW: "Llamadas {{days}} d", ERROR_WINDOW: "Error", CONSUMERS: "Consumidores", FIRST_SEEN: "visto por primera vez {{first}} \xB7 \xFAltimo {{last}}", SECTION_DOC: "Documentaci\xF3n", SECTION_CONTRACT: "Contrato", SECTION_DEPS: "Dependencias", BADGE_MISSING: "falta", BADGE_SCHEMA: "schema", NOT_FOUND_EYEBROW: "No existe en {{env}}", NOT_FOUND_TITLE: "Endpoint no encontrado", NOT_FOUND_BODY: "Ese id no est\xE1 en el cat\xE1logo vigente. Puede haberse retirado, o el manifest puede estar viejo.", NOT_IN_ENV_TITLE: "{{method}} {{path}} no existe en {{env}}", NOT_IN_ENV_BODY: "El servicio {{service}} no reporta este endpoint en {{env}}; el cat\xE1logo lo tiene en {{origin}}. Puede existir en el c\xF3digo y simplemente no reportar: lo que falta es el manifest, no necesariamente el endpoint.", NOT_IN_ENV_ACTION: "Ver en {{origin}}", USE_CASE: "Caso de uso", REQUIRES: "Requiere", DECLARED_DEPS: "Dependencias declaradas", DECLARED_IN: "declarado en {{origin}}", TAGS: "Tags", PROVENANCE: "Procedencia", PROV_OPERATION_ID: "operation_id", PROV_SHAPE: "shape", PROV_INBOUND: "inbound_label", PROV_FIRST_SEEN: "first_seen", PROV_LAST_SEEN: "last_seen", PROV_ENVIRONMENT: "environment", PROV_DOC: "documentaci\xF3n", PROV_DOC_PRESENT: "presente", PROV_DOC_ABSENT: "ausente", NO_DOCS_TITLE: "Este endpoint no tiene documentaci\xF3n", NO_DOCS_BODY: "Sin doc, la b\xFAsqueda sem\xE1ntica no lo encuentra: nadie va a saber que existe y alguien va a escribir un endpoint duplicado. Escribirla es lo m\xE1s rentable que puedes hacer con este endpoint hoy.", NO_DOCS_WHERE: "D\xF3nde se escribe", NO_DOCS_HINT: "Lo recoge registry_dump en el siguiente despliegue; aparece aqu\xED sin tocar el hub.", OPEN_REPO: "Abrir en el repo", CONTRACT_PARAMS: "Par\xE1metros", CONTRACT_BODY: "Cuerpo de la petici\xF3n", CONTRACT_RESPONSES: "Respuestas", CONTRACT_PARAMS_SUB: "{{path}} de path \xB7 {{query}} de query \xB7 {{header}} de header", CONTRACT_REQUIRED: "requerido", CONTRACT_OPTIONAL: "opcional", CONTRACT_NO_PARAMS: "El spec de OpenAPI no declara par\xE1metros para esta operaci\xF3n.", CONTRACT_NO_BODY: "El spec de OpenAPI no declara requestBody para esta operaci\xF3n.", CONTRACT_NO_RESPONSES: "El spec de OpenAPI no declara respuestas para esta operaci\xF3n.", CONTRACT_EMPTY: "El manifest no trajo schema para este endpoint. Es el spec del servicio lo que falta, no el hub.", WINDOW: "Ventana", WINDOW_HINT: "aplica a toda la secci\xF3n", OPEN_FULLSCREEN: "abrir en pantalla completa \u2192", ALREADY_FULLSCREEN: "pantalla completa de dependencias \xB7 ya est\xE1s aqu\xED", INCOMING: "Consumido por", INCOMING_HINT: "qui\xE9n se rompe si lo cambio", OUTGOING: "Consume", OUTGOING_HINT: "a qu\xE9 llama al ejecutarse", ORIGINS_one: "{{count}} origen", ORIGINS_other: "{{count}} or\xEDgenes", NO_INCOMING_TITLE: "Sin consumidores conocidos en {{window}}", NO_INCOMING_BASE: "Ning\xFAn endpoint ni tarea instrumentada llam\xF3 a este path en los \xFAltimos {{days}} d\xEDas. Dos lecturas posibles y no son lo mismo: que nadie lo use, o que quien lo usa no reporte.", NO_INCOMING_UNRELIABLE: "Hoy hay {{count}} servicios con reporte incompleto o ca\xEDdo ({{services}}): revisa su salud antes de concluir que es seguro cambiarlo.", NO_INCOMING_RELIABLE: "Todos los servicios del entorno reportan completo, as\xED que esto s\xED es evidencia de que nadie lo llama \u2014 pero solo dentro de lo instrumentado.", NO_OUTGOING_TITLE: "Sin dependencias declaradas", NO_OUTGOING_BODY: "El bloque x-registry de este endpoint no declara a qui\xE9n llama. El hub observa el tr\xE1fico entrante por endpoint: lo saliente se declara en el manifest o no existe aqu\xED.", DECLARED_ONLY_TITLE: "Declarado y nunca observado", DECLARED_ONLY_HINT: "dijeron que dependen de esto y su tr\xE1fico no apareci\xF3", CALL_SITE_NONE: "sin call site", LAST_SEEN: "\xFAltimo {{value}}", ERROR_RATE: "error {{value}}", KIND_TASK: "tarea", KIND_LABEL: "label", UNATTRIBUTED: "sin atribuir", GRAPH: "Grafo", GRAPH_HINT: "endpoint a endpoint, este endpoint como ra\xEDz", GRAPH_DEPTH: "Profundidad", GRAPH_MIN_VOLUME: "Volumen m\xEDn.", GRAPH_STATS: "{{nodes}} nodos \xB7 {{edges}} aristas \xB7 profundidad {{depth}}", GRAPH_STATS_MIN: "{{nodes}} nodos \xB7 {{edges}} aristas \xB7 profundidad {{depth}} \xB7 \u2265 {{min}} llamadas", GRAPH_DENSE: "A esta profundidad el grafo trae {{count}} nodos y empieza a ser una mara\xF1a. Sube el volumen m\xEDnimo y qu\xE9date con las rutas que de verdad mueven tr\xE1fico.", GRAPH_RAISE_MIN: "Subir volumen m\xEDnimo a 1k", GRAPH_EMPTY: "No hay tr\xE1fico entrante que dibujar con estos filtros.", LEGEND_LIVE: "arista viva, grosor = volumen", LEGEND_STALE: "stale", LEGEND_SERVICE: "contenedor = servicio", LEGEND_NO_CARD: "tarea o label, sin ficha", PATH_COPIED: "Path copiado al portapapeles", LINK_COPIED: "Enlace copiado al portapapeles", COPY_FAILED: "El navegador bloque\xF3 el acceso al portapapeles" };
  var Ht = { PLACEHOLDER: "m\xE9todo, path, summary, tag o servicio\u2026", HINT: "Escribe para buscar por path, summary o tag. La b\xFAsqueda es h\xEDbrida: sem\xE1ntica y literal.", EMPTY_TITLE: "Nada en {{env}} para \xAB{{query}}\xBB", EMPTY_BODY: "Puede que exista sin documentar: la b\xFAsqueda sem\xE1ntica solo ve lo que tiene summary o descripci\xF3n.", RESULTS_one: "{{count}} resultado", RESULTS_other: "{{count}} resultados", FOOTER: "entorno {{env}} \u2014 los resultados nunca se mezclan entre entornos" };
  var Ut = { TITLE: "Estados expl\xEDcitos", SUBTITLE: "Con dos o tres servicios instrumentados al principio, esto no son casos borde: es la mayor\xEDa de lo que se ver\xE1.", SEV_AMBIGUOUS: "ambiguo", SEV_SEVERE: "grave", SEV_INCOMPLETE: "incompleto", SEV_NUDGE: "empuja", SEV_ESCAPE: "ofrece salida", SEV_FREQUENT: "frecuente", CARD_1_TITLE: "Endpoint sin consumidores conocidos", CARD_1_WHY: "Visualmente id\xE9ntico a \xABnadie lo usa\xBB. Tiene que decir si es porque nadie reporta o porque nadie llam\xF3.", CARD_1_DEMO_TITLE: "Sin consumidores conocidos en 7 d\xEDas", CARD_1_DEMO_BODY: "Ning\xFAn endpoint ni tarea instrumentada llam\xF3 a este path en la ventana. Si alg\xFAn servicio no reporta, revisa su salud antes de concluir que es seguro cambiarlo.", CARD_1_CTA: "Ver servicios que no reportan", CARD_2_TITLE: "Endpoint retirado con tr\xE1fico reciente", CARD_2_WHY: "La alerta m\xE1s valiosa del sistema: el contrato ya no existe y alguien sigue llam\xE1ndolo.", CARD_2_DEMO_TITLE: "Endpoint retirado que sigue recibiendo llamadas", CARD_2_DEMO_BODY: "El path est\xE1 marcado como retirado y el tr\xE1fico no se detuvo. Avisa al equipo due\xF1o antes de apagar la ruta.", CARD_2_CTA: "Ver los consumidores", CARD_3_TITLE: "Servicio que no reporta", CARD_3_WHY: "Banda de advertencia encima del contenido en todas sus vistas, no nota al pie.", CARD_3_DEMO_TITLE: "Este servicio no reporta desde hace d\xEDas", CARD_3_DEMO_BODY: "Hay manifest reciente, as\xED que el cat\xE1logo es v\xE1lido; el tr\xE1fico y las dependencias no. Runtime apagado o hilo de flush ca\xEDdo.", CARD_3_CTA: "C\xF3mo revisar el runtime", CARD_4_TITLE: "Endpoint sin documentaci\xF3n", CARD_4_WHY: "El vac\xEDo tiene que empujar a escribirla, con la ruta concreta en el repo \u2014 es la palanca de la b\xFAsqueda sem\xE1ntica.", CARD_4_DEMO_TITLE: "Sin documentaci\xF3n", CARD_4_DEMO_BODY: "Sin doc nadie lo encuentra y alguien escribir\xE1 un duplicado. Se escribe en el docstring de la vista del servicio.", CARD_4_CODE: "regd3_description \xB7 regd3_use_case", CARD_4_CTA: "Abrir en el repo", CARD_5_TITLE: "Grafo demasiado denso", CARD_5_WHY: "No dibujar la mara\xF1a: ofrecer subir el volumen m\xEDnimo.", CARD_5_DEMO_TITLE: "Demasiados nodos a profundidad 3", CARD_5_DEMO_BODY: "A esta profundidad el grafo deja de ser legible. Qu\xE9date con las rutas que mueven tr\xE1fico real.", CARD_5_CTA: "Subir volumen m\xEDnimo a 1k", CARD_6_TITLE: "Entorno sin datos", CARD_6_WHY: "Lo normal en staging al inicio. No es un error, es configuraci\xF3n pendiente.", CARD_6_DEMO_TITLE: "Ning\xFAn servicio reporta en staging", CARD_6_DEMO_BODY: "No hay manifests ni lotes. El runtime del hub no est\xE1 activado en este entorno:", CARD_6_CODE: "REGISTRY_ENVIRONMENT=staging", CARD_6_CTA: "Volver a prod" };
  var kt = { TITLE: "Sistema", SUBTITLE: "Definido una vez, usado en las cuatro pantallas. Cambia el tema con el interruptor de la barra superior para ver el otro modo.", METHOD_COLORS: "Colores de m\xE9todo HTTP", TYPOGRAPHY: "Tipograf\xEDa", SURFACES: "Superficies y bordes \xB7 modo {{theme}}", SPACING: "Escala de espaciado y densidad", SHARED_COMPONENTS: "Componentes compartidos", TYPE_SAMPLE_TITLE: "Verdana \xB7 24/600 t\xEDtulo de p\xE1gina", TYPE_SAMPLE_BODY: "11/400 cuerpo y tablas \xB7 12/500 badges \xB7 11/600 encabezados de tabla", TYPE_SAMPLE_CODE: "Los datos t\xE9cnicos usan Verdana con tracking abierto, no una fuente monoespaciada", USE_GET: "lectura \xB7 el m\xE1s frecuente", USE_POST: "creaci\xF3n", USE_PUT: "reemplazo total", USE_PATCH: "cambio parcial", USE_DELETE: "baja \xB7 comparte tono con error", SPACE_1: "separaci\xF3n de badges", SPACE_2: "gap intra-celda", SPACE_3: "gap entre controles", SPACE_4: "padding de tarjeta / fila", SPACE_5: "canal de pantalla", SPACE_6: "separaci\xF3n entre bloques", COMP_METHOD_TITLE: "Badge de m\xE9todo HTTP", COMP_METHOD_RULE: "Color fijo por verbo, derivado de los sem\xE1nticos de la paleta. El mismo badge en tabla, grafo y b\xFAsqueda.", COMP_ROW_TITLE: "Fila de endpoint", COMP_ROW_RULE: "M\xE9todo, path, summary, consumidores. Se reutiliza en ficha de servicio, b\xFAsqueda y dependencias.", COMP_HEALTH_TITLE: "Indicador de salud", COMP_HEALTH_RULE: "Punto de color, etiqueta y explicaci\xF3n al pasar el cursor. Cuatro estados, cuatro acciones distintas.", COMP_SERVICE_TITLE: "Referencia a servicio", COMP_SERVICE_RULE: "Cuadro con la inicial te\xF1ida por servicio, nombre y enlace. El tinte sale de la paleta, no es color libre.", COMP_VOLUME_TITLE: "Volumen de llamadas", COMP_VOLUME_RULE: "Compacto en la celda, exacto al pasar el cursor y aviso de estimado cuando hubo muestreo.", COMP_STALE_TITLE: "Marca de stale", COMP_STALE_RULE: "La misma en listas, tablas y aristas del grafo: atenuado, etiqueta y fecha visible." };
  var Vt = {
    COMMON: bt,
    ERRORS: yt,
    NAV: It,
    ENV_EMPTY: vt,
    SERVICES: Dt,
    HEALTH: Pt,
    SERVICE: xt,
    ENDPOINTS: Mt,
    ENDPOINT: wt,
    SEARCH: Ht,
    STATES: Ut,
    SYSTEM: kt
  };
  var Ft = { APP_NAME: "API Hub", SEARCH_ENDPOINTS: "Search endpoints", TOGGLE_THEME: "Light / dark mode", COPY_LINK_HINT: "Copy link \u2014 pasteable in Slack", COPY: "copy", COPIED: "copied", COPY_PATH: "Copy path", CLOSE: "Close", RETRY: "Retry", CLEAR_FILTERS: "clear filters", NO_RESULTS: "No results matched the applied filters", REL_MINUTES_one: "{{count}} min ago", REL_MINUTES_other: "{{count}} min ago", REL_HOURS_one: "{{count}} h ago", REL_HOURS_other: "{{count}} h ago", REL_DAYS_one: "{{count}} day ago", REL_DAYS_other: "{{count}} days ago", REL_NEVER: "never", CALLS_EXACT: "{{count}} calls", CALLS_ESTIMATED: "{{count}} calls (estimated: sampled at {{rate}} %)", ALL: "all", DAYS_SHORT: "{{count}} d" };
  var Gt = { TITLE: "Could not read the hub", NETWORK: "No response from the hub. Check that the backend is up and that VITE_API_BASE_URL points to it.", NOT_FOUND: "The hub replied that this resource does not exist.", FORBIDDEN: "The hub rejected the read for lack of authorization.", SERVER: "The hub replied with an internal error.", UNKNOWN: "The hub replied with something this client cannot interpret." };
  var $t = { STATES: "States", SYSTEM: "System", SERVICES: "Services", DEPENDENCIES: "Dependencies" };
  var Bt = { EYEBROW: "Environment with no data", TITLE: "No service reports in {{env}}", BODY: "There are no manifests or traffic batches in this environment. The ecosystem is not empty: the hub runtime is simply not enabled here. Turn it on in each service's {{env}} settings.", BACK_TO_PROD: "Back to prod" };
  var Yt = { TITLE: "Services", SUMMARY: "{{instrumented}} instrumented services \xB7 {{uninstrumented}} uninstrumented hosts detected \xB7 environment {{env}}", FILTER_NAME: "Filter by name\u2026", ALL_TEAMS: "All teams", ALL_HEALTH: "All health", COL_SERVICE: "Service", COL_TEAM: "Team", COL_ENDPOINTS: "Endpoints", COL_CONSUMERS: "Consumers", COL_DEPENDS_ON: "Depends On", COL_CALLS: "Calls {{days}} d", COL_HEALTH: "Data Health", UNINSTRUMENTED_TITLE: "Uninstrumented", UNINSTRUMENTED_HINT: "Hosts detected because someone calls them, but that no service claims. This is the adoption backlog.", UNINSTRUMENTED_COUNT_one: "{{count}} host", UNINSTRUMENTED_COUNT_other: "{{count}} hosts", UNINSTRUMENTED_MISSING: "manifest missing", UNINSTRUMENTED_EMPTY: "Every observed host has an owner in this environment.", COL_HOST: "Observed Host", COL_HOST_CALLS: "Calls" };
  var Wt = { OK: "ok", INCOMPLETE: "incomplete", NO_REPORTING: "not reporting", NO_DATA: "no data", TIP_OK: "ok \u2014 it reports and the report is complete. Last batch {{last}}. Action: none.", TIP_INCOMPLETE: "incomplete \u2014 what you see understates real traffic. Action: raise MAX_KEYS or review the service's sampling.", TIP_NO_REPORTING: "not reporting \u2014 there is a recent manifest but no batches since {{last}}. Action: runtime off or flush thread down.", TIP_NO_DATA: "no data \u2014 the hub has no health row for this service in this environment.", TIP_SUFFIX: " Click for the full diagnosis.", PANEL_TITLE: "Data health \xB7 {{name}}", WHAT_HUB_REPORTS: "What the hub reports", WHAT_TO_DO: "What to do", WHAT_BREAKS: "Which views stay incomplete", GO_TO_SERVICE: "Go to {{slug}}", FOOTNOTE: "Health is shown where the data is used: this panel opens from any coloured dot or warning band.", ROW_LAST_BATCH: "last_batch_at", ROW_LAST_MANIFEST: "last_manifest_at", ROW_BATCHES: "batches_24h", ROW_INSTANCES: "instances_24h", ROW_CALLS: "calls_24h", ROW_DROPPED: "dropped_24h", ROW_SAMPLE: "sample_rate", ROW_RELIABLE: "reliable", ACTION_OK: "None. The service reports and the report is complete.", ACTION_NO_REPORTING: "The runtime is off or the flush thread died. Check the service process: if there is a recent manifest but no batches, the catalogue still publishes at boot and the traffic report does not.", ACTION_DROPPED: "Raise MAX_KEYS: the buffer saturated and dropped {{dropped}} events before sending them. While this holds, every volume from this service is a floor.", ACTION_SAMPLING: "Review settings: sampling sits at {{rate}} % in this environment. It helps under load, but it hides low-traffic dependencies.", ACTION_NO_DATA: "The hub has received neither manifest nor batches from this service in this environment. Check that the runtime is enabled and that the token matches the environment.", AFFECTS_OK: "Nothing. This service's figures can be read as they are.", AFFECTS_NO_REPORTING: "Every {{name}} view and any dependency list it appears in. A \u201Cno consumers\u201D that depends on {{slug}} is evidence of nothing.", AFFECTS_INCOMPLETE: "{{name}}'s volumes and the low-traffic dependencies coming out of it.", WARN_NO_REPORTING: "{{name}} has not reported since {{last}}", WARN_INCOMPLETE: "{{name}} reports incomplete", WARN_DETAIL_DROPPED: "{{dropped}} events dropped in 24 h: the volumes in this list are a floor, and low-traffic dependencies may be missing.", WARN_DETAIL_SAMPLING: "Sampled at {{rate}} % in {{env}}: the volumes in this list are a floor, and low-traffic dependencies may be missing.", WARN_DETAIL_NO_REPORTING: "What you see is incomplete: any new consumer of {{name}} would be invisible.", WARN_ACTION: "See {{slug}} health" };
  var jt = { TAB_ENDPOINTS: "Endpoints", TAB_DEPENDENCIES: "Service dependencies", TEAM: "Team", MANIFEST: "Last manifest", REPO: "Repository", HOSTS: "Network aliases", LAST_BATCH: "last batch {{value}}", WARN_NO_REPORTING: "{{name}} has not reported since {{last}}. There is a recent manifest, so the endpoint catalogue is valid, but every traffic figure and every dependency on this page is incomplete. A \u201Cno consumers\u201D here means nothing yet.", WARN_DROPPED: "Incomplete report: {{dropped}} events dropped in 24 h (MAX_KEYS saturated). The volumes you see are a floor, not the total.", WARN_SAMPLING: "Report sampled at {{rate}} % in {{env}}. Volumes are estimates; low-traffic dependencies may not appear.", WARN_NO_DATA: "The hub has no health row for this service in {{env}}. Everything here comes from the catalogue, not from traffic.", CONSUMED_BY: "Consumed by", CONSUMED_BY_HINT: "who calls {{slug}}", CONSUMES: "Consumes", CONSUMES_HINT: "what {{slug}} calls", TOUCH_OPERATIONS_one: "{{count}} operation", TOUCH_OPERATIONS_other: "{{count}} operations", DEPS_FOOTNOTE: "This is the coarse level. Endpoint-by-endpoint detail lives on each endpoint page.", NO_INCOMING: "No instrumented service calls {{slug}} in this window.", NO_OUTGOING: "{{slug}} does not call any instrumented service in this window.", NOT_REPORTING_BADGE: "not reporting", STALE_BADGE: "stale" };
  var Kt = { FILTER_PLACEHOLDER: "path or summary\u2026", ALL_TAGS: "All tags", ONLY_DEPRECATED: "deprecated only", ONLY_UNDOCUMENTED: "undocumented only", INCLUDE_RETIRED: "include retired", COL_METHOD: "Method", COL_PATH: "Path", COL_SUMMARY: "Summary", COL_TAGS: "Tags", COL_CONSUMERS: "Consum.", COL_CALLS: "{{days}} d", COL_STATE: "State", COUNT_LABEL: "{{visible}} endpoints visible out of {{total}} in the catalogue \xB7 sorted by {{sort}}", SORT_CONSUMERS: "consumers", SORT_CALLS: "calls", SORT_PATH: "path", NONE_MATCH: "No endpoint matches these filters", NONE_MATCH_HINT_RETIRED: "Try removing a method chip.", NONE_MATCH_HINT: "Retired ones are hidden: turn on \u201Cinclude retired\u201D if you are after an old one.", MARK_RETIRED_HOT: "retired \xB7 {{calls}} calls", MARK_RETIRED: "retired", MARK_DEPRECATED: "deprecated", MARK_UNDOCUMENTED: "no doc", TIP_RETIRED_HOT: "Retired on {{date}} and still receiving {{calls}} calls from {{consumers}} consumers. Someone is going to break.", TIP_RETIRED: "Retired on {{date}}. No recent traffic.", TIP_DEPRECATED: "Marked deprecated in the spec. Still responding.", TIP_UNDOCUMENTED: "No description and no use case: invisible to semantic search.", TIP_NO_CONSUMERS: "No known consumers \u2014 it may mean nobody calls it, or that nobody reports", TIP_CONSUMERS: "{{count}} distinct origins call it" };
  var qt = { CALLS_WINDOW: "Calls {{days}} d", ERROR_WINDOW: "Error", CONSUMERS: "Consumers", FIRST_SEEN: "first seen {{first}} \xB7 last {{last}}", SECTION_DOC: "Documentation", SECTION_CONTRACT: "Contract", SECTION_DEPS: "Dependencies", BADGE_MISSING: "missing", BADGE_SCHEMA: "schema", NOT_FOUND_EYEBROW: "Does not exist in {{env}}", NOT_FOUND_TITLE: "Endpoint not found", NOT_FOUND_BODY: "That id is not in the current catalogue. It may have been retired, or the manifest may be stale.", NOT_IN_ENV_TITLE: "{{method}} {{path}} does not exist in {{env}}", NOT_IN_ENV_BODY: "Service {{service}} does not report this endpoint in {{env}}; the catalogue has it in {{origin}}. It may exist in the code and simply not report: what is missing is the manifest, not necessarily the endpoint.", NOT_IN_ENV_ACTION: "View in {{origin}}", USE_CASE: "Use case", REQUIRES: "Requires", DECLARED_DEPS: "Declared dependencies", DECLARED_IN: "declared in {{origin}}", TAGS: "Tags", PROVENANCE: "Provenance", PROV_OPERATION_ID: "operation_id", PROV_SHAPE: "shape", PROV_INBOUND: "inbound_label", PROV_FIRST_SEEN: "first_seen", PROV_LAST_SEEN: "last_seen", PROV_ENVIRONMENT: "environment", PROV_DOC: "documentation", PROV_DOC_PRESENT: "present", PROV_DOC_ABSENT: "absent", NO_DOCS_TITLE: "This endpoint has no documentation", NO_DOCS_BODY: "Without docs, semantic search cannot find it: nobody will know it exists and someone will write a duplicate. Writing it is the highest-return thing you can do with this endpoint today.", NO_DOCS_WHERE: "Where it is written", NO_DOCS_HINT: "registry_dump picks it up on the next deploy; it shows up here without touching the hub.", OPEN_REPO: "Open in the repo", CONTRACT_PARAMS: "Parameters", CONTRACT_BODY: "Request body", CONTRACT_RESPONSES: "Responses", CONTRACT_PARAMS_SUB: "{{path}} path \xB7 {{query}} query \xB7 {{header}} header", CONTRACT_REQUIRED: "required", CONTRACT_OPTIONAL: "optional", CONTRACT_NO_PARAMS: "The OpenAPI spec declares no parameters for this operation.", CONTRACT_NO_BODY: "The OpenAPI spec declares no requestBody for this operation.", CONTRACT_NO_RESPONSES: "The OpenAPI spec declares no responses for this operation.", CONTRACT_EMPTY: "The manifest carried no schema for this endpoint. What is missing is the service spec, not the hub.", WINDOW: "Window", WINDOW_HINT: "applies to the whole section", OPEN_FULLSCREEN: "open full screen \u2192", ALREADY_FULLSCREEN: "full-screen dependencies \xB7 you are here", INCOMING: "Consumed by", INCOMING_HINT: "who breaks if I change it", OUTGOING: "Consumes", OUTGOING_HINT: "what it calls when it runs", ORIGINS_one: "{{count}} origin", ORIGINS_other: "{{count}} origins", NO_INCOMING_TITLE: "No known consumers in {{window}}", NO_INCOMING_BASE: "No instrumented endpoint or task called this path in the last {{days}} days. Two possible readings, and they are not the same: nobody uses it, or whoever uses it does not report.", NO_INCOMING_UNRELIABLE: "There are {{count}} services reporting incomplete or down right now ({{services}}): check their health before concluding it is safe to change.", NO_INCOMING_RELIABLE: "Every service in the environment reports complete, so this is evidence that nobody calls it \u2014 but only within what is instrumented.", NO_OUTGOING_TITLE: "No declared dependencies", NO_OUTGOING_BODY: "This endpoint's x-registry block does not declare what it calls. The hub observes inbound traffic per endpoint: outbound is declared in the manifest or it does not exist here.", DECLARED_ONLY_TITLE: "Declared and never observed", DECLARED_ONLY_HINT: "they said they depend on this and their traffic never showed up", CALL_SITE_NONE: "no call site", LAST_SEEN: "last {{value}}", ERROR_RATE: "error {{value}}", KIND_TASK: "task", KIND_LABEL: "label", UNATTRIBUTED: "unattributed", GRAPH: "Graph", GRAPH_HINT: "endpoint to endpoint, this endpoint as the root", GRAPH_DEPTH: "Depth", GRAPH_MIN_VOLUME: "Min. volume", GRAPH_STATS: "{{nodes}} nodes \xB7 {{edges}} edges \xB7 depth {{depth}}", GRAPH_STATS_MIN: "{{nodes}} nodes \xB7 {{edges}} edges \xB7 depth {{depth}} \xB7 \u2265 {{min}} calls", GRAPH_DENSE: "At this depth the graph brings {{count}} nodes and starts to be a tangle. Raise the minimum volume and keep the routes that actually move traffic.", GRAPH_RAISE_MIN: "Raise minimum volume to 1k", GRAPH_EMPTY: "There is no inbound traffic to draw with these filters.", LEGEND_LIVE: "live edge, thickness = volume", LEGEND_STALE: "stale", LEGEND_SERVICE: "container = service", LEGEND_NO_CARD: "task or label, no page", PATH_COPIED: "Path copied to the clipboard", LINK_COPIED: "Link copied to the clipboard", COPY_FAILED: "The browser blocked clipboard access" };
  var zt = { PLACEHOLDER: "method, path, summary, tag or service\u2026", HINT: "Type to search by path, summary or tag. Search is hybrid: semantic and literal.", EMPTY_TITLE: "Nothing in {{env}} for \u201C{{query}}\u201D", EMPTY_BODY: "It may exist undocumented: semantic search only sees what has a summary or a description.", RESULTS_one: "{{count}} result", RESULTS_other: "{{count}} results", FOOTER: "environment {{env}} \u2014 results never mix across environments" };
  var Jt = { TITLE: "Explicit states", SUBTITLE: "With two or three instrumented services at the start, these are not edge cases: they are most of what you will see.", SEV_AMBIGUOUS: "ambiguous", SEV_SEVERE: "severe", SEV_INCOMPLETE: "incomplete", SEV_NUDGE: "nudges", SEV_ESCAPE: "offers a way out", SEV_FREQUENT: "frequent", CARD_1_TITLE: "Endpoint with no known consumers", CARD_1_WHY: "Visually identical to \u201Cnobody uses it\u201D. It has to say whether that is because nobody reports or because nobody called.", CARD_1_DEMO_TITLE: "No known consumers in 7 days", CARD_1_DEMO_BODY: "No instrumented endpoint or task called this path in the window. If a service is not reporting, check its health before concluding it is safe to change.", CARD_1_CTA: "See services that do not report", CARD_2_TITLE: "Retired endpoint with recent traffic", CARD_2_WHY: "The most valuable alert in the system: the contract is gone and someone keeps calling it.", CARD_2_DEMO_TITLE: "Retired endpoint still receiving calls", CARD_2_DEMO_BODY: "The path is marked retired and traffic did not stop. Warn the owning team before shutting the route down.", CARD_2_CTA: "See the consumers", CARD_3_TITLE: "Service that does not report", CARD_3_WHY: "A warning band above the content in every one of its views, not a footnote.", CARD_3_DEMO_TITLE: "This service has not reported in days", CARD_3_DEMO_BODY: "There is a recent manifest, so the catalogue is valid; traffic and dependencies are not. Runtime off or flush thread down.", CARD_3_CTA: "How to check the runtime", CARD_4_TITLE: "Endpoint with no documentation", CARD_4_WHY: "The gap has to push you to write it, with the concrete path in the repo \u2014 it is the lever of semantic search.", CARD_4_DEMO_TITLE: "No documentation", CARD_4_DEMO_BODY: "Without docs nobody finds it and someone will write a duplicate. It is written in the service view's docstring.", CARD_4_CODE: "regd3_description \xB7 regd3_use_case", CARD_4_CTA: "Open in the repo", CARD_5_TITLE: "Graph too dense", CARD_5_WHY: "Do not draw the tangle: offer to raise the minimum volume.", CARD_5_DEMO_TITLE: "Too many nodes at depth 3", CARD_5_DEMO_BODY: "At this depth the graph stops being legible. Keep the routes that move real traffic.", CARD_5_CTA: "Raise minimum volume to 1k", CARD_6_TITLE: "Environment with no data", CARD_6_WHY: "Normal in staging at the start. It is not an error, it is pending configuration.", CARD_6_DEMO_TITLE: "No service reports in staging", CARD_6_DEMO_BODY: "There are no manifests or batches. The hub runtime is not enabled in this environment:", CARD_6_CODE: "REGISTRY_ENVIRONMENT=staging", CARD_6_CTA: "Back to prod" };
  var Qt = { TITLE: "System", SUBTITLE: "Defined once, used across the four screens. Switch the theme with the top-bar toggle to see the other mode.", METHOD_COLORS: "HTTP method colours", TYPOGRAPHY: "Typography", SURFACES: "Surfaces and borders \xB7 {{theme}} mode", SPACING: "Spacing and density scale", SHARED_COMPONENTS: "Shared components", TYPE_SAMPLE_TITLE: "Verdana \xB7 24/600 page title", TYPE_SAMPLE_BODY: "11/400 body and tables \xB7 12/500 badges \xB7 11/600 table headers", TYPE_SAMPLE_CODE: "Technical data uses Verdana with open tracking, not a monospaced font", USE_GET: "read \xB7 the most frequent", USE_POST: "creation", USE_PUT: "full replacement", USE_PATCH: "partial change", USE_DELETE: "removal \xB7 shares its tone with error", SPACE_1: "badge separation", SPACE_2: "intra-cell gap", SPACE_3: "gap between controls", SPACE_4: "card / row padding", SPACE_5: "screen gutter", SPACE_6: "separation between blocks", COMP_METHOD_TITLE: "HTTP method badge", COMP_METHOD_RULE: "Fixed colour per verb, derived from the palette's semantics. The same badge in table, graph and search.", COMP_ROW_TITLE: "Endpoint row", COMP_ROW_RULE: "Method, path, summary, consumers. Reused in the service page, search and dependencies.", COMP_HEALTH_TITLE: "Health indicator", COMP_HEALTH_RULE: "Coloured dot, label and hover explanation. Four states, four different actions.", COMP_SERVICE_TITLE: "Service reference", COMP_SERVICE_RULE: "Square with the initial tinted per service, name and link. The tint comes from the palette, it is not free colour.", COMP_VOLUME_TITLE: "Call volume", COMP_VOLUME_RULE: "Compact in the cell, exact on hover and an estimate notice when sampling happened.", COMP_STALE_TITLE: "Stale mark", COMP_STALE_RULE: "The same in lists, tables and graph edges: dimmed, labelled and with a visible date." };
  var Xt = {
    COMMON: Ft,
    ERRORS: Gt,
    NAV: $t,
    ENV_EMPTY: Bt,
    SERVICES: Yt,
    HEALTH: Wt,
    SERVICE: jt,
    ENDPOINTS: Kt,
    ENDPOINT: qt,
    SEARCH: zt,
    STATES: Jt,
    SYSTEM: Qt
  };
  var He = "api-hub:lang";
  function Zt() {
    try {
      const i = window.localStorage.getItem(He);
      if (i === "es" || i === "en") return i;
    } catch {
    }
    return navigator.language.startsWith("en") ? "en" : "es";
  }
  C.use(St).init({
    resources: {
      es: { translation: Vt },
      en: { translation: Xt }
    },
    lng: Zt(),
    fallbackLng: "es",
    interpolation: { escapeValue: false }
  });
  function en(i) {
    C.changeLanguage(i);
    try {
      window.localStorage.setItem(He, i);
    } catch {
    }
  }
  var tn = "es-MX";
  function nn(i) {
    return i == null || !Number.isFinite(i) ? "\u2014" : i < 1e3 ? String(i) : i < 1e6 ? `${(i / 1e3).toFixed(1).replace(/\.0$/, "")}k` : `${(i / 1e6).toFixed(1).replace(/\.0$/, "")}M`;
  }
  function be(i) {
    return i == null || !Number.isFinite(i) ? "\u2014" : i.toLocaleString(tn);
  }
  function sn(i) {
    return (i.trim()[0] ?? "?").toUpperCase();
  }
  function Tn({
    value: i,
    sampleRate: e = 1,
    bold: t = false
  }) {
    const { t: n } = F(), s = e < 1, a = s ? n("COMMON.CALLS_ESTIMATED", {
      count: be(i ?? 0),
      rate: Math.round(e * 100)
    }) : n("COMMON.CALLS_EXACT", { count: be(i ?? 0) });
    return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(
      "span",
      {
        className: "cp-code",
        title: i === null ? void 0 : a,
        style: {
          fontSize: 11,
          fontWeight: t ? 600 : 400,
          color: s ? "var(--cp-warning)" : "inherit",
          fontVariantNumeric: "tabular-nums"
        },
        children: [
          nn(i),
          s && i !== null ? "~" : ""
        ]
      }
    );
  }
  function j({ name: i, size: e = 16, color: t, title: n }) {
    return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
      "span",
      {
        className: "material-icons",
        "aria-hidden": n ? void 0 : true,
        title: n,
        style: { fontSize: e, color: t ?? "inherit" },
        children: i
      }
    );
  }
  function an({
    icon: i = "search_off",
    title: e,
    body: t,
    action: n,
    compact: s = false
  }) {
    return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
      "div",
      {
        style: {
          display: "grid",
          placeItems: "center",
          padding: s ? "26px 16px" : "56px 16px",
          textAlign: "center"
        },
        children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { style: { maxWidth: 520 }, children: [
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)(j, { name: i, size: s ? 22 : 30, color: "var(--cp-text-muted)" }),
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { style: { fontSize: 14, fontWeight: 600, marginTop: "var(--cp-sp-3)" }, children: e }),
          t ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
            "p",
            {
              style: {
                fontSize: 12,
                color: "var(--cp-text-secondary)",
                margin: "8px 0 0",
                textWrap: "pretty"
              },
              children: t
            }
          ) : null,
          n ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { style: { marginTop: "var(--cp-sp-5)" }, children: n }) : null
        ] })
      }
    );
  }
  function On({ error: i, onRetry: e }) {
    const { t } = F();
    return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
      an,
      {
        icon: "cloud_off",
        title: t("ERRORS.TITLE"),
        body: t(i.i18nKey),
        action: e ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", { type: "button", className: "cp-btn cp-btn--primary", onClick: e, children: t("COMMON.RETRY") }) : void 0
      }
    );
  }
  var on = {
    GET: { fg: "var(--cp-method-get-fg)", bg: "var(--cp-method-get-bg)" },
    POST: { fg: "var(--cp-method-post-fg)", bg: "var(--cp-method-post-bg)" },
    PUT: { fg: "var(--cp-method-put-fg)", bg: "var(--cp-method-put-bg)" },
    PATCH: { fg: "var(--cp-method-patch-fg)", bg: "var(--cp-method-patch-bg)" },
    DELETE: { fg: "var(--cp-method-delete-fg)", bg: "var(--cp-method-delete-bg)" }
  };
  var rn = {
    fg: "var(--cp-method-neutral-fg)",
    bg: "var(--cp-method-neutral-bg)"
  };
  function ln(i) {
    return on[i] ?? rn;
  }
  var cn = {
    ok: "var(--cp-success)",
    incomplete: "var(--cp-warning)",
    no_reporting: "var(--cp-error)",
    no_data: "var(--cp-text-muted)"
  };
  var dn = {
    ok: "var(--cp-success-surface)",
    incomplete: "var(--cp-warning-surface)",
    no_reporting: "var(--cp-error-surface)",
    no_data: "var(--cp-n-100)"
  };
  function un(i) {
    return { fg: cn[i], bg: dn[i] };
  }
  var pn = 5;
  function hn(i) {
    let e = 0;
    for (let n = 0; n < i.length; n += 1)
      e = (e * 31 + i.charCodeAt(n)) % 1000003;
    const t = e % pn + 1;
    return { fg: `var(--cp-tint-${t}-fg)`, bg: `var(--cp-tint-${t}-bg)` };
  }
  function Nn({
    status: i,
    label: e,
    tooltip: t,
    onClick: n
  }) {
    const { fg: s } = un(i);
    return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(
      "span",
      {
        title: t,
        onClick: (a) => {
          n && (a.stopPropagation(), n());
        },
        role: n ? "button" : void 0,
        tabIndex: n ? 0 : void 0,
        onKeyDown: (a) => {
          n && (a.key === "Enter" || a.key === " ") && (a.stopPropagation(), n());
        },
        style: {
          display: "inline-flex",
          alignItems: "center",
          gap: "var(--cp-sp-2)",
          cursor: n ? "pointer" : "default"
        },
        children: [
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
            "span",
            {
              style: {
                width: 7,
                height: 7,
                borderRadius: "50%",
                background: s,
                flex: "0 0 auto"
              }
            }
          ),
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { style: { fontSize: 12, fontWeight: 600, color: s, whiteSpace: "nowrap" }, children: e })
        ]
      }
    );
  }
  function Sn({
    method: i,
    label: e,
    size: t = "sm",
    dashed: n = false
  }) {
    const { fg: s, bg: a } = ln(i);
    return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
      "span",
      {
        className: "cp-code",
        style: {
          display: "inline-flex",
          alignItems: "center",
          padding: t === "md" ? "3px 8px" : "1px 6px",
          borderRadius: "var(--cp-r-xs)",
          fontSize: t === "md" ? 12 : 11,
          fontWeight: 600,
          background: a,
          color: s,
          border: n ? "1px dashed var(--cp-border-strong)" : "1px solid transparent",
          whiteSpace: "nowrap"
        },
        children: e ?? i
      }
    );
  }
  function Rn({
    size: i = "md",
    align: e = "center",
    onClose: t,
    header: n,
    footer: s,
    children: a,
    bare: o = false
  }) {
    const { t: r } = F();
    return (0, import_react.useEffect)(() => {
      const l = (c) => {
        c.key === "Escape" && t();
      };
      return window.addEventListener("keydown", l), () => window.removeEventListener("keydown", l);
    }, [t]), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
      "div",
      {
        className: "cp-modal-backdrop",
        onClick: t,
        style: { alignItems: e === "top" ? "flex-start" : "center" },
        children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(
          "div",
          {
            className: `cp-modal cp-modal--${i}`,
            role: "dialog",
            "aria-modal": "true",
            onClick: (l) => l.stopPropagation(),
            style: e === "top" ? { marginTop: 56 } : void 0,
            children: [
              /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(
                "div",
                {
                  style: {
                    display: "flex",
                    alignItems: "center",
                    gap: "var(--cp-sp-3)",
                    padding: "var(--cp-sp-4) var(--cp-sp-5)",
                    borderBottom: "1px solid var(--cp-border-subtle)"
                  },
                  children: [
                    n,
                    /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                      "button",
                      {
                        type: "button",
                        className: "cp-btn cp-btn--ghost cp-btn--icon",
                        style: { marginLeft: "auto" },
                        "aria-label": r("COMMON.CLOSE"),
                        onClick: t,
                        children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(j, { name: "close", size: 15 })
                      }
                    )
                  ]
                }
              ),
              /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: o ? void 0 : "cp-modal-body", style: { overflowY: "auto" }, children: a }),
              s ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                "div",
                {
                  style: {
                    display: "flex",
                    alignItems: "center",
                    gap: "var(--cp-sp-4)",
                    padding: "var(--cp-sp-4) var(--cp-sp-5)",
                    background: "var(--cp-bg-inset)",
                    borderTop: "1px solid var(--cp-border-subtle)"
                  },
                  children: s
                }
              ) : null
            ]
          }
        )
      }
    );
  }
  function fn({
    options: i,
    value: e,
    onChange: t,
    ariaLabel: n
  }) {
    return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "cp-seg", role: "group", "aria-label": n, children: i.map((s) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
      "button",
      {
        type: "button",
        "aria-pressed": s.value === e,
        onClick: () => t(s.value),
        children: s.label
      },
      String(s.value)
    )) });
  }
  function Cn({
    slug: i,
    name: e,
    size: t = 16,
    onClick: n,
    iconOnly: s = false
  }) {
    const { fg: a, bg: o } = hn(i), r = e ?? i, l = /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
      "span",
      {
        className: "cp-code",
        style: {
          width: t,
          height: t,
          flex: "0 0 auto",
          borderRadius: "var(--cp-r-xs)",
          background: o,
          color: a,
          display: "grid",
          placeItems: "center",
          fontSize: Math.round(t * 0.6),
          fontWeight: 600
        },
        children: sn(r)
      }
    );
    return s ? l : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(
      "span",
      {
        onClick: n,
        role: n ? "button" : void 0,
        tabIndex: n ? 0 : void 0,
        onKeyDown: (c) => {
          n && (c.key === "Enter" || c.key === " ") && n();
        },
        style: {
          display: "inline-flex",
          alignItems: "center",
          gap: "var(--cp-sp-2)",
          minWidth: 0,
          cursor: n ? "pointer" : "default"
        },
        children: [
          l,
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
            "span",
            {
              className: "cp-ellipsis",
              style: { fontWeight: 600, color: n ? "var(--cp-primary-500)" : "inherit" },
              children: r
            }
          )
        ]
      }
    );
  }
  function gn({ width: i = "100%", height: e = 11 }) {
    return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "cp-skeleton", style: { display: "block", width: i, height: e } });
  }
  function An({ rows: i = 5, columns: e }) {
    const t = ["70%", "55%", "40%", "60%", "45%", "50%", "35%"];
    return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { "aria-busy": "true", children: Array.from({ length: i }, (n, s) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "cp-trow", style: { gridTemplateColumns: e }, children: e.split(" ").map((a, o) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(gn, { width: t[o % t.length] }, o)) }, s)) });
  }
  function Ln({ message: i, onDismiss: e }) {
    const { t } = F();
    return i ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: `cp-snackbar cp-snackbar--${i.severity}`, role: "status", children: [
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: i.text }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", { type: "button", onClick: e, children: t("COMMON.CLOSE") })
    ] }) : null;
  }
  function bn({
    label: i,
    sortKey: e,
    activeKey: t,
    direction: n,
    onSort: s,
    align: a = "left"
  }) {
    const o = t === e;
    return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(
      "div",
      {
        className: "cp-sortable",
        onClick: () => s(e),
        role: "button",
        tabIndex: 0,
        onKeyDown: (r) => {
          (r.key === "Enter" || r.key === " ") && s(e);
        },
        style: {
          textAlign: a,
          color: o ? "var(--cp-primary-500)" : void 0
        },
        children: [
          i,
          " ",
          o ? n === "desc" ? "\u2193" : "\u2191" : ""
        ]
      }
    );
  }
  function yn(i) {
    const { t: e } = F(), t = (n) => ({
      padding: "3px 9px",
      borderRadius: "var(--cp-r-xs)",
      fontSize: 12,
      fontWeight: 600,
      border: 0,
      cursor: "pointer",
      background: n ? "var(--cp-primary-50)" : "transparent",
      color: n ? "var(--cp-primary-500)" : "var(--cp-text-secondary)"
    });
    return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(
      "nav",
      {
        style: {
          position: "sticky",
          top: 48,
          zIndex: 30,
          display: "flex",
          alignItems: "center",
          gap: "var(--cp-sp-3)",
          height: 36,
          flex: "0 0 36px",
          padding: "0 var(--cp-sp-5)",
          background: "var(--cp-bg-page)",
          borderBottom: "1px solid var(--cp-border)"
        },
        children: [
          i.crumbs.map((n, s) => {
            const a = s === i.crumbs.length - 1, o = !a && !!n.onClick;
            return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(
              "span",
              {
                style: { display: "flex", alignItems: "center", gap: "var(--cp-sp-3)" },
                children: [
                  /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                    "span",
                    {
                      className: n.isCode ? "cp-code" : void 0,
                      onClick: o ? n.onClick : void 0,
                      role: o ? "button" : void 0,
                      tabIndex: o ? 0 : void 0,
                      onKeyDown: (r) => {
                        o && r.key === "Enter" && n.onClick && n.onClick();
                      },
                      style: {
                        fontSize: 13,
                        fontWeight: 600,
                        cursor: o ? "pointer" : "default",
                        color: a ? "var(--cp-text-primary)" : "var(--cp-primary-500)"
                      },
                      children: n.label
                    }
                  ),
                  a ? null : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { style: { color: "var(--cp-text-muted)" }, children: "/" })
                ]
              },
              `${n.label}-${s}`
            );
          }),
          /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { style: { marginLeft: "auto", display: "flex", gap: "var(--cp-sp-1)" }, children: [
            /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
              "button",
              {
                type: "button",
                style: t(i.activeTab === "states"),
                onClick: i.onGoStates,
                children: e("NAV.STATES")
              }
            ),
            /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
              "button",
              {
                type: "button",
                style: t(i.activeTab === "system"),
                onClick: i.onGoSystem,
                children: e("NAV.SYSTEM")
              }
            )
          ] })
        ]
      }
    );
  }
  var En = [
    { value: "dev", label: "dev" },
    { value: "staging", label: "staging" },
    { value: "prod", label: "prod" }
  ];
  function In(i) {
    const { t: e, i18n: t } = F(), n = t.language.startsWith("en") ? "es" : "en";
    return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(
      "header",
      {
        style: {
          position: "sticky",
          top: 0,
          zIndex: 40,
          display: "flex",
          alignItems: "center",
          gap: "var(--cp-sp-5)",
          height: 48,
          flex: "0 0 48px",
          padding: "0 var(--cp-sp-5)",
          background: "var(--cp-bg-card)",
          borderBottom: "1px solid var(--cp-border)"
        },
        children: [
          /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(
            "div",
            {
              onClick: i.onGoHome,
              role: "button",
              tabIndex: 0,
              onKeyDown: (s) => {
                s.key === "Enter" && i.onGoHome();
              },
              style: {
                display: "flex",
                alignItems: "center",
                gap: "var(--cp-sp-3)",
                cursor: "pointer",
                flex: "0 0 auto"
              },
              children: [
                /* @__PURE__ */ (0, import_jsx_runtime.jsx)(j, { name: "hub", size: 20, color: "var(--cp-primary-500)" }),
                /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { style: { fontSize: 14, fontWeight: 600 }, children: e("COMMON.APP_NAME") })
              ]
            }
          ),
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
            fn,
            {
              options: En,
              value: i.environment,
              onChange: i.onEnvironmentChange,
              ariaLabel: e("SYSTEM.TITLE")
            }
          ),
          /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(
            "button",
            {
              type: "button",
              onClick: i.onCopyLink,
              title: e("COMMON.COPY_LINK_HINT"),
              className: "cp-code",
              style: {
                flex: 1,
                minWidth: 0,
                display: "flex",
                alignItems: "center",
                gap: "var(--cp-sp-3)",
                height: 30,
                padding: "0 var(--cp-sp-3)",
                background: "var(--cp-bg-inset)",
                border: "1px solid var(--cp-border)",
                borderRadius: "var(--cp-r-sm)",
                cursor: "pointer",
                color: "var(--cp-text-secondary)",
                fontSize: 11
              },
              children: [
                /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "cp-ellipsis", style: { flex: 1, textAlign: "left" }, children: i.hash }),
                /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { style: { fontWeight: 600, flex: "0 0 auto" }, children: i.isLinkCopied ? e("COMMON.COPIED") : e("COMMON.COPY") })
              ]
            }
          ),
          /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(
            "button",
            {
              type: "button",
              className: "cp-btn cp-btn--ghost",
              onClick: i.onOpenSearch,
              style: { flex: "0 0 auto" },
              children: [
                /* @__PURE__ */ (0, import_jsx_runtime.jsx)(j, { name: "search", size: 15 }),
                e("COMMON.SEARCH_ENDPOINTS"),
                /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
                  "span",
                  {
                    className: "cp-code",
                    style: {
                      padding: "1px 5px",
                      border: "1px solid var(--cp-border)",
                      borderRadius: "var(--cp-r-xs)",
                      fontSize: 10,
                      fontWeight: 600
                    },
                    children: "Ctrl K"
                  }
                )
              ]
            }
          ),
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
            "button",
            {
              type: "button",
              className: "cp-btn cp-btn--ghost",
              onClick: () => en(n),
              "aria-label": n,
              style: { flex: "0 0 auto", textTransform: "uppercase", fontWeight: 600 },
              children: n
            }
          ),
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
            "button",
            {
              type: "button",
              className: "cp-btn cp-btn--ghost cp-btn--icon",
              title: e("COMMON.TOGGLE_THEME"),
              "aria-label": e("COMMON.TOGGLE_THEME"),
              onClick: i.onToggleTheme,
              style: { flex: "0 0 auto" },
              children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(j, { name: i.theme === "dark" ? "dark_mode" : "light_mode", size: 15 })
            }
          )
        ]
      }
    );
  }
  return __toCommonJS(index_es_exports);
})();
window.RegistryHub=RegistryHub.__dsMainNs?Object.assign({},RegistryHub,RegistryHub.__dsMainNs,{__dsMainNs:undefined}):RegistryHub;
