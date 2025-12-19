Chrome Extension ⇄ Node.js Bridge

An opinionated bridge that lets a local Node.js process exchange messages with browser extensions via a lightweight WebSocket + runtime messaging flow. This repo contains:

- The bridge extension (built with WXT) that connects to a local WebSocket server and forwards messages to a target extension ID using `browser.runtime.sendMessage()`.
- A small Node.js SDK (in `sdk/`) exposing a `ChromeBridge` helper to start a WebSocket server, wait for the extension connection, and send messages with timeout handling.

Highlights
- Simple message routing: Node ⇄ Bridge Extension ⇄ Target Extension
- Reconnect-and-status UI in the extension popup
- Configurable port (default 8080)
- Typed SDK with promises and timeouts

Repository Structure
- `entrypoints/` — WXT entrypoints (background, popup, content).
- `components/` — Small UI helpers used by the extension.
- `public/` and `assets/` — Static files and icons.
- `sdk/` — Publishable Node.js SDK (`ChromeBridge`).

How It Works
1. The Node process starts a WebSocket server on `localhost:<port>` using the SDK.
2. The bridge extension connects to that server (set the port in the popup) and stays connected with auto-reconnect.
3. The Node process calls `sendMessage(targetExtensionId, data)`.
4. The bridge forwards the payload to the target extension using `browser.runtime.sendMessage(targetExtensionId, data)` and relays the response (or error) back to Node.

Quick Start
Prerequisites
- Node.js >= 18
- `pnpm` (or use `npm`/`yarn` with equivalent commands)

Install deps
```bash
pnpm install
pnpm -C sdk install
```

Run the extension in dev
```bash
pnpm dev           # Chrome/Chromium
# pnpm dev:firefox # Firefox (optional)
```
WXT will start a dev environment; follow its output to load or preview the extension in a browser.

Try the Node bridge locally
```bash
pnpm -C sdk build
node sdk/dist/test.js
```
Then open the extension popup, set the port (default 8080), and click Connect. The test script waits for the bridge connection and prints status.

Programmatic Usage (SDK)
TypeScript
```ts
import { ChromeBridge } from 'chromeext-nodejs-bridge-sdk';

const bridge = new ChromeBridge(8080);

async function main() {
	await bridge.startServer();
	await bridge.waitForConnection(60_000);

	// Replace with the real target extension ID installed locally
	const targetExtensionId = 'your-extension-id-here';

	const response = await bridge.sendMessage(targetExtensionId, { action: 'ping' }, 10_000);
	console.log('Response from extension:', response);
}

main().catch((err) => {
	console.error(err);
	process.exit(1);
});
```

JavaScript (ESM)
```js
import { ChromeBridge } from 'chromeext-nodejs-bridge-sdk';

const bridge = new ChromeBridge(8080);
await bridge.startServer();
await bridge.waitForConnection();

const res = await bridge.sendMessage('your-extension-id', { action: 'ping' });
console.log(res);
```

Receiving Messages in the Target Extension
The “target extension” must be installed in the same browser profile and handle `runtime.onMessage`:
```ts
// In the target extension background/service worker
chrome.runtime.onMessage.addListener((msg, sender, sendResponse) => {
	if (msg?.action === 'ping') {
		sendResponse({ ok: true, ts: Date.now() });
		return true; // If responding asynchronously
	}
});
```
Note: Cross-extension messaging requires the target extension to be installed and listening. Depending on your target’s design, additional configuration (e.g., `externally_connectable`) may be needed.

Configuration
- Port: Set in the popup; persisted via `browser.storage.local`.
- Reconnect: The bridge background script automatically retries on disconnect.

Development Scripts
- `pnpm dev`: Start WXT dev for Chromium-based browser
- `pnpm dev:firefox`: Start WXT dev for Firefox
- `pnpm build`: Build the extension bundle
- `pnpm zip`: Package the extension as a ZIP
- `pnpm -C sdk build`: Build the Node SDK

Security Notes
- The example setup listens on `localhost` without authentication. Treat it as a local developer tool or add your own auth/allowlist for production scenarios.

Chinese Documentation
See README-CN.md.

Open Source Readiness
To make the project ready for open source release, consider:
- License: Choose and add a `LICENSE` file (MIT, Apache-2.0, etc.).
- Governance: Add `CONTRIBUTING.md`, `CODE_OF_CONDUCT.md`, `SECURITY.md`.
- Release notes: Add `CHANGELOG.md` (manual or via semantic-release).
- Metadata: Fill `package.json` fields (`description`, `license`, `repository`, `homepage`, `bugs`, `author`). Do this for root and `sdk/`.
- CI/CD: Set up GitHub Actions to lint, build, type-check, and (optionally) publish the SDK to npm on tagged releases.
- Publishing: In `sdk/package.json`, ensure `main`, `types`, and `files` include built outputs; verify ESM/CJS expectations.
- Issue templates: Add `.github/ISSUE_TEMPLATE/*` and `PULL_REQUEST_TEMPLATE.md`.

License
TBD by repository owner (e.g., MIT). If you’d like, I can add a standard license and contributor docs in a follow-up commit.

