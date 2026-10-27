import { initAppShell } from '../components/app-shell.component.js';
import { OrderService, PRODUCT_UNITS } from '../services/order.service.js';
import { ProductService } from '../services/product.service.js';
import { createElement, openModal, closeAllModals } from '../core/dom.js';

const MODAL_ACTIONS = Object.freeze({
    skip: {
        title: 'Pular pedido de hoje?',
        getDescription: (cliente) =>
            `A entrega de ${cliente} será cancelada apenas para hoje. Você poderá reativar a qualquer momento.`,
        confirmLabel: 'Pular próxima encomenda',
        buttonClass: 'btn-warning',
        iconClass: 'ph ph-warning-circle text-warning'
    },
    pause: {
        title: 'Pausar produção?',
        getDescription: (cliente) =>
            `Será definido um período de pausa para ${cliente}. A produção pode ser retomada a qualquer momento.`,
        confirmLabel: 'Continuar',
        buttonClass: 'btn-warning',
        iconClass: 'ph ph-warning-circle text-warning'
    },
    cancel: {
        title: 'Cancelar recorrência definitivamente?',
        getDescription: (cliente) =>
            `A recorrência de ${cliente} será encerrada permanentemente. Novos pedidos automáticos não serão gerados.`,
        confirmLabel: 'Cancelar definitivamente',
        buttonClass: 'btn-danger',
        iconClass: 'ph ph-prohibit text-red'
    },
    reactivate: {
        title: 'Reativar recorrência?',
        getDescription: (cliente) =>
            `A recorrência de ${cliente} será reativada e voltará à programação normal de produção.`,
        confirmLabel: 'Reativar',
        buttonClass: 'btn-success',
        iconClass: 'ph ph-check-circle text-success'
    }
});

class RecorrenciaController {
    constructor() {
        this.pendingAction = null;
        this.editingRow = null;
        this.listContainer = document.querySelector('.recorrencia-list');
        this.searchInput = document.getElementById('searchRecorrencia');
        this.btnNewRecorrencia = document.getElementById('btnNewRecorrencia');
        this.confirmBtn = document.getElementById('btnConfirmAction');
        this.editModal = document.getElementById('editModal');
        this.selectedProductsList = this.editModal?.querySelector('.selected-products-list');
    }

    init() {
        initAppShell();
        this.syncAvailableProductTags();
        this.bindEvents();
    }

    syncAvailableProductTags() {
        const tagsContainer = this.editModal?.querySelector('.product-tags-select');
        if (!tagsContainer) return;

        const existingLabels = new Set(
            Array.from(tagsContainer.querySelectorAll('.tag-select')).map(el =>
                el.textContent.replace(/^\+\s*/, '').trim()
            )
        );

        ProductService.getAll().forEach(prod => {
            if (!existingLabels.has(prod.nome)) {
                tagsContainer.appendChild(
                    createElement('span', { className: 'tag-select', text: `+ ${prod.nome}` })
                );
            }
        });
    }

    bindEvents() {
        this.listContainer?.addEventListener('click', (event) => {
            const row = event.target.closest('.recorrencia-item');
            if (!row) return;

            const orderId = row.dataset.id;
            const clientName = row.dataset.cliente || 'Cliente';

            if (event.target.closest('.btn-edit')) {
                this.openEditModal(row);
                return;
            }

            const actionMap = [
                { selector: '.btn-skip', action: 'skip' },
                { selector: '.btn-pause', action: 'pause' },
                { selector: '.btn-cancel', action: 'cancel' },
                { selector: '.btn-reactivate', action: 'reactivate' }
            ];

            for (const entry of actionMap) {
                if (event.target.closest(entry.selector)) {
                    this.openConfirmModal(entry.action, orderId, clientName, row);
                    return;
                }
            }
        });

        this.confirmBtn?.addEventListener('click', () => this.executePendingAction());

        this.searchInput?.addEventListener('input', (event) => {
            this.filterList(event.target.value);
        });

        this.btnNewRecorrencia?.addEventListener('click', () => {
            this.openEditModal(null);
        });

        this.editModal?.addEventListener('click', (event) => {
            const removeBtn = event.target.closest('.btn-remove');
            if (removeBtn) {
                const itemEl = removeBtn.closest('.selected-item');
                const productName = itemEl?.querySelector('span')?.textContent?.trim();
                itemEl?.remove();

                if (productName) {
                    this.syncTagPillState(productName, false);
                }
                return;
            }

            const tagBtn = event.target.closest('.tag-select');
            if (tagBtn) {
                this.toggleProductTag(tagBtn);
            }
        });

        document.getElementById('btnSaveRecorrencia')?.addEventListener('click', () => {
            this.handleSaveRecorrencia();
        });
    }

    filterList(rawQuery) {
        const query = String(rawQuery || '').trim().toLowerCase();
        const items = this.listContainer?.querySelectorAll('.recorrencia-item') || [];

        items.forEach(item => {
            const text = item.textContent.toLowerCase();
            item.classList.toggle('is-hidden', query.length > 0 && !text.includes(query));
        });
    }

