type ActivePage = { hostname: string; url: string } | null;

export default defineBackground(() => {
  let activePage: ActivePage = null;

  chrome.action.onClicked.addListener(async (tab) => {
    if (tab.windowId === undefined) return;
    try {
      const url = new URL(tab.url ?? "");
      activePage = url.protocol === "http:" || url.protocol === "https:"
        ? { hostname: url.hostname.replace(/^www\./, ""), url: url.origin }
        : null;
    } catch {
      activePage = null;
    }
    await chrome.sidePanel.open({ windowId: tab.windowId });
  });

  chrome.runtime.onMessage.addListener((message, _sender, sendResponse) => {
    if (message?.type !== "salespilot:get-active-page") return;
    sendResponse(activePage);
  });
});
