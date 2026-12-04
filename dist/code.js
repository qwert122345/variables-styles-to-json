"use strict";
(() => {
  var __defProp = Object.defineProperty;
  var __defProps = Object.defineProperties;
  var __getOwnPropDescs = Object.getOwnPropertyDescriptors;
  var __getOwnPropNames = Object.getOwnPropertyNames;
  var __getOwnPropSymbols = Object.getOwnPropertySymbols;
  var __hasOwnProp = Object.prototype.hasOwnProperty;
  var __propIsEnum = Object.prototype.propertyIsEnumerable;
  var __defNormalProp = (obj, key, value) => key in obj ? __defProp(obj, key, { enumerable: true, configurable: true, writable: true, value }) : obj[key] = value;
  var __spreadValues = (a, b) => {
    for (var prop in b || (b = {}))
      if (__hasOwnProp.call(b, prop))
        __defNormalProp(a, prop, b[prop]);
    if (__getOwnPropSymbols)
      for (var prop of __getOwnPropSymbols(b)) {
        if (__propIsEnum.call(b, prop))
          __defNormalProp(a, prop, b[prop]);
      }
    return a;
  };
  var __spreadProps = (a, b) => __defProps(a, __getOwnPropDescs(b));
  var __esm = (fn, res, err) => function __init() {
    if (err) throw err[0];
    try {
      return fn && (res = (0, fn[__getOwnPropNames(fn)[0]])(fn = 0)), res;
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

  // src/debug.ts
  function plain(v, depth = 0) {
    if (v === null || v === void 0) return null;
    if (typeof v === "boolean" || typeof v === "number" || typeof v === "string") return v;
    if (typeof v === "symbol") return String(v);
    if (depth > 12) return "[depth limit]";
    if (Array.isArray(v)) return v.map((x) => plain(x, depth + 1));
    if (typeof v === "object") {
      const out = {};
      for (const k of Object.keys(v)) out[k] = plain(v[k], depth + 1);
      return out;
    }
    return String(v);
  }
  function has(obj, key) {
    if (obj === null || obj === void 0) return "n/a (no object)";
    try {
      const val = obj[key];
      return val === void 0 ? "undefined" : typeof val;
    } catch (e) {
      return `throws: ${e.message}`;
    }
  }
  function valueShape(v) {
    if (v === null || v === void 0) return String(v);
    if (typeof v !== "object") return typeof v;
    const o = v;
    if (o.type === "VARIABLE_ALIAS") return "VARIABLE_ALIAS";
    if ("expressionFunction" in o) return `EXPRESSION:${o.expressionFunction}`;
    if ("color" in o && "opacity" in o) return "COMPOSED_COLOR{color,opacity}";
    if ("r" in o && "g" in o && "b" in o) return "a" in o ? "RGBA" : "RGB";
    return `object{${Object.keys(o).sort().join(",")}}`;
  }
  async function section(name, fn) {
    try {
      return [name, await fn()];
    } catch (e) {
      return [name, { ERROR: String((e == null ? void 0 : e.stack) || e) }];
    }
  }
  async function debugDump() {
    const collections = await figma.variables.getLocalVariableCollectionsAsync();
    const variables = await figma.variables.getLocalVariablesAsync();
    const colById = new Map(collections.map((c) => [c.id, c]));
    const varById = new Map(variables.map((v) => [v.id, v]));
    const exts = collections.filter((c) => c.isExtension);
    async function getCol(id) {
      var _a;
      return (_a = colById.get(id)) != null ? _a : await figma.variables.getVariableCollectionByIdAsync(id);
    }
    const modeOwner = /* @__PURE__ */ new Map();
    for (const c of collections) for (const m of c.modes) modeOwner.set(m.modeId, `${c.name} / ${m.name}`);
    const sections = [];
    sections.push(
      await section("0_runtime_api", async () => {
        const sampleVar = variables[0];
        const sampleExt = exts[0];
        return {
          typingsVersion: "@figma/plugin-typings 1.142.0 (checked at build time)",
          apiVersion: figma.apiVersion,
          editorType: figma.editorType,
          fileName: figma.root.name,
          "figma.variables.getLocalVariableCollectionsAsync": has(figma.variables, "getLocalVariableCollectionsAsync"),
          "figma.variables.getLocalVariablesAsync": has(figma.variables, "getLocalVariablesAsync"),
          "figma.variables.getVariableCollectionByIdAsync": has(figma.variables, "getVariableCollectionByIdAsync"),
          "figma.variables.extendLibraryCollectionByKeyAsync": has(figma.variables, "extendLibraryCollectionByKeyAsync"),
          "Variable.valuesByModeForCollectionAsync": has(sampleVar, "valuesByModeForCollectionAsync"),
          "Variable.removeOverrideForMode": has(sampleVar, "removeOverrideForMode"),
          "Variable.resolveForConsumer": has(sampleVar, "resolveForConsumer"),
          "ExtendedCollection.parentVariableCollectionId": has(sampleExt, "parentVariableCollectionId"),
          "ExtendedCollection.rootVariableCollectionId": has(sampleExt, "rootVariableCollectionId"),
          "ExtendedCollection.variableOverrides": has(sampleExt, "variableOverrides"),
          "ExtendedCollection.removeOverridesForVariable": has(sampleExt, "removeOverridesForVariable"),
          notes: [
            'Typings: ExtendedVariableCollection.variableIds is documented as "including variables inherited from its parent".',
            'Typings: Variable.valuesByModeForCollectionAsync(collection) returns "overridden or inherited values for each mode" of an inheriting collection (aliases not resolved).',
            "Typings: ExtendedVariableCollection.variableOverrides = { [variableId]: { [extendedModeId]: VariableValue } }.",
            "Typings: VariableValue = boolean|string|number|RGB|RGBA|MotionEasing|VariableAlias|VariableComposedColor({color,opacity})."
          ]
        };
      })
    );
    sections.push(
      await section(
        "1_collections",
        async () => collections.map((c) => {
          var _a, _b;
          const e = c;
          return {
            id: c.id,
            name: c.name,
            key: c.key,
            remote: c.remote,
            hiddenFromPublishing: c.hiddenFromPublishing,
            isExtension: c.isExtension,
            parentVariableCollectionId: (_a = e.parentVariableCollectionId) != null ? _a : null,
            rootVariableCollectionId: (_b = e.rootVariableCollectionId) != null ? _b : null,
            defaultModeId: c.defaultModeId,
            modes: c.modes.map((m) => {
              var _a2;
              return {
                modeId: m.modeId,
                name: JSON.stringify(m.name),
                // quoted so leading/trailing spaces are visible
                parentModeId: (_a2 = m.parentModeId) != null ? _a2 : null
              };
            }),
            variableIdsCount: c.variableIds.length,
            localVariablesWithThisCollectionId: variables.filter((v) => v.variableCollectionId === c.id).length,
            overrideVariableCount: c.isExtension ? Object.keys(e.variableOverrides || {}).length : null
          };
        })
      )
    );
    sections.push(
      await section("2_extension_chains", async () => {
        var _a, _b;
        const out = [];
        for (const ext of exts) {
          const chain = [];
          let cur = ext;
          const seen = /* @__PURE__ */ new Set();
          while (cur && !seen.has(cur.id)) {
            seen.add(cur.id);
            chain.push({ id: cur.id, name: cur.name, remote: cur.remote, isExtension: cur.isExtension, variableIdsCount: cur.variableIds.length });
            const pid = cur.parentVariableCollectionId;
            cur = pid ? await getCol(pid) : null;
            if (pid && !cur) chain.push({ id: pid, unresolved: "getVariableCollectionByIdAsync returned null" });
          }
          const root = await getCol(ext.rootVariableCollectionId);
          const extIds = new Set(ext.variableIds);
          const rootIds = root ? root.variableIds : [];
          const missingFromExt = rootIds.filter((id) => !extIds.has(id));
          const extOnly = ext.variableIds.filter((id) => !rootIds.includes(id));
          const notInLocal = ext.variableIds.filter((id) => !varById.has(id));
          out.push({
            extension: ext.name,
            chain,
            rootName: (_a = root == null ? void 0 : root.name) != null ? _a : null,
            rootRemote: (_b = root == null ? void 0 : root.remote) != null ? _b : null,
            "ext.variableIds": ext.variableIds.length,
            "root.variableIds": rootIds.length,
            rootIdsMissingFromExtVariableIds: missingFromExt.length,
            rootIdsMissingFromExtVariableIds_sample: missingFromExt.slice(0, 5),
            extVariableIdsNotInRoot: extOnly.length,
            extVariableIdsNotInRoot_sample: extOnly.slice(0, 5),
            extVariableIdsNotInGetLocalVariables: notInLocal.length,
            sameIdsAsRoot: missingFromExt.length === 0 && extOnly.length === 0
          });
        }
        return out;
      })
    );
    sections.push(
      await section(
        "3_variableOverrides_sample",
        async () => exts.map((ext) => {
          const ov = ext.variableOverrides || {};
          const varIds = Object.keys(ov);
          const extModeIds = new Set(ext.modes.map((m) => m.modeId));
          const allOvModeKeys = /* @__PURE__ */ new Set();
          const shapes = {};
          for (const vid of varIds)
            for (const [mid, val] of Object.entries(ov[vid])) {
              allOvModeKeys.add(mid);
              const s = valueShape(val);
              shapes[s] = (shapes[s] || 0) + 1;
            }
          return {
            extension: ext.name,
            overriddenVariables: varIds.length,
            overrideModeKeys: [...allOvModeKeys].map((mid) => {
              var _a;
              return {
                modeId: mid,
                isExtensionMode: extModeIds.has(mid),
                owner: (_a = modeOwner.get(mid)) != null ? _a : "unknown"
              };
            }),
            valueShapes: shapes,
            first5: varIds.slice(0, 5).map((vid) => {
              var _a, _b;
              return {
                variableId: vid,
                variableName: (_b = (_a = varById.get(vid)) == null ? void 0 : _a.name) != null ? _b : "(not in getLocalVariablesAsync)",
                values: plain(ov[vid])
              };
            })
          };
        })
      )
    );
    sections.push(
      await section("4_valuesByMode_keys", async () => {
        var _a, _b, _c, _d;
        const out = [];
        for (const ext of exts) {
          const root = await getCol(ext.rootVariableCollectionId);
          if (!root) {
            out.push({ extension: ext.name, error: "root not resolvable" });
            continue;
          }
          const overridden = Object.keys(ext.variableOverrides || {});
          const inheritedId = root.variableIds.find((id) => !overridden.includes(id));
          const picks = [
            ["inherited (no override)", inheritedId],
            ["overridden", overridden[0]]
          ];
          const samples = [];
          for (const [label, vid] of picks) {
            if (!vid) continue;
            const v = (_a = varById.get(vid)) != null ? _a : await figma.variables.getVariableByIdAsync(vid);
            if (!v) {
              samples.push({ label, variableId: vid, error: "variable not found" });
              continue;
            }
            let forCollection = "n/a";
            try {
              const r = await v.valuesByModeForCollectionAsync(ext);
              forCollection = Object.entries(r).map(([mid, val]) => {
                var _a2;
                return { modeId: mid, owner: (_a2 = modeOwner.get(mid)) != null ? _a2 : "unknown", value: plain(val) };
              });
            } catch (e) {
              forCollection = { ERROR: String(e) };
            }
            samples.push({
              label,
              variableId: v.id,
              name: v.name,
              resolvedType: v.resolvedType,
              variableCollectionId: v.variableCollectionId,
              variableCollectionName: (_c = (_b = colById.get(v.variableCollectionId)) == null ? void 0 : _b.name) != null ? _c : "(not local)",
              valuesByMode: Object.entries(v.valuesByMode).map(([mid, val]) => {
                var _a2;
                return { modeId: mid, owner: (_a2 = modeOwner.get(mid)) != null ? _a2 : "unknown", value: plain(val) };
              }),
              [`valuesByModeForCollectionAsync(${ext.name})`]: forCollection,
              rawOverride: plain((_d = (ext.variableOverrides || {})[v.id]) != null ? _d : null)
            });
          }
          out.push({ extension: ext.name, root: root.name, samples });
        }
        return out;
      })
    );
    sections.push(
      await section("5_value_shapes_all_local", async () => {
        var _a, _b;
        const shapes = {};
        for (const v of variables)
          for (const [mid, val] of Object.entries(v.valuesByMode)) {
            let s = valueShape(val);
            if (s === "VARIABLE_ALIAS") {
              const target = varById.get(val.id);
              s = target ? "VARIABLE_ALIAS(local)" : "VARIABLE_ALIAS(external/unknown)";
            }
            const bucket = shapes[_a = `${v.resolvedType}:${s}`] || (shapes[_a] = { count: 0, examples: [] });
            bucket.count++;
            if (bucket.examples.length < 2) bucket.examples.push({ variable: v.name, mode: (_b = modeOwner.get(mid)) != null ? _b : mid, value: plain(val) });
          }
        return shapes;
      })
    );
    sections.push(
      await section("6_names_check", async () => ({
        modeNamesWithSlashOrEdgeSpace: collections.flatMap(
          (c) => c.modes.filter((m) => m.name !== m.name.trim() || m.name.includes("/")).map((m) => ({ collection: c.name, mode: JSON.stringify(m.name) }))
        ),
        collectionNamesWithSlash: collections.filter((c) => c.name.includes("/")).map((c) => c.name)
      }))
    );
    sections.push(
      await section("7_styles_count", async () => ({
        paint: (await figma.getLocalPaintStylesAsync()).length,
        text: (await figma.getLocalTextStylesAsync()).length,
        effect: (await figma.getLocalEffectStylesAsync()).length,
        grid: (await figma.getLocalGridStylesAsync()).length
      }))
    );
    return __spreadValues({
      generatedAt: (/* @__PURE__ */ new Date()).toISOString(),
      totals: { collections: collections.length, extensions: exts.length, localVariables: variables.length }
    }, Object.fromEntries(sections));
  }
  var init_debug = __esm({
    "src/debug.ts"() {
      "use strict";
    }
  });

  // src/export.ts
  function isAlias(v) {
    return !!v && typeof v === "object" && v.type === "VARIABLE_ALIAS";
  }
  function isColor(v) {
    return !!v && typeof v === "object" && "r" in v && "g" in v && "b" in v;
  }
  function stableStr(v) {
    return JSON.stringify(
      v,
      (_k, x) => x && typeof x === "object" && !Array.isArray(x) ? Object.fromEntries(Object.keys(x).sort().map((k) => [k, x[k]])) : x
    );
  }
  function hex(c, alphaMul = 1) {
    const h = (x) => to255(x).toString(16).padStart(2, "0").toUpperCase();
    const a = h(("a" in c ? c.a : 1) * alphaMul);
    return `#${h(c.r)}${h(c.g)}${h(c.b)}${a === "FF" ? "" : a}`;
  }
  function rgba255(c) {
    return { r: to255(c.r), g: to255(c.g), b: to255(c.b), a: round("a" in c ? c.a : 1) };
  }
  function findRefs(v, out = []) {
    if (Array.isArray(v)) v.forEach((x) => findRefs(x, out));
    else if (v && typeof v === "object") {
      if (typeof v.collection === "string" && typeof v.name === "string") out.push(v);
      else Object.values(v).forEach((x) => findRefs(x, out));
    }
    return out;
  }
  function panelOrder(items, name) {
    const root = { items: [], groups: /* @__PURE__ */ new Map() };
    for (const it of items) {
      let node = root;
      for (const seg of name(it).split("/").slice(0, -1)) {
        const key = seg.trim();
        if (!node.groups.has(key)) node.groups.set(key, { items: [], groups: /* @__PURE__ */ new Map() });
        node = node.groups.get(key);
      }
      node.items.push(it);
    }
    const out = [];
    const walk = (n) => {
      out.push(...n.items);
      n.groups.forEach(walk);
    };
    walk(root);
    return out;
  }
  function gradientAngle(t) {
    const [[a, b, c], [d, e, f]] = t;
    const det = a * e - b * d;
    if (!det) return 0;
    const inv = (x, y) => [(e * (x - c) - b * (y - f)) / det, (-d * (x - c) + a * (y - f)) / det];
    const [x0, y0] = inv(0, 0.5);
    const [x1, y1] = inv(1, 0.5);
    return round((Math.atan2(x1 - x0, -(y1 - y0)) * 180 / Math.PI + 360) % 360, 2);
  }
  async function listCollections() {
    const ex = new Exporter({ collectionIds: [], styles: { color: false, text: false, effect: false, grid: false } });
    await ex.collectCollections();
    return {
      collections: ex.summaries(),
      styles: {
        color: (await figma.getLocalPaintStylesAsync()).length,
        text: (await figma.getLocalTextStylesAsync()).length,
        effect: (await figma.getLocalEffectStylesAsync()).length,
        grid: (await figma.getLocalGridStylesAsync()).length
      }
    };
  }
  async function exportTokens(opts) {
    const ex = new Exporter(opts);
    await ex.collectCollections();
    return ex.run();
  }
  var SkipVariable, round, to255, TYPES, Exporter;
  var init_export = __esm({
    "src/export.ts"() {
      "use strict";
      init_debug();
      SkipVariable = class extends Error {
      };
      round = (n, d = 4) => Math.round(n * 10 ** d) / 10 ** d;
      to255 = (x) => Math.round(round(Math.min(1, Math.max(0, x)) * 255, 3));
      TYPES = { COLOR: "color", FLOAT: "number", STRING: "string", BOOLEAN: "boolean" };
      Exporter = class {
        // collection id → name, including non-local ones
        constructor(opts) {
          this.opts = opts;
          this.warnings = [];
          this.warnKeys = /* @__PURE__ */ new Set();
          this.colInfos = /* @__PURE__ */ new Map();
          this.varCache = /* @__PURE__ */ new Map();
          this.colNames = /* @__PURE__ */ new Map();
          this.warn = (w) => {
            var _a, _b;
            const key = `${w.kind}|${w.message}|${(_a = w.path) != null ? _a : ""}`;
            if (this.warnKeys.has(key)) return;
            this.warnKeys.add(key);
            this.warnings.push(w);
            if (w.kind === "skipped") console.warn("[token-export]", w.message, (_b = w.path) != null ? _b : "");
          };
        }
        async getVar(id) {
          if (!this.varCache.has(id)) this.varCache.set(id, await figma.variables.getVariableByIdAsync(id));
          return this.varCache.get(id);
        }
        async collectCollections() {
          const cols = await figma.variables.getLocalVariableCollectionsAsync();
          for (const v of await figma.variables.getLocalVariablesAsync()) this.varCache.set(v.id, v);
          const byId = new Map(cols.map((c) => [c.id, c]));
          const getCol = async (id) => {
            var _a;
            return (_a = byId.get(id)) != null ? _a : await figma.variables.getVariableCollectionByIdAsync(id);
          };
          for (const c of cols) {
            const e = c;
            const chain = [c];
            for (let cur = c; cur == null ? void 0 : cur.isExtension; ) {
              const p = await getCol(cur.parentVariableCollectionId);
              if (!p || chain.includes(p)) {
                this.warn({ kind: "missing", message: `Parent collection ${cur.parentVariableCollectionId} of "${cur.name}" is not accessible.` });
                break;
              }
              chain.push(p);
              cur = p;
            }
            const own = new Set(c.variableIds);
            const complete = chain.every((cc) => cc.variableIds.every((id) => own.has(id)));
            const ids = [];
            const seen = /* @__PURE__ */ new Set();
            for (const cc of complete ? [c] : [...chain].reverse()) for (const id of cc.variableIds) if (!seen.has(id)) seen.add(id), ids.push(id);
            this.colNames.set(c.id, c.name);
            this.colInfos.set(c.id, {
              col: c,
              rootId: c.isExtension ? e.rootVariableCollectionId : c.id,
              parentId: c.isExtension ? e.parentVariableCollectionId : null,
              chain,
              variableIds: ids
            });
          }
        }
        summaries() {
          return [...this.colInfos.values()].map((ci) => {
            var _a, _b;
            return {
              id: ci.col.id,
              name: ci.col.name,
              variableCount: ci.variableIds.length,
              isExtension: ci.col.isExtension,
              parentId: ci.parentId,
              parentName: ci.parentId ? (_b = (_a = this.colInfos.get(ci.parentId)) == null ? void 0 : _a.col.name) != null ? _b : ci.parentId : null,
              modes: ci.col.modes.map((m) => m.name)
            };
          });
        }
        // { collection, name } for an alias. Inside an extension, an alias to a variable of its root
        // collection is redirected to the extension itself; other collections are left as they are.
        async aliasValue(id, ctx, where) {
          var _a, _b, _c;
          const v = await this.getVar(id);
          if (!v) throw new SkipVariable(`alias target ${id} not found`);
          if ((ctx == null ? void 0 : ctx.col.isExtension) && v.variableCollectionId === ctx.rootId) return { collection: ctx.col.name, name: v.name };
          if (!this.colNames.has(v.variableCollectionId))
            this.colNames.set(v.variableCollectionId, (_b = (_a = await figma.variables.getVariableCollectionByIdAsync(v.variableCollectionId)) == null ? void 0 : _a.name) != null ? _b : null);
          const collection = (_c = this.colNames.get(v.variableCollectionId)) != null ? _c : v.variableCollectionId;
          if (v.remote || !this.colInfos.has(v.variableCollectionId))
            this.warn({ kind: "external", message: `References a variable outside this file's local collections: "${collection}" / "${v.name}" (${v.id})`, path: where });
          return { collection, name: v.name };
        }
        async convert(raw, ctx, where) {
          if (isAlias(raw)) return { isAlias: true, value: __spreadValues({}, await this.aliasValue(raw.id, ctx, where)) };
          if (typeof raw === "number" || typeof raw === "boolean" || typeof raw === "string") return { isAlias: false, value: raw };
          if (isColor(raw)) return { isAlias: false, value: hex(raw) };
          if (raw && typeof raw === "object" && "color" in raw && "opacity" in raw) {
            const { color, opacity } = raw;
            if (isAlias(color)) {
              const alpha = isAlias(opacity) ? await this.aliasValue(opacity.id, ctx, where) : round(opacity / 100);
              return { isAlias: true, value: __spreadProps(__spreadValues({}, await this.aliasValue(color.id, ctx, where)), { alpha }) };
            }
            if (isColor(color)) {
              if (!isAlias(opacity)) return { isAlias: false, value: hex(color, opacity / 100) };
              const target = await this.aliasValue(opacity.id, ctx, where);
              const pct = await this.resolveNumber(opacity.id);
              this.warn({
                kind: "mismatch",
                message: `Literal color with opacity bound to "${target.collection}" / "${target.name}"; exported computed hex (opacity ${pct != null ? pct : 100}%${pct === null ? ", could not resolve" : ""}), binding dropped.`,
                path: where
              });
              return { isAlias: false, value: hex(color, (pct != null ? pct : 100) / 100) };
            }
          }
          throw new SkipVariable(`unknown value shape ${stableStr(plain(raw))}`);
        }
        // Value of a number variable in its collection's default mode, following aliases.
        async resolveNumber(id, depth = 0) {
          var _a, _b, _c, _d;
          const v = await this.getVar(id);
          if (!v || depth > 10) return null;
          const col = (_b = (_a = this.colInfos.get(v.variableCollectionId)) == null ? void 0 : _a.col) != null ? _b : await figma.variables.getVariableCollectionByIdAsync(v.variableCollectionId);
          const raw = (_d = v.valuesByMode[(_c = col == null ? void 0 : col.defaultModeId) != null ? _c : ""]) != null ? _d : Object.values(v.valuesByMode)[0];
          if (typeof raw === "number") return raw;
          return isAlias(raw) ? this.resolveNumber(raw.id, depth + 1) : null;
        }
        // Cross-check for valuesByModeForCollectionAsync: nearest override → parent → … → root, via parentModeId.
        manualValue(v, chain, modeId) {
          var _a, _b, _c;
          let mid = modeId;
          for (let i = 0; i < chain.length && mid; i++) {
            const c = chain[i];
            if (i === chain.length - 1) return v.valuesByMode[mid];
            const ov = (_b = (_a = c.variableOverrides) == null ? void 0 : _a[v.id]) == null ? void 0 : _b[mid];
            if (ov !== void 0) return ov;
            mid = (_c = c.modes.find((m) => m.modeId === mid)) == null ? void 0 : _c.parentModeId;
          }
          return void 0;
        }
        async collection(ci) {
          var _a;
          const ext = ci.col.isExtension ? ci.col : null;
          const modes = ci.col.modes.map((m) => ({ id: m.modeId, name: m.name, variables: [] }));
          const loaded = [];
          for (const vid of ci.variableIds) {
            const v = await this.getVar(vid);
            if (v) loaded.push(v);
            else this.warn({ kind: "missing", message: `Variable ${vid} listed in "${ci.col.name}" could not be loaded.` });
          }
          for (const v of panelOrder(loaded, (x) => x.name)) {
            const where = `${ci.col.name} / ${v.name}`;
            let byMode = v.valuesByMode;
            if (ext) {
              const manual = {};
              for (const m of modes) manual[m.id] = this.manualValue(v, ci.chain, m.id);
              try {
                byMode = await v.valuesByModeForCollectionAsync(ext);
                for (const m of modes)
                  if (stableStr(plain(byMode[m.id])) !== stableStr(plain(manual[m.id])))
                    this.warn({ kind: "mismatch", message: `valuesByModeForCollectionAsync and manual override merge disagree for mode "${m.name}" (API value used).`, path: where });
              } catch (e) {
                this.warn({ kind: "mismatch", message: `valuesByModeForCollectionAsync failed (${e}); used manual override merge.`, path: where });
                byMode = manual;
              }
            }
            try {
              const out = [];
              for (const m of modes) {
                if (byMode[m.id] === void 0) throw new SkipVariable(`no value for mode "${m.name}"`);
                const r = await this.convert(byMode[m.id], ci, where);
                out.push({ name: v.name, type: (_a = TYPES[v.resolvedType]) != null ? _a : v.resolvedType.toLowerCase(), isAlias: r.isAlias, value: r.value });
              }
              out.forEach((o, i) => modes[i].variables.push(o));
            } catch (e) {
              if (!(e instanceof SkipVariable)) throw e;
              this.warn({ kind: "skipped", message: `Variable skipped: ${e.message}`, path: where });
            }
          }
          return { name: ci.col.name, modes: modes.map(({ name, variables }) => ({ name, variables })) };
        }
        // ---------- styles ----------
        async bound(alias, where) {
          return alias ? this.aliasValue(alias.id, null, where) : null;
        }
        async colorStyles() {
          var _a, _b, _c;
          const out = [];
          for (const s of await figma.getLocalPaintStylesAsync()) {
            const where = `Colors / ${s.name}`;
            const paints = s.paints.filter((p2) => p2.visible !== false);
            for (const p2 of paints) if (p2.type !== "SOLID" && !p2.type.startsWith("GRADIENT_")) this.warn({ kind: "skipped", message: `${p2.type} paint skipped`, path: where });
            const usable = paints.filter((p2) => p2.type === "SOLID" || p2.type.startsWith("GRADIENT_"));
            if (!usable.length) {
              this.warn({ kind: "skipped", message: "Style skipped: no solid or gradient paint.", path: where });
              continue;
            }
            if (usable.length > 1) this.warn({ kind: "skipped", message: `${usable.length} paint layers; only the top one exported.`, path: where });
            const p = usable[usable.length - 1];
            const op = (_a = p.opacity) != null ? _a : 1;
            try {
              if (p.type === "SOLID") {
                const a = await this.bound((_b = p.boundVariables) == null ? void 0 : _b.color, where);
                if (a) out.push({ name: s.name, type: "color", isAlias: true, value: __spreadValues(__spreadValues({}, a), op !== 1 ? { alpha: round(op) } : {}) });
                else out.push({ name: s.name, type: "color", isAlias: false, value: hex(p.color, op) });
              } else {
                const g = p;
                const stops = [];
                for (const st of g.gradientStops) {
                  const a = await this.bound((_c = st.boundVariables) == null ? void 0 : _c.color, where);
                  stops.push({ color: a ? __spreadValues(__spreadValues({}, a), op !== 1 ? { alpha: round(op) } : {}) : hex(st.color, op), position: round(st.position) });
                }
                const gradientType = g.type.slice("GRADIENT_".length);
                const value = { gradientType };
                if (gradientType === "LINEAR") value.angle = gradientAngle(g.gradientTransform);
                value.stops = stops;
                out.push({ name: s.name, type: "gradient", isAlias: false, value });
              }
            } catch (e) {
              if (!(e instanceof SkipVariable)) throw e;
              this.warn({ kind: "skipped", message: `Style skipped: ${e.message}`, path: where });
            }
          }
          return out;
        }
        // Typography values are always the resolved values, even when bound to variables.
        // Bound properties as { field: { collection, name } }; callers put these refs in place of the values.
        // `keys` maps Figma API keys → field names; the first API key bound for a field wins.
        // The collection is the variable's own (root) collection, never an extension.
        async boundVariables(bv, keys, where) {
          const out = {};
          for (const [api, field] of keys) {
            const alias = bv == null ? void 0 : bv[api];
            if (field in out || !isAlias(alias)) continue;
            try {
              out[field] = __spreadValues({}, await this.aliasValue(alias.id, null, where));
            } catch (e) {
              if (!(e instanceof SkipVariable)) throw e;
              this.warn({ kind: "skipped", message: `Binding "${field}" skipped: ${e.message}`, path: where });
            }
          }
          return out;
        }
        async textStyles() {
          const out = [];
          for (const s of await figma.getLocalTextStylesAsync()) {
            const lh = s.lineHeight;
            const value = {
              fontSize: s.fontSize,
              fontFamily: s.fontName.family,
              fontWeight: s.fontName.style,
              lineHeight: lh.unit === "AUTO" ? "AUTO" : lh.value,
              lineHeightUnit: lh.unit,
              letterSpacing: s.letterSpacing.value,
              letterSpacingUnit: s.letterSpacing.unit,
              textCase: s.textCase,
              textDecoration: s.textDecoration
            };
            const bound = await this.boundVariables(s.boundVariables, [
              ["fontSize", "fontSize"],
              ["fontFamily", "fontFamily"],
              ["fontStyle", "fontWeight"],
              ["fontWeight", "fontWeight"],
              ["lineHeight", "lineHeight"],
              ["letterSpacing", "letterSpacing"],
              ["paragraphSpacing", "paragraphSpacing"],
              ["paragraphIndent", "paragraphIndent"]
            ], `Typography / ${s.name}`);
            for (const [k, ref] of Object.entries(bound)) value[k] = ref;
            out.push({ name: s.name, type: "typography", isAlias: false, value });
          }
          return out;
        }
        async effectStyles() {
          var _a;
          const out = [];
          for (const s of await figma.getLocalEffectStylesAsync()) {
            const where = `Effects / ${s.name}`;
            const effects = [];
            for (const e of s.effects) {
              let item;
              if (!e.visible) {
                this.warn({ kind: "skipped", message: `Hidden ${e.type} effect skipped`, path: where });
                continue;
              } else if (e.type === "DROP_SHADOW" || e.type === "INNER_SHADOW") {
                item = { type: e.type, color: rgba255(e.color), offset: { x: e.offset.x, y: e.offset.y }, radius: e.radius, spread: (_a = e.spread) != null ? _a : 0 };
              } else if (e.type === "LAYER_BLUR" || e.type === "BACKGROUND_BLUR") {
                item = { type: e.type, radius: e.radius };
              } else {
                this.warn({ kind: "skipped", message: `${e.type} effect skipped`, path: where });
                continue;
              }
              const bound = await this.boundVariables(e.boundVariables, [
                ["color", "color"],
                ["offsetX", "offsetX"],
                ["offsetY", "offsetY"],
                ["radius", "radius"],
                ["spread", "spread"]
              ], where);
              for (const [k, ref] of Object.entries(bound)) {
                if (k === "offsetX" || k === "offsetY") {
                  if (item.offset) item.offset[k === "offsetX" ? "x" : "y"] = ref;
                } else if (k in item) item[k] = ref;
              }
              effects.push(item);
            }
            out.push({ name: s.name, type: "effect", isAlias: false, value: { effects } });
          }
          return out;
        }
        async gridStyles() {
          var _a;
          const out = [];
          for (const s of await figma.getLocalGridStylesAsync()) {
            const where = `Grids / ${s.name}`;
            const layoutGrids = [];
            for (const g of s.layoutGrids) {
              if (g.visible === false) {
                this.warn({ kind: "skipped", message: `Hidden ${g.pattern} layout grid skipped`, path: where });
                continue;
              }
              const color = g.color ? rgba255(g.color) : null;
              const item = g.pattern === "GRID" ? { pattern: g.pattern, color, sectionSize: g.sectionSize } : { pattern: g.pattern, color, alignment: g.alignment, gutterSize: g.gutterSize, offset: (_a = g.offset) != null ? _a : 0, count: g.count };
              const bound = await this.boundVariables(g.boundVariables, [
                ["count", "count"],
                ["gutterSize", "gutterSize"],
                ["itemSpacing", "gutterSize"],
                ["offset", "offset"],
                ["sectionSize", "sectionSize"]
              ], where);
              for (const [k, ref] of Object.entries(bound)) if (k in item) item[k] = ref;
              layoutGrids.push(item);
            }
            out.push({ name: s.name, type: "grid", isAlias: false, value: { layoutGrids } });
          }
          return out;
        }
        // ---------- validation ----------
        validate(variables, styles) {
          var _a, _b;
          const exists = /* @__PURE__ */ new Set();
          for (const c of variables) for (const m of c.modes) for (const v of m.variables) exists.add(`${c.name}\0${v.name}`);
          const checkAlias = (a, where) => {
            if (!a || typeof a !== "object" || typeof a.collection !== "string") return;
            if (!exists.has(`${a.collection}\0${a.name}`))
              this.warn({ kind: "broken-ref", message: `{ collection: "${a.collection}", name: "${a.name}" } is not in the export (collection excluded, variable skipped, or external).`, path: where });
            if (a.alpha && typeof a.alpha === "object") checkAlias(a.alpha, where);
          };
          for (const g of [...variables, ...styles])
            for (const m of g.modes)
              for (const v of m.variables) {
                const where = `${g.name} / ${m.name} / ${v.name}`;
                if (v.isAlias) checkAlias(v.value, where);
                if (!v.isAlias) for (const a of findRefs(v.value)) checkAlias(a, where);
              }
          for (const g of [...variables, ...styles]) {
            const names = (_b = (_a = g.modes[0]) == null ? void 0 : _a.variables.map((v) => v.name)) != null ? _b : [];
            for (const d of new Set(names.filter((n, i) => names.indexOf(n) !== i)))
              this.warn({ kind: "duplicate", message: `Duplicate name "${d}" in "${g.name}".` });
          }
        }
        async run() {
          var _a, _b;
          const variables = [];
          for (const id of this.opts.collectionIds) {
            const ci = this.colInfos.get(id);
            if (!ci) continue;
            const group2 = await this.collection(ci);
            variables.push(group2);
            const root = this.colInfos.get(ci.rootId);
            const count = (_b = (_a = group2.modes[0]) == null ? void 0 : _a.variables.length) != null ? _b : 0;
            if (ci.col.isExtension && root && count !== root.variableIds.length)
              this.warn({ kind: "missing", message: `"${ci.col.name}" exported ${count} variables but "${root.col.name}" has ${root.variableIds.length}.` });
          }
          const styles = [];
          const st = this.opts.styles;
          const group = (name, variables2) => ({ name, modes: [{ name: "Style", variables: panelOrder(variables2, (v) => v.name) }] });
          if (st.color) styles.push(group("Colors", await this.colorStyles()));
          if (st.text) styles.push(group("Typography", await this.textStyles()));
          if (st.effect) styles.push(group("Effects", await this.effectStyles()));
          if (st.grid) styles.push(group("Grids", await this.gridStyles()));
          this.validate(variables, styles);
          return { doc: { version: "1.0.0", metadata: {}, variables, styles }, warnings: this.warnings };
        }
      };
    }
  });

  // src/code.ts
  var require_code = __commonJS({
    "src/code.ts"() {
      init_debug();
      init_export();
      var DEFAULT_SIZE = { width: 900, height: 680 };
      var MIN_SIZE = { width: 640, height: 480 };
      var clamp = (s) => ({
        width: Math.max(MIN_SIZE.width, Math.round(s.width)),
        height: Math.max(MIN_SIZE.height, Math.round(s.height))
      });
      figma.ui.onmessage = async (msg) => {
        try {
          if (msg.type === "resize") {
            const size = clamp(msg);
            figma.ui.resize(size.width, size.height);
            if (msg.save) await figma.clientStorage.setAsync("windowSize", size);
          }
          if (msg.type === "init") figma.ui.postMessage({ type: "init-result", data: await listCollections() });
          if (msg.type === "export") figma.ui.postMessage({ type: "export-result", data: await exportTokens(msg.options) });
          if (msg.type === "debug-dump") figma.ui.postMessage({ type: "debug-result", data: await debugDump() });
        } catch (e) {
          figma.ui.postMessage({ type: "error", message: String((e == null ? void 0 : e.stack) || e) });
        }
      };
      figma.clientStorage.getAsync("windowSize").catch(() => void 0).then((saved) => figma.showUI(__html__, __spreadProps(__spreadValues({}, clamp(saved != null ? saved : DEFAULT_SIZE)), { themeColors: true })));
    }
  });
  require_code();
})();
