// Copyright (c) 2026 @KAVRU. All rights reserved. Unauthorized use or distribution is strictly prohibited.

chrome.runtime.onInstalled.addListener(() => {
  chrome.storage.sync.get({ globalEnabled: true, sites: {} }, (data) => {
    chrome.storage.sync.set({
      globalEnabled: data.globalEnabled,
      sites: data.sites
    });
  });
});
