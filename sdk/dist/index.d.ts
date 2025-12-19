export declare class ChromeBridge {
    private wss;
    private client;
    private pendingRequests;
    private port;
    constructor(port?: number);
    /**
     * Starts the WebSocket server to listen for extension connections.
     * @returns
     */
    startServer(): Promise<void>;
    /**
     * Stops the WebSocket server.
     */
    stopServer(): void;
    /**
     * Waits for an extension to connect within the specified timeout.
     * @param timeout The maximum time to wait for a connection in milliseconds.
     * @returns A promise that resolves when an extension connects or rejects on timeout.
     */
    waitForConnection(timeout?: number): Promise<void>;
    /**
     * Sends a message to the connected extension and waits for a response.
     * @param targetExtensionId The ID of the target extension to send the message to.
     * @param message The message payload to send.
     * @param timeout The maximum time to wait for a response in milliseconds.
     * @returns A promise that resolves with the response data or rejects on error or timeout.
     */
    sendMessage(targetExtensionId: string, message: any, timeout?: number): Promise<any>;
    /**
     * Handles incoming responses from the extension.
     * @param response The response message from the extension.
     */
    private handleResponse;
    /**
     * Cleans up all pending requests with the given reason.
     * @param reason The reason for cleaning up the pending requests.
     */
    private cleanupPendingRequests;
}
