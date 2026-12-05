import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import { MotionConfig } from 'framer-motion';
import App from './App';
import { ThemeProvider } from './context/ThemeContext';
import { SiteProvider } from './context/SiteContext';
import './index.css';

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

// Dismiss the boot loader (index.html) once the app has rendered, after the logo animation has played.
const boot = document.getElementById('cz-boot');
if (boot) {
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const minVisible = reduce ? 300 : 2600; // ms since navigation start — lets the logo finish drawing
  const wait = Math.max(0, minVisible - performance.now());
  Promise.all([document.fonts?.ready, new Promise((r) => setTimeout(r, wait))]).then(() => {
    requestAnimationFrame(() => {
      boot.classList.add('cz-out');
      setTimeout(() => boot.remove(), 1200);
    });
  });
}
