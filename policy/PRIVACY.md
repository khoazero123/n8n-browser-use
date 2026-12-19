# Privacy Policy — Browser Use for n8n

**Last updated:** 18 December 2026

This privacy policy applies to the Chrome extension **Browser Use for n8n** published by KhoaZero123.

## Single purpose

The extension connects your Chrome browser to your n8n instance (Assistant / Agents) over a secure WebSocket relay so n8n can automate browser tasks that **you** start.

## Data we collect

The extension does **not** sell user data and does **not** collect personal data for advertising or analytics.

During an authorized Browser Use session, the extension may temporarily access:

- Tab titles and URLs of tabs you share or that n8n opens
- Page content needed to perform actions you requested in n8n
- Connection preferences you save (for example, remembered n8n hosts)

This access happens only while a session you started is active. Data is sent to **your** n8n instance over the relay URL that n8n provides. We do not operate a separate cloud backend that stores browsing content.

## Permissions

| Permission | Why it is needed |
|---|---|
| `debugger` | Attach Chrome DevTools Protocol to tabs you share so n8n can automate interactions |
| `activeTab` / `tabs` | Work with the active tab and tabs you select or that n8n opens |
| `storage` | Remember approved n8n hosts so you are not prompted every time |
| `webNavigation` | Keep the session in sync when controlled tabs navigate |
| Host access | Interact with pages in tabs you authorize during a session |

## Data sharing

We do not sell or transfer user data to third parties for advertising, credit scoring, or unrelated purposes. Session traffic goes to the n8n instance you connect to (for example your self-hosted server).

## Contact

- Publisher: KhoaZero123
- Support: https://n8n.megavn.net
- Repository: https://github.com/khoazero123/n8n-browser-use

## Changes

We may update this policy. The “Last updated” date at the top will change when we do.
