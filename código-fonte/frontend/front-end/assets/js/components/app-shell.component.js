import { appStore } from '../core/store.js';
import { closeAllModals } from '../core/dom.js';
import { initSidebarComponent } from './sidebar.component.js';
import { initNotificationComponent } from './notification.component.js';
import { initProfileComponent } from './profile.component.js';

export function initAppShell() {
    initThemeMode();
    initSidebarComponent();
    initNotificationComponent();
    initProfileComponent();
    initGlobalModalHandlers();
}

function initThemeMode() {
    const applyTheme = () => {
        const isDark = Boolean(appStore.getState().darkMode);
        document.documentElement.classList.toggle('dark-mode', isDark);
        document.body.classList.toggle('dark-mode', isDark);
    };

    applyTheme();
    appStore.subscribe(applyTheme);
}

function initGlobalModalHandlers() {
    document.addEventListener('click', (event) => {
        if (
            event.target.closest('.modal-close') ||
            event.target.closest('.btn-modal-cancel') ||
            event.target.classList.contains('modal-overlay')
        ) {
            closeAllModals();
        }
    });

    document.addEventListener('keydown', (event) => {
        if (event.key === 'Escape') {
            closeAllModals();
        }
    });
}
