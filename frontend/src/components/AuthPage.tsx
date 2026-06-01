import React, { useState } from 'react';
import { Box } from '@mui/material';
import Login from './Login';
import Register from './Register';

type AuthMode = 'login' | 'register';

const AuthPage: React.FC = () => {
  const [mode, setMode] = useState<AuthMode>('login');

  return (
    <Box>
      {mode === 'login' ? (
        <Login onSwitchToRegister={() => setMode('register')} />
      ) : (
        <Register onSwitchToLogin={() => setMode('login')} />
      )}
    </Box>
  );
};

export default AuthPage;
