// Generated from tokens/tokens.json by npm run build. Do not edit.
// Toolbar click toggles Clear Paper for the current site.
chrome.action.onClicked.addListener(async (tab) => {
  if (!tab.url || !/^https?:/.test(tab.url)) return;
  const host = new URL(tab.url).hostname;
  const { sites = [] } = await chrome.storage.sync.get('sites');
  const next = sites.includes(host) ? sites.filter((s) => s !== host) : [...sites, host];
  await chrome.storage.sync.set({ sites: next });
});