    openConfirmModal(actionKey, id, clientName, rowElement) {
        const config = MODAL_ACTIONS[actionKey];
        if (!config) return;

        const titleEl = document.getElementById('confirmTitle');
        const descEl = document.getElementById('confirmDesc');
        const iconContainer = document.getElementById('confirmIcon');

        if (titleEl) titleEl.textContent = config.title;
        if (descEl) descEl.textContent = config.getDescription(clientName);

        if (iconContainer) {
            iconContainer.replaceChildren(createElement('i', { className: config.iconClass }));
        }

        if (this.confirmBtn) {
            this.confirmBtn.className = `btn-confirm ${config.buttonClass}`;
            this.confirmBtn.textContent = config.confirmLabel;
        }

        this.pendingAction = { actionKey, id, clientName, rowElement };
        openModal('confirmModal');
    }

    openEditModal(rowElement) {
        this.editingRow = rowElement;

        const clientInput = document.getElementById('editClientName');
        const typeSelect = document.getElementById('editClientType');
        const modalHeaderTitle = this.editModal?.querySelector('.modal-header h3');

        if (modalHeaderTitle) {
            modalHeaderTitle.replaceChildren(
                createElement('i', { className: 'ph ph-cube' }),
                rowElement ? ' Editar recorrência' : ' Nova recorrência'
            );
        }

        if (clientInput) {
            clientInput.value = rowElement ? (rowElement.dataset.cliente || '') : '';
            clientInput.readOnly = Boolean(rowElement);
        }

        if (typeSelect) {
            typeSelect.disabled = Boolean(rowElement);
        }

        openModal('editModal');
    }

    toggleProductTag(tagBtn) {
        const rawLabel = tagBtn.textContent.replace(/^\+\s*/, '').trim();
        const willBeActive = !tagBtn.classList.contains('active');
        tagBtn.classList.toggle('active', willBeActive);

        if (!this.selectedProductsList) return;

        const existingRow = Array.from(this.selectedProductsList.querySelectorAll('.selected-item'))
            .find(row => row.querySelector('span')?.textContent?.trim() === rawLabel);

        if (willBeActive && !existingRow) {
            const catalogItem = ProductService.getAll().find(p => p.nome === rawLabel);
            const meta = PRODUCT_UNITS[rawLabel] || {
                unit: catalogItem?.unidade || 'un',
                defaultQty: catalogItem?.unidade === 'kg' ? 5 : 10
            };
            const newRow = createElement('div', { className: 'selected-item' }, [
                createElement('span', { text: rawLabel }),
                createElement('div', { className: 'qty-control' }, [
                    createElement('input', {
                        attrs: { type: 'number', value: String(meta.defaultQty), min: '1' }
                    }),
                    createElement('span', { text: meta.unit }),
                    createElement('button', {
                        className: 'btn-remove',
                        attrs: { type: 'button', 'aria-label': 'Remover item' }
                    }, [createElement('i', { className: 'ph ph-x' })])
                ])
            ]);
            this.selectedProductsList.appendChild(newRow);
        } else if (!willBeActive && existingRow) {
            existingRow.remove();
        }
    }

    syncTagPillState(productName, isActive) {
        const pills = this.editModal?.querySelectorAll('.tag-select') || [];
        pills.forEach(pill => {
            const label = pill.textContent.replace(/^\+\s*/, '').trim();
            if (label === productName) {
                pill.classList.toggle('active', isActive);
            }
        });
    }

    async handleSaveRecorrencia() {
        const clientInput = document.getElementById('editClientName');
        const dateInput = document.getElementById('editDeliveryDate');
        const timeInput = document.getElementById('editDeliveryTime');

        const clientName = clientInput?.value.trim() || 'Nova Empresa';
        const timeValue = timeInput?.value || '06:30';
        const formattedDate = this.formatDateBr(dateInput?.value || '2026-10-13');

        const products = Array.from(this.selectedProductsList?.querySelectorAll('.selected-item') || [])
            .map(row => {
                const name = row.querySelector('span')?.textContent?.trim() || 'Produto';
                const qty = row.querySelector('input')?.value || '1';
                return `${qty}x ${name}`;
            });

        await OrderService.saveRecurrence({
            id: this.editingRow?.dataset.id || null,
            clientName,
            date: formattedDate,
            time: timeValue,
            products
        });

        if (this.editingRow) {
            this.updateRecurrenceCardContent(this.editingRow, clientName, formattedDate, timeValue, products);
        } else if (this.listContainer) {
            const newId = String(Math.floor(1050 + Math.random() * 900));
            const newCard = this.buildRecurrenceCard(newId, clientName, formattedDate, timeValue, products);
            this.listContainer.prepend(newCard);
        }

        this.editingRow = null;
        closeAllModals();
    }

