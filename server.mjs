// Serves the page and the CV's MCP server at /api/mcp, stateless over Streamable HTTP: one server per request.

import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { Server } from '@modelcontextprotocol/sdk/server/index.js';
import { StreamableHTTPServerTransport } from '@modelcontextprotocol/sdk/server/streamableHttp.js';
import { CallToolRequestSchema, ListToolsRequestSchema } from '@modelcontextprotocol/sdk/types.js';
import { TOOLS, callTool } from './cv.mjs';

const PORT = Number(process.env.PORT ?? 7208);

function cvServer() {
  const server = new Server({ name: 'ask-my-cv', version: '0.1.0' }, { capabilities: { tools: {} } });
  server.setRequestHandler(ListToolsRequestSchema, async () => ({ tools: TOOLS }));
  server.setRequestHandler(CallToolRequestSchema, async ({ params }) => {
    const result = callTool(params.name, params.arguments);
    const text = JSON.stringify(result);
    return result.error ? { isError: true, content: [{ type: 'text', text: result.error }] } : { content: [{ type: 'text', text }] };
  });
  return server;
}

async function handleMcp(request, response) {
  // Stateless: no event stream to open with GET and no session to end with DELETE.
  if (request.method !== 'POST') {
    response.writeHead(405, { Allow: 'POST' }).end();
    return;
  }
  const server = cvServer();
  const transport = new StreamableHTTPServerTransport({ sessionIdGenerator: undefined });
  response.on('close', () => {
    void transport.close();
    void server.close();
  });
  await server.connect(transport);
  await transport.handleRequest(request, response);
}

export const site = createServer((request, response) => {
  const { pathname } = new URL(request.url ?? '/', 'http://localhost');
  const handled = pathname === '/api/mcp'
    ? handleMcp(request, response)
    : readFile(new URL('./index.html', import.meta.url)).then((page) => {
      response.writeHead(200, { 'content-type': 'text/html; charset=utf-8' }).end(page);
    });
  handled.catch((error) => {
    console.error(error);
    response.writeHead(500).end();
  });
}).listen(PORT, () => console.log(`Ask my CV on http://localhost:${PORT}`));
