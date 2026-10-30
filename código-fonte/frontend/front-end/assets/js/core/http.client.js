import { API_CONFIG, STORAGE_KEYS } from './config.js';

export class ApiError extends Error {
    constructor(message, status, details = null) {
        super(message);
        this.name = 'ApiError';
        this.status = status;
        this.details = details;
    }
}

function getBearerToken() {
    try {
        const session = JSON.parse(localStorage.getItem(STORAGE_KEYS.USER_SESSION) || 'null');
        return session?.token || null;
    } catch {
        return null;
    }
}

/**
 * Cliente HTTP padronizado para integração com ASP.NET Core Web API.
 * Suporta autenticação JWT Bearer, AbortController timeout e ProblemDetails (RFC 7807).
 */
export const HttpClient = {
    async request(endpoint, options = {}) {
        if (!API_CONFIG.useLiveApi) {
            return {
                mocked: true,
                endpoint,
                method: options.method || 'GET',
                body: options.body ?? null,
                timestamp: new Date().toISOString()
            };
        }

        const controller = new AbortController();
        const timeoutId = setTimeout(
            () => controller.abort(),
            options.timeout ?? API_CONFIG.timeoutMs
        );

        const headers = new Headers({
            Accept: 'application/json',
            ...options.headers
        });

        if (options.body && !(options.body instanceof FormData)) {
            headers.set('Content-Type', 'application/json');
        }

        const token = getBearerToken();
        if (token) {
            headers.set('Authorization', `Bearer ${token}`);
        }

        try {
            const response = await fetch(`${API_CONFIG.baseUrl}${endpoint}`, {
                ...options,
                headers,
                body: options.body && !(options.body instanceof FormData)
                    ? JSON.stringify(options.body)
                    : options.body,
                signal: controller.signal
            });

            if (response.status === 204) {
                return null;
            }

            const payload = await response.json().catch(() => null);

            if (!response.ok) {
                const message = payload?.title || payload?.detail || `Erro HTTP ${response.status}`;
                throw new ApiError(message, response.status, payload);
            }

            return payload;
        } finally {
            clearTimeout(timeoutId);
        }
    },

    get(endpoint, options = {}) {
        return this.request(endpoint, { ...options, method: 'GET' });
    },

    post(endpoint, body, options = {}) {
        return this.request(endpoint, { ...options, method: 'POST', body });
    },

    put(endpoint, body, options = {}) {
        return this.request(endpoint, { ...options, method: 'PUT', body });
    },

    patch(endpoint, body, options = {}) {
        return this.request(endpoint, { ...options, method: 'PATCH', body });
    },

    delete(endpoint, options = {}) {
        return this.request(endpoint, { ...options, method: 'DELETE' });
    }
};
