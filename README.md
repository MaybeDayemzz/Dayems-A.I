# NEXUS AI

A futuristic all-in-one AI workspace built with HTML, CSS and JavaScript. A tiny Node.js server (built-in modules only) acts as a local API proxy so your OpenAI key is not embedded in frontend source files.

## Features

- AI chat with local conversation history
- Jarvis-style voice input and spoken responses (browser speech APIs)
- AI image generation
- Code generation, explanation and debugging
- Website generation with downloadable standalone HTML
- PDF and text document analysis
- Multilingual translation
- Live web research using the Responses API web search tool
- Study assistant
- Responsive dark interface

## Requirements

- Node.js 18 or newer (for built-in `fetch`)
- An OpenAI API key with API billing/usage enabled
- Internet connection for API calls and the optional PDF.js/font CDN assets

A ChatGPT subscription does not include API usage. API requests can incur separate charges. Check your API usage and limits before using the app.

## Run locally

1. Extract the project folder.
2. Open a terminal in the `nexus-ai` folder.
3. Run:

   ```bash
   npm start
   ```

   Or run `node server.js` directly. There are no npm dependencies to install.
4. Open **http://localhost:4173** in your browser.
5. Open Settings (gear icon), enter your API key, and save. Use **Test connection** to check it.

The API key is kept in `sessionStorage` for the current browser session and passed to the local proxy over localhost. It is not written into the project files or local chat history. Do not share your key. Clear the browser session when finished.

## Deploying

This starter server binds to `127.0.0.1` intentionally and is intended for local development. Do not expose it publicly as-is. For a public deployment, move the API key to a protected server environment variable, add authentication, rate limiting, request-size limits, abuse protection, HTTPS, and per-user usage controls. Never put a provider key in `script.js`, HTML, or CSS.

## Notes and limitations

- The text model and image model can be changed in Settings if your API account supports different model IDs.
- Web Research uses the Responses API `web_search` tool; tool availability and billing depend on your API account.
- Image Studio uses the Images API.
- Voice uses the browser's built-in speech recognition and speech synthesis. Browser/device support and microphone permissions vary; this is not a realtime voice model.
- Document upload extracts text from PDF, TXT, MD, CSV and JSON. Scanned/image-only PDFs may not contain extractable text. Large documents are truncated before sending to the model.
- Website Builder produces a standalone HTML file. Review generated code before publishing it.
- NEXUS is a starter project, not a substitute for reviewing AI output or protecting sensitive information.

## API endpoints

- `GET /api/health` — local proxy health check
- `POST /api/chat` — OpenAI Responses API proxy (optional web search)
- `POST /api/image` — OpenAI image generation proxy
