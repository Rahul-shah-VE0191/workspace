import React from 'react';
import ReactDOM from 'react-dom';
import './index.css';
import * as serviceWorker from './serviceWorker';
import CssBaseline from '@material-ui/core/CssBaseline';
import { createMuiTheme } from '@material-ui/core/styles';
import { ThemeProvider } from '@material-ui/styles';

import AuthProvider from './context/auth-context';
import CacheProvider from './context/cache-context.js';
import Main from './components/Main.jsx';

const THEME = createMuiTheme({
  typography: {
    //fontSize: 13,
  },
});

ReactDOM.render(
  <>
  
      <CssBaseline />
      <ThemeProvider theme={THEME}>
        <AuthProvider>
          <CacheProvider>
            <Main />
          </CacheProvider>
        </AuthProvider>
      </ThemeProvider>
  </>,
  document.getElementById('root')
);

// If you want your app to work offline and load faster, you can change
// unregister() to register() below. Note this comes with some pitfalls.
// Learn more about service workers: https://bit.ly/CRA-PWA
serviceWorker.unregister();
