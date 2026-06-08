import { type Locator, type Page } from '@playwright/test';

const SELECTORS = {
  input: 'input[placeholder="Type a message…"]',
  submitButton: 'button[type="submit"]',
  aiMessage: 'div.flex.justify-start > div',
} as const;

const POLL_INTERVAL_MS = 400;
const MAX_STREAM_WAIT_MS = 40_000;

export class ChatPage {
  private readonly page: Page;
  readonly input: Locator;
  readonly submitButton: Locator;

  constructor(page: Page) {
    this.page = page;
    this.input = page.locator(SELECTORS.input);
    this.submitButton = page.locator(SELECTORS.submitButton);
  }

  async goto(): Promise<void> {
    await this.page.goto('/');
    await this.input.waitFor({ state: 'visible' });
  }

  async sendMessage(text: string): Promise<void> {
    await this.input.fill(text);
    await this.submitButton.click();
  }

  getLastResponseMessage(): Locator {
    return this.page.locator(SELECTORS.aiMessage).last();
  }

  async waitForResponse(timeout = 45_000): Promise<void> {
    await this.submitButton.getByText('Send').waitFor({ state: 'visible', timeout });
  }

  async waitForApiRequest(): Promise<void> {
    await this.page.waitForRequest(
      (req) => req.url().includes('/api/chat') && req.method() === 'POST',
      { timeout: 15_000 },
    );
  }

  async lastResponseIsEmpty(): Promise<boolean> {
    const bubbles = this.page.locator(SELECTORS.aiMessage);
    if ((await bubbles.count()) === 0) return true;
    return ((await bubbles.last().textContent()) ?? '').trim() === '';
  }

  async collectStreamingSnapshots(): Promise<number[]> {
    const snapshots: number[] = [];
    const deadline = Date.now() + MAX_STREAM_WAIT_MS;

    while (Date.now() < deadline) {
      const isStreaming = (await this.submitButton.textContent())?.trim() === '…';
      const bubble = this.getLastResponseMessage();

      if ((await bubble.count()) > 0) {
        snapshots.push(((await bubble.textContent()) ?? '').length);
      }

      if (!isStreaming && snapshots.length > 0) break;
      await this.page.waitForTimeout(POLL_INTERVAL_MS);
    }

    return snapshots;
  }
}