    formatDateBr(isoDate) {
        const parts = String(isoDate).split('-');
        if (parts.length !== 3) return '13/10/2026';
        return `${parts[2]}/${parts[1]}/${parts[0]}`;
    }

    updateRecurrenceCardContent(row, clientName, dateBr, time, products) {
        row.dataset.cliente = clientName;
        const strongEl = row.querySelector('.item-title strong');
        if (strongEl) strongEl.textContent = clientName;

        const metaEl = row.querySelector('.item-meta');
        if (metaEl) {
            metaEl.textContent = `PED-${row.dataset.id} · Entrega ${dateBr} às ${time} · R$ 135,00`;
        }

        const productsContainer = row.querySelector('.item-products');
        if (productsContainer && products.length > 0) {
            productsContainer.replaceChildren(
                ...products.map(label => createElement('span', { className: 'tag-product', text: label }))
            );
        }
    }

    buildRecurrenceCard(id, clientName, dateBr, time, products) {
        const productTags = (products.length > 0 ? products : ['10x Pão Francês']).map(label =>
            createElement('span', { className: 'tag-product', text: label })
        );

        const row = createElement('div', {
            className: 'recorrencia-item',
            dataset: { id, cliente: clientName }
        }, [
            createElement('div', { className: 'item-icon bg-red-light' }, [
                createElement('i', { className: 'ph ph-buildings text-red' })
            ]),
            createElement('div', { className: 'item-details' }, [
                createElement('div', { className: 'item-title' }, [
                    createElement('strong', { text: clientName }),
                    createElement('span', { className: 'badge-type type-escola', text: 'escola' })
                ]),
                createElement('p', {
                    className: 'item-meta',
                    text: `PED-${id} · Entrega ${dateBr} às ${time} · R$ 135,00`
                }),
                createElement('div', { className: 'item-products' }, productTags)
            ]),
            this.buildActiveActionButtons()
        ]);

        return row;
    }

    buildActiveActionButtons() {
        return createElement('div', { className: 'item-actions' }, [
            createElement('button', { className: 'btn-outline btn-edit' }, [
                createElement('i', { className: 'ph ph-pencil-simple' }),
                ' Editar'
            ]),
            createElement('button', { className: 'btn-outline btn-skip' }, [
                createElement('i', { className: 'ph ph-calendar-x' }),
                ' Pular hoje'
            ]),
            createElement('button', { className: 'btn-outline btn-pause' }, [
                createElement('i', { className: 'ph ph-pause' }),
                ' Pausar'
            ]),
            createElement('button', { className: 'btn-outline btn-cancel text-red' }, [
                createElement('i', { className: 'ph ph-prohibit' }),
                ' Cancelar def.'
            ])
        ]);
    }

    buildInactiveActionButtons() {
        return createElement('div', { className: 'item-actions' }, [
            createElement('button', { className: 'btn-outline btn-reactivate text-green' }, [
                createElement('i', { className: 'ph ph-arrows-clockwise' }),
                ' Reativar recorrência'
            ])
        ]);
    }

    async executePendingAction() {
        if (!this.pendingAction) return;
        const { actionKey, id, rowElement } = this.pendingAction;

        await OrderService.updateRecurrenceStatus(id, actionKey);

        if (rowElement) {
            this.applyRowStatusTransition(rowElement, actionKey);
        }

        this.pendingAction = null;
        closeAllModals();
    }

    applyRowStatusTransition(row, actionKey) {
        const titleContainer = row.querySelector('.item-title');
        const iconBox = row.querySelector('.item-icon');
        const iconEl = iconBox?.querySelector('i');
        const actionsContainer = row.querySelector('.item-actions');

        titleContainer?.querySelector('.badge-status')?.remove();

        if (actionKey === 'cancel' || actionKey === 'pause') {
            row.classList.add('inactive');
            iconBox?.classList.replace('bg-red-light', 'bg-gray-light');
            iconEl?.classList.replace('text-red', 'text-gray');

            const badgeClass = actionKey === 'cancel' ? 'badge-status status-red' : 'badge-status status-yellow';
            const badgeText = actionKey === 'cancel' ? 'Cancelado' : 'Pausado';
            titleContainer?.appendChild(createElement('span', { className: badgeClass, text: badgeText }));

            actionsContainer?.replaceWith(this.buildInactiveActionButtons());
        } else if (actionKey === 'skip') {
            titleContainer?.appendChild(
                createElement('span', { className: 'badge-status status-yellow', text: 'Pulado hoje' })
            );
        } else if (actionKey === 'reactivate') {
            row.classList.remove('inactive');
            iconBox?.classList.replace('bg-gray-light', 'bg-red-light');
            iconEl?.classList.replace('text-gray', 'text-red');
            actionsContainer?.replaceWith(this.buildActiveActionButtons());
        }
    }
}

document.addEventListener('DOMContentLoaded', () => {
    new RecorrenciaController().init();
});
