/**
 * @file Main entry point for the Black Desert Online Ship Building Tracker application.
 * @description Initializes the React application and mounts it to the DOM root element.
 * @version 1.0.0
 */

import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './index.css';
import App from './App';
import { ShipProvider } from './context/ShipContext';

// Get the root DOM element where the React app will be mounted
const rootElement = document.getElementById('root');

// Throw an error if the root element is not found
if (!rootElement) {
  throw new Error('Failed to find the root element');
}

// Create a root React container and render the application
// Uses StrictMode for highlighting potential problems in the application
const root = createRoot(rootElement);
root.render(
  <StrictMode>
    <ShipProvider>
      <App />
    </ShipProvider>
  </StrictMode>
);
