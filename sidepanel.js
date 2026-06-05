/**
 * Side Panel Script for Wadotisy
 * 
 * Core chat functionality:
 * 1. User highlights text → "Wadotisy: Explain This"
 * 2. Selected text appears as user message in chat (NOT in separate section)
 * 3. Thinking bubble appears (loading state)
 * 4. AI response arrives
 * 5. Thinking bubble replaced with AI response
 * 6. Suggestion chips appear below AI response
 */

let groqHandler = null;
let conversationHistory = [];
let selectedText = '';
let isGenerating = false;
let isInitialized = false;
let thinkingBubbleElement = null;

// DOM Elements - Using IDs from sidepanel.html
const messagesContainer = document.getElementById('messagesContainer');
const chatInput = document.getElementById('chatInput');
const sendBtn = document.getElementById('sendBtn');
const suggestionsContainer = document.getElementById('suggestionsContainer');

// ─── DOM Ready: Initialize ───────────────────────────────
document.addEventListener('DOMContentLoaded', async () => {
  console.log('[Wadotisy] Initializing side panel...');
  
  try {
    groqHandler = new GroqHandler();

    // Set up input listeners
    sendBtn.addEventListener('click', handleSendMessage);
    chatInput.addEventListener('keypress', (e) => {
      if (e.key === 'Enter' && !isGenerating) handleSendMessage();
    });

    // Wait for storage to be ready, then initialize
    const text = await waitForSelectedText();
    await initializePanel(text);
    
    console.log('[Wadotisy] Initialization complete');
  } catch (error) {
    console.error('[Wadotisy] Initialization error:', error);
  }
});

// ─── Listen for new highlighted text ─────────────────────
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.type === 'NEW_HIGHLIGHTED_TEXT' && isInitialized) {
    handleNewTextInExistingConversation(message.text);
  }
});

// ─── Storage Helper ────────────────────────────────────────
async function waitForSelectedText(maxAttempts = 20, intervalMs = 100) {
  for (let i = 0; i < maxAttempts; i++) {
    const text = await getSelectedText();
    if (text) return text;
    await new Promise(resolve => setTimeout(resolve, intervalMs));
  }
  return '';
}

async function getSelectedText() {
  return new Promise((resolve) => {
    chrome.storage.session.get('selectedText', (result) => {
      resolve(result.selectedText || '');
    });
  });
}

// ─── Initialize Panel ─────────────────────────────────────
async function initializePanel(text) {
  selectedText = text;

  // Show empty state if no text selected
  if (!selectedText) {
    showEmptyState('No text selected. Highlight text on a page, then right-click → Wadotisy: Explain This.');
    chatInput.disabled = true;
    isInitialized = true;
    return;
  }

  // Clear previous messages and start fresh
  conversationHistory = [];
  messagesContainer.innerHTML = '';
  clearSuggestions();
  chatInput.disabled = false;

  isInitialized = true;
  await generateInitialExplanation();
}

// ─── Generate Initial Explanation ────────────────────────────
async function generateInitialExplanation() {
  if (isGenerating) return;

  isGenerating = true;
  showLoading(true);

  // Add user message to UI
  const userMessage = `Please explain this:\n"${selectedText}"`;
  addMessageToUI('user', userMessage);
  conversationHistory.push({ role: 'user', text: userMessage });

  // Show thinking bubble
  showThinkingBubble();

  try {
    console.log('[Wadotisy] Calling explainText API...');
    const response = await groqHandler.explainText(selectedText);

    if (response.success) {
      console.log('[Wadotisy] AI response received:', response.text.substring(0, 100) + '...');
      
      // Hide thinking bubble and add AI response
      hideThinkingBubble();
      addMessageToUI('assistant', response.text);
      conversationHistory.push({ role: 'assistant', text: response.text });
      
      // Generate suggestions after successful response
      generateSuggestions(response.text);
    } else {
      console.error('[Wadotisy] API error:', response.error);
      hideThinkingBubble();
      addMessageToUI('error', `Error: ${response.error}`);
    }
  } catch (error) {
    console.error('[Wadotisy] Error generating explanation:', error);
    hideThinkingBubble();
    addMessageToUI('error', 'Failed to generate explanation. Check your API key in config.js.');
  } finally {
    isGenerating = false;
    showLoading(false);
    chatInput.focus();
  }
}

