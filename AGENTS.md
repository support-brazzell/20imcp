# Project instructions

## Naming

Write abbreviations entirely in uppercase or entirely in lowercase, never mixed case. For example, use `APIClient` or `apiClient`, not `ApiClient`.

## Tools

Group two or more tools for the same logical area in a subfolder.

## 20i API documentation

The rendered docs collapse nested request schemas to "Properties: 1". To read the full schema, click the operation's "Copy as Markdown" button and paste it into an editable page (for example a local WAMP page with a contenteditable div, pasted with Control+V) before taking it back through a browser snapshot.

## Versioning

Follow [Semantic Versioning 2.0.0](https://semver.org/): use major versions for incompatible public API changes, minor versions for backward-compatible functionality, and patch versions for backward-compatible fixes.

Before v1.0.0, treat the project as unstable and expect breaking changes. Change interfaces and behavior directly. Do not add migration paths, backward-compatibility layers, deprecated aliases, fallback behavior, or legacy code to preserve earlier versions. Remove superseded code as part of the change and communicate breaking changes clearly.

When changing the version, keep `package.json`, `package-lock.json`, and the MCP server's reported version in sync. Do not create a release or tag without user approval.
