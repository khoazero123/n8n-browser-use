var W = /* @__PURE__ */ new Set([
  "localhost",
  "127.0.0.1",
  "[::1]"
]);
function $(e) {
  if (!e) return null;
  try {
    return new URL(e);
  } catch {
    return null;
  }
}
function H(e) {
  return e.hostname.length > 0;
}
function A(e) {
  return $(e)?.host ?? null;
}
function K(e) {
  const t = $(e);
  return !t || !H(t) ? !1 : t.protocol === "wss:" ? !0 : t.protocol === "ws:" && W.has(t.hostname);
}
function J(e) {
  const t = $(e);
  return !t || !H(t) ? !1 : t.protocol === "https:" ? !0 : t.protocol === "http:" && W.has(t.hostname);
}
var S = "approvedRelayHosts";
async function X() {
  const e = (await chrome.storage.local.get(S))[S];
  return Array.isArray(e) ? e.filter((t) => typeof t == "string") : [];
}
async function Y(e) {
  const t = A(e);
  return t ? (await X()).includes(t) : !1;
}
var x = {
  silent: 0,
  error: 1,
  warn: 2,
  info: 3,
  debug: 4
}, j = "info";
function Q(e) {
  return x[e] <= x[j];
}
function Z() {
  const e = /* @__PURE__ */ new Date(), t = (r, a = 2) => r.toString().padStart(a, "0");
  return `${t(e.getHours())}:${t(e.getMinutes())}:${t(e.getSeconds())}.${t(e.getMilliseconds(), 3)}`;
}
function ee(e) {
  return Object.keys(e).length === 0 ? "" : JSON.stringify(e).replace(/{"/g, '{ "').replace(/,"/g, ', "').replace(/:/g, ": ").replace(/}/g, " }");
}
function te(e, t, r) {
  const n = Z(), s = e.padEnd(5), u = ee(r);
  return [
    n,
    s,
    t + (u ? " " + u : "")
  ].join("   ");
}
function re(e, t) {
  const r = { scope: t }, a = [];
  for (const n of e) typeof n == "object" && n !== null && !Array.isArray(n) && !(n instanceof Error) ? Object.assign(r, n) : a.push(String(n));
  return {
    message: a.join(" "),
    meta: r
  };
}
function E(e) {
  const t = `[n8n:${e}]`;
  function r(a, n, s) {
    if (Q(a))
      if (j === "debug") {
        const { message: u, meta: f } = re(s, e);
        n(te(a, u, f));
      } else n(t, ...s);
  }
  return {
    error: (...a) => r("error", console.error, a),
    warn: (...a) => r("warn", console.warn, a),
    info: (...a) => r("info", console.log, a),
    debug: (...a) => r("debug", console.log, a)
  };
}
var T = E("document-prep"), ae = 5e3;
function ne() {
  const e = [
    {
      selector: "body",
      attributes: [["data-1p-ignore", ""]]
    },
    {
      selector: "input, textarea, select",
      attributes: [
        ["data-1p-ignore", ""],
        ["data-lpignore", "true"],
        ["data-bwignore", ""],
        ["data-protonpass-ignore", ""],
        ["data-form-type", "other"]
      ]
    },
    {
      selector: 'textarea, [contenteditable]:not([contenteditable="false"])',
      attributes: [
        ["data-gramm", "false"],
        ["data-gramm_editor", "false"],
        ["data-enable-grammarly", "false"],
        ["data-lt-active", "false"]
      ]
    }
  ];
  function t(d) {
    return d.nodeType === 1;
  }
  function r(d) {
    return d instanceof WeakSet;
  }
  const a = "__n8nExtensionOptOut", n = Reflect.get(window, a), s = r(n) ? n : /* @__PURE__ */ new WeakSet();
  r(n) || Reflect.set(window, a, s);
  function u(d, m) {
    for (const [b, w] of m) d.hasAttribute(b) || d.setAttribute(b, w);
  }
  function f(d) {
    for (const { selector: m, attributes: b } of e) {
      t(d) && d.matches(m) && u(d, b);
      for (const w of d.querySelectorAll(m)) u(w, b);
    }
    t(d) && h(d);
    for (const m of d.querySelectorAll("*")) h(m);
  }
  function h(d) {
    d.shadowRoot && (f(d.shadowRoot), g(d.shadowRoot));
  }
  function g(d) {
    s.has(d) || (s.add(d), new MutationObserver((m) => {
      for (const b of m) for (const w of b.addedNodes) t(w) && f(w);
    }).observe(d, {
      childList: !0,
      subtree: !0
    }));
  }
  f(document), g(document);
}
var L = `(${ne.toString()})()`, oe = class {
  async applyToTab(e) {
    const t = { tabId: e };
    try {
      await chrome.debugger.sendCommand(t, "Page.addScriptToEvaluateOnNewDocument", { source: L });
    } catch (n) {
      T.debug(`could not register for tab ${e}:`, n);
    }
    let r;
    const a = new Promise((n) => {
      r = setTimeout(() => {
        T.debug(`evaluate timed out for tab ${e}`), n();
      }, ae);
    });
    try {
      await Promise.race([this.markCurrentDocument(t), a]);
    } finally {
      clearTimeout(r);
    }
  }
  async markCurrentDocument(e) {
    try {
      const t = await chrome.debugger.sendCommand(e, "Runtime.evaluate", {
        expression: L,
        awaitPromise: !1
      });
      t?.exceptionDetails && T.warn("page rejected the opt-out:", t.exceptionDetails.text);
    } catch (t) {
      T.debug("evaluate failed:", t);
    }
  }
}, M = E("foreign-frames"), se = "chrome-extension://", ie = /Detached while handling command|Cannot access a chrome-extension|Cannot attach to this target/i;
function _(e) {
  if (!e?.startsWith(se)) return;
  const t = e.slice(19).split("/", 1)[0];
  return t && t !== chrome.runtime.id ? t : void 0;
}
function ce(e, t) {
  if (e === "Page.frameRequestedNavigation" || e === "Page.frameStartedNavigating") {
    const r = t;
    return r?.frameId && r.url ? {
      frameId: r.frameId,
      url: r.url
    } : void 0;
  }
  if (e === "Page.frameNavigated") {
    const r = t?.frame;
    return r?.id && r.url ? {
      frameId: r.id,
      url: r.url
    } : void 0;
  }
}
var O = class {
  byTab = /* @__PURE__ */ new Map();
  static isDenial(e) {
    return e instanceof Error && ie.test(e.message);
  }
  track(e, t, r) {
    if (t === "Page.frameDetached") {
      const u = r?.frameId;
      u && this.byTab.get(e)?.delete(u);
      return;
    }
    const a = ce(t, r);
    if (!a) return;
    const n = _(a.url);
    if (!n) {
      a.url !== "about:blank" && this.byTab.get(e)?.delete(a.frameId);
      return;
    }
    const s = this.byTab.get(e);
    s ? s.set(a.frameId, n) : this.byTab.set(e, /* @__PURE__ */ new Map([[a.frameId, n]])), M.debug(`foreign extension frame in tab ${e}:`, n);
  }
  forget(e) {
    this.byTab.delete(e);
  }
  clear() {
    this.byTab.clear();
  }
  async owners(e) {
    const t = this.byTab.get(e);
    if (t?.size) return [...new Set(t.values())];
    try {
      const r = (await chrome.webNavigation.getAllFrames({ tabId: e }) ?? []).map((a) => _(a.url));
      return [...new Set(r.filter((a) => a !== void 0))];
    } catch (r) {
      return M.debug("failed to enumerate frames:", r), [];
    }
  }
  async describeDenial(e, t) {
    const r = await this.owners(e);
    return r.length === 0 ? t : /* @__PURE__ */ new Error(`Browser automation was blocked by another browser extension (${r.join(", ")}): ${t.message}`);
  }
}, o = E("relay"), de = [
  "chrome://",
  "chrome-extension://",
  "about:"
];
function ue(e) {
  return e.id !== void 0 && e.url !== void 0 && !de.some((t) => e.url.startsWith(t));
}
var U = 3e4, I = 5e3, le = 15e3;
function he(e) {
  if (typeof e != "object" || e === null) return;
  const t = e;
  return t.waitForDebuggerOnStart !== !0 ? t : {
    ...t,
    waitForDebuggerOnStart: !1
  };
}
function ge(e) {
  return e ? e.startsWith("chrome-extension://") ? !0 : [
    "chrome://",
    "devtools://",
    "edge://"
  ].some((t) => e.startsWith(t)) : !1;
}
var be = class {
  tabs = /* @__PURE__ */ new Map();
  chromeTabIdToId = /* @__PURE__ */ new Map();
  pendingAttaches = /* @__PURE__ */ new Map();
  agentCreatedChromeTabIds = /* @__PURE__ */ new Set();
  pendingDetachReports = 0;
  foreignFrames = new O();
  primaryId;
  autoAttachParams = null;
  ws;
  eventListener;
  detachListener;
  documentPrep = new oe();
  closed = !1;
  keepaliveInterval;
  onclose;
  ontabcreated;
  constructor(e) {
    this.ws = e, this.ws.onmessage = (t) => this.onMessage(t), this.ws.onclose = () => this.handleClose(), this.eventListener = this.onDebuggerEvent.bind(this), this.detachListener = this.onDebuggerDetach.bind(this), chrome.debugger.onEvent.addListener(this.eventListener), chrome.debugger.onDetach.addListener(this.detachListener), this.startKeepalive();
  }
  async registerSelectedTabs(e) {
    const t = await this.resolveTargetIds(e);
    for (const r of e) {
      if (this.chromeTabIdToId.has(r)) continue;
      const a = t.get(r);
      if (!a) {
        o.debug(`registerTab: no CDP target found for chromeTabId=${r}`);
        continue;
      }
      this.tabs.set(a, {
        chromeTabId: r,
        attached: !1
      }), this.chromeTabIdToId.set(r, a), this.primaryId ??= a, o.debug(`registerTab: targetId=${a} chromeTabId=${r} (lazy)`);
    }
  }
  async addTab(e, t, r) {
    if (this.chromeTabIdToId.has(e)) return;
    const a = (await this.resolveTargetIds([e])).get(e);
    if (!a) {
      o.debug(`addTab: no CDP target found for chromeTabId=${e}`);
      return;
    }
    this.tabs.set(a, {
      chromeTabId: e,
      attached: !1
    }), this.chromeTabIdToId.set(e, a), this.primaryId ??= a, o.debug(`addTab: targetId=${a} chromeTabId=${e} url=${r} (lazy)`), this.sendMessage({
      method: "tabOpened",
      params: {
        id: a,
        title: t,
        url: r
      }
    });
  }
  removeTab(e) {
    const t = this.chromeTabIdToId.get(e);
    if (t) {
      if (this.tabs.get(t)?.attached && chrome.debugger.detach({ tabId: e }).catch(() => {
      }), this.tabs.delete(t), this.chromeTabIdToId.delete(e), this.agentCreatedChromeTabIds.delete(e), this.foreignFrames.forget(e), t === this.primaryId) {
        const r = [...this.tabs.keys()];
        this.primaryId = r.length > 0 ? r[0] : void 0;
      }
      o.debug(`removeTab: ${t} (chromeTabId=${e})`), this.sendMessage({
        method: "tabClosed",
        params: { id: t }
      }), this.closeIfIdle("extension_disconnected");
    }
  }
  getControlledIds() {
    return [...this.tabs.entries()].map(([e, t]) => ({
      targetId: e,
      chromeTabId: t.chromeTabId
    }));
  }
  isControlledTab(e) {
    return this.chromeTabIdToId.has(e);
  }
  isAgentCreatedTab(e) {
    return this.agentCreatedChromeTabIds.has(e);
  }
  markAsAgentCreated(e) {
    this.agentCreatedChromeTabIds.add(e);
  }
  closeIfIdle(e) {
    this.tabs.size === 0 && this.pendingDetachReports === 0 && this.close(e);
  }
  close(e) {
    this.ws.close(1e3, e), this.handleClose();
  }
  startKeepalive() {
    this.keepaliveInterval = setInterval(() => {
      this.sendMessage({ method: "keepalive" });
    }, le);
  }
  stopKeepalive() {
    this.keepaliveInterval && (clearInterval(this.keepaliveInterval), this.keepaliveInterval = void 0);
  }
  handleClose() {
    if (!this.closed) {
      this.closed = !0, this.stopKeepalive(), chrome.debugger.onEvent.removeListener(this.eventListener), chrome.debugger.onDetach.removeListener(this.detachListener);
      for (const [e, t] of this.tabs) t.attached && (o.debug(`close: detaching ${e} (chromeTabId=${t.chromeTabId})`), chrome.debugger.detach({ tabId: t.chromeTabId }).catch(() => {
      }));
      this.tabs.clear(), this.chromeTabIdToId.clear(), this.pendingAttaches.clear(), this.agentCreatedChromeTabIds.clear(), this.foreignFrames.clear(), this.onclose?.();
    }
  }
  async resolveTargetIds(e) {
    const t = await chrome.debugger.getTargets(), r = /* @__PURE__ */ new Map(), a = new Set(e);
    for (const n of t) n.tabId !== void 0 && a.has(n.tabId) && r.set(n.tabId, n.id);
    return o.debug(`resolveTargetIds: resolved ${r.size}/${e.length} tabs`), r;
  }
  async attachAndResolveTargetId(e) {
    o.debug(`attaching debugger to chromeTabId=${e}`), await Promise.race([chrome.debugger.attach({ tabId: e }, "1.3"), new Promise((a, n) => {
      setTimeout(() => n(/* @__PURE__ */ new Error(`Debugger attach timed out after ${I}ms`)), I);
    })]);
    const t = await chrome.debugger.sendCommand({ tabId: e }, "Target.getTargetInfo");
    await this.applyFocusEmulation(e), await this.documentPrep.applyToTab(e);
    const r = t.targetInfo.targetId;
    return o.debug(`attached: chromeTabId=${e} → targetId=${r}`), r;
  }
  async applyFocusEmulation(e) {
    try {
      await chrome.debugger.sendCommand({ tabId: e }, "Emulation.setFocusEmulationEnabled", { enabled: !0 }), o.debug(`focus emulation enabled (chromeTabId=${e})`);
    } catch (t) {
      o.warn("Failed to enable focus emulation:", t);
    }
  }
  async ensureAttached(e) {
    const t = this.tabs.get(e);
    if (!t) throw new Error(`Tab ${e} is not registered`);
    if (t.attached) return;
    const r = this.pendingAttaches.get(e);
    if (r) {
      await r;
      return;
    }
    o.debug(`ensureAttached: attaching ${e} (chromeTabId=${t.chromeTabId})`);
    const a = (async () => {
      if (await Promise.race([chrome.debugger.attach({ tabId: t.chromeTabId }, "1.3"), new Promise((n, s) => {
        setTimeout(() => s(/* @__PURE__ */ new Error(`Debugger attach timed out after ${I}ms`)), I);
      })]), t.attached = !0, o.debug(`ensureAttached: attached ${e}`), await this.applyFocusEmulation(t.chromeTabId), await this.documentPrep.applyToTab(t.chromeTabId), this.autoAttachParams) try {
        await chrome.debugger.sendCommand({ tabId: t.chromeTabId }, "Target.setAutoAttach", this.autoAttachParams);
      } catch (n) {
        o.debug("Failed to apply auto-attach after attach:", n);
      }
    })();
    this.pendingAttaches.set(e, a);
    try {
      await a;
    } finally {
      this.pendingAttaches.delete(e);
    }
  }
  onDebuggerEvent(e, t, r) {
    if (!e.tabId) return;
    const a = this.chromeTabIdToId.get(e.tabId);
    if (a) {
      if (t === "Target.attachedToTarget") {
        const n = r;
        if (ge(n?.targetInfo?.url)) {
          o.debug("filtering restricted child target:", n?.targetInfo?.url), n?.sessionId && chrome.debugger.sendCommand({ tabId: e.tabId }, "Target.detachFromTarget", { sessionId: n.sessionId }).catch((s) => o.debug("failed to detach restricted target:", s));
          return;
        }
      }
      this.foreignFrames.track(e.tabId, t, r), this.sendMessage({
        method: "forwardCDPEvent",
        params: {
          method: t,
          params: r,
          id: a
        }
      });
    }
  }
  onDebuggerDetach(e, t) {
    const r = e.tabId;
    if (!r) return;
    const a = this.chromeTabIdToId.get(r);
    if (!a) return;
    const n = this.tabs.get(a);
    if (n && (n.attached = !1), this.tabs.delete(a), this.chromeTabIdToId.delete(r), this.agentCreatedChromeTabIds.delete(r), a === this.primaryId) {
      const s = [...this.tabs.keys()];
      this.primaryId = s.length > 0 ? s[0] : void 0;
    }
    o.debug(`debuggerDetach: ${a} reason=${t}`), this.reportDetached(r, a).catch((s) => o.debug("failed to report detach:", s));
  }
  async reportDetached(e, t) {
    this.pendingDetachReports++;
    try {
      const r = await this.foreignFrames.owners(e);
      this.sendMessage({
        method: "tabClosed",
        params: r.length > 0 ? {
          id: t,
          reason: "blocked_by_extension",
          blockingExtensionIds: r
        } : { id: t }
      });
    } finally {
      this.foreignFrames.forget(e), this.pendingDetachReports--;
    }
    this.closeIfIdle("debugger_detached");
  }
  onMessage(e) {
    this.onMessageAsync(e).catch((t) => o.error("Error handling message:", t));
  }
  async onMessageAsync(e) {
    let t;
    try {
      t = JSON.parse(e.data);
    } catch {
      this.sendError(-32700, "Error parsing message");
      return;
    }
    o.debug(`← relay: id=${t.id} method=${t.method}`);
    const r = { id: t.id };
    try {
      r.result = await this.handleCommand(t);
    } catch (a) {
      r.error = a instanceof Error ? a.message : String(a), o.error(`command error: ${t.method}:`, r.error);
    }
    o.debug(`→ relay: id=${t.id} ${r.error ? "ERROR" : "OK"}`), this.sendMessage(r);
  }
  async handleCommand(e) {
    switch (e.method) {
      case "forwardCDPCommand":
        return await this.handleForwardCDPCommand(e.params ?? {});
      case "createTab":
        return await this.handleCreateTab(e.params ?? {});
      case "closeTab":
        throw new Error("The n8n browser extension does not allow closing tabs.");
      case "attachTab":
        return await this.handleAttachTab(e.params ?? {});
      case "listTabs":
      case "listRegisteredTabs":
        return await this.handleListTabs();
      default:
        o.debug(`unknown command: ${e.method}`);
        return;
    }
  }
  resolveTab(e) {
    if (e) {
      const t = this.tabs.get(e);
      if (t) return {
        id: e,
        entry: t
      };
      throw new Error(`Tab ${e} is not registered`);
    }
    if (this.primaryId) {
      const t = this.tabs.get(this.primaryId);
      if (t) return {
        id: this.primaryId,
        entry: t
      };
    }
    throw new Error("No tab is connected");
  }
  async handleForwardCDPCommand(e) {
    const { method: t, id: r } = e, a = t === "Target.setAutoAttach" ? he(e.params) : e.params;
    if (t === "Target.setAutoAttach" && !r) {
      this.autoAttachParams = a ?? null;
      const h = [];
      for (const [, g] of this.tabs)
        g.attached && h.push(chrome.debugger.sendCommand({ tabId: g.chromeTabId }, "Target.setAutoAttach", a ?? {}).then(() => {
        }).catch((d) => o.debug("setAutoAttach failed:", d)));
      return await Promise.all(h), {};
    }
    const { id: n, entry: s } = this.resolveTab(r);
    o.debug(`CDP: ${t} → targetId=${n} (chromeTabId=${s.chromeTabId})`), await this.explainDenials(s.chromeTabId, async () => await this.ensureAttached(n));
    const u = { tabId: s.chromeTabId };
    if (t === "Runtime.enable") {
      const h = new Promise((d) => {
        const m = setTimeout(() => {
          o.debug("Runtime.enable: timed out waiting for executionContextCreated, proceeding"), chrome.debugger.onEvent.removeListener(b), d();
        }, 3e3);
        function b(w, V, B) {
          w.tabId === s.chromeTabId && V === "Runtime.executionContextCreated" && B?.context?.auxData?.isDefault === !0 && (clearTimeout(m), chrome.debugger.onEvent.removeListener(b), d());
        }
        chrome.debugger.onEvent.addListener(b);
      }), g = await this.explainDenials(s.chromeTabId, async () => await chrome.debugger.sendCommand(u, t, a));
      return await h, g;
    }
    const f = await this.explainDenials(s.chromeTabId, async () => await Promise.race([chrome.debugger.sendCommand(u, t, a), new Promise((h, g) => {
      setTimeout(() => {
        g(/* @__PURE__ */ new Error(`CDP command '${t}' timed out after ${U}ms (${n})`));
      }, U);
    })]));
    return o.debug(`CDP response: ${t} → ${n} OK`), f;
  }
  async explainDenials(e, t) {
    try {
      return await t();
    } catch (r) {
      throw O.isDenial(r) ? await this.foreignFrames.describeDenial(e, r) : r;
    }
  }
  async handleCreateTab(e) {
    const t = e.url ?? void 0;
    o.debug(`createTab: url=${t ?? "(none)"}`);
    const r = await chrome.tabs.create({
      url: t,
      active: !1
    });
    if (!r.id) throw new Error("Failed to create tab");
    this.agentCreatedChromeTabIds.add(r.id);
    const a = await this.attachAndResolveTargetId(r.id);
    if (this.tabs.set(a, {
      chromeTabId: r.id,
      attached: !0
    }), this.chromeTabIdToId.set(r.id, a), this.autoAttachParams) try {
      await chrome.debugger.sendCommand({ tabId: r.id }, "Target.setAutoAttach", this.autoAttachParams);
    } catch (n) {
      o.debug("Failed to apply auto-attach after eager attach:", n);
    }
    return o.debug(`createTab: targetId=${a} chromeTabId=${r.id} url=${r.url ?? t ?? ""}`), this.ontabcreated?.(), {
      id: a,
      title: r.title ?? "",
      url: r.url ?? t ?? ""
    };
  }
  async handleAttachTab(e) {
    const t = e.id;
    if (!t) throw new Error("id is required");
    o.debug(`attachTab: ${t}`);
    const { entry: r } = this.resolveTab(t);
    return await this.explainDenials(r.chromeTabId, async () => await this.ensureAttached(t)), o.debug(`attachTab: ${t} done`), {
      attached: !0,
      id: t
    };
  }
  async handleListTabs() {
    const e = await Promise.all([...this.tabs.entries()].map(async ([t, r]) => {
      try {
        const a = await chrome.tabs.get(r.chromeTabId);
        return {
          id: t,
          title: a.title ?? "",
          url: a.url ?? ""
        };
      } catch {
        return {
          id: t,
          title: "",
          url: ""
        };
      }
    }));
    return o.debug(`listTabs: ${e.length} tabs [${e.map((t) => t.id).join(", ")}]`), { tabs: e };
  }
  sendError(e, t) {
    this.sendMessage({ error: JSON.stringify({
      code: e,
      message: t
    }) });
  }
  sendMessage(e) {
    this.ws.readyState === WebSocket.OPEN && this.ws.send(JSON.stringify(e));
  }
};
function fe(e) {
  if (e === null || typeof e != "object") return !1;
  const t = e;
  return (t.type === "connect" || t.type === "connectResult") && typeof t.relayUrl == "string";
}
var i = E("bg"), c = null, P = 0;
function me(e, t) {
  const r = new URL(e);
  return r.searchParams.set("extensionVersion", t), r.toString();
}
var q = "connect.html", v = "pendingRelayUrl", we = "drawer.html";
function R(e) {
  chrome.action.setPopup({ popup: e ? we : "" });
}
R(!0);
chrome.action.onClicked.addListener(() => {
  pe();
});
async function pe() {
  const e = l?.tabId;
  if (e != null)
    try {
      const t = await chrome.tabs.get(e);
      await chrome.tabs.update(e, { active: !0 }), t.windowId !== void 0 && await chrome.windows.update(t.windowId, { focused: !0 });
    } catch {
    }
}
chrome.runtime.onMessage.addListener((e, t, r) => (i.debug("message received:", e.type), ye(e).then((a) => {
  i.debug("message response:", e.type, a), r(a);
}), !0));
async function ye(e) {
  switch (e.type) {
    case "getTabs":
      return await Te();
    case "connect":
      return await G(e.relayUrl, e.selectedTabIds);
    case "disconnect":
      return D(), { success: !0 };
    case "getStatus":
      return {
        connected: c !== null,
        tabIds: c?.relay.getControlledIds() ?? [],
        relayUrl: c?.relayUrl
      };
    case "getRelayUrl":
      return (await chrome.storage.session.get(v))[v] ?? null;
    case "clearRelayUrl":
      return await chrome.storage.session.remove(v), { success: !0 };
    default:
      return { error: "Unknown message type" };
  }
}
async function Te() {
  const e = await chrome.tabs.query({}), t = e.filter(ue);
  return i.debug("getEligibleTabs:", t.length, "of", e.length, "total"), t;
}
chrome.tabs.onUpdated.addListener((e, t) => {
  if (!t.url) return;
  const r = chrome.runtime.getURL("");
  if (!t.url.startsWith(r)) return;
  const a = new URL(t.url).searchParams.get("mcpRelayUrl");
  a && (i.debug("connect.html tab detected:", e, "relayUrl:", a), (async () => (await z(a, e))?.id !== void 0 && await chrome.tabs.remove(e))());
});
async function z(e, t) {
  c && (i.debug("new relay URL received while connected, disconnecting old session"), D()), await chrome.storage.session.set({ [v]: e });
  const r = chrome.runtime.getURL(q), a = (await chrome.tabs.query({ url: `${r}*` })).find((n) => n.id !== t && n.id !== void 0);
  if (a?.id !== void 0) {
    i.debug("reusing existing connect.html tab:", a.id), await chrome.tabs.update(a.id, { active: !0 }), a.windowId !== void 0 && await chrome.windows.update(a.windowId, { focused: !0 });
    try {
      await chrome.runtime.sendMessage({
        type: "relayUrlReady",
        relayUrl: e
      });
    } catch {
    }
    return a;
  }
}
var Ie = 1e3, k = 540, N = 700, F = 0, l = null;
function C(e) {
  if (l) {
    i.debug("settling connect flow:", l.relayUrl, "connected:", e);
    try {
      l.notify?.({ connected: e });
    } finally {
      l = null, R(!0);
    }
  }
}
chrome.runtime.onMessageExternal.addListener((e, t, r) => fe(e) ? J(t.origin) ? (i.debug("external message received:", e.type, "from", t.origin), e.type === "connect" ? (ve(e.relayUrl, t.origin).then(r, (a) => {
  i.warn("external connect failed:", a), r({ accepted: !1 });
}), !0) : c?.relayUrl === e.relayUrl ? (r({ connected: !0 }), !1) : l?.relayUrl === e.relayUrl ? (l.notify = r, !0) : (r({ connected: !1 }), !1)) : (i.warn("ignoring external message from disallowed origin:", t.origin), !1) : !1);
async function ve(e, t) {
  if (!K(e))
    return i.warn("refusing external connect to disallowed relay:", e), { accepted: !1 };
  const r = Date.now();
  if (r - F < Ie)
    return i.debug("throttled external connect request"), { accepted: !1 };
  if (F = r, C(!1), A(t) === A(e) && await Y(e)) {
    i.debug("relay host previously approved, connecting without confirmation:", e);
    const a = {
      relayUrl: e,
      tabId: null,
      notify: null
    };
    return l = a, G(e, []).then((n) => {
      !n.success && l === a && C(!1);
    }), {
      accepted: !0,
      confirmationRequired: !1
    };
  }
  return l = {
    relayUrl: e,
    tabId: (await z(e))?.id ?? await Ce(e),
    notify: null
  }, R(!1), {
    accepted: !0,
    confirmationRequired: !0
  };
}
async function Ce(e) {
  const t = `${chrome.runtime.getURL(q)}?mcpRelayUrl=${encodeURIComponent(e)}`;
  let r, a;
  try {
    const n = await chrome.windows.getLastFocused();
    n.left !== void 0 && n.width !== void 0 && (r = Math.max(0, Math.round(n.left + (n.width - k) / 2))), n.top !== void 0 && n.height !== void 0 && (a = Math.max(0, Math.round(n.top + (n.height - N) / 2)));
  } catch {
  }
  return (await chrome.windows.create({
    url: t,
    type: "popup",
    width: k,
    height: N,
    left: r,
    top: a
  }))?.tabs?.[0]?.id ?? null;
}
chrome.tabs.onCreated.addListener((e) => {
  if (i.debug("[onCreated] fired:", JSON.stringify(e)), !c || !e.id) return;
  const t = c.relay;
  if (!t.isAgentCreatedTab(e.id)) return;
  const r = e.url ?? "about:blank";
  r.startsWith("chrome://") || r.startsWith("chrome-extension://") || (i.debug("[onCreated] adding agent-created tab:", e.id, r), t.addTab(e.id, e.title ?? "", r).then(() => {
    t === c?.relay && (y(), p(t.getControlledIds().length));
  }));
});
chrome.webNavigation.onCreatedNavigationTarget.addListener((e) => {
  if (!c) return;
  const t = c.relay, r = t.isControlledTab(e.sourceTabId);
  if (i.debug("[onCreatedNavigationTarget] tabId:", e.tabId, "sourceTabId:", e.sourceTabId, "url:", e.url, "sourceIsControlled:", r), !r) return;
  t.markAsAgentCreated(e.tabId);
  const a = e.url;
  a && !a.startsWith("chrome://") && !a.startsWith("chrome-extension://") ? (i.debug("[onCreatedNavigationTarget] adding spawned tab:", e.tabId, a), t.addTab(e.tabId, "", a).then(() => {
    t === c?.relay && (y(), p(t.getControlledIds().length));
  })) : i.debug("[onCreatedNavigationTarget] URL not eligible yet, waiting for onUpdated:", e.tabId);
});
chrome.tabs.onUpdated.addListener((e, t) => {
  if (c && c.relay.isAgentCreatedTab(e) && t.url) {
    const r = t.url;
    !r.startsWith("chrome://") && !r.startsWith("chrome-extension://") && !r.startsWith("about:") && (c.relay.isControlledTab(e) || (i.debug("[onUpdated] adding tab via URL update:", e, r), c.relay.addTab(e, t.title ?? "", r)));
  }
});
chrome.tabs.onRemoved.addListener((e) => {
  l?.tabId === e && !c && C(!1), c && (i.debug("tab removed:", e), c.relay.removeTab(e));
});
async function G(e, t) {
  if (i.debug("connectToRelay:", e, "selectedTabs:", t.length), !K(e))
    return i.warn("refusing relay connection to disallowed host:", e), {
      success: !1,
      error: "Refusing to connect: not a recognized n8n instance."
    };
  D();
  const r = ++P;
  try {
    const a = new WebSocket(me(e, chrome.runtime.getManifest().version));
    await new Promise((u, f) => {
      const h = setTimeout(() => {
        a.close(), f(/* @__PURE__ */ new Error("Connection timeout"));
      }, 1e4);
      a.onopen = () => {
        clearTimeout(h), i.debug("WebSocket open"), u();
      }, a.onerror = (g) => {
        clearTimeout(h), a.close(), i.error("WebSocket error:", g), f(/* @__PURE__ */ new Error("WebSocket connection failed"));
      };
    });
    const n = new be(a);
    try {
      await n.registerSelectedTabs(t);
    } catch (u) {
      throw n.close("network_error"), u;
    }
    if (r !== P)
      return i.debug("discarding superseded relay connection:", e), n.close("superseded"), {
        success: !1,
        error: "Superseded by a newer connection request."
      };
    c = {
      relay: n,
      relayUrl: e
    }, n.onclose = () => {
      i.debug("relay connection closed"), c?.relay === n && (c = null, p(0), y());
    }, n.ontabcreated = () => {
      c?.relay === n && (y(), p(n.getControlledIds().length));
    };
    const s = n.getControlledIds().length;
    return i.debug("connected, controlling", s, "tabs"), p(s), y(), l?.relayUrl === e && C(!0), { success: !0 };
  } catch (a) {
    return i.error("connectToRelay failed:", a), {
      success: !1,
      error: a instanceof Error ? a.message : String(a)
    };
  }
}
function D() {
  P++, c && (i.debug("disconnecting"), c.relay.close("extension_disconnected"), c = null, p(0));
}
function y() {
  const e = c !== null, t = c?.relay.getControlledIds() ?? [], r = c?.relayUrl;
  chrome.runtime.sendMessage({
    type: "statusChanged",
    connected: e,
    tabIds: t,
    relayUrl: r
  }).catch(() => {
  });
}
function p(e) {
  const t = e > 0 ? String(e) : c ? "•" : "";
  chrome.action.setBadgeText({ text: t }), chrome.action.setBadgeBackgroundColor({ color: e > 0 ? "#4CAF50" : "#999" });
}
export {
  me as buildRelayWsUrl
};

//# sourceMappingURL=background.mjs.map