import { browser } from 'wxt/browser';
import './style.css';

const statusDot = document.getElementById('status-indicator') as HTMLSpanElement;
const statusText = document.getElementById('status-text') as HTMLSpanElement;
const portInput = document.getElementById('port') as HTMLInputElement;
const connectBtn = document.getElementById('connect-btn') as HTMLButtonElement;

let isConnected = false;

const updateUI = (connected: boolean, port: number) => {
  isConnected = connected;
  portInput.value = port.toString();
  
  if (connected) {
    statusDot.className = 'status-dot connected';
    statusText.textContent = 'Connected';
    connectBtn.textContent = 'Disconnect';
    portInput.disabled = true;
  } else {
    statusDot.className = 'status-dot disconnected';
    statusText.textContent = 'Disconnected';
    connectBtn.textContent = 'Connect';
    portInput.disabled = false;
  }
};

// Initial status check
browser.runtime.sendMessage({ type: 'GET_STATUS' }).then((res) => {
  if (res) {
    updateUI(res.isConnected, res.port);
  }
}).catch(() => {
  // Background might not be ready or message failed
  console.log('Failed to get status');
});

// Listen for updates
browser.runtime.onMessage.addListener((message) => {
  if (message.type === 'STATUS_UPDATE') {
    updateUI(message.isConnected, message.port);
  }
});

connectBtn.addEventListener('click', () => {
  const port = parseInt(portInput.value, 10);
  if (isConnected) {
    browser.runtime.sendMessage({ type: 'DISCONNECT' });
  } else {
    browser.runtime.sendMessage({ type: 'CONNECT', port });
  }
});
