import assert from 'node:assert/strict';
import { test } from 'node:test';
import { MESSAGES, TOOLS, callTool, searchExperience } from './cv.mjs';

test('a search finds the lines that mention a word, with their role', () => {
  const { hits } = searchExperience('SSE');
  assert.ok(hits.length >= 2);
  assert.ok(hits.every((hit) => /sse/i.test(hit.line) && hit.role && hit.period));
});

test('a search with no word is an error, and one with no match finds nothing', () => {
  assert.deepEqual(searchExperience('  '), { error: 'query must hold at least one word' });
  assert.deepEqual(searchExperience('cobol'), { hits: [] });
});

test('every tool is listed with a title and answers', () => {
  for (const tool of TOOLS) {
    assert.ok(tool.title && tool.description && tool.inputSchema.type === 'object', tool.name);
  }
  assert.equal(callTool('get_profile').name, 'Arteom Trifaniuc');
  assert.equal(callTool('list_roles').length, 4);
  assert.deepEqual(callTool('nope'), { error: 'Unknown tool nope' });
});

test('a message needs who it is from, where to answer and its text', () => {
  assert.ok(callTool('leave_message', { from: 'Dana', contact: '', message: 'Hi' }).error);
  assert.equal(callTool('leave_message', { from: 'Dana', contact: 'dana@acme.example', message: 'Hi' }).left, true);
  assert.equal(MESSAGES.length, 1);
});
