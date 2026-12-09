import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import { MotionConfig } from 'framer-motion';
import App from './App';
import { ThemeProvider } from './context/ThemeContext';
import { SiteProvider } from './context/SiteContext';
import './index.css';
import { markSiteReadyAfterFirstPaint } from './services/boot';

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <BrowserRouter>
      <ThemeProvider>
        <SiteProvider>
          <MotionConfig reducedMotion="user">
            <App />
          </MotionConfig>
        </SiteProvider>
      </ThemeProvider>
    </BrowserRouter>
  </StrictMode>
);

markSiteReadyAfterFirstPaint();
