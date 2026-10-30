import { STORAGE_KEYS } from './config.js';

const DEFAULT_NOTIFICATIONS = Object.freeze([
    {
        id: 1,
        type: 'pix',
        text: '1 comprovante(s) PIX aguardando aprovação',
        statusColor: 'warning',
        targetUrl: 'financeiro.html'
    },
    {
        id: 2,
        type: 'entrega',
        text: '1 pedido(s) prontos p/ entrega',
        statusColor: 'success',
        targetUrl: 'balcao.html'
    }
]);

class AppStore {
    constructor() {
        this.listeners = new Set();
        this.state = {
            notifications: this.loadNotifications(),
            sidebarCollapsed: localStorage.getItem(STORAGE_KEYS.SIDEBAR_COLLAPSED) === 'true',
            darkMode: localStorage.getItem(STORAGE_KEYS.DARK_MODE) === 'true'
        };
    }

    loadNotifications() {
        try {
            const raw = sessionStorage.getItem(STORAGE_KEYS.NOTIFICATIONS);
            if (!raw) return DEFAULT_NOTIFICATIONS.map(item => ({ ...item }));
            const parsed = JSON.parse(raw);
            return Array.isArray(parsed)
                ? parsed
                : DEFAULT_NOTIFICATIONS.map(item => ({ ...item }));
        } catch {
            return DEFAULT_NOTIFICATIONS.map(item => ({ ...item }));
        }
    }

    saveNotifications(notifications) {
        try {
            sessionStorage.setItem(STORAGE_KEYS.NOTIFICATIONS, JSON.stringify(notifications));
        } catch {
            // Ignora erro de quota do Web Storage
        }
    }

    getState() {
        return {
            ...this.state,
            notifications: this.state.notifications.map(item => ({ ...item }))
        };
    }

    subscribe(listener) {
        this.listeners.add(listener);
        return () => this.listeners.delete(listener);
    }

    notify() {
        const snapshot = this.getState();
        this.listeners.forEach(listener => listener(snapshot));
    }

    setSidebarCollapsed(collapsed) {
        this.state.sidebarCollapsed = Boolean(collapsed);
        localStorage.setItem(STORAGE_KEYS.SIDEBAR_COLLAPSED, String(this.state.sidebarCollapsed));
        this.notify();
    }

    setDarkMode(enabled) {
        this.state.darkMode = Boolean(enabled);
        localStorage.setItem(STORAGE_KEYS.DARK_MODE, String(this.state.darkMode));
        this.notify();
    }

    removeNotificationByType(type) {
        this.state.notifications = this.state.notifications.filter(item => item.type !== type);
        this.saveNotifications(this.state.notifications);
        this.notify();
    }
}

export const appStore = new AppStore();
