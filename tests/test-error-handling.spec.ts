import { test, expect } from '@playwright/test';
import { ChatPage } from '../pages/ChatPage';
import { MESSAGES } from './constants';

test.describe('Error handling', () => {
  let chat: ChatPage;

  test.beforeEach(async ({ page }) => {
    chat = new ChatPage(page);
    await chat.goto();
  });

  test('"trigger_500" produces no AI response text in the UI', async () => {
    const apiRequest = chat.waitForApiRequest();

    await chat.sendMessage(MESSAGES.TRIGGER_500);
    await apiRequest;
    await chat.waitForResponse();

    expect(await chat.lastResponseIsEmpty()).toBe(true);
  });
});
