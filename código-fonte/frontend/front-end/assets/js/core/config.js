export const STORAGE_KEYS = Object.freeze({
    NOTIFICATIONS: 'pv_notifications',
    SIDEBAR_COLLAPSED: 'sidebarCollapsed',
    USER_SESSION: 'userLogado',
    DARK_MODE: 'padariaDarkMode',
    PRODUCTS: 'pv_products',
    BALCAO_QUEUE: 'pv_balcao_queue'
});

export const API_CONFIG = Object.freeze({
    baseUrl: window.__ENV__?.API_BASE_URL || 'https://localhost:7142/api/v1',
    fallbackBaseUrl: window.__ENV__?.API_FALLBACK_URL || 'http://localhost:5142/api/v1',
    timeoutMs: Number(window.__ENV__?.API_TIMEOUT_MS) || 10000,
    useLiveApi: window.__ENV__?.USE_LIVE_API ?? true
});

export const ENDPOINTS = Object.freeze({
    AUTH_LOGIN: '/auth/login',
    RECORRENCIAS: '/recorrencias',
    PRODUCAO_PEDIDOS: '/producao/pedidos',
    BALCAO_PEDIDOS: '/balcao/pedidos',
    FINANCEIRO_PIX: '/financeiro/pix',
    FINANCEIRO_FATURAMENTO: '/financeiro/faturamento',
    FINANCEIRO_EXPORT: '/financeiro/faturamento/exportar',
    PRODUTOS: '/produtos',
    RELATORIOS: '/relatorios',
    DASHBOARD: '/dashboard',
    NOTIFICACOES: '/notificacoes'
});
