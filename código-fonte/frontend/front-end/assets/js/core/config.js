export const STORAGE_KEYS = Object.freeze({
    NOTIFICATIONS: 'pv_notifications',
    SIDEBAR_COLLAPSED: 'sidebarCollapsed',
    USER_SESSION: 'userLogado',
    DARK_MODE: 'padariaDarkMode',
    PRODUCTS: 'pv_products'
});

export const API_CONFIG = Object.freeze({
    baseUrl: window.__ENV__?.API_BASE_URL || 'https://localhost:7142/api/v1',
    timeoutMs: Number(window.__ENV__?.API_TIMEOUT_MS) || 10000,
    useLiveApi: Boolean(window.__ENV__?.USE_LIVE_API)
});

export const ENDPOINTS = Object.freeze({
    AUTH_LOGIN: '/auth/login',
    RECORRENCIAS: '/recorrencias',
    PRODUCAO_PEDIDOS: '/producao/pedidos',
    BALCAO_PEDIDOS: '/balcao/pedidos',
    FINANCEIRO_PIX: '/financeiro/pix',
    FINANCEIRO_EXPORT: '/financeiro/faturamento/exportar',
    PRODUTOS: '/produtos'
});
