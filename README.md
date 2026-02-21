<div align="center">

# 🇧🇩 Banglish Converter

### A powerful Chrome Extension to convert **Banglish** (Bengali written in English script) into proper **বাংলা** or **English** — instantly, anywhere on the web.

[![Manifest Version](https://img.shields.io/badge/Manifest-v3-blue?style=flat-square&logo=googlechrome)](https://developer.chrome.com/docs/extensions/mv3/)
[![Version](https://img.shields.io/badge/Version-1.0-green?style=flat-square)](https://github.com/)
[![License](https://img.shields.io/badge/License-MIT-yellow?style=flat-square)](LICENSE)
[![AI Powered](https://img.shields.io/badge/AI-Powered-purple?style=flat-square&logo=openai)](https://api-ashen-zeta.vercel.app)

</div>

---

## ✨ Overview

**Banglish Converter** is a sleek, dark-themed Chrome Extension that bridges the gap between Banglish and Bangla/English. Whether you're typing in a social media post, a comment box, or any text field — this extension detects your input and gives you a one-click translation.

It features **two powerful modes**:

| Mode               | Description                                                                         |
| ------------------ | ----------------------------------------------------------------------------------- |
| 🔤 **Popup Mode**  | Click the extension icon to open a beautiful glass-morphism UI for translating text |
| 🌐 **Inline Mode** | A floating smart icon appears next to any focused text field on any webpage         |

---

## � Screenshots

<table>
  <tr>
    <td align="center" width="33%">
      <img src="screenshots/screenshot-1-icon.png" alt="Floating Icon" width="100%" /><br/>
      <b>① Floating Icon</b><br/>
      <sub>The smart icon appears beside any focused text field</sub>
    </td>
    <td align="center" width="33%">
      <img src="screenshots/screenshot-2-menu.png" alt="Language Menu" width="100%" /><br/>
      <b>② Language Menu</b><br/>
      <sub>Click the icon to choose Bangla or English conversion</sub>
    </td>
    <td align="center" width="33%">
      <img src="screenshots/screenshot-3-popup.png" alt="Popup UI" width="100%" /><br/>
      <b>③ Popup UI</b><br/>
      <sub>The extension popup with input, output, swap & copy features</sub>
    </td>
  </tr>
</table>

---

## �🚀 Features

- 🔄 **Banglish → বাংলা** — Converts romanized Bengali (Banglish) to proper Bangla script
- 🔡 **Banglish → English** — Translates Banglish to clean, fluent English
- 🖱️ **Inline Floating Button** — A tiny floating icon appears beside any focused `<input>`, `<textarea>`, or `contentEditable` element
- 🔁 **Swap Texts** — Instantly swap input and output text
- 📋 **One-Click Copy** — Copy converted text to your clipboard with a single click
- 🧹 **Quick Clear** — Clear input and output fields instantly
- ⚡ **Smart Positioning** — The floating icon intelligently finds the best position around your active input using gap-detection logic
- ⚛️ **React-Compatible** — Uses native property descriptors to trigger React's synthetic events when setting text
- 🌀 **Loading Spinners** — Visual feedback with smooth spinners while AI is processing

---

## 🧱 Architecture

```
banglish-converter/
│
├── manifest.json       # Chrome Extension Manifest v3 configuration
├── background.js       # Service Worker — handles API calls to the translation backend
├── content.js          # Content Script — injects floating icon/menu on every webpage
├── content.css         # Styles for the floating icon, menu, and loader overlay
├── popup.html          # Extension popup UI (dark glass-morphism design)
├── popup.js            # Popup logic — handles button events and messaging
│
├── screenshots/        # Example screenshots for README
│   ├── screenshot-1-icon.png
│   ├── screenshot-2-menu.png
│   └── screenshot-3-popup.png
│
├── icon16.png          # Extension icon (16×16)
├── icon32.png          # Extension icon (32×32)
├── icon48.png          # Extension icon (48×48)
├── icon128.png         # Extension icon (128×128)
└── logo.png            # Logo used inside the floating icon on web pages
```

---

## ⚙️ How It Works

```mermaid
sequenceDiagram
    participant User
    participant ContentScript as Content Script (content.js)
    participant Popup as Popup (popup.js)
    participant Background as Background (background.js)
    participant API as Translation API

    User->>ContentScript: Focuses on a text field
    ContentScript-->>User: Shows floating Banglish icon

    User->>ContentScript: Clicks icon → selects language
    ContentScript->>Background: Sends {action:"convert", text, type}

    User->>Popup: Opens extension popup, types text
    Popup->>Background: Sends {action:"convert", text, type}

    Background->>API: POST /api/translate {text, type}
    API-->>Background: {result: "translated text"}
    Background-->>ContentScript: Returns result
    Background-->>Popup: Returns result

    ContentScript-->>User: Replaces text in input field
    Popup-->>User: Shows translated text in output area
```

---

## 🌐 Backend API

The extension communicates with a hosted **Node.js / Express** backend:

|              |                                                    |
| ------------ | -------------------------------------------------- |
| **Endpoint** | `https://api-ashen-zeta.vercel.app/api/translate`  |
| **Method**   | `POST`                                             |
| **Payload**  | `{ "text": "...", "type": "bangla" \| "english" }` |
| **Response** | `{ "result": "converted text" }`                   |

The backend uses an AI model (Grok Cloud API) to perform the translation with context-aware results.

---

## 🛠️ Installation (Developer Mode)

> No Chrome Web Store listing yet? Load it manually in seconds!

1. **Clone or download** this repository

    ```bash
    git clone https://github.com/your-username/banglish-converter.git
    ```

2. Open Chrome and navigate to:

    ```
    chrome://extensions/
    ```

3. Enable **Developer Mode** (toggle in the top-right corner)

4. Click **"Load unpacked"** and select the `banglish-converter` folder

5. 🎉 The extension is now installed! Pin it from the puzzle icon in the toolbar.

---

## 🎨 UI Design

The popup features a premium **dark glassmorphism** design:

- 🌑 **Background**: Deep space gradient `#0f0c29 → #1a1a3e → #24243e`
- 💜 **Primary Action**: Purple gradient `#6d28d9 → #4f46e5`
- 🩵 **Secondary Action**: Sky blue gradient `#0ea5e9 → #06b6d4`
- 🪟 **Glass Card**: `rgba(255,255,255,0.05)` with `backdrop-filter: blur(12px)`
- ✨ **Orb Effects**: Blurred ambient light orbs for depth
- 🔤 **Typography**: [Inter](https://fonts.google.com/specimen/Inter) font family

---

## 📋 Permissions

| Permission         | Reason                                            |
| ------------------ | ------------------------------------------------- |
| `activeTab`        | To interact with the current active browser tab   |
| `scripting`        | To inject the content script                      |
| `storage`          | For storing user preferences (future use)         |
| `host_permissions` | To allow API calls to `api-ashen-zeta.vercel.app` |

---

## 🤝 Contributing

Contributions are welcome! Here's how to get started:

1. Fork this repository
2. Create a feature branch: `git checkout -b feature/my-feature`
3. Commit your changes: `git commit -m "feat: add my feature"`
4. Push to the branch: `git push origin feature/my-feature`
5. Open a Pull Request 🎉

---

## 📄 License

This project is licensed under the **MIT License** — feel free to use, modify, and distribute it.

---

<div align="center">

Made with ❤️ for the Bengali community

**[🇧🇩 বাংলায় পড়ুন](#)** · **[Report a Bug](https://github.com/your-username/banglish-converter/issues)** · **[Request a Feature](https://github.com/your-username/banglish-converter/issues)**

</div>
