import { initAppShell } from '../components/app-shell.component.js';
import { AuthService } from '../services/auth.service.js';
import { appStore } from '../core/store.js';

function initDashboardController() {
    initAppShell();

    const user = AuthService.getCurrentUser();
    const welcomeTitle = document.getElementById('welcomeUserTitle');
    if (welcomeTitle) {
        welcomeTitle.textContent = `Olá, ${user.nome} 👋`;
    }

    const syncMetricsWithStore = () => {
        const { notifications } = appStore.getState();
        const hasPendingPix = notifications.some(item => item.type === 'pix');
        const hasReadyOrder = notifications.some(item => item.type === 'entrega');

        const heroPixEl = document.getElementById('heroPixCount');
        const metricPixEl = document.getElementById('metricPixCount');
        const heroReadyEl = document.getElementById('heroReadyCount');
        const metricReadyEl = document.getElementById('metricReadyCount');

        const pixValue = hasPendingPix ? '1' : '0';
        const readyValue = hasReadyOrder ? '1' : '0';

        if (heroPixEl) heroPixEl.textContent = pixValue;
        if (metricPixEl) metricPixEl.textContent = pixValue;
        if (heroReadyEl) heroReadyEl.textContent = readyValue;
        if (metricReadyEl) metricReadyEl.textContent = readyValue;
    };

    syncMetricsWithStore();
    appStore.subscribe(syncMetricsWithStore);
}

document.addEventListener('DOMContentLoaded', initDashboardController);