// ─── Handle New Text in Existing Conversation ──────────────
async function handleNewTextInExistingConversation(newText) {
  chrome.storage.session.set({ selectedText: newText });

  selectedText = newText;

  // Clear previous suggestions
  clearSuggestions();

  // Add user message
  const userMessage = `Please explain this:\n"${newText}"`;
  addMessageToUI('user', userMessage);
  conversationHistory.push({ role: 'user', text: userMessage });

  // Show thinking bubble
  showThinkingBubble();

  isGenerating = true;
  showLoading(true);

  try {
    const response = await groqHandler.askFollowUp(userMessage, newText, conversationHistory);

    if (response.success) {
      hideThinkingBubble();
      addMessageToUI('assistant', response.text);
      conversationHistory.push({ role: 'assistant', text: response.text });
      generateSuggestions(response.text);
    } else {
      hideThinkingBubble();
      addMessageToUI('error', `Error: ${response.error}`);
    }
  } catch (error) {
    console.error('[Wadotisy] Error processing new text:', error);
    hideThinkingBubble();
    addMessageToUI('error', 'Failed to process new text. Please try again.');
  } finally {
    isGenerating = false;
    showLoading(false);
    chatInput.focus();
  }
}

// ─── Handle Send Message ────────────────────────────────────
async function handleSendMessage() {
  const message = chatInput.value.trim();
  if (!message || isGenerating) return;

  addMessageToUI('user', message);
  conversationHistory.push({ role: 'user', text: message });

  chatInput.value = '';
  isGenerating = true;
  showLoading(true);

  // Show thinking bubble
  showThinkingBubble();

  try {
    const response = await groqHandler.askFollowUp(message, selectedText, conversationHistory);

    if (response.success) {
      hideThinkingBubble();
      addMessageToUI('assistant', response.text);
      conversationHistory.push({ role: 'assistant', text: response.text });
      generateSuggestions(response.text);
    } else {
      hideThinkingBubble();
      addMessageToUI('error', `Error: ${response.error}`);
    }
  } catch (error) {
    console.error('[Wadotisy] Error sending message:', error);
    hideThinkingBubble();
    addMessageToUI('error', 'Failed to send message. Please try again.');
  } finally {
    isGenerating = false;
    showLoading(false);
    chatInput.focus();
  }
}

// ─── Message UI Functions ────────────────────────────────────
function addMessageToUI(role, text) {
  const messageDiv = document.createElement('div');
  messageDiv.className = `message ${role}`;

  // Add avatar for assistant messages
  if (role === 'assistant') {
    const avatarDiv = document.createElement('div');
    avatarDiv.className = 'msg-avatar';
    avatarDiv.innerHTML = getWadoAvatarSVG();
    messageDiv.appendChild(avatarDiv);
  }

  const contentDiv = document.createElement('div');
  contentDiv.className = 'message-content';
  contentDiv.textContent = text;

  messageDiv.appendChild(contentDiv);
  messagesContainer.appendChild(messageDiv);
  messagesContainer.scrollTop = messagesContainer.scrollHeight;
}

// ─── Thinking Bubble Functions ───────────────────────────────
function showThinkingBubble() {
  // Remove any existing thinking bubble first
  hideThinkingBubble();

  const messageDiv = document.createElement('div');
  messageDiv.className = 'message thinking';
  
  const avatarDiv = document.createElement('div');
  avatarDiv.className = 'msg-avatar';
  avatarDiv.innerHTML = getWadoAvatarSVG();

  const contentDiv = document.createElement('div');
  contentDiv.className = 'message-content';
  contentDiv.innerHTML = `
    <div class="thinking-dots">
      <div class="thinking-dot"></div>
      <div class="thinking-dot"></div>
      <div class="thinking-dot"></div>
    </div>
  `;

  messageDiv.appendChild(avatarDiv);
  messageDiv.appendChild(contentDiv);
  messagesContainer.appendChild(messageDiv);
  
  thinkingBubbleElement = messageDiv;
  messagesContainer.scrollTop = messagesContainer.scrollHeight;
  
  console.log('[Wadotisy] Thinking bubble shown');
}

