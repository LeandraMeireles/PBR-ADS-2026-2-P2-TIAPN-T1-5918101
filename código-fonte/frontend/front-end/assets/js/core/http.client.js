import { API_CONFIG, ENDPOINTS, STORAGE_KEYS } from './config.js';

export class ApiError extends Error {
    constructor(message, status, details = null) {
        super(message);
        this.name = 'ApiError';
        this.status = status;
        this.details = details;
    }
}

let resolvedBaseUrl = API_CONFIG.baseUrl;

function getBearerToken() {
    try {
        const session = JSON.parse(localStorage.getItem(STORAGE_KEYS.USER_SESSION) || 'null');
        return session?.token || null;
    } catch {
        return null;
    }
}

async function executeFetch(baseUrl, endpoint, options, headers, timeoutMs) {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), timeoutMs);

    try {
        return await fetch(`${baseUrl}${endpoint}`, {
            ...options,
            headers,
            body: options.body && !(options.body instanceof FormData)
                ? JSON.stringify(options.body)
                : options.body,
            signal: controller.signal
        });
    } finally {
        clearTimeout(timeoutId);
    }
}

/**
 * Cliente HTTP padronizado para integração com ASP.NET Core Web API.
 * Suporta autenticação JWT Bearer, AbortController timeout, fallback HTTP local e ProblemDetails (RFC 7807).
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

        const timeoutMs = options.timeout ?? API_CONFIG.timeoutMs;
        let response;

        try {
            response = await executeFetch(resolvedBaseUrl, endpoint, options, headers, timeoutMs);
        } catch (primaryErr) {
            const canFallback =
                API_CONFIG.fallbackBaseUrl &&
                resolvedBaseUrl !== API_CONFIG.fallbackBaseUrl &&
                primaryErr?.name !== 'AbortError';

            if (!canFallback) {
                throw primaryErr;
            }

            response = await executeFetch(API_CONFIG.fallbackBaseUrl, endpoint, options, headers, timeoutMs);
            resolvedBaseUrl = API_CONFIG.fallbackBaseUrl;
        }

        if (response.status === 204) {
            return null;
        }

        const payload = await response.json().catch(() => null);

        if (!response.ok) {
            if (response.status === 401 && endpoint !== ENDPOINTS.AUTH_LOGIN) {
                localStorage.removeItem(STORAGE_KEYS.USER_SESSION);
                if (!window.location.pathname.endsWith('index.html')) {
                    window.location.href = 'index.html';
                }
            }
            const message = payload?.detail || payload?.title || `Erro HTTP ${response.status}`;
            throw new ApiError(message, response.status, payload);
        }

        return payload;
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
