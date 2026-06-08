import { test, expect } from '@playwright/test';
import { ChatPage } from '../pages/ChatPage';
import { MESSAGES } from './constants';

test.describe('Streaming behaviour', () => {
  let chat: ChatPage;

  test.beforeEach(async ({ page }) => {
    chat = new ChatPage(page);
    await chat.goto();
  });

  test('text appears incrementally while the AI is generating', async () => {
    await chat.sendMessage(MESSAGES.HELLO);

    const snapshots = await chat.collectStreamingSnapshots();

    expect(snapshots.length).toBeGreaterThan(1);
    expect(snapshots.some((len, i) => i > 0 && len > snapshots[i - 1])).toBe(true);

    await chat.waitForResponse();
    const finalText = await chat.getLastResponseMessage().textContent();
    expect((finalText ?? '').length).toBeGreaterThan(0);
  });
});