function hideThinkingBubble() {
  if (thinkingBubbleElement) {
    thinkingBubbleElement.remove();
    thinkingBubbleElement = null;
    console.log('[Wadotisy] Thinking bubble hidden');
  }
}

// ─── Suggestion Chips Functions ──────────────────────────
function generateSuggestions(aiResponse) {
  // Clear any existing suggestions first
  clearSuggestions();
  
  // Generate context-aware suggestions based on the response
  const suggestions = [
    'Explain more',
    'What is the key point?',
    'Simplify this further',
    'Why is this important?'
  ];
  
  // Add a contextual suggestion based on response content
  // This is a simple implementation - can be enhanced with AI
  if (aiResponse.toLowerCase().includes('year') || aiResponse.toLowerCase().includes('date')) {
    suggestions.push('When did this happen?');
  }
  if (aiResponse.toLowerCase().includes('person') || aiResponse.toLowerCase().includes('they')) {
    suggestions.push('Who is involved?');
  }
  
  // Show the suggestions
  showSuggestions(suggestions);
}

function showSuggestions(suggestions) {
  if (!suggestionsContainer) {
    console.warn('[Wadotisy] Suggestions container not found');
    return;
  }

  // Clear existing suggestions
  suggestionsContainer.innerHTML = '';

  suggestions.forEach((suggestion, index) => {
    const btn = document.createElement('button');
    btn.className = 'suggestion-btn';
    btn.textContent = suggestion;
    btn.addEventListener('click', () => handleSuggestionClick(suggestion));
    suggestionsContainer.appendChild(btn);
  });

  // Show the container
  suggestionsContainer.style.display = 'flex';
  console.log('[Wadotisy] Showing', suggestions.length, 'suggestions');
}

function clearSuggestions() {
  if (suggestionsContainer) {
    suggestionsContainer.innerHTML = '';
    suggestionsContainer.style.display = 'none';
  }
}

function handleSuggestionClick(suggestion) {
  console.log('[Wadotisy] Suggestion clicked:', suggestion);
  
  // Clear suggestions when user clicks one (they're replacing with their own follow-up)
  clearSuggestions();
  
  // Send the suggestion as a user message
  chatInput.value = suggestion;
  handleSendMessage();
}

// ─── Loading Indicator ───────────────────────────────────
function showLoading(visible) {
  // Disable input while loading
  chatInput.disabled = visible;
}

// ─── Empty State ──────────────────────────────────────
function showEmptyState(message) {
  messagesContainer.innerHTML = `
    <div class="empty-state">
      <div class="empty-tape"></div>
      <div class="empty-state-mascot">
        ${getWadoAvatarSVG()}
      </div>
      <div class="empty-state-title">Hi there!</div>
      <div class="empty-state-desc">${message}</div>
    </div>
  `;
}

// ─── Avatar SVG ───────────────────────────────────────────
function getWadoAvatarSVG() {
  return `<svg viewBox="0 0 44 44" fill="none" xmlns="http://www.w3.org/2000/svg">
    <rect width="44" height="44" rx="10" fill="#F5A623"/>
    <rect x="2" y="2" width="40" height="40" rx="8" fill="#FDE68A"/>
    <circle cx="14" cy="18" r="3" fill="#2C1810"/>
    <circle cx="30" cy="18" r="3" fill="#2C1810"/>
    <path d="M12 28C14 30 18 30 22 28C26 30 30 30 32 28" stroke="#2C1810" stroke-width="2" stroke-linecap="round"/>
    <rect x="11" y="10" width="4" height="2" rx="1" fill="#F5A623"/>
    <rect x="29" y="10" width="4" height="2" rx="1" fill="#F5A623"/>
  </svg>`;
}
