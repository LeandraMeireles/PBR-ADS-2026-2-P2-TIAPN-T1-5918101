import { appStore } from '../core/store.js';
import { createElement } from '../core/dom.js';

export const SIDEBAR_NAVIGATION = Object.freeze({
    main: Object.freeze([
        { href: 'dashboard.html', icon: 'ph-squares-four', label: 'Dashboard' },
        { href: 'recorrencia.html', icon: 'ph-buildings', label: 'Recorrência' },
        { href: 'producao.html', icon: 'ph-chef-hat', label: 'Produção' },
        { href: 'balcao.html', icon: 'ph-storefront', label: 'Balcão' },
        { href: 'financeiro.html', icon: 'ph-check-circle', label: 'Financeiro' },
        { href: 'produtos.html', icon: 'ph-package', label: 'Produtos' },
        { href: 'relatorios.html', icon: 'ph-chart-bar', label: 'Relatórios' }
    ]),
    footer: Object.freeze([
        { href: 'configuracoes.html', icon: 'ph-gear', label: 'Configurações' }
    ])
});

function getCurrentPageFilename() {
    const rawSegment = window.location.pathname.split('/').pop();
    if (!rawSegment) return 'dashboard.html';
    return rawSegment.split('?')[0].split('#')[0] || 'dashboard.html';
}

function buildMenuLink(item, currentPage) {
    const isCurrent = item.href !== '#' && item.href === currentPage;

    return createElement('a', {
        className: `menu-item${isCurrent ? ' active' : ''}`,
        attrs: {
            href: item.href,
            ...(isCurrent ? { 'aria-current': 'page' } : {})
        }
    }, [
        createElement('i', { className: `ph ${item.icon}` }),
        createElement('span', { text: item.label })
    ]);
}

function syncMenuSection(container, items, currentPage) {
    const existingLinks = container.querySelectorAll('.menu-item');
    if (existingLinks.length !== items.length) {
        container.replaceChildren(...items.map(item => buildMenuLink(item, currentPage)));
        return;
    }

    items.forEach((item, index) => {
        const link = existingLinks[index];
        const isCurrent = item.href !== '#' && item.href === currentPage;

        if (link.getAttribute('href') !== item.href) {
            link.setAttribute('href', item.href);
        }

        link.classList.toggle('active', isCurrent);
        if (isCurrent) {
            link.setAttribute('aria-current', 'page');
        } else {
            link.removeAttribute('aria-current');
        }

        const iconEl = link.querySelector('i');
        const expectedIconClass = `ph ${item.icon}`;
        if (iconEl && iconEl.className !== expectedIconClass) {
            iconEl.className = expectedIconClass;
        }

        const labelEl = link.querySelector('span');
        if (labelEl && labelEl.textContent !== item.label) {
            labelEl.textContent = item.label;
        }
    });
}

function buildSidebarBrand() {
    return createElement('a', {
        className: 'sidebar-brand',
        attrs: {
            href: 'dashboard.html',
            'aria-label': 'Padaria Vitória - Ir para o Dashboard'
        }
    }, [
        createElement('img', {
            className: 'sidebar-logo',
            attrs: {
                src: 'assets/img/logo-padaria-vitoria.jpeg',
                alt: 'Logo Padaria Vitória'
            }
        }),
        createElement('div', { className: 'sidebar-brand-text' }, [
            createElement('strong', { text: 'Padaria Vitória' }),
            createElement('span', { text: 'Gestão & Pedidos' })
        ])
    ]);
}

export function initSidebarComponent() {
    const sidebar = document.getElementById('sidebar');
    if (!sidebar) return;

    const currentPage = getCurrentPageFilename();

    let header = sidebar.querySelector('.sidebar-header');
    let toggleBtn = document.getElementById('toggleSidebar');
    if (!header || !toggleBtn) {
        toggleBtn = createElement('button', {
            className: 'btn-icon',
            attrs: {
                id: 'toggleSidebar',
                type: 'button',
                'aria-label': 'Alternar menu lateral'
            }
        }, [createElement('i', { className: 'ph ph-list' })]);
        header = createElement('div', { className: 'sidebar-header' }, [
            buildSidebarBrand(),
            toggleBtn
        ]);
    } else if (!header.querySelector('.sidebar-brand')) {
        header.insertBefore(buildSidebarBrand(), toggleBtn);
    }

    let navMenu = sidebar.querySelector('.sidebar-menu');
    if (!navMenu) {
        navMenu = createElement('nav', {
            className: 'sidebar-menu',
            attrs: { 'aria-label': 'Navegação principal' }
        });
    }
    syncMenuSection(navMenu, SIDEBAR_NAVIGATION.main, currentPage);

    let footer = sidebar.querySelector('.sidebar-footer');
    if (!footer) {
        footer = createElement('div', { className: 'sidebar-footer' });
    }
    syncMenuSection(footer, SIDEBAR_NAVIGATION.footer, currentPage);

    if (!sidebar.contains(header) || !sidebar.contains(navMenu) || !sidebar.contains(footer)) {
        sidebar.replaceChildren(header, navMenu, footer);
    }

    const isCollapsed = appStore.getState().sidebarCollapsed;
    sidebar.classList.toggle('collapsed', isCollapsed);
    document.documentElement.classList.toggle('sidebar-collapsed', isCollapsed);

    const handleToggle = () => {
        const nextState = !sidebar.classList.contains('collapsed');
        sidebar.classList.toggle('collapsed', nextState);
        document.documentElement.classList.toggle('sidebar-collapsed', nextState);
        appStore.setSidebarCollapsed(nextState);
    };

    const mobileMenuBtn = document.querySelector('.mobile-menu-btn');
    toggleBtn.addEventListener('click', handleToggle);
    mobileMenuBtn?.addEventListener('click', handleToggle);
}
