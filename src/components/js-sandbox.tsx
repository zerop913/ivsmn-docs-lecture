"use client";

import { useCallback, useEffect, useId, useRef, useState } from "react";
import styles from "./js-sandbox.module.css";

type Line = { kind: "log" | "warn" | "error" | "info"; text: string };

type Props = {
  children: React.ReactNode;
  /** Показать окно результата с HTML-страницей (для примеров с DOM). */
  preview?: boolean;
  /** Высота окна результата в пикселях. */
  height?: number;
};

const BRIDGE = String.raw`
<script>
(function () {
  var ID = "__SANDBOX_ID__";
  function send(kind, args) {
    parent.postMessage({ __sandbox: ID, kind: kind, text: Array.prototype.map.call(args, function (a) { return fmt(a, 0, true); }).join(" ") }, "*");
  }
  function fmt(v, depth, top) {
    if (typeof v === "string") return top ? v : JSON.stringify(v);
    if (v === null) return "null";
    if (v === undefined) return "undefined";
    if (typeof v === "function") return "ƒ " + (v.name || "anonymous") + "()";
    if (typeof v === "bigint") return v + "n";
    if (typeof v !== "object") return String(v);
    if (v instanceof Error) return v.name + ": " + v.message;
    if (typeof Element !== "undefined" && v instanceof Element) {
      var s = "<" + v.tagName.toLowerCase();
      if (v.id) s += ' id="' + v.id + '"';
      if (v.className && typeof v.className === "string") s += ' class="' + v.className + '"';
      return s + ">";
    }
    if (depth > 2) return Array.isArray(v) ? "[…]" : "{…}";
    if (Array.isArray(v) || (typeof NodeList !== "undefined" && v instanceof NodeList)) {
      var items = Array.prototype.map.call(v, function (x) { return fmt(x, depth + 1, false); });
      var prefix = Array.isArray(v) ? "" : "NodeList(" + v.length + ") ";
      return prefix + "[" + items.join(", ") + "]";
    }
    var keys = Object.keys(v);
    if (!keys.length) return "{}";
    return "{ " + keys.map(function (k) { return k + ": " + fmt(v[k], depth + 1, false); }).join(", ") + " }";
  }
  ["log", "info", "warn", "error"].forEach(function (k) {
    console[k] = function () { send(k, arguments); };
  });
  console.table = function (d) { send("log", [d]); };
  window.addEventListener("error", function (e) {
    send("error", ["Ошибка: " + (e.error && e.error.name ? e.error.name + ": " + e.error.message : e.message)]);
  });
  window.addEventListener("unhandledrejection", function (e) {
    send("error", ["Ошибка в промисе: " + (e.reason && e.reason.message ? e.reason.message : e.reason)]);
  });
  // localStorage внутри песочницы: хранится в настоящем localStorage сайта под отдельным префиксом.
  var initial = __SANDBOX_STORE__;
  var store = {};
  Object.keys(initial).forEach(function (k) { store[k] = initial[k]; });
  function sync() { parent.postMessage({ __sandbox: ID, store: store }, "*"); }
  var fake = {
    getItem: function (k) { k = String(k); return Object.prototype.hasOwnProperty.call(store, k) ? store[k] : null; },
    setItem: function (k, v) { store[String(k)] = String(v); sync(); },
    removeItem: function (k) { delete store[String(k)]; sync(); },
    clear: function () { store = {}; sync(); },
    key: function (i) { return Object.keys(store)[i] ?? null; },
    get length() { return Object.keys(store).length; }
  };
  try { Object.defineProperty(window, "localStorage", { value: fake, configurable: true }); } catch (e) {}
})();
</script>`;

const BASE_CSS = `<style>
  :root { color-scheme: light; }
  body { margin: 16px; font: 16px/1.5 "Golos Text", Arial, sans-serif; color: #292724; background: #fffdfa; }
  button, input, select, textarea { font: inherit; }
</style>`;

