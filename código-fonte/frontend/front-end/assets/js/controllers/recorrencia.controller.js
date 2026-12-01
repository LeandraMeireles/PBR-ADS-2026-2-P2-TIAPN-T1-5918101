import { initAppShell } from '../components/app-shell.component.js';
import { OrderService, PRODUCT_UNITS } from '../services/order.service.js';
import { ProductService } from '../services/product.service.js';
import { appStore } from '../core/store.js';
import { createElement, formatCurrency, openModal, closeAllModals } from '../core/dom.js';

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
        this.recorrencias = [];
        this.productsCatalog = [];
        this.pendingAction = null;
        this.editingId = null;

        this.listContainer = document.getElementById('recorrenciaList') || document.querySelector('.recorrencia-list');
        this.searchInput = document.getElementById('searchRecorrencia');
        this.btnNewRecorrencia = document.getElementById('btnNewRecorrencia');
        this.confirmBtn = document.getElementById('btnConfirmAction');
        this.editModal = document.getElementById('editModal');
        this.selectedProductsList = this.editModal?.querySelector('.selected-products-list');
        this.tagsContainer = this.editModal?.querySelector('.product-tags-select');
        this.formErrorEl = document.getElementById('recorrenciaFormError');
        this.saveBtn = document.getElementById('btnSaveRecorrencia');
    }

    async init() {
        initAppShell();
        this.bindEvents();
        this.productsCatalog = await ProductService.fetchAll();
        this.syncAvailableProductTags();
        await this.loadRecurrences();
    }

    async loadRecurrences() {
        try {
            const lista = await OrderService.getRecurrences();
            this.recorrencias = Array.isArray(lista) ? lista : [];
            this.renderRecurrences();
        } catch (err) {
            if (this.listContainer) {
                this.listContainer.replaceChildren(
                    createElement('div', {
                        className: 'empty-state-box',
                        text: err?.message || 'Não foi possível carregar as recorrências.'
                    })
                );
            }
        }
    }

    renderRecurrences() {
        if (!this.listContainer) return;

        if (this.recorrencias.length === 0) {
            this.listContainer.replaceChildren(
                createElement('div', {
                    className: 'empty-state-box',
                    text: 'Nenhuma recorrência cadastrada no momento.'
                })
            );
            return;
        }

        const fragment = document.createDocumentFragment();
        this.recorrencias.forEach(rec => {
            fragment.appendChild(this.buildRecurrenceCard(rec));
        });
        this.listContainer.replaceChildren(fragment);

        if (this.searchInput?.value) {
            this.filterList(this.searchInput.value);
        }
    }

    syncAvailableProductTags() {
        if (!this.tagsContainer) return;
        const products = this.productsCatalog.length > 0 ? this.productsCatalog : ProductService.getAll();
        this.tagsContainer.replaceChildren(
            ...products.map(prod =>
                createElement('span', { className: 'tag-select', text: `+ ${prod.nome}` })
            )
        );
    }

    bindEvents() {
        this.listContainer?.addEventListener('click', (event) => {
            const row = event.target.closest('.recorrencia-item');
            if (!row) return;

            const orderId = row.dataset.id;
            const clientName = row.dataset.cliente || 'Cliente';

            if (event.target.closest('.btn-edit')) {
                const rec = this.recorrencias.find(r => String(r.id) === String(orderId)) || null;
                this.openEditModal(rec);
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
                    this.openConfirmModal(entry.action, orderId, clientName);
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

        this.saveBtn?.addEventListener('click', () => {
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

    openConfirmModal(actionKey, id, clientName) {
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
            this.confirmBtn.disabled = false;
        }

        this.pendingAction = { actionKey, id, clientName };
        openModal('confirmModal');
    }

    openEditModal(rec) {
        this.editingId = rec ? rec.id : null;
        this.hideFormError();

        const clientInput = document.getElementById('editClientName');
        const typeSelect = document.getElementById('editClientType');
        const dateInput = document.getElementById('editDeliveryDate');
        const timeInput = document.getElementById('editDeliveryTime');
        const modalHeaderTitle = this.editModal?.querySelector('.modal-header h3');

        if (modalHeaderTitle) {
            modalHeaderTitle.replaceChildren(
                createElement('i', { className: 'ph ph-cube' }),
                rec ? ' Editar recorrência' : ' Nova recorrência'
            );
        }

        if (clientInput) {
            clientInput.value = rec ? (rec.cliente || '') : '';
            clientInput.readOnly = Boolean(rec);
        }

        if (typeSelect) {
            typeSelect.value = rec?.tipoCliente || 'escola';
            typeSelect.disabled = Boolean(rec);
        }

        if (dateInput) {
            dateInput.value = rec ? this.brToIsoDate(rec.dataEntrega) : this.todayIsoDate();
        }

        if (timeInput) {
            timeInput.value = rec?.horaEntrega || '06:30';
        }

        this.resetAndPopulateProducts(rec?.produtos || []);

        const modalBody = this.editModal?.querySelector('.modal-body');
        if (modalBody) modalBody.scrollTop = 0;

        openModal('editModal');
    }

    resetAndPopulateProducts(produtos) {
        this.selectedProductsList?.replaceChildren();
        this.editModal?.querySelectorAll('.tag-select').forEach(pill => {
            pill.classList.remove('active');
        });

        produtos.forEach(entry => {
            const match = String(entry).trim().match(/^(\d+(?:[.,]\d+)?)\s*x\s+(.+)$/i);
            const qty = match ? match[1].replace(',', '.') : '1';
            const name = match ? match[2].trim() : String(entry).trim();
            if (!name) return;

            this.appendSelectedProductRow(name, qty);
            this.syncTagPillState(name, true);
        });
    }

    appendSelectedProductRow(name, customQty = null) {
        if (!this.selectedProductsList) return;

        const catalog = this.productsCatalog.length > 0 ? this.productsCatalog : ProductService.getAll();
        const catalogItem = catalog.find(p => p.nome.toLowerCase() === name.toLowerCase());
        const meta = PRODUCT_UNITS[name] || {
            unit: catalogItem?.unidade || 'un',
            defaultQty: catalogItem?.unidade === 'kg' ? 5 : 10
        };
        const qtyValue = customQty !== null ? String(customQty) : String(meta.defaultQty);

        const newRow = createElement('div', { className: 'selected-item' }, [
            createElement('span', { text: catalogItem?.nome || name }),
            createElement('div', { className: 'qty-control' }, [
                createElement('input', {
                    attrs: { type: 'number', value: qtyValue, min: '1', step: meta.unit === 'kg' ? '0.5' : '1' }
                }),
                createElement('span', { text: meta.unit }),
                createElement('button', {
                    className: 'btn-remove',
                    attrs: { type: 'button', 'aria-label': 'Remover item' }
                }, [createElement('i', { className: 'ph ph-x' })])
            ])
        ]);
        this.selectedProductsList.appendChild(newRow);
    }

    toggleProductTag(tagBtn) {
        const rawLabel = tagBtn.textContent.replace(/^\+\s*/, '').trim();
        const willBeActive = !tagBtn.classList.contains('active');
        tagBtn.classList.toggle('active', willBeActive);

        if (!this.selectedProductsList) return;

        const existingRow = Array.from(this.selectedProductsList.querySelectorAll('.selected-item'))
            .find(row => row.querySelector('span')?.textContent?.trim().toLowerCase() === rawLabel.toLowerCase());

        if (willBeActive && !existingRow) {
            this.appendSelectedProductRow(rawLabel);
        } else if (!willBeActive && existingRow) {
            existingRow.remove();
        }
    }

    syncTagPillState(productName, isActive) {
        const pills = this.editModal?.querySelectorAll('.tag-select') || [];
        pills.forEach(pill => {
            const label = pill.textContent.replace(/^\+\s*/, '').trim();
            if (label.toLowerCase() === productName.toLowerCase()) {
                pill.classList.toggle('active', isActive);
            }
        });
    }

    showFormError(msg) {
        if (!this.formErrorEl) return;
        this.formErrorEl.textContent = msg;
        this.formErrorEl.classList.remove('is-hidden');
    }

    hideFormError() {
        if (!this.formErrorEl) return;
        this.formErrorEl.textContent = '';
        this.formErrorEl.classList.add('is-hidden');
    }

    async handleSaveRecorrencia() {
        this.hideFormError();

        const clientInput = document.getElementById('editClientName');
        const typeSelect = document.getElementById('editClientType');
        const dateInput = document.getElementById('editDeliveryDate');
        const timeInput = document.getElementById('editDeliveryTime');

        const clientName = clientInput?.value.trim() || '';
        const tipoCliente = typeSelect?.value || 'escola';
        const rawDate = dateInput?.value || '';
        const timeValue = timeInput?.value || '06:30';

        if (!clientName) {
            this.showFormError('Informe o nome da empresa ou escola.');
            clientInput?.focus();
            return;
        }
        if (!rawDate) {
            this.showFormError('Informe a data de entrega.');
            dateInput?.focus();
            return;
        }

        const products = Array.from(this.selectedProductsList?.querySelectorAll('.selected-item') || [])
            .map(row => {
                const name = row.querySelector('span')?.textContent?.trim() || 'Produto';
                const qty = Math.max(1, Number.parseFloat(row.querySelector('input')?.value || '1') || 1);
                return `${qty}x ${name}`;
            });

        if (products.length === 0) {
            this.showFormError('Selecione ao menos um produto para a recorrência.');
            return;
        }

        const formattedDate = this.formatDateBr(rawDate);

        if (this.saveBtn) this.saveBtn.disabled = true;
        try {
            await OrderService.saveRecurrence({
                id: this.editingId,
                clientName,
                tipoCliente,
                date: formattedDate,
                time: timeValue,
                products
            });

            this.editingId = null;
            closeAllModals();
            await this.loadRecurrences();
            await appStore.syncNotifications();
        } catch (err) {
            this.showFormError(err?.message || 'Erro ao salvar recorrência.');
        } finally {
            if (this.saveBtn) this.saveBtn.disabled = false;
        }
    }

    todayIsoDate() {
        const d = new Date();
        const yyyy = d.getFullYear();
        const mm = String(d.getMonth() + 1).padStart(2, '0');
        const dd = String(d.getDate()).padStart(2, '0');
        return `${yyyy}-${mm}-${dd}`;
    }

    brToIsoDate(brDate) {
        const parts = String(brDate || '').split('/');
        if (parts.length !== 3) return this.todayIsoDate();
        return `${parts[2]}-${parts[1].padStart(2, '0')}-${parts[0].padStart(2, '0')}`;
    }

    formatDateBr(isoDate) {
        const parts = String(isoDate).split('-');
        if (parts.length !== 3) return '';
        return `${parts[2]}/${parts[1]}/${parts[0]}`;
    }

    buildRecurrenceCard(rec) {
        const status = String(rec.status || 'Ativa');
        const isInactive = status === 'Pausada' || status === 'Cancelada';
        const tipo = (rec.tipoCliente || 'escola').toLowerCase();
        const tipoClass = tipo === 'empresa' ? 'type-empresa' : 'type-escola';

        const titleChildren = [
            createElement('strong', { text: rec.cliente }),
            createElement('span', { className: `badge-type ${tipoClass}`, text: tipo })
        ];

        if (status === 'Cancelada') {
            titleChildren.push(createElement('span', { className: 'badge-status status-red', text: 'Cancelado' }));
        } else if (status === 'Pausada') {
            titleChildren.push(createElement('span', { className: 'badge-status status-yellow', text: 'Pausado' }));
        } else if (status === 'PuladaHoje') {
            titleChildren.push(createElement('span', { className: 'badge-status status-yellow', text: 'Pulado hoje' }));
        }

        const products = Array.isArray(rec.produtos) && rec.produtos.length > 0
            ? rec.produtos
            : ['Sem itens'];

        const actions = isInactive
            ? this.buildInactiveActionButtons()
            : this.buildActiveActionButtons(status === 'PuladaHoje');

        return createElement('div', {
            className: `recorrencia-item${isInactive ? ' inactive' : ''}`,
            dataset: { id: String(rec.id), cliente: rec.cliente }
        }, [
            createElement('div', { className: `item-icon ${isInactive ? 'bg-gray-light' : 'bg-red-light'}` }, [
                createElement('i', { className: `ph ph-buildings ${isInactive ? 'text-gray' : 'text-red'}` })
            ]),
            createElement('div', { className: 'item-details' }, [
                createElement('div', { className: 'item-title' }, titleChildren),
                createElement('p', {
                    className: 'item-meta',
                    text: `PED-${rec.id} · Entrega ${rec.dataEntrega} às ${rec.horaEntrega} · ${formatCurrency(rec.valor)}`
                }),
                createElement('div', { className: 'item-products' },
                    products.map(label => createElement('span', { className: 'tag-product', text: label }))
                )
            ]),
            actions
        ]);
    }

    buildActiveActionButtons(isSkippedToday = false) {
        const buttons = [
            createElement('button', { className: 'btn-outline btn-edit' }, [
                createElement('i', { className: 'ph ph-pencil-simple' }),
                ' Editar'
            ])
        ];

        if (isSkippedToday) {
            buttons.push(
                createElement('button', { className: 'btn-outline btn-reactivate text-green' }, [
                    createElement('i', { className: 'ph ph-arrows-clockwise' }),
                    ' Reativar'
                ])
            );
        } else {
            buttons.push(
                createElement('button', { className: 'btn-outline btn-skip' }, [
                    createElement('i', { className: 'ph ph-calendar-x' }),
                    ' Pular hoje'
                ])
            );
        }

        buttons.push(
            createElement('button', { className: 'btn-outline btn-pause' }, [
                createElement('i', { className: 'ph ph-pause' }),
                ' Pausar'
            ]),
            createElement('button', { className: 'btn-outline btn-cancel text-red' }, [
                createElement('i', { className: 'ph ph-prohibit' }),
                ' Cancelar def.'
            ])
        );

        return createElement('div', { className: 'item-actions' }, buttons);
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
        const { actionKey, id } = this.pendingAction;

        if (this.confirmBtn) this.confirmBtn.disabled = true;
        try {
            await OrderService.updateRecurrenceStatus(id, actionKey);
            this.pendingAction = null;
            closeAllModals();
            await this.loadRecurrences();
            await appStore.syncNotifications();
        } finally {
            if (this.confirmBtn) this.confirmBtn.disabled = false;
        }
    }
}

document.addEventListener('DOMContentLoaded', () => {
    new RecorrenciaController().init();
});
