// Background Service Worker for Wadotisy

chrome.runtime.onInstalled.addListener(() => {
  chrome.contextMenus.create({
    id: 'wadotisy-explain',
    title: 'Wadotisy: Explain This',
    contexts: ['selection']
  });
});

chrome.contextMenus.onClicked.addListener((info, tab) => {
  if (info.menuItemId === 'wadotisy-explain' && info.selectionText) {
    // 1. Always write to storage FIRST — this is the source of truth
    chrome.storage.session.set({ selectedText: info.selectionText }, () => {
      // 2. Open the panel only after storage is confirmed written
      chrome.sidePanel.open({ tabId: tab.id }, () => {
        // 3. Try sending a message in case the panel was already open
        //    If the panel just opened, it will read from storage on DOMContentLoaded
        //    If it was already open, the message triggers handleNewTextInExistingConversation
        chrome.runtime.sendMessage({
          type: 'NEW_HIGHLIGHTED_TEXT',
          text: info.selectionText
        }).catch(() => {
          // Panel was not yet ready — that's fine, it will call getSelectedText()
          // from storage inside initializePanel() on DOMContentLoaded
        });
      });
    });
  }
});