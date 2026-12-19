# Browser Use for n8n

Chrome extension that lets n8n AI Assistant / Agents control browser tabs over a secure relay.

This fork allows **any hostname**. Remote relays must use `wss` / `https`. Plaintext `ws` / `http` stays limited to localhost.

## Load unpacked

1. Open `brave://extensions` or `chrome://extensions`.
2. Enable Developer mode.
3. Load unpacked and select the `dist/` folder.

The unpacked ID differs from the official Chrome Web Store ID unless the manifest keeps the store `key`.

## Build

The UI depends on the n8n workspace (`@n8n/design-system`). Build from the n8n monorepo package `@n8n/mcp-browser-extension`, then copy `dist/` here.

## Privacy Policy

- HTML: https://khoazero123.github.io/n8n-browser-use/policy/privacy.html
- Markdown: [policy/PRIVACY.md](./policy/PRIVACY.md)

The old URL `https://khoazero123.github.io/n8n-browser-use/privacy.html` redirects to the new path.

## Links

- Chrome Web Store listing: *(pending review)*
- Homepage: https://n8n.megavn.net
