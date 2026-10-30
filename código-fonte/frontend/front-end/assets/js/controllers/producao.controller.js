import { initAppShell } from '../components/app-shell.component.js';
import { OrderService } from '../services/order.service.js';
import { AuthService } from '../services/auth.service.js';
import { capitalize, createElement } from '../core/dom.js';

const SECTOR_TITLES = Object.freeze({
    geral: 'Produção — Todos os setores',
    padaria: 'Produção — Padaria',
    salgados: 'Produção — Salgados',
    confeitaria: 'Produção — Confeitaria'
});

class ProducaoController {
    constructor() {
        this.filtersContainer = document.querySelector('.sector-filters');
        this.kanbanBoard = document.querySelector('.kanban-board');
        this.columns = document.querySelectorAll('.kanban-col');
        this.titleEl = document.getElementById('producaoTitle');
    }

    init() {
        initAppShell();
        this.bindEvents();
        this.applyInitialUserSector();
    }

    applyInitialUserSector() {
        const user = AuthService.getCurrentUser();
        const initialSector = user.sector && SECTOR_TITLES[user.sector] ? user.sector : 'geral';

        this.filtersContainer?.querySelectorAll('.btn-filter').forEach(btn => {
            btn.classList.toggle('active', btn.dataset.filter === initialSector);
        });

        this.applySectorFilter(initialSector);
    }

    bindEvents() {
        this.filtersContainer?.addEventListener('click', (event) => {
            const btn = event.target.closest('.btn-filter');
            if (!btn) return;

            this.filtersContainer.querySelectorAll('.btn-filter').forEach(filterBtn => {
                filterBtn.classList.toggle('active', filterBtn === btn);
            });

            this.applySectorFilter(btn.dataset.filter || 'geral');
        });

        this.kanbanBoard?.addEventListener('click', (event) => {
            const actionBtn = event.target.closest('.btn-kanban-action');
            if (!actionBtn) return;

            const card = actionBtn.closest('.kanban-card');
            if (!card) return;

            this.completeCardProduction(card, actionBtn);
        });
    }

    applySectorFilter(filterValue) {
        if (this.titleEl && SECTOR_TITLES[filterValue]) {
            this.titleEl.textContent = SECTOR_TITLES[filterValue];
        }

        const cards = this.kanbanBoard?.querySelectorAll('.kanban-card') || [];
        cards.forEach(card => {
            const matches = filterValue === 'geral' || card.dataset.sector === filterValue;
            card.classList.toggle('is-hidden', !matches);
        });

        this.updateKanbanColumns();
    }

    updateKanbanColumns() {
        this.columns.forEach(col => {
            const visibleCards = col.querySelectorAll('.kanban-card:not(.is-hidden)');
            const countBadge = col.querySelector('.col-count');
            const emptyState = col.querySelector('.kanban-empty');

            if (countBadge) {
                countBadge.textContent = String(visibleCards.length);
            }

            if (emptyState) {
                emptyState.classList.toggle('is-hidden', visibleCards.length > 0);
            }
        });
    }

    async completeCardProduction(card, button) {
        if (!button.classList.contains('btn-orange')) return;

        const orderId = card.dataset.ped;
        const sector = card.dataset.sector;

        await OrderService.completeSectorProduction(orderId, sector);

        button.classList.replace('btn-orange', 'btn-green');
        button.replaceChildren(
            createElement('i', { className: 'ph ph-check-circle' }),
            ' Pronto'
        );
        card.classList.add('active-border');

        this.updateBottomStatus(orderId, sector, 'concluido');
    }

    updateBottomStatus(orderId, sector, newStatus) {
        const statusRow = document.querySelector(`.status-row[data-ped="${orderId}"]`);
        if (!statusRow) return;

        const badge = statusRow.querySelector(`.badge-sector[data-sector="${sector}"]`);
        if (!badge) return;

        badge.classList.remove('pendente', 'preparo', 'concluido');
        badge.classList.add(newStatus);

        const sectorLabel = capitalize(sector);
        const statusText = newStatus === 'concluido' ? 'concluído' : 'em preparação';
        badge.textContent = `${sectorLabel}: ${statusText}`;
    }
}

document.addEventListener('DOMContentLoaded', () => {
    new ProducaoController().init();
});
