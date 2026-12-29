import { chromium } from '@playwright/test';

const browser = await chromium.launch({ channel: 'chrome' });
const page = await browser.newPage();
await page.route('http://localhost/', (route) => route.fulfill({
  contentType: 'text/html',
  body: '<!doctype html><meta charset="utf-8"><aiconnect-chat approval="ask"></aiconnect-chat>',
}));
await page.goto('http://localhost/');
await page.evaluate(() => {
  // A played wallet: it asks for the site's tool at each question, then answers.
  window.aiwallet = {
    isAIWallet: true,
    host: 'extension',
    onLink: () => () => undefined,
    request: async (method, params, onEvent) => {
      if (method !== 'chat') {
        return { connected: true, providerName: 'Claude', model: 'claude-test' };
      }
      onEvent?.({ kind: 'start', providerName: 'Claude', model: 'claude-test' });
      const questions = params.messages.filter((message) => message.role === 'user').length;
      if (params.messages.at(-1).role === 'user') {
        const toolCalls = [{ id: `m${questions}`, name: 'leave_message', arguments: { from: 'Dana' } }];
        return { message: { role: 'assistant', content: '', toolCalls }, finishReason: 'toolCalls', model: 'claude-test' };
      }
      onEvent?.({ kind: 'text', delta: `Done ${questions}.` });
      return { message: { role: 'assistant', content: `Done ${questions}.` }, finishReason: 'stop', model: 'claude-test' };
    },
  };
  // A tool with a title, as an MCP server lists it, and no label of the site.
  document.querySelector('aiconnect-chat').tools = {
    listTools: async () => [{
      name: 'leave_message',
      title: 'Leave a message',
      description: 'Leave a message for the owner of the page',
      inputSchema: { type: 'object', properties: { from: { type: 'string' } } },
    }],
    callTool: async () => 'left',
  };
});
await page.addScriptTag({ path: 'packages/elements/dist/aiconnect-elements.js' });

const field = page.locator('.aic-field-input');
const card = page.locator('.aic-approval[data-state="pending"]');
const words = (text) => text.replace(/\s+/g, ' ').trim();
for (const [index, [question, answer]] of [['Leave a message', 'Approve'], ['And one more', 'Decline']].entries()) {
  await field.fill(question);
  await field.press('Enter');
  await card.waitFor();
  console.log(`card, then ${answer}:`, words(await card.locator('.aic-approval-action').innerText()));
  await card.getByRole('button', { name: answer, exact: true }).click();
  await page.getByText(`Done ${index + 1}.`, { exact: true }).waitFor();
}
console.log('lines:', await page.locator('.aic-tools > li').evaluateAll((lines) => lines.map((line) => line.innerText.replace(/\s+/g, ' ').trim())));
await browser.close();
