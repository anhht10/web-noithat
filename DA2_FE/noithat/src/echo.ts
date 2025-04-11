import Echo from 'laravel-echo';
import Pusher from 'pusher-js';

window.pusher = Pusher;

function getAccessToken() {
    const token = localStorage.getItem('access_token');
    return token !== 'undefined' && token ? JSON.parse(token) : '1';
}

const echo = new Echo({
    broadcaster: 'reverb',
    key: 'jjnhzypoyi31hzgxl6y8',
    wsHost: 'localhost',
    wsPort: 8080,
    forceTLS: false,
    encrypted: false,
    enabledTransports: ['ws', 'wss'],
    authEndpoint: 'http://127.0.0.1:3001/broadcasting/auth',
    auth: {
        headers: {
            Authorization: `Bearer ${getAccessToken()}`,
        },
    },
    // err
    autoConnect: false,
    reconnect: false,
});

echo.connector.pusher.connection.bind('failed', (error: any) => {
    if (error && error.data && error.data.code === 4000) {
        const newToken = getAccessToken();
        echo.connector.options.auth.headers.Authorization = `Bearer ${newToken}`;
        console.log('Authorization failed. Retrying with new token:', newToken);
        echo.connect();
    }
});

export default echo;
