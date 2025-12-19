"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ChromeBridge = void 0;
const ws_1 = require("ws");
class ChromeBridge {
    constructor(port = 8080) {
        this.wss = null;
        this.client = null;
        this.pendingRequests = new Map();
        this.port = port;
    }
    /**
     * Starts the WebSocket server to listen for extension connections.
     * @returns
     */
    startServer() {
        return new Promise((resolve, reject) => {
            this.wss = new ws_1.WebSocketServer({ port: this.port });
            this.wss.on('connection', (ws) => {
                console.log('Chrome extension connected');
                this.client = ws;
                ws.on('message', (data) => {
                    try {
                        const response = JSON.parse(data.toString());
                        this.handleResponse(response);
                    }
                    catch (e) {
                        console.error('Failed to parse message from extension', e);
                    }
                });
                ws.on('close', () => {
                    console.log('Chrome extension disconnected');
                    this.client = null;
                    this.cleanupPendingRequests('Connection closed');
                });
            });
            this.wss.on('listening', () => {
                console.log(`Bridge server listening on port ${this.port}`);
                resolve();
            });
            this.wss.on('error', (err) => {
                reject(err);
            });
        });
    }
    /**
     * Stops the WebSocket server.
     */
    stopServer() {
        this.wss?.close();
        this.cleanupPendingRequests('Server stopped');
    }
    /**
     * Waits for an extension to connect within the specified timeout.
     * @param timeout The maximum time to wait for a connection in milliseconds.
     * @returns A promise that resolves when an extension connects or rejects on timeout.
     */
    waitForConnection(timeout = 30000) {
        return new Promise((resolve, reject) => {
            const checkInterval = 300;
            let waited = 0;
            const interval = setInterval(() => {
                if (this.client) {
                    clearInterval(interval);
                    resolve();
                }
                else {
                    waited += checkInterval;
                    if (waited >= timeout) {
                        clearInterval(interval);
                        reject(new Error('Timeout waiting for extension to connect'));
                    }
                }
            }, checkInterval);
        });
    }
    /**
     * Sends a message to the connected extension and waits for a response.
     * @param targetExtensionId The ID of the target extension to send the message to.
     * @param message The message payload to send.
     * @param timeout The maximum time to wait for a response in milliseconds.
     * @returns A promise that resolves with the response data or rejects on error or timeout.
     */
    sendMessage(targetExtensionId, message, timeout = 10000) {
        if (!this.client) {
            return Promise.reject(new Error('No extension connected'));
        }
        const id = Math.random().toString(36).substring(7);
        return new Promise((resolve, reject) => {
            const timer = setTimeout(() => {
                if (this.pendingRequests.has(id)) {
                    this.pendingRequests.delete(id);
                    reject(new Error('Timeout waiting for response from extension'));
                }
            }, timeout);
            this.pendingRequests.set(id, { resolve, reject, timer });
            const payload = {
                id,
                targetId: targetExtensionId,
                data: message
            };
            this.client.send(JSON.stringify(payload));
        });
    }
    /**
     * Handles incoming responses from the extension.
     * @param response The response message from the extension.
     */
    handleResponse(response) {
        const { id, success, data, error } = response;
        if (this.pendingRequests.has(id)) {
            const { resolve, reject, timer } = this.pendingRequests.get(id);
            clearTimeout(timer);
            this.pendingRequests.delete(id);
            if (success) {
                resolve(data);
            }
            else {
                reject(new Error(error || 'Unknown error from extension'));
            }
        }
    }
    /**
     * Cleans up all pending requests with the given reason.
     * @param reason The reason for cleaning up the pending requests.
     */
    cleanupPendingRequests(reason) {
        for (const [id, { reject, timer }] of this.pendingRequests) {
            clearTimeout(timer);
            reject(new Error(reason));
        }
        this.pendingRequests.clear();
    }
}
exports.ChromeBridge = ChromeBridge;
