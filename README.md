# MINE AI — Android-friendly PWA

MINE AI is a lightweight installable web app. It includes a Gemini API connection (optional), local notes and tasks, calculator, date/time, web-search shortcuts, voice input where supported, speech output, and saved chat history.

## Important: what is free
The app source and hosting can be free. Full AI answers use Google's Gemini API free tier, which has eligibility, model and rate limits that can change. A Google AI Studio API key is required. Do not add billing if you want to avoid charges. Do not publish your API key in a public repository. This simple client app stores the key in local browser storage on your device; this is convenient for personal use but is not suitable for a public multi-user production app.

Official key page: https://aistudio.google.com/apikey  
Pricing and free-tier details: https://ai.google.dev/gemini-api/docs/pricing

## Use on Android (phone only)
1. Extract `MINE_AI.zip`.
2. Create a free GitHub account at https://github.com/ .
3. Create a new **public** repository named `mine-ai`.
4. Upload all files from this folder (not the ZIP itself) to the repository root.
5. In the repository, open **Settings → Pages**.
6. Under **Build and deployment**, choose **Deploy from a branch**, select **main** and **/(root)**, then Save.
7. Wait for GitHub Pages to publish. Your URL will look like `https://YOUR-USERNAME.github.io/mine-ai/`.
8. Open that URL in Chrome on Android. Tap the browser menu ⋮ → **Add to Home screen** or **Install app**.

## Enable AI
1. Open https://aistudio.google.com/apikey and sign in.
2. Create an API key for the Gemini API. Check that your project is eligible for the free tier.
3. Open MINE AI → Settings (gear) → paste the key → Save settings.
4. Test with “Explain quantum computing simply”.

The default model is `gemini-2.5-flash`. If Google no longer offers it to your account, select a model currently available to your free tier in Settings.

## Local commands (no API key)
- `calculate (25*4)/2`
- `note remember to call Sam`
- `show notes`
- `task finish my project`
- `show tasks`
- `time`
- `date`
- `search free video editing apps`
- `youtube cinematic luxury shorts`

## Limitations
- It does not control Android settings, send messages, make purchases, or run unattended background tasks.
- Voice input depends on browser support and may require internet.
- Notes, tasks, chat and API key are stored in this browser on this device; clearing site data removes them.
- A key embedded in a browser app can be extracted by anyone who can inspect the app. Keep this version for personal use. For a public release, put the key behind a secure server-side backend.
