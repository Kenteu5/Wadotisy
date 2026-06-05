// Content Script - runs on web pages to capture selected text

// Store selected text when user highlights anything
document.addEventListener('selectionchange', () => {
  const selectedText = window.getSelection().toString().trim();
  if (selectedText) {
    chrome.storage.session.set({ selectedText: selectedText });
  }
});

// Also handle selection events
document.addEventListener('mouseup', () => {
  const selectedText = window.getSelection().toString().trim();
  if (selectedText) {
    chrome.storage.session.set({ selectedText: selectedText });
  }
});
