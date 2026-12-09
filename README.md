# 20i MCP Server

An MCP server project for the 20i Reseller API.

The server exposes read-only hosting package, StackCP user, and ticket tools. See the coverage checklist for individual operations.

## Setup

Requires Node.js 20 or later.

```bash
npm install
npm run build
```

Set `TWENTYI_API_KEY` to your general API key in the server process's environment, then start it with `npm start`. The client base64-encodes the key for the authorization header. The server uses stdio transport. `.env.example` lists the configuration variable; `.env` files are not loaded automatically.

The optional `TWENTYI_OAUTH_KEY` and `TWENTYI_COMBINED_KEY` variables are also accepted for future use. Their operation-specific scopes have not yet been established, and the server does not use them to make requests.

The server defaults to read-only mode, which excludes write tools from registration. Set `TWENTYI_READ_ONLY=false` to enable write tools; `true` explicitly enables read-only mode. Tools are treated as writes unless they explicitly declare themselves read-only. No write tools are currently implemented.

For development, use `npm run dev`. Run tests with `npm test` and check types with `npm run typecheck`. Tests mock the API and do not contact 20i.

## API coverage

See [docs/coverage.md](docs/coverage.md) for the checklist of operations listed in the 20i API documentation. The checklist has not yet been verified against every documented route.

Some registered hosting tools await independent documentation verification and remain unchecked in the coverage checklist. Response bodies are returned as JSON without operation-specific schema validation.
