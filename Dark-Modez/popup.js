// Copyright (c) 2026 @KAVRU. All rights reserved. Unauthorized use or distribution is strictly prohibited. -->

const hostLabel = document.getElementById("host-label");
const siteToggle = document.getElementById("site-toggle");
const globalToggle = document.getElementById("global-toggle");
const resetBtn = document.getElementById("reset-btn");

async function getActiveTab() {
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  return tab;
}

function getHost(urlString) {
  try {
    const url = new URL(urlString);
    if (!["http:", "https:"].includes(url.protocol)) return null;
    return url.hostname;
  } catch {
    return null;
  }
}

async function notifyTab(tabId, enabled) {
  try {
    await chrome.tabs.sendMessage(tabId, { type: "DARK_MODEZ_SET", enabled });
  } catch { }
}

async function init() {
  const tab = await getActiveTab();
  const host = tab?.url ? getHost(tab.url) : null;

  const data = await chrome.storage.sync.get({ globalEnabled: true, sites: {} });
  const sites = { ...data.sites };
  let globalEnabled = Boolean(data.globalEnabled);

  globalToggle.checked = globalEnabled;

  if (!host) {
    hostLabel.textContent = "unsupported page";
    siteToggle.disabled = true;
    resetBtn.disabled = true;
    return;
  }

  hostLabel.textContent = host;
  const hasOverride = Object.prototype.hasOwnProperty.call(sites, host);
  siteToggle.checked = hasOverride ? Boolean(sites[host]) : globalEnabled;

  siteToggle.addEventListener("change", async () => {
    const enabled = siteToggle.checked;
    sites[host] = enabled;
    await chrome.storage.sync.set({ sites });
    if (tab?.id) await notifyTab(tab.id, enabled);
  });

  globalToggle.addEventListener("change", async () => {
    globalEnabled = globalToggle.checked;
    await chrome.storage.sync.set({ globalEnabled });

    if (!Object.prototype.hasOwnProperty.call(sites, host)) {
      siteToggle.checked = globalEnabled;
      if (tab?.id) await notifyTab(tab.id, globalEnabled);
    }
  });

  resetBtn.addEventListener("click", async () => {
    delete sites[host];
    await chrome.storage.sync.set({ sites });
    siteToggle.checked = globalEnabled;
    if (tab?.id) await notifyTab(tab.id, globalEnabled);
  });
}

init();
