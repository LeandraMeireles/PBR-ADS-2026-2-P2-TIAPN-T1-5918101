import { appStore } from '../core/store.js';
import { createElement } from '../core/dom.js';

export function initNotificationComponent() {
    const bellBtn = document.getElementById('notificationBell');
    const notifDropdown = document.getElementById('notificationDropdown');

    if (!bellBtn || !notifDropdown) return;

    if (!document.getElementById('notifList')) {
        notifDropdown.replaceChildren(
            createElement('div', { className: 'dropdown-header' }, [
                createElement('span', { text: 'ALERTAS' }),
                createElement('small', { attrs: { id: 'notifTotalCount' }, text: '0 no total' })
            ]),
            createElement('div', { className: 'dropdown-filters', attrs: { id: 'notifFilters' } }, [
                createElement('span', { className: 'filter-tag active', dataset: { filter: 'all' }, text: 'Todos' }),
                createElement('span', { className: 'filter-tag', dataset: { filter: 'pix' } }, [
                    createElement('span', { className: 'dot warning' }),
                    ' PIX'
                ]),
                createElement('span', { className: 'filter-tag', dataset: { filter: 'entrega' } }, [
                    createElement('span', { className: 'dot success' }),
                    ' Entrega'
                ])
            ]),
            createElement('div', { className: 'dropdown-list', attrs: { id: 'notifList' } })
        );
    }

    const notifList = document.getElementById('notifList');
    const globalBadge = document.getElementById('globalNavBadge');
    const notifTotalCount = document.getElementById('notifTotalCount');
    const filtersContainer = document.getElementById('notifFilters');

    if (!notifList) return;

    let currentFilter = 'all';

    const renderNotifications = () => {
        const { notifications } = appStore.getState();
        const total = notifications.length;

        if (globalBadge) {
            globalBadge.style.display = total > 0 ? 'flex' : 'none';
            globalBadge.textContent = String(total);
        }

        if (notifTotalCount) {
            notifTotalCount.textContent = `${total} no total`;
        }

        const filtered = currentFilter === 'all'
            ? notifications
            : notifications.filter(item => item.type === currentFilter);

        notifList.replaceChildren();

        if (filtered.length === 0) {
            notifList.appendChild(
                createElement('div', {
                    className: 'empty-notification',
                    text: 'Nenhum alerta no momento.'
                })
            );
            return;
        }

        const fragment = document.createDocumentFragment();
        filtered.forEach(notif => {
            const dot = createElement('span', { className: `dot ${notif.statusColor || 'warning'}` });
            const text = createElement('p', { text: notif.text });
            const row = createElement('div', {
                className: 'dropdown-item',
                dataset: { targetUrl: notif.targetUrl || '' }
            }, [dot, text]);
            fragment.appendChild(row);
        });

        notifList.appendChild(fragment);
    };

    renderNotifications();
    appStore.subscribe(renderNotifications);

    bellBtn.addEventListener('click', (event) => {
        event.stopPropagation();
        document.getElementById('profileDropdown')?.classList.remove('active');
        notifDropdown.classList.toggle('active');
    });

    filtersContainer?.addEventListener('click', (event) => {
        const filterBtn = event.target.closest('.filter-tag');
        if (!filterBtn) return;

        event.stopPropagation();
        filtersContainer.querySelectorAll('.filter-tag').forEach(tag => {
            tag.classList.toggle('active', tag === filterBtn);
        });

        currentFilter = filterBtn.dataset.filter || 'all';
        renderNotifications();
    });

    notifList.addEventListener('click', (event) => {
        const item = event.target.closest('.dropdown-item');
        if (!item) return;

        const targetUrl = item.dataset.targetUrl;
        if (targetUrl) {
            window.location.href = targetUrl;
        }
    });

    document.addEventListener('click', (event) => {
        if (!notifDropdown.contains(event.target) && !bellBtn.contains(event.target)) {
            notifDropdown.classList.remove('active');
        }
    });
}
