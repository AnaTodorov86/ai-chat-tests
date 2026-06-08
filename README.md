# ai-chat-tests

End-to-end tests for the AI chat app, built with Playwright and TypeScript.

The app lives at https://ai-chat-app-kohl-five.vercel.app and talks to a mock LLM gateway on Render. These tests cover the three things that tend to break silently: streaming, table rendering, and error states.

## What's tested

**Streaming** — checks that text actually appears incrementally while the AI is responding, not all at once at the end. Polls the response bubble every 400ms and verifies the content grows.

**Table rendering** — sends "Show me the table" and confirms the mock gateway's markdown table shows up in the DOM. The app renders it as plain text with pipe characters, so that's what we assert on.

**Error handling** — sends "trigger_500" which causes the gateway to return a 500. Verifies the POST to `/api/chat` was made and that no AI response text ends up in the UI.

## Running locally

```bash
npm install
npx playwright install chromium
npm test
```

If you want to watch it run in a real browser:

```bash
npm run test:headed
```

Or use the interactive UI mode, which is great for debugging:

```bash
npm run test:ui
```

## Project structure

```
pages/
  ChatPage.ts       # page object — all selectors and helpers live here
tests/
  test-streaming.spec.ts
  test-table.spec.ts
  test-error-handling.spec.ts
playwright.config.ts
```

The `ChatPage` class is where you'll want to look first if something breaks — it's the single source of truth for how the tests interact with the UI. If a selector changes in the app, fix it there and everything else should follow.

## CI

Tests run automatically on every push and once a day at midnight UTC via GitHub Actions. The workflow installs Chromium, runs the suite, and uploads the HTML report as an artifact so you can dig into failures without rerunning locally.

The daily run is mainly there to catch the gateway going cold on Render or the app drifting out from under the tests.

## A note on the error test

The `/api/chat` route returns HTTP 200 even when the upstream mock fails — the error is buried in the stream body. So the error test doesn't assert on a 500 status code. Instead it checks that the POST was made and that nothing got rendered in the chat. Not ideal from an API design standpoint, but it's what the app actually does.
