const EDITOR_PATH = '/app.html';

async function openEditor() {
  const url = browser.runtime.getURL(EDITOR_PATH);

  if (import.meta.env.DEV) {
    // Focus an already-open editor tab instead of stacking duplicates.
    const tabs = await browser.tabs.query({});
    const existing = tabs.find((tab) => tab.url?.startsWith(url));
    if (existing?.id != null) {
      await browser.tabs.update(existing.id, { active: true });
      if (existing.windowId != null) {
        await browser.windows.update(existing.windowId, { focused: true });
      }
      return;
    }
  }

  await browser.tabs.create({ url });
}

export default defineBackground(() => {
  // Clicking the toolbar icon opens the full-page editor (a popup would be too small).
  browser.action.onClicked.addListener(() => {
    void openEditor();
  });

  if (import.meta.env.DEV) {
    // web-ext starts the browser on about:blank; open the editor automatically in dev.
    browser.runtime.onInstalled.addListener(() => {
      void openEditor();
    });
  }
});