function readStore(key: string): Record<string, string> {
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

export function JsSandbox({ children, preview = false, height = 220 }: Props) {
  const rawId = useId();
  const id = rawId.replace(/[^a-zA-Z0-9]/g, "");
  const hostRef = useRef<HTMLDivElement>(null);
  const frameRef = useRef<HTMLIFrameElement>(null);
  const [js, setJs] = useState<string | null>(null);
  const [html, setHtml] = useState("");
  const [css, setCss] = useState("");
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState("");
  const [lines, setLines] = useState<Line[]>([]);
  const [ran, setRan] = useState(false);
  const [srcDoc, setSrcDoc] = useState<string | null>(null);
  const storeKey = "ivsmn-sandbox:" + (typeof window === "undefined" ? "" : window.location.pathname);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;
    let jsText = "";
    let htmlText = "";
    let cssText = "";
    host.querySelectorAll("pre").forEach((pre) => {
      const code = pre.querySelector("code");
      const text = (code ?? pre).textContent ?? "";
      const head = text.trimStart();
      const looksCss = /^[^\n{}()=;'"`]+\{[^}]*:[^}]*\}/.test(head) && !/\b(const|let|var|function|document|console)\b/.test(head);
      if (head.startsWith("<")) htmlText += text;
      else if (looksCss) cssText += text;
      else jsText += text;
    });
    setJs(jsText.replace(/\n$/, ""));
    setHtml(htmlText);
    setCss(cssText);
    setDraft(jsText.replace(/\n$/, ""));
  }, []);

  useEffect(() => {
    function onMessage(event: MessageEvent) {
      const data = event.data;
      if (!data || data.__sandbox !== id) return;
      if (data.store) {
        try { window.localStorage.setItem(storeKey, JSON.stringify(data.store)); } catch {}
        return;
      }
      setLines((prev) => [...prev, { kind: data.kind, text: data.text }]);
    }
    window.addEventListener("message", onMessage);
    return () => window.removeEventListener("message", onMessage);
  }, [id, storeKey]);

  const run = useCallback(() => {
    const code = editing ? draft : js ?? "";
    setLines([]);
    setRan(true);
    const bridge = BRIDGE.replace("__SANDBOX_ID__", id).replace("__SANDBOX_STORE__", JSON.stringify(readStore(storeKey)));
    const safeCode = code.replace(/<\/script/gi, "<\\/script");
    const doc = "<!doctype html><html lang=\"ru\"><head><meta charset=\"utf-8\">" + BASE_CSS +
      (css ? "<style>" + css + "</style>" : "") + bridge + "</head><body>" + html +
      "<script>\n" + safeCode + "\n<\/script></body></html>";
    // Новый srcdoc всегда перезапускает страницу с нуля.
    setSrcDoc(null);
    requestAnimationFrame(() => setSrcDoc(doc));
  }, [css, draft, editing, html, id, js, storeKey]);

  const reset = () => {
    setDraft(js ?? "");
    setEditing(false);
    setLines([]);
    setRan(false);
    setSrcDoc(null);
  };

  const clearStorage = () => {
    try { window.localStorage.removeItem(storeKey); } catch {}
    setLines((prev) => [...prev, { kind: "info", text: "Хранилище песочницы очищено" }]);
  };

  const usesStorage = /localStorage/.test(js ?? "");

  return (
    <div className={styles.sandbox}>
      <div className={styles.toolbar}>
        <span className={styles.label}>Песочница</span>
        <div className={styles.actions}>
          {!editing && (
            <button type="button" className={styles.ghost} onClick={() => { setDraft(js ?? ""); setEditing(true); }}>
              Изменить код
            </button>
          )}
          {editing && (
            <button type="button" className={styles.ghost} onClick={reset}>
              Вернуть исходный
            </button>
          )}
          {usesStorage && (
            <button type="button" className={styles.ghost} onClick={clearStorage}>
              Очистить хранилище
            </button>
          )}
          <button type="button" className={styles.run} onClick={run}>
            ▶ Запустить
          </button>
        </div>
      </div>
      <div ref={hostRef} className={editing ? styles.hidden : styles.source}>
        {children}
      </div>
      {editing && (
        <textarea
          className={styles.editor}
          value={draft}
          spellCheck={false}
          aria-label="Код примера"
          rows={Math.min(24, Math.max(4, draft.split("\n").length + 1))}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={(e) => {
            if ((e.metaKey || e.ctrlKey) && e.key === "Enter") { e.preventDefault(); run(); }
            if (e.key === "Tab") {
              e.preventDefault();
              const t = e.currentTarget;
              const s = t.selectionStart;
              const next = draft.slice(0, s) + "  " + draft.slice(t.selectionEnd);
              setDraft(next);
              requestAnimationFrame(() => { t.selectionStart = t.selectionEnd = s + 2; });
            }
          }}
        />
      )}
      {srcDoc !== null && (
        <iframe
          ref={frameRef}
          title="Результат выполнения"
          className={preview ? styles.preview : styles.hiddenFrame}
          style={preview ? { height } : undefined}
          sandbox="allow-scripts allow-modals allow-forms"
          srcDoc={srcDoc}
        />
      )}
      {ran && (
        <div className={styles.console} role="log" aria-live="polite">
          <div className={styles.consoleTitle}>Консоль</div>
          {lines.length === 0 && <div className={styles.empty}>{preview ? "Пока ничего не выведено — смотрите результат выше" : "Пока ничего не выведено"}</div>}
          {lines.map((line, i) => (
            <div key={i} className={styles[line.kind]}>{line.text}</div>
          ))}
        </div>
      )}
      {!ran && (
        <div className={styles.hint}>Нажмите «Запустить», чтобы выполнить код{editing ? " (или Ctrl/⌘ + Enter)" : ""}</div>
      )}
    </div>
  );
}
