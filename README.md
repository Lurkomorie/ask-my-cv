# Ask my CV

A CV page with a chat that answers questions about my work. The answer runs on the visitor's own AI account through
[AI Connect](https://github.com/tensorpass/aiconnect), and reads the CV through the page's own MCP server. The page
pays for no model and holds no API key.

![The search bar answering from the CV](docs/search.png)

## What is in it

| File | What it does |
| --- | --- |
| `index.html` | The page: an `<aiconnect-search>` bar and an `<aiconnect-chat>` popup, loaded with one script tag. |
| `cv.mjs` | The CV as data, and four tools over it: `get_profile`, `list_roles`, `search_experience`, `leave_message`. |
| `server.mjs` | Serves the page and a stateless MCP server at `/api/mcp` (Streamable HTTP, POST only). |
| `e2e/approval.mjs` | Drives the page in Chrome with a played wallet: approve, decline, always approve, reload. |
| `e2e/search-card.mjs` | Checks that the search bar shows the card too, and that Decline runs nothing. |

The three read tools run at once. `leave_message` changes something, so both elements have `approval="ask"` and show
a card before it runs.

## Run it

Node.js 24 or later, the versions I ran it on (24.22 and 26.15).

```bash
npm install
npm start        # http://localhost:7208
npm test         # the tools
```

To chat you need [AI Wallet](https://tensorpass.app) with an AI account connected, or an OpenRouter sign in.

`PORT=0 node e2e/approval.mjs` runs the approval flow in the installed Chrome without any account: a played wallet
stands in for the model. Set `ELEMENTS` to a locally built `aiconnect-elements.js` to run a build of your own.

## What is not done

- No TensorPass site key yet, so a visitor with no wallet gets no free answers.
- `leave_message` keeps the message in memory and sends it nowhere.
- So far it has run with the played wallet only, not yet with a real model.

## What I found while building it

The card of `leave_message` names the action with the title my MCP server gives it, "Leave a message for Arteom".
Once the card is approved, its line in the chat shows the code name, `leave_message`. A declined call keeps the title, so one
chat names the same tool two ways. `docs/repro-approved-line.mjs` shows it from a clone of AI Connect.

| Before | After |
| --- | --- |
| ![The approved line shows leave_message](docs/approved-line-before.png) | ![The approved line shows the title](docs/approved-line-after.png) |
