# Browser Use for n8n

Chrome extension that lets n8n AI Assistant / Agents control browser tabs over a secure relay.

This fork allows **any hostname**. Remote relays must use `wss` / `https`. Plaintext `ws` / `http` stays limited to localhost.

The manifest `key` keeps extension ID `pibfabfpfeocafniddfobkdpjogaieji`.

## Load unpacked

1. Download the ZIP from the latest GitHub Release, or use `dist/`.
2. Open `brave://extensions` or `chrome://extensions`.
3. Enable Developer mode.
4. Load unpacked and select the unpacked folder.

If another copy of this listing is already installed, remove it first. Chrome allows only one extension with this ID.

## Release

GitHub Actions always packs `dist/` into a ZIP. If the repository secret `EXTENSION_PEM` is set, it also packs a CRX signed with that PEM. The PEM public key must match the manifest `key`. Do not commit the PEM.

If `CWS_SERVICE_ACCOUNT_JSON` and `CWS_PUBLISHER_ID` are set, the same workflow uploads the ZIP to Chrome Web Store item `pibfabfpfeocafniddfobkdpjogaieji` and submits it for review. Increase `manifest.json` `version` before each Store upload.

Create a release by pushing a tag:

```bash
git tag v0.0.11
git push origin v0.0.11
```

Or run the **Release extension** workflow from the Actions tab.

## Build

The UI depends on the n8n workspace (`@n8n/design-system`). Build from the n8n monorepo package `@n8n/mcp-browser-extension`, then copy `dist/` here. Keep the manifest `key` after each rebuild.

## Privacy Policy

- HTML: https://khoazero123.github.io/n8n-browser-use/policy/privacy.html
- Markdown: [policy/PRIVACY.md](./policy/PRIVACY.md)

The old URL `https://khoazero123.github.io/n8n-browser-use/privacy.html` redirects to the new path.

## Links

- Chrome Web Store listing: https://chromewebstore.google.com/detail/pibfabfpfeocafniddfobkdpjogaieji
- Homepage: https://n8n.megavn.net
