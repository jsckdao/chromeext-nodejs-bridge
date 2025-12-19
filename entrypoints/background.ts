
import { browser } from 'wxt/browser';

export default defineBackground(() => {
  let ws: WebSocket | null = null;
  let isConnected = false;
  let currentPort = 8080;
  let shouldReconnect = false;
  let reconnectTimer: any = null;

  const broadcastStatus = () => {
    // Ignore errors if popup is closed
    browser.runtime.sendMessage({ type: 'STATUS_UPDATE', isConnected, port: currentPort }).catch(() => {});
  };

  const connect = (port: number) => {
    if (ws) {
      shouldReconnect = false; 
      ws.close();
    }
    
    if (reconnectTimer) clearTimeout(reconnectTimer);

    currentPort = port;
    shouldReconnect = true;

    console.log(`Attempting to connect to ws://localhost:${port}`);

    try {
      ws = new WebSocket(`ws://localhost:${port}`);
      
      ws.onopen = () => {
        isConnected = true;
        console.log('Connected to Node.js bridge');
        broadcastStatus();
      };

      ws.onclose = () => {
        isConnected = false;
        console.log('Disconnected from Node.js bridge');
        broadcastStatus();
        
        if (shouldReconnect) {
           console.log('Reconnecting in 3s...');
           reconnectTimer = setTimeout(() => {
             if (shouldReconnect) connect(currentPort);
           }, 3000);
        }
      };

      ws.onerror = (err) => {
        console.error('WebSocket error:', err);
      };

      ws.onmessage = async (event) => {
        try {
          const message = JSON.parse(event.data);
          const { id, targetId, data } = message;
          
          if (!targetId || !id) {
            console.warn('Invalid message format', message);
            return;
          }

          console.log(`Forwarding message ${id} to ${targetId}`);

          try {
            const response = await browser.runtime.sendMessage(targetId, data);
            ws?.send(JSON.stringify({ id, success: true, data: response }));
          } catch (error: any) {
            console.error(`Error forwarding to ${targetId}:`, error);
            ws?.send(JSON.stringify({ id, success: false, error: error.message || 'Unknown error' }));
          }
        } catch (e) {
          console.error('Failed to process message', e);
        }
      };

    } catch (e) {
      console.error('Connection failed immediately', e);
      isConnected = false;
      broadcastStatus();
      if (shouldReconnect) {
        reconnectTimer = setTimeout(() => {
          if (shouldReconnect) connect(currentPort);
        }, 3000);
      }
    }
  };

  const disconnect = () => {
    shouldReconnect = false;
    if (reconnectTimer) clearTimeout(reconnectTimer);
    if (ws) {
      ws.close();
      ws = null;
    }
    isConnected = false;
    broadcastStatus();
  };

  browser.runtime.onMessage.addListener((message, sender, sendResponse) => {
    if (message.type === 'GET_STATUS') {
      sendResponse({ isConnected, port: currentPort });
    } else if (message.type === 'CONNECT') {
      connect(message.port);
      browser.storage.local.set({ serverPort: message.port });
    } else if (message.type === 'DISCONNECT') {
      disconnect();
    }
  });

  browser.storage.local.get(['serverPort']).then((res) => {
    if (res.serverPort) {
      currentPort = res.serverPort as number;
    }
  });
});
