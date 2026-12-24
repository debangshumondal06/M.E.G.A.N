MEGAN · PERSONAL AI
====================

This build is a responsive, installable PWA designed for desktop browsers, tablets, and Android Chrome. It keeps Megan's local-first personality and adds a clearer command-center layout, offline launch support, data backup/restore, theme switching, install support, and live online/offline state.

QUICK START
-----------
1. Unzip the folder.
2. Open a terminal in the megan folder.
3. Run: python3 server.py
4. Open http://localhost:8000

For Android, publish the folder on an HTTPS host such as GitHub Pages or Netlify, open the link in Chrome, then choose Add to Home screen / Install app. The app can be used in any screen ratio; on small screens the workspace stacks vertically.

WHAT WORKS OFFLINE
------------------
Everyday commands do not need an API key: greetings, time and date, calculations, website links, Google searches, tasks, notes, reminders, briefings, unit conversions, timers, coin tosses, dice, jokes, voice controls, chat history, and memory. Saved conversations live in this browser's IndexedDB. A service worker caches the application shell after the first successful load.

AI CONNECTIONS
--------------
Open AI connection (tap the button, or type "AI connection"; it drops down from the top of the screen), choose Gemini, OpenAI, Claude, Groq, OpenRouter, or Custom OpenAI-compatible, enter the API address, key, and model, then save the connection. The key remains in this browser and is sent only to the provider you select. Megan does not require a backend server.

VOICE
-----
Tap Voice studio, type "voice" or "change voice", or give a voice command such as "use a male voice" to open the voice menu at the top of the screen.
Voice input and speech output depend on the browser and device. Chrome and Edge generally provide the best microphone support. Available voices come from the operating system. Hindi voice availability varies by device.

BACKUP AND RESTORE
------------------
Use Export data in the Workspace panel to download a JSON backup of local settings, tasks, notes, reminders, and memory. Use Import data to restore it later. Do not share backup files because they can contain your personal conversations.

CUSTOMIZATION
-------------
Replace face.js to change the face. Keep window.MeganFace with mount(box) and setState(state). Only use face code you trust because it runs in the same page as your saved settings.

KEYBOARD SHORTCUTS
------------------
Press / to focus the composer. Press Escape to stop speech, listening, and an in-progress API request. Press Enter to send.

PRIVACY NOTE
------------
Local memory is not encrypted and does not move between browsers or devices. Clearing site data or using a private window removes it. When an API key is configured, recent and related messages may be sent to the selected AI provider.

OPENING WEBSITES
----------------
"Open <name or link>" opens that exact page. A link sent on its own opens the site's base address. If the browser blocks a new tab (common with voice), Megan redirects the current tab.

HIDING A MESSAGE IN AN IMAGE
----------------------------
Say "hide a message in an image", choose the image, then type or say the message. Download the PNG. To read it later, say "read the hidden message in an image". Send the PNG as a file/document: chat apps that compress photos destroy the message. The message is hidden, not encrypted.

CLOSING TABS
------------
Say "close YouTube", "close https://www.youtube.com/", "close the currently open window of youtube.com", "close the tab" (the tab you used last), "close all YouTube tabs" or "close all tabs". In Hindi: "यूट्यूब बंद करो". This works for any website. Megan never closes her own tab.

TO CLOSE ANY TAB, INSTALL THE EXTENSION (once, on a computer)
1. Open chrome://extensions (in Edge: edge://extensions).
2. Turn on Developer mode.
3. Click "Load unpacked" and choose the "extension" folder inside this megan folder.
4. Refresh Megan at http://localhost:8000 and keep that folder where it is.

Without the extension Megan cannot close tabs, because browsers do not allow a web page to do it reliably. Phone browsers such as Android Chrome do not support this extension.
If you host Megan at another address, add it to "matches" in extension/manifest.json (only add addresses you trust), then reload the extension.

PHONE LOOKUP
------------
Say or type a phone number (ideally with its country code, like +91 98765 43210),
or "track 98765 43210", and Megan replies with the country and a best-effort line type
(mobile/landline), plus one-tap Call, WhatsApp chat and WhatsApp call links. She has no access
to carrier, owner name, or location -- that needs a paid lookup service she doesn't have.

AVATAR
------
With a female voice Megan appears as a floating holographic blue anime woman with a blank face and long flowing hair. With a male voice she shows the original face. Say "use a male voice" or "use a female voice", or pick a voice in Voice studio.

PERSONAL ASSISTANT LAYER
------------------------
The existing interface now also understands:
  what can you do / show capabilities
  plan my day / prepare my day / prioritize my tasks
  what stays private / show my permissions
  work offline / local mode
  enable proactive suggestions / disable proactive suggestions
  summarize my memory / show my profile
  connect calendar, email, drive, cloud files, or smart home

These commands are additive and use the existing chat console. Megan never grants herself external access: calendar, email, cloud, smart-home, and other integrations remain disconnected until a permission-based connector is deliberately added. When connected in the future, consequential actions should still require confirmation.
