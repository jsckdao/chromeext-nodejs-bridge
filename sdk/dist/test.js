"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const index_1 = require("./index");
const bridge = new index_1.ChromeBridge(8080);
async function waitFor(ms) {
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
    }
    catch (e) {
        console.error('Failed to start server:', e);
    }
}
main();
