// The same page with the elements script built from a local clone (ELEMENTS), to see main and a fix beside the release.
import { chromium } from '@playwright/test';
import { readFileSync } from 'node:fs';
import { site } from '../server.mjs';
const browser = await chromium.launch({ channel: 'chrome' });
const page = await browser.newPage({ viewport: { width: 1100, height: 800 } });
if (process.env.ELEMENTS) {
  await page.route('**/aiconnect-elements.js', (route) => route.fulfill({ contentType: 'text/javascript', body: readFileSync(process.env.ELEMENTS) }));
}
if (process.env.MODE) {
  await page.addInitScript((mode) => addEventListener('DOMContentLoaded', () => document.querySelector('aiconnect-chat').setAttribute('approval', mode)), process.env.MODE);
}
await page.addInitScript(() => {
  let n = 0;
  const message = { from: 'Dana, Acme', contact: 'dana@acme.example', message: 'Can we talk this week?' };
  window.aiwallet = { isAIWallet: true, host: 'extension', onLink: () => () => undefined, request: async (method, params, onEvent) => {
    if (method !== 'chat') return { connected: true, providerName: 'Claude', model: 'claude-test' };
    onEvent?.({ kind: 'start', providerName: 'Claude', model: 'claude-test' });
    const last = params.messages.at(-1);
    if (last.role === 'user') {
      n += 1;
      const toolCalls = /search/i.test(last.content)
        ? [{ id: `s${n}`, name: 'search_experience', arguments: { query: 'evals' } }]
        : [{ id: `m${n}`, name: 'leave_message', arguments: message }];
      return { message: { role: 'assistant', content: '', toolCalls }, finishReason: 'toolCalls', model: 'claude-test' };
    }
    onEvent?.({ kind: 'text', delta: `Done ${n}.` });
    return { message: { role: 'assistant', content: `Done ${n}.` }, finishReason: 'stop', model: 'claude-test' };
  } };
});
await page.goto(`http://localhost:${site.address().port}/`);
await page.waitForFunction(() => customElements.get('aiconnect-chat'));
const chat = page.locator('aiconnect-chat');
await chat.getByRole('button').first().click();
const field = chat.locator('.aic-field-input');
const lines = async (step) => console.log(step.padEnd(34), JSON.stringify(await chat.locator('li.aic-tool, li.aic-approval-item').evaluateAll((els) => els.map((el) => el.innerText.replace(/\s+/g, ' ').slice(0, 70)))));
const ask = async (text, button) => {
  await field.fill(text); await field.press('Enter');
  if (button) {
    const card = chat.locator('.aic-approval[data-state="pending"]');
    await card.waitFor();
    console.log('card'.padEnd(34), JSON.stringify((await card.innerText()).replace(/\s+/g, ' ').slice(0, 60)));
    await card.getByRole('button', { name: button, exact: true }).click();
  }
  await chat.getByText(/Done \d\./).last().waitFor();
  await page.waitForTimeout(300);
};
if (process.env.MODE === 'trust') {
  await ask('Leave him a message', null); await lines('trust, no card:');
} else {
  await ask('Leave him a message', 'Approve'); await lines('after Approve:');
  await ask('Leave him a message again', 'Decline'); await lines('after Decline:');
  if (process.env.SHOT) { await page.screenshot({ path: process.env.SHOT }); }
  await ask('Leave him one more message', 'Always approve in this chat'); await lines('after Always approve:');
  await ask('And again, leave a message', null); await lines('next call, no card:');
  await ask('search evals', null); await lines('a read only search:');
  await page.reload(); await page.waitForFunction(() => customElements.get('aiconnect-chat'));
  await page.waitForTimeout(1200);
  if (await chat.locator('li.aic-tool, li.aic-approval-item').count() === 0) { await chat.getByRole('button').first().click(); await page.waitForTimeout(600); }
  await lines('after a reload:');
}
await browser.close(); site.close();
