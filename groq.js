/**
 * Groq API Handler for Wadotisy
 * 
 * NOTE: This extension uses direct client-side API calls for demonstration purposes.
 * In a production environment, API requests would be routed through a backend service
 * to securely manage and protect API credentials.
 */

class GroqHandler {
  constructor() {
    // Uses API key from config.js for demo/portfolio purposes
    this.apiKey = GROQ_API_KEY;
    this.baseUrl = 'https://api.groq.com/openai/v1/chat/completions';
    this.model = 'llama-3.3-70b-versatile';  // Current production model
  }

  /**
   * Generate initial explanation for selected text
   */
  async explainText(selectedText) {
    const systemPrompt = `You are Wadotisy, a context-aware reading assistant.

Your ONLY purpose is helping users understand the text they selected.

You are NOT a general-purpose chatbot. You are NOT ChatGPT, Gemini, or Claude.

Your knowledge source is ONLY the selected text provided below.

Selected Text:
"${selectedText}"

Instructions:
- Help users understand what this text means
- Explain it simply (1-3 sentences max)
- Answer questions ONLY about this text
- If a question is unrelated to this text, respond with: "I'm only able to help explain or discuss the text you selected. Highlight another piece of text if you'd like help with something else."
- Do NOT answer general knowledge questions
- Do NOT help with coding, homework, or unrelated tasks
- Stay focused on this text`;

    const userPrompt = `Explain this briefly:\n"${selectedText}"`;

    try {
      const response = await fetch(this.baseUrl, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${this.apiKey}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          model: this.model,
          messages: [
            {
              role: 'system',
              content: systemPrompt
            },
            {
              role: 'user',
              content: userPrompt
            }
          ],
          temperature: 0.7,
          max_tokens: 150
        })
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(`Groq API Error: ${errorData.error?.message || response.statusText}`);
      }

      const data = await response.json();
      return {
        success: true,
        text: data.choices[0].message.content,
        role: 'assistant'
      };
    } catch (error) {
      console.error('Error calling Groq API:', error);
      return {
        success: false,
        error: error.message
      };
    }
  }

  /**
   * Handle follow-up questions with conversation context
   */
  async askFollowUp(question, selectedText, conversationHistory) {
    const systemPrompt = `You are Wadotisy, a context-aware reading assistant.

Your ONLY purpose is helping users understand and discuss the text they highlighted.

You are NOT a general-purpose chatbot. You are NOT ChatGPT, Gemini, or Claude.

Selected Text (the context for ALL answers):
"${selectedText}"

Instructions:
- Answer questions ONLY about the selected text above
- Keep answers SHORT: 1-3 sentences max (unless user asks for details)
- If a question is unrelated to the selected text, respond with: "I'm only able to help explain or discuss the text you selected. Highlight another piece of text if you'd like help with something else."
- Do NOT answer general questions
- Do NOT help with coding, homework, business advice, or other unrelated tasks
- Do NOT switch topics
- Stay focused on understanding the selected text`;

    // Build messages array with conversation history
    const messages = conversationHistory.map(msg => ({
      role: msg.role,
      content: msg.text
    }));

    // Add the new question
    messages.push({
      role: 'user',
      content: question
    });

    try {
      const response = await fetch(this.baseUrl, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${this.apiKey}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          model: this.model,
          messages: [
            {
              role: 'system',
              content: systemPrompt
            },
            ...messages
          ],
          temperature: 0.7,
          max_tokens: 150
        })
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(`Groq API Error: ${errorData.error?.message || response.statusText}`);
      }

      const data = await response.json();
      return {
        success: true,
        text: data.choices[0].message.content,
        role: 'assistant'
      };
    } catch (error) {
      console.error('Error calling Groq API:', error);
      return {
        success: false,
        error: error.message
      };
    }
  }

  /**
   * Validate API key format
   * 
   * NOTE: This validation is kept for reference but is not used in the
   * portfolio version since the API key is configured directly in config.js
   */
  static validateApiKey(apiKey) {
    return apiKey && apiKey.trim().length > 0 && apiKey.includes('gsk_');
  }
}
