(function initContentScript() {
  if (globalThis.__SOCCHAT_CUSTOMIZER_READY__) {
    if (typeof globalThis.__SOCCHAT_CUSTOMIZER_RELOAD__ === "function") {
      globalThis.__SOCCHAT_CUSTOMIZER_RELOAD__();
    }
    return;
  }
  globalThis.__SOCCHAT_CUSTOMIZER_READY__ = true;

  const STYLE_ID = "socchat-bg-customizer-style";
  const { STORAGE_KEY, buildCustomCss } = globalThis.SocchatBgCustomizer;
  let lastConfig = null;

  function ensureStyleElement() {
    let styleEl = document.getElementById(STYLE_ID);
    if (!styleEl) {
      styleEl = document.createElement("style");
      styleEl.id = STYLE_ID;
      styleEl.setAttribute("data-source", "socchat-bg-customizer");
    }
    const target = document.head || document.documentElement;
    if (styleEl.parentNode !== target || target.lastElementChild !== styleEl) {
      target.appendChild(styleEl);
    }
    return styleEl;
  }

  function applyConfig(config) {
    lastConfig = config;
    const css = buildCustomCss(config);
    const existing = document.getElementById(STYLE_ID);

    if (!css) {
      if (existing) existing.remove();
    } else {
      const styleEl = ensureStyleElement();
      if (styleEl.textContent !== css) {
        styleEl.textContent = css;
      }
    }

    if (globalThis.SocchatThemeEffects) {
      if (document.body) {
        globalThis.SocchatThemeEffects.apply(config);
      }
    }
  }

  function loadAndApply() {
    chrome.storage.local.get([STORAGE_KEY], (result) => {
      if (chrome.runtime.lastError) return;
      applyConfig(result[STORAGE_KEY]);
    });
  }

  globalThis.__SOCCHAT_CUSTOMIZER_RELOAD__ = loadAndApply;

  // Apply CSS immediately at document_start to prevent flicker
  loadAndApply();

  // Once DOM is ready, move style to end of <head> and start ambient Canvas effects
  function onDomReady() {
    if (lastConfig) {
      applyConfig(lastConfig);
    } else {
      loadAndApply();
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", onDomReady, { once: true });
  } else {
    onDomReady();
  }

  // Sync automatically when storage changes
  chrome.storage.onChanged.addListener((changes, areaName) => {
    if (areaName !== "local") return;
    if (Object.prototype.hasOwnProperty.call(changes, STORAGE_KEY)) {
      applyConfig(changes[STORAGE_KEY].newValue);
    }
  });

  // Direct message channel from popup for guaranteed instant updates
  chrome.runtime.onMessage.addListener((msg, _sender, sendResponse) => {
    if (!msg || typeof msg !== "object") return;
    if (msg.type === "SOCCHAT_PING") {
      const mode = document.documentElement.getAttribute("data-theme") === "dark" ? "dark" : "light";
      sendResponse({ ok: true, mode });
      return;
    }
    if (msg.type === "SOCCHAT_APPLY_CONFIG") {
      applyConfig(msg.config);
      sendResponse({ ok: true });
      return;
    }
    if (msg.type === "SOCCHAT_TRIGGER_SANTA") {
      if (globalThis.SocchatThemeEffects && globalThis.SocchatThemeEffects.triggerSantaNow) {
        globalThis.SocchatThemeEffects.triggerSantaNow();
      }
      sendResponse({ ok: true });
      return;
    }
    if (msg.type === "SOCCHAT_TRIGGER_FIREWORKS") {
      if (globalThis.SocchatThemeEffects && globalThis.SocchatThemeEffects.triggerFireworksNow) {
        globalThis.SocchatThemeEffects.triggerFireworksNow();
      }
      sendResponse({ ok: true });
      return;
    }
    if (msg.type === "SOCCHAT_TRIGGER_SAKURA") {
      if (globalThis.SocchatThemeEffects && globalThis.SocchatThemeEffects.triggerSakuraBreezeNow) {
        globalThis.SocchatThemeEffects.triggerSakuraBreezeNow();
      }
      sendResponse({ ok: true });
      return;
    }
    if (msg.type === "SOCCHAT_TRIGGER_WINTER") {
      if (globalThis.SocchatThemeEffects && globalThis.SocchatThemeEffects.triggerWinterAuroraNow) {
        globalThis.SocchatThemeEffects.triggerWinterAuroraNow();
      }
      sendResponse({ ok: true });
      return;
    }
    if (msg.type === "SOCCHAT_TRIGGER_AUTUMN") {
      if (globalThis.SocchatThemeEffects && globalThis.SocchatThemeEffects.triggerAutumnGustNow) {
        globalThis.SocchatThemeEffects.triggerAutumnGustNow();
      }
      sendResponse({ ok: true });
    }
  });
})();
