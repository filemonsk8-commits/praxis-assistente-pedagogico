(() => {
  "use strict";

  // PRAXIS Conector SIAP 0.1.0
  // Esta primeira versão é somente de leitura: não digita, não marca frequência e não salva.

  const APP_URL = "https://filemonsk8-commits.github.io/praxis-assistente-pedagogico/?embedded=siap";
  const APP_ORIGIN = new URL(APP_URL).origin;
  const BRIDGE_SOURCE = "PRAXIS_BRIDGE";
  const APP_SOURCE = "PRAXIS_APP";
  const HOST_ID = "praxis-siap-bridge-host";

  if (window.top !== window.self || document.getElementById(HOST_ID)) return;

  const host = document.createElement("div");
  host.id = HOST_ID;
  (document.documentElement || document.body).appendChild(host);

  const shadow = host.attachShadow({ mode: "open" });
  const style = document.createElement("style");
  style.textContent = `
    :host { all: initial; }
    .launcher {
      position: fixed; right: 18px; bottom: 18px; z-index: 2147483647;
      border: 1px solid #6da8ff; border-radius: 999px; padding: 11px 17px;
      color: #fff; background: linear-gradient(120deg,#2869d8,#1649a7);
      box-shadow: 0 8px 28px #00132f66; font: 700 14px system-ui,sans-serif;
      cursor: pointer; letter-spacing: .02em;
    }
    .panel {
      display: none; position: fixed; z-index: 2147483646; right: 18px; bottom: 76px;
      width: min(470px,calc(100vw - 24px)); height: min(690px,calc(100vh - 110px));
      border: 1px solid #38547d; border-radius: 18px; overflow: hidden;
      background: #0b1224; box-shadow: 0 18px 60px #0009;
    }
    .panel.open { display: block; }
    .bar {
      height: 38px; display: flex; align-items: center; justify-content: space-between;
      padding: 0 12px; color: #dceaff; background: #142442;
      font: 650 12px system-ui,sans-serif;
    }
    .close {
      border: 0; background: transparent; color: white; font-size: 20px;
      line-height: 1; cursor: pointer; padding: 4px 7px;
    }
    iframe { display:block; width:100%; height:calc(100% - 38px); border:0; background:#0b1224; }
    @media(max-width:600px) {
      .panel { right: 8px; bottom: 68px; width: calc(100vw - 16px); height: calc(100vh - 90px); }
      .launcher { right: 12px; bottom: 12px; }
    }
  `;

  const launcher = document.createElement("button");
  launcher.className = "launcher";
  launcher.type = "button";
  launcher.textContent = "PRAXIS";

  const panel = document.createElement("section");
  panel.className = "panel";
  panel.setAttribute("aria-label", "PRAXIS — Assistente Pedagógico");

  const bar = document.createElement("div");
  bar.className = "bar";
  const label = document.createElement("span");
  label.textContent = "PRAXIS · CONECTOR SIAP";
  const close = document.createElement("button");
  close.className = "close";
  close.type = "button";
  close.setAttribute("aria-label", "Fechar painel");
  close.textContent = "×";
  bar.append(label, close);

  let frame = null;
  let lastSnapshot = null;

  function ensureFrame() {
    if (frame) return;
    frame = document.createElement("iframe");
    frame.title = "PRAXIS — Assistente Pedagógico";
    frame.referrerPolicy = "strict-origin-when-cross-origin";
    frame.src = APP_URL;
    panel.appendChild(frame);
  }

  function openPanel() {
    ensureFrame();
    panel.classList.add("open");
    launcher.textContent = "PRAXIS aberto";
    if (lastSnapshot && frame && frame.contentWindow) {
      frame.contentWindow.postMessage({
        source: BRIDGE_SOURCE,
        type: "SIAP_SNAPSHOT",
        payload: lastSnapshot
      }, APP_ORIGIN);
    }
  }

  function closePanel() {
    panel.classList.remove("open");
    launcher.textContent = "PRAXIS";
  }

  function textOf(element) {
    return (element && (element.innerText || element.textContent) || "")
      .replace(/\\s+/g, " ").trim().slice(0, 260);
  }

  function readSnapshot() {
    const path = location.pathname || "/";
    let pageType = "outra";
    if (/LancamentoNotasModeloListagem\\.aspx/i.test(path)) pageType = "listagem de lançamentos";
    else if (/LancamentoNotasModeloEdicao\\.aspx/i.test(path)) pageType = "edição de lançamento";

    const headings = Array.from(document.querySelectorAll("h1,h2,h3,.titulo,.page-title"))
      .map(textOf).filter(Boolean).slice(0, 15);

    const selects = Array.from(document.querySelectorAll("select")).slice(0, 40).map(el => ({
      id: el.id || "",
      name: el.name || "",
      value: el.value || "",
      label: textOf(el.closest("label")) || "",
      disabled: !!el.disabled,
      options: Array.from(el.options || []).slice(0, 20).map(option => ({
        text: textOf(option),
        value: option.value,
        selected: !!option.selected
      }))
    }));

    const controls = Array.from(document.querySelectorAll(
      'input[type="text"],input[type="number"],input:not([type]),input[type="checkbox"],input[type="radio"],textarea,select'
    )).slice(0, 500).map(el => ({
      id: el.id || "",
      name: el.name || "",
      type: (el.type || el.tagName || "").toLowerCase(),
      value: el.type === "checkbox" || el.type === "radio" ? "" : String(el.value || "").slice(0, 80),
      checked: "checked" in el ? !!el.checked : null,
      disabled: !!el.disabled,
      readOnly: !!el.readOnly,
      rowText: textOf(el.closest("tr") || el.parentElement)
    }));

    const rows = Array.from(document.querySelectorAll("tr"))
      .map(row => {
        const rowControls = Array.from(row.querySelectorAll("input,select,textarea,button"));
        return {
          text: textOf(row),
          controls: rowControls.slice(0, 20).map(el => ({
            id: el.id || "",
            name: el.name || "",
            type: (el.type || el.tagName || "").toLowerCase(),
            value: el.type === "checkbox" || el.type === "radio" ? "" : String(el.value || "").slice(0, 60),
            checked: "checked" in el ? !!el.checked : null,
            disabled: !!el.disabled,
            readOnly: !!el.readOnly
          }))
        };
      })
      .filter(row => row.text && row.controls.length)
      .slice(0, 250);

    const tableCount = document.querySelectorAll("table").length;
    return {
      capturedAt: new Date().toISOString(),
      title: document.title || "",
      url: location.href,
      path,
      pageType,
      headings,
      tableCount,
      selectCount: document.querySelectorAll("select").length,
      controlCount: controls.length,
      checkboxCount: controls.filter(item => item.type === "checkbox").length,
      editableTextCount: controls.filter(item =>
        ["text", "number", "textarea"].includes(item.type) && !item.disabled && !item.readOnly
      ).length,
      rows,
      controls
    };
  }

  launcher.addEventListener("click", () => {
    if (panel.classList.contains("open")) closePanel();
    else openPanel();
  });
  close.addEventListener("click", closePanel);

  window.addEventListener("message", event => {
    if (!frame || event.source !== frame.contentWindow || event.origin !== APP_ORIGIN) return;
    const message = event.data;
    if (!message || message.source !== APP_SOURCE) return;

    if (message.type === "PRAXIS_READY" || message.type === "REQUEST_SIAP_SNAPSHOT") {
      lastSnapshot = readSnapshot();
      frame.contentWindow.postMessage({
        source: BRIDGE_SOURCE,
        type: "SIAP_SNAPSHOT",
        payload: lastSnapshot
      }, APP_ORIGIN);
    }
  });

  shadow.append(style, panel, launcher);
})();