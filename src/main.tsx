import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { ThemeProvider } from 'styled-components';
import { App } from './app/App';
import { handOffPrerenderedPage } from './app/prerenderCleanup';
import { GlobalStyle } from './app/styles/GlobalStyle';
import { theme } from './shared/theme';

const container = document.getElementById('root')!;
handOffPrerenderedPage(container);

createRoot(container).render(
  <StrictMode>
    <ThemeProvider theme={theme}>
      <GlobalStyle />
      <App />
    </ThemeProvider>
  </StrictMode>,
);
