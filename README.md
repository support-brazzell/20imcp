# 20i MCP Server

An MCP server project for the 20i Reseller API.

The server exposes verified read-only tools and a partial set of verified write tools across account settings, applications, CDN, cloud servers, databases, domains, DNS, hosting, PHP, redirects, security, SSL/TLS, StackCP, Timeline Backups, VPS, Website Turbo, and WordPress. See the coverage checklist for exact operations and known gaps.

## Setup

Requires Node.js 20 or later.

```bash
npm install
npm run build
```

Set `TWENTYI_API_KEY` to your general API key in the server process's environment, then start it with `npm start`. The client base64-encodes the key for the authorization header. The server uses stdio transport. `.env.example` lists the configuration variable; `.env` files are not loaded automatically.

The optional `TWENTYI_OAUTH_KEY` and `TWENTYI_COMBINED_KEY` variables are also accepted for future use. Their operation-specific scopes have not yet been established, and the server does not use them to make requests.

The server defaults to read-only mode, which excludes all write tools from registration. Set `TWENTYI_READ_ONLY=false` to register write tools; `true` explicitly keeps read-only mode. Tools are treated as writes unless they explicitly declare themselves read-only. This includes operations that use HTTP GET but cause side effects, such as sending a StackCP password-reset email. Enabling write tools may change account, package, DNS, site, or service state, send email, or incur charges; review each tool description before use.

Tool input names use uppercase abbreviations, such as `packageID` and `domainID`. The earlier `packageId`-style names are no longer accepted.

For development, use `npm run dev`. Run tests with `npm test` and check types with `npm run typecheck`. Tests mock the API and do not contact 20i.

## API coverage

See [docs/coverage.md](docs/coverage.md) for implemented operations and intentionally excluded or unverified coverage. The API coverage is partial; unchecked operations are not implemented or verified, and no completion of the full 20i API is implied.

Response bodies are returned as JSON without operation-specific schema validation.
