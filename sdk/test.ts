import { ChromeBridge } from './index';

const bridge = new ChromeBridge(8080);

async function waitFor(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

const extId = 'chfajmfchlgjocjbjgnpjmhcflecppdj';

async function main() {
  try {
    await bridge.startServer();
    console.log('Waiting for extension to connect...');
    await bridge.waitForConnection(60000);
    console.log('Extension connected!');

    // Send a test message to the extension
    // ....

  } catch (e) {
    console.error('Failed to start server:', e);
  }
}

main();
