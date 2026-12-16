import axios from 'axios';

const api = axios.create({
    baseURL: import.meta.env.VITE_API_BASE_URL,
    withCredentials: true,
    headers: {
        'Content-Type': 'application/json',
    },
});

function getCookie(name: string): string | null {
    const cookie = document.cookie
        .split('; ')
        .find((item) => item.startsWith(`${name}=`));

    return cookie ? decodeURIComponent(cookie.substring(name.length + 1)) : null;
}

api.interceptors.request.use((config) => {
    const method = config.method?.toUpperCase();

    const safeMethods = ['GET', 'HEAD', 'OPTIONS'];

    if (method && !safeMethods.includes(method)) {
        const csrfToken = getCookie('tripcraft_csrf');

        if (csrfToken) {
            config.headers.set('X-CSRF-Token', csrfToken);
        }
    }

    return config;
});

export default api;