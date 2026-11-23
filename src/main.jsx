import React from 'react';
import { hydrateRoot } from 'react-dom/client';
import '@fontsource-variable/fraunces/opsz-italic.css';
import '@fontsource-variable/fraunces/opsz.css';
import '@fontsource-variable/manrope';
import { AuthProvider } from './context/AuthContext.jsx';
import App from './App.jsx';
import './styles.css';

hydrateRoot(document.getElementById('root'),
  <React.StrictMode>
    <AuthProvider>
      <App />
    </AuthProvider>
  </React.StrictMode>
);
