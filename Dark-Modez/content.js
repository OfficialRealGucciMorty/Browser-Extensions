// Copyright (c) 2026 @KAVRU. All rights reserved. Unauthorized use or distribution is strictly prohibited.

(() => {
  const STYLE_ID = "dark-modez-style";
  const host = location.hostname || "__default__";

  const DARK_CSS = `
    html.dark-modez-active {
      filter: invert(1) hue-rotate(180deg) !important;
      background-color: #111111 !important;
      min-height: 100vh;
    }
    html.dark-modez-active img,
    html.dark-modez-active video,
    html.dark-modez-active picture,
    html.dark-modez-active canvas,
    html.dark-modez-active svg,
    html.dark-modez-active [style*="background-image"] {
      filter: invert(1) hue-rotate(180deg) !important;
    }
  `;

  function applyDarkMode(enabled) {
    let styleEl = document.getElementById(STYLE_ID);

    if (enabled) {
      if (!styleEl) {
        styleEl = document.createElement("style");
        styleEl.id = STYLE_ID;
        styleEl.textContent = DARK_CSS;
        (document.head || document.documentElement).appendChild(styleEl);
      }
      document.documentElement.classList.add("dark-modez-active");
    } else {
      document.documentElement.classList.remove("dark-modez-active");
      if (styleEl) styleEl.remove();
    }
  }

  function loadAndApply() {
    chrome.storage.sync.get({ sites: {}, globalEnabled: true }, (data) => {
      const hasOverride = Object.prototype.hasOwnProperty.call(data.sites, host);
      const enabled = hasOverride ? Boolean(data.sites[host]) : Boolean(data.globalEnabled);
      applyDarkMode(enabled);
    });
  }

  chrome.runtime.onMessage.addListener((msg, _sender, sendResponse) => {
    if (msg?.type === "DARK_MODEZ_SET") {
      applyDarkMode(Boolean(msg.enabled));
      sendResponse({ ok: true });
    }
  });

  loadAndApply();
})();
