// The search bar asks before leave_message runs too: the card draws, and Decline runs nothing.
import assert from 'node:assert/strict';
import { chromium } from '@playwright/test';
import { MESSAGES } from '../cv.mjs';
import { site } from '../server.mjs';
const browser = await chromium.launch({ channel: 'chrome' });
const page = await browser.newPage();
await page.addInitScript(() => {
  window.aiwallet = { isAIWallet: true, host: 'extension', onLink: () => () => undefined, request: async (method, params, onEvent) => {
    if (method !== 'chat') return { connected: true, providerName: 'Claude', model: 'claude-test' };
    onEvent?.({ kind: 'start', providerName: 'Claude', model: 'claude-test' });
    if (params.messages.at(-1).role === 'user') {
      const toolCalls = [{ id: 'm1', name: 'leave_message', arguments: { from: 'Dana', contact: 'dana@acme.example', message: 'Hi' } }];
      return { message: { role: 'assistant', content: '', toolCalls }, finishReason: 'toolCalls', model: 'claude-test' };
    }
    onEvent?.({ kind: 'text', delta: 'Nothing was left.' });
    return { message: { role: 'assistant', content: 'Nothing was left.' }, finishReason: 'stop', model: 'claude-test' };
  } };
});
await page.goto(`http://localhost:${site.address().port}/`);
await page.waitForFunction(() => customElements.get('aiconnect-search'));
const search = page.locator('aiconnect-search');
const input = search.locator('input, textarea').first();
await input.fill('Leave him a message');
await input.press('Enter');
const card = search.locator('.aic-approval[data-state="pending"]');
await card.waitFor();
assert.match(await card.innerText(), /Leave a message for Arteom/);
await card.getByRole('button', { name: 'Decline', exact: true }).click();
await search.getByText('Nothing was left.').waitFor();
assert.equal(MESSAGES.length, 0);
console.log('search bar: the card drew, Decline ran nothing');
await browser.close(); site.close();
