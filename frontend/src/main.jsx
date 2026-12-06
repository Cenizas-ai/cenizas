import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import { MotionConfig } from 'framer-motion';
import App from './App';
import { ThemeProvider } from './context/ThemeContext';
import { SiteProvider } from './context/SiteContext';
import './index.css';
import { runBootLoader } from './services/boot';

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

// Keep the logo loader up until the first page has fully loaded, then reveal the site.
runBootLoader();
