import { initAppShell } from '../components/app-shell.component.js';
import { OrderService } from '../services/order.service.js';
import { AuthService, PERFIS } from '../services/auth.service.js';
import { appStore } from '../core/store.js';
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
        this.statusListBody = document.getElementById('statusListBody');
        this.currentSector = 'geral';
        this.orders = [];
    }

    async init() {
        initAppShell();
        this.bindEvents();
        this.applyInitialUserSector();
        await this.loadOrders();
    }

    applyInitialUserSector() {
        const user = AuthService.getCurrentUser();
        const isProducao = user?.perfil === PERFIS.PRODUCAO;

        if (isProducao) {
            if (this.filtersContainer) {
                this.filtersContainer.style.display = 'none';
            }
            const sector = user.sector && SECTOR_TITLES[user.sector] ? user.sector : 'padaria';
            this.currentSector = sector;
        } else {
            this.currentSector = 'geral';
            this.filtersContainer?.querySelectorAll('.btn-filter').forEach(btn => {
                btn.classList.toggle('active', btn.dataset.filter === this.currentSector);
            });
        }

        this.applySectorFilter(this.currentSector);
    }

    async loadOrders() {
        try {
            const lista = await OrderService.getProductionOrders();
            this.orders = Array.isArray(lista) ? lista : [];
            this.renderBoard();
            this.renderStatusList();
            this.applySectorFilter(this.currentSector);
        } catch (err) {
            if (this.statusListBody) {
                this.statusListBody.replaceChildren(
                    createElement('div', {
                        className: 'status-row',
                        text: err?.message || 'Não foi possível carregar os pedidos de produção.'
                    })
                );
            }
        }
    }

    renderBoard() {
        this.columns.forEach(col => {
            col.querySelector('.kanban-cards-container')?.replaceChildren();
        });

        this.orders.forEach(pedido => {
            const dayKey = pedido.diaEntrega || 'Seg';
            const col = this.kanbanBoard?.querySelector(`.kanban-col[data-day="${dayKey}"]`)
                || this.columns[0];
            const container = col?.querySelector('.kanban-cards-container');
            if (!container) return;

            (pedido.setores || []).forEach(setorObj => {
                container.appendChild(this.buildKanbanCard(pedido, setorObj));
            });
        });
    }

    buildKanbanCard(pedido, setorObj) {
        const sectorKey = String(setorObj.setor || 'padaria').toLowerCase();
        const status = String(setorObj.status || 'pendente').toLowerCase();
        const isDevolucao = Boolean(setorObj.observacaoDevolucao);

        const cardChildren = [
            createElement('div', { className: 'card-top' }, [
                createElement('span', {
                    className: 'card-id text-red',
                    text: `${pedido.codigo}${pedido.dataEntrega ? ` · ${pedido.dataEntrega.slice(0, 5)}` : ''}`
                }),
                createElement('span', {
                    className: 'badge-type bg-gray-light',
                    text: capitalize(sectorKey)
                })
            ]),
            createElement('h2', { className: 'card-time', text: pedido.horaEntrega || '--:--' }),
            createElement('strong', { className: 'card-client', text: pedido.cliente }),
            createElement('p', { className: 'card-items', text: setorObj.itens || '—' })
        ];

        if (isDevolucao) {
            cardChildren.push(
                createElement('div', { className: 'card-warning' }, [
                    createElement('i', { className: 'ph ph-arrow-u-up-left' }),
                    ' Devolução do balcão'
                ])
            );
        } else if (pedido.atrasado) {
            cardChildren.push(
                createElement('div', { className: 'card-warning' }, [
                    createElement('i', { className: 'ph ph-warning' }),
                    ' Atrasado p/ produção'
                ])
            );
        }

        let actionBtn;
        if (status === 'concluido') {
            actionBtn = createElement('button', {
                className: 'btn-kanban-action btn-green',
                attrs: { type: 'button', disabled: 'true' }
            }, [
                createElement('i', { className: 'ph ph-check-circle' }),
                ' Concluído'
            ]);
        } else if (status === 'preparo') {
            actionBtn = createElement('button', {
                className: 'btn-kanban-action btn-green',
                attrs: { type: 'button' }
            }, [
                createElement('i', { className: 'ph ph-check-circle' }),
                ' Concluído'
            ]);
        } else {
            actionBtn = createElement('button', {
                className: 'btn-kanban-action btn-orange',
                attrs: { type: 'button' }
            }, [
                createElement('i', { className: 'ph ph-chef-hat' }),
                ' Em preparo'
            ]);
        }

        cardChildren.push(actionBtn);

        return createElement('div', {
            className: `kanban-card${status === 'concluido' ? ' active-border' : ''}`,
            dataset: {
                sector: sectorKey,
                ped: String(pedido.pedidoId),
                status
            }
        }, cardChildren);
    }

    renderStatusList() {
        if (!this.statusListBody) return;

        if (this.orders.length === 0) {
            this.statusListBody.replaceChildren(
                createElement('div', { className: 'status-row' }, [
                    createElement('div', { className: 'status-info text-muted', text: 'Nenhum pedido ativo em produção.' })
                ])
            );
            return;
        }

        const rows = this.orders.map(pedido => {
            const badges = (pedido.setores || []).map(setorObj => {
                const sectorKey = String(setorObj.setor || '').toLowerCase();
                const status = String(setorObj.status || 'pendente').toLowerCase();
                const statusText = status === 'concluido' ? 'concluído'
                    : status === 'preparo' ? 'em preparação'
                        : 'pendente';

                return createElement('span', {
                    className: `badge-sector ${status}`,
                    dataset: { sector: sectorKey },
                    text: `${capitalize(sectorKey)}: ${statusText}`
                });
            });

            return createElement('div', {
                className: 'status-row',
                dataset: { ped: String(pedido.pedidoId) }
            }, [
                createElement('div', { className: 'status-info' }, [
                    createElement('strong', { text: pedido.codigo }),
                    ` · ${pedido.cliente}`
                ]),
                createElement('div', { className: 'status-badges' }, badges)
            ]);
        });

        this.statusListBody.replaceChildren(...rows);
    }

    bindEvents() {
        this.filtersContainer?.addEventListener('click', (event) => {
            const btn = event.target.closest('.btn-filter');
            if (!btn) return;

            this.filtersContainer.querySelectorAll('.btn-filter').forEach(filterBtn => {
                filterBtn.classList.toggle('active', filterBtn === btn);
            });

            this.currentSector = btn.dataset.filter || 'geral';
            this.applySectorFilter(this.currentSector);
        });

        this.kanbanBoard?.addEventListener('click', (event) => {
            const actionBtn = event.target.closest('.btn-kanban-action');
            if (!actionBtn || actionBtn.disabled) return;

            const card = actionBtn.closest('.kanban-card');
            if (!card) return;

            this.handleCardAction(card, actionBtn);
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

    /**
     * Fluxo de dois cliques sem botão azul:
     *   1º clique (btn-orange → "Em preparo") → atualiza para "preparo" e vira btn-green "Concluído"
     *   2º clique (btn-green  → "Concluído")  → conclui o setor; se todos os setores concluírem, sai da produção e vai para o balcão
     */
    async handleCardAction(card, button) {
        const orderId = card.dataset.ped;
        const sector = card.dataset.sector;

        button.disabled = true;

        try {
            if (button.classList.contains('btn-orange')) {
                await OrderService.updateSectorStatus(orderId, sector, 'preparo');

                button.classList.replace('btn-orange', 'btn-green');
                button.replaceChildren(
                    createElement('i', { className: 'ph ph-check-circle' }),
                    ' Concluído'
                );
                button.disabled = false;
                card.dataset.status = 'preparo';
                this.updateBottomStatus(orderId, sector, 'preparo');
                return;
            }

            if (button.classList.contains('btn-green')) {
                const updatedOrder = await OrderService.updateSectorStatus(orderId, sector, 'concluido');

                card.classList.add('active-border');
                card.dataset.status = 'concluido';
                this.updateBottomStatus(orderId, sector, 'concluido');

                const allDone = Array.isArray(updatedOrder?.setores)
                    && updatedOrder.setores.every(s => String(s.status).toLowerCase() === 'concluido');

                if (allDone) {
                    this.kanbanBoard?.querySelectorAll(`.kanban-card[data-ped="${orderId}"]`)
                        .forEach(c => c.remove());
                    this.statusListBody?.querySelector(`.status-row[data-ped="${orderId}"]`)?.remove();

                    if (this.statusListBody && this.statusListBody.children.length === 0) {
                        this.statusListBody.replaceChildren(
                            createElement('div', { className: 'status-row' }, [
                                createElement('div', { className: 'status-info text-muted', text: 'Nenhum pedido ativo em produção.' })
                            ])
                        );
                    }

                    this.updateKanbanColumns();
                    await appStore.syncNotifications();
                }
            }
        } catch {
            button.disabled = false;
        }
    }

    updateBottomStatus(orderId, sector, newStatus) {
        const statusRow = document.querySelector(`.status-row[data-ped="${orderId}"]`);
        if (!statusRow) return;

        const badge = statusRow.querySelector(`.badge-sector[data-sector="${sector}"]`);
        if (!badge) return;

        badge.classList.remove('pendente', 'preparo', 'concluido');
        badge.classList.add(newStatus);

        const sectorLabel = capitalize(sector);
        const statusText = newStatus === 'concluido' ? 'concluído'
            : newStatus === 'preparo' ? 'em preparação'
                : 'pendente';
        badge.textContent = `${sectorLabel}: ${statusText}`;
    }
}

document.addEventListener('DOMContentLoaded', () => {
    new ProducaoController().init();
});
