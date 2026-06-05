# Wadotisy

**"What Does This Say?"**

AI-powered Chrome Extension that turns complicated text into simple explanations.

---

## The Problem

You're browsing the internet and encounter:
- Terms and conditions you need to accept
- Legal documents you don't understand
- Research papers that seem written in another language
- Technical documentation that's overwhelming
- Long articles you don't have time to read

You don't need a deeper analysis. You just want to understand the content quickly.

## The Solution

**Wadotisy** is a Chrome Extension that simplifies any text with AI.

### How It Works

1. **Highlight text** on any webpage
2. **Right-click** and select "Wadotisy: Explain This"
3. **Receive a simplified explanation** within seconds
4. **Ask follow-up questions** if you need more clarity

That's it. No complicated setup. NoForms to fill out. Just highlight, right-click, and understand.

---

## Features

### Text Highlighting
Select any text on any website. Legal documents, blog posts, technical articles—it all works.

### AI Explanations
Powered by Groq API with Llama 3.3 70B, the extension generates clear, simple explanations in seconds.

### Context-Aware Follow-Up Questions
Ask clarifying questions and get answers that reference the original text. The AI maintains conversation context throughout.

### Suggested Questions
Get prompted with suggested follow-up questions to deepen your understanding.

### Chrome Side Panel Experience
The extension opens in a clean side panel on the right—your content stays visible while you read explanations.

### Simplified Reading Experience
Cut through the noise. Get the meaning without the jargon.

---

## Screenshots

![Screenshot 1](assets/screenshots/screenshot-1.png)
![Screenshot 2](assets/screenshots/screenshot-2.png)
![Screenshot 3](assets/screenshots/screenshot-3.png)

---

## Tech Stack

- **HTML** - Extension UI structure
- **CSS** - Side panel styling
- **JavaScript** - Core logic and interaction
- **Chrome Extension API** - Context menus, side panels, storage
- **Groq API** - AI inference
- **Llama 3.3 70B** - Language model

---

## Installation

### 1. Get a Groq API Key
Visit [console.groq.com](https://console.groq.com) and create a free API key (no credit card required).

### 2. Configure the Extension
Open `config.js` in your text editor and replace `"YOUR_API_KEY_HERE"` with your actual API key.

### 3. Load in Chrome
1. Open Chrome and navigate to `chrome://extensions/`
2. Enable **Developer mode** (toggle in top right)
3. Click **Load unpacked**
4. Select the Wadotisy folder

### 4. Start Using
Highlight any text, right-click, and select "Wadotisy: Explain This"

---

## Why I Built This

I created Wadotisy because I kept encountering walls of text online—from terms of service to technical documentation—and found myself spending more time struggling to understand than actually learning.

Wadotisy helps reduce information overload by making difficult content accessible to everyone. Whether you're a student, a professional, or just curious, you deserve to understand what you read without the friction.

---

## Future Improvements

- **Multi-language support** - Explain text in other languages
- **Reading level controls** - Adjust explanation complexity
- **Export summaries** - Save explanations as notes
- **Dark mode** - Easier on the eyes
- **Better context memory** - More accurate follow-up responses

---

## License

MIT License - Free to use and modify.

---

## Support

For questions or feedback:
1. Open an issue on GitHub
2. Check the browser console (F12) for error messages
3. Verify your API key is correctly configured in config.js
