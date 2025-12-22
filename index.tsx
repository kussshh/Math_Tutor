
import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App.tsx';

console.log("Socrates: Logic module starting...");

const rootElement = document.getElementById('root');
if (rootElement) {
  try {
    const root = ReactDOM.createRoot(rootElement);
    root.render(
      <React.StrictMode>
        <App />
      </React.StrictMode>
    );
    console.log("Socrates: App successfully rendered to DOM.");
  } catch (error) {
    console.error("Socrates: Failed to mount app:", error);
    rootElement.innerHTML = `<div style="padding: 20px; color: red;">Failed to load Socrates: ${error.message}</div>`;
  }
} else {
  console.error("Socrates: Root element not found.");
}
