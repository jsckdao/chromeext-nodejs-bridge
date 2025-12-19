chromeext-nodejs-bridge-sdk

A tiny Node.js helper to communicate with a browser via the companion “Chrome Extension ⇄ Node.js Bridge”. It starts a local WebSocket server, waits for the bridge extension to connect, and provides a simple `sendMessage(targetExtensionId, data)` API with timeout handling.

Installation
```bash
npm install chromeext-nodejs-bridge-sdk
# or
pnpm add chromeext-nodejs-bridge-sdk
```

Requirements
- Node.js >= 18
- The companion bridge extension running and connected to your chosen port.

Quick Example (TypeScript)
```ts
import { ChromeBridge } from 'chromeext-nodejs-bridge-sdk';

const bridge = new ChromeBridge(8080); // default is 8080

async function main() {
	await bridge.startServer();
	console.log('Waiting for the bridge extension to connect...');
	await bridge.waitForConnection(60_000);
	console.log('Connected!');

	// Replace with the actual target extension ID installed in your browser
	const targetExtensionId = 'your-extension-id-here';

	const res = await bridge.sendMessage(targetExtensionId, { action: 'ping' }, 10_000);
	console.log('Response:', res);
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

const response = await bridge.sendMessage('your-extension-id', { action: 'ping' });
console.log(response);
```

API Reference
- `new ChromeBridge(port?: number)`
	- Creates a bridge server bound to `localhost:port` (default `8080`).
- `startServer(): Promise<void>`
	- Starts the WebSocket server and resolves when listening.
- `waitForConnection(timeoutMs = 30000): Promise<void>`
	- Resolves when the bridge extension connects; rejects on timeout.
- `sendMessage(targetExtensionId: string, data: any, timeoutMs = 10000): Promise<any>`
	- Sends `data` to the target extension ID through the bridge and resolves with the response from the target.
- `stopServer(): void`
	- Stops the server and rejects all pending requests with a cleanup error.

Target Extension Requirements
- The target extension must be installed in the same browser profile.
- It must listen to `chrome.runtime.onMessage` and respond (sync or async).
- Depending on its design, it may need specific manifest settings for cross-extension messaging.

Error Handling & Timeouts
- `sendMessage` rejects if there is no connection, on timeout, or if the target responds with an error.
- Pending requests are cleaned up automatically on disconnect or server stop.

Local Development
This package ships TypeScript typings. Typical development flow:
```bash
pnpm install
pnpm build
node dist/test.js
```
Ensure the bridge extension is running and connected to the same port configured here.

License
TBD by the repository owner (e.g., MIT). If desired, we can add a standard license file before publishing to npm.

