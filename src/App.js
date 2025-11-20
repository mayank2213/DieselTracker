/*
  App.js
  ----------------
  Application entry component. Renders the global AppBar and chooses which
  top-level page to render (Login, DieselForm or AdminPage) based on
  a persisted user role.

  Notes:
  - The component includes a small global loading overlay used for initial
    splash, login, and view-switch animations. This is intentionally simple
    and documented for maintainability.
*/

import React, { useState, useEffect } from 'react';
import LoginPage from './LoginPage';
import DieselForm from './DieselForm';
import AdminPage from './AdminPage';
import AppBar from '@mui/material/AppBar';
import Toolbar from '@mui/material/Toolbar';
import Typography from '@mui/material/Typography';
import Container from '@mui/material/Container';
import Box from '@mui/material/Box';
import CircularProgress from '@mui/material/CircularProgress';
import { createTheme, ThemeProvider } from '@mui/material/styles';

// Optional: app theme wrapper for consistent MUI look (keeps existing look)
const theme = createTheme();

function App() {
  const [userRole, setUserRole] = useState(null);
  const [isAppLoading, setIsAppLoading] = useState(true);
  const [overlayText, setOverlayText] = useState('Preparing your dashboard');

  useEffect(() => {
    const storedRole = localStorage.getItem('userRole');
    if (storedRole) {
      setUserRole(storedRole);
    }
    // Set initial overlay text depending on whether a role was restored
    const initialText = storedRole === 'admin' ? 'Opening Admin Dashboard' : 'Loading application';
    setOverlayText(initialText);
    // Keep the splash/loading overlay visible for at least 3 seconds
    const timer = setTimeout(() => setIsAppLoading(false), 3000);
    return () => clearTimeout(timer);
  }, []);

  // Start a global loading overlay for the given duration (ms)
  const startAppLoading = (duration = 3000, text = 'Preparing') => {
    setOverlayText(text);
    setIsAppLoading(true);
    setTimeout(() => setIsAppLoading(false), duration);
  };

  const handleLogin = (role) => {
    // Show loader then set role after duration to give visible feedback
    startAppLoading(3000, 'Logging in...');
    setTimeout(() => {
      localStorage.setItem('userRole', role);
      setUserRole(role);
    }, 3000);
  };

  const handleLogout = () => {
    // show loader briefly when logging out
    startAppLoading(1200, 'Signing out...');
    setTimeout(() => {
      localStorage.removeItem('userRole');
      setUserRole(null);
    }, 1200);
  };

  return (
    <ThemeProvider theme={theme}>
      <Box sx={{ minHeight: '100vh', bgcolor: 'background.default' }}>
        <AppBar position="static">
          <Toolbar>
            <Typography variant="h6" component="div" sx={{ flexGrow: 1 }}>
              Diesel Tracker
            </Typography>
          </Toolbar>
        </AppBar>

        <Container maxWidth="lg" sx={{ mt: 3, mb: 4 }}>
          {userRole === 'admin' && <AdminPage onLogout={handleLogout} startAppLoading={startAppLoading} />}
          {userRole === 'user' && <DieselForm onLogout={handleLogout} />}
          {!userRole && <LoginPage onLogin={handleLogin} />}
        </Container>

        {/* Global app-loading overlay (shows for at least 3s on initial load) */}
        {isAppLoading && (
          <div className="app-loading-overlay">
            <div className="app-loading-box">
              <CircularProgress size={72} thickness={5} sx={{ color: 'var(--accent)' }} />
              <div className="app-loading-text">{overlayText}</div>
            </div>
          </div>
        )}
      </Box>
    </ThemeProvider>
  );
}

export default App;
