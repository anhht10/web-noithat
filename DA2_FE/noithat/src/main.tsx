import { StrictMode } from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { createRoot } from 'react-dom/client';
import { Provider } from 'react-redux';

import { GoogleOAuthProvider } from '@react-oauth/google';

import { store } from '~/redux/store.ts';
import App from './App.tsx';
import './index.scss';

const queryClient = new QueryClient();

// const clientId = import.meta.env.VITE_API_URL_BACKEND
const clientId = import.meta.env.VITE_GG_CLIENT_ID;

createRoot(document.getElementById('root')!).render(
    // <StrictMode>
    <GoogleOAuthProvider clientId={clientId}>
        <QueryClientProvider client={queryClient}>
            <Provider store={store}>
                <App />
            </Provider>
        </QueryClientProvider>
    </GoogleOAuthProvider>,
    // </StrictMode>,
);
