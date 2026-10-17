import { appStore } from '../core/store.js';
import { closeAllModals } from '../core/dom.js';
import { initNotificationComponent } from './notification.component.js';
import { initProfileComponent } from './profile.component.js';

export function initAppShell() {
    highlightActiveMenuLink();
    initSidebarToggle();
    initNotificationComponent();
    initProfileComponent();
    initGlobalModalHandlers();
}

function highlightActiveMenuLink() {
    const currentPage = window.location.pathname.split('/').pop() || 'dashboard.html';
    const menuLinks = document.querySelectorAll('.sidebar-menu .menu-item');

    menuLinks.forEach(link => {
        const isCurrent = link.getAttribute('href') === currentPage;
        link.classList.toggle('active', isCurrent);
    });
}

function initSidebarToggle() {
    const sidebar = document.getElementById('sidebar');
    const toggleBtn = document.getElementById('toggleSidebar');
    const mobileMenuBtn = document.querySelector('.mobile-menu-btn');

    if (!sidebar) return;

    sidebar.classList.toggle('collapsed', appStore.getState().sidebarCollapsed);

    const handleToggle = () => {
        const nextState = !sidebar.classList.contains('collapsed');
        sidebar.classList.toggle('collapsed', nextState);
        appStore.setSidebarCollapsed(nextState);
    };

    toggleBtn?.addEventListener('click', handleToggle);
    mobileMenuBtn?.addEventListener('click', handleToggle);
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
