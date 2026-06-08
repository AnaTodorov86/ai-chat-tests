import { test, expect } from '@playwright/test';
import { ChatPage } from '../pages/ChatPage';
import { MESSAGES } from './constants';

test.describe('Table rendering', () => {
  let chat: ChatPage;

  test.beforeEach(async ({ page }) => {
    chat = new ChatPage(page);
    await chat.goto();
  });

  test('shows a markdown table after "Show me the table"', async () => {
    await chat.sendMessage(MESSAGES.SHOW_TABLE);
    await chat.waitForResponse();

    const response = chat.getLastResponseMessage();
    await expect(response).toBeVisible();

    const text = await response.textContent();
    expect(text).toContain('|');
    expect(text).toMatch(/\|[-| ]+\|/);
  });
});
