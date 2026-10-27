import { initAppShell } from '../components/app-shell.component.js';
import { OrderService } from '../services/order.service.js';
import { ProductService } from '../services/product.service.js';
import { appStore } from '../core/store.js';
import {
    formatCurrency,
    parseLocaleNumber,
    formatWeight,
    createElement,
    openModal,
    closeAllModals
} from '../core/dom.js';

class BalcaoController {
    constructor() {
        this.orderPanel = document.getElementById('orderPanel');
        this.orderItemsList = document.getElementById('orderItemsList');
        this.grandTotalEl = document.getElementById('grandTotal');
        this.saldoTotalEl = document.getElementById('saldoTotal');
        this.weighedCountEl = document.getElementById('weighedCount');
        this.totalWeightItemsEl = document.getElementById('totalWeightItems');
        this.progressPercentEl = document.getElementById('progressPercent');
        this.progressBarEl = document.getElementById('progressBar');
        this.queueSearchInput = document.getElementById('searchQueue');
        this.catalogSearchInput = document.getElementById('searchCatalog');
        this.catalogListEl = document.querySelector('.product-catalog-list');
        this.currentTotal = 0;
    }

    init() {
        initAppShell();
        this.renderCatalogModalItems();
        this.bindEvents();
        this.recalculateOrder();
    }

    renderCatalogModalItems() {
        if (!this.catalogListEl) return;

        const products = ProductService.getAll();
        this.catalogListEl.replaceChildren(
            ...products.map(prod => {
                const isWeight = prod.unidade === 'kg' || prod.unidade === 'g';
                const unitSuffix = isWeight ? `/${prod.unidade}` : '';
                const imgBox = createElement('div', { className: 'catalog-img bg-gray-light' }, [
                    createElement('i', { className: 'ph ph-package text-gray' })
                ]);

                const infoBox = createElement('div', { className: 'catalog-info' }, [
                    createElement('strong', { text: prod.nome }),
                    createElement('span', {
                        text: `${prod.setor} · ${formatCurrency(prod.preco)}${unitSuffix}`
                    })
                ]);

                const addBtn = createElement('button', {
                    className: 'btn-icon text-red add-to-order',
                    dataset: {
                        name: prod.nome,
                        type: isWeight ? 'weight' : 'unit',
                        price: String(prod.preco)
                    },
                    attrs: { type: 'button', 'aria-label': `Adicionar ${prod.nome}` }
                }, [createElement('i', { className: 'ph ph-plus' })]);

                return createElement('div', { className: 'catalog-item' }, [imgBox, infoBox, addBtn]);
            })
        );
    }

    bindEvents() {
        document.body.addEventListener('click', (event) => {
            const btnAddWeight = event.target.closest('.btn-weight-add');
            if (btnAddWeight) {
                this.handleWeightIncrement(btnAddWeight);
                return;
            }

            const btnClearWeight = event.target.closest('.btn-weight-clear');
            if (btnClearWeight) {
                this.handleWeightReset(btnClearWeight);
                return;
            }

            if (event.target.closest('#btnAddProduct')) {
                openModal('modalAddProduct');
                return;
            }

            if (event.target.closest('#btnReturnProd')) {
                openModal('modalReturn');
                return;
            }

            if (event.target.closest('#btnCobrar')) {
                openModal('modalCharge');
                return;
            }

            const btnAddToOrder = event.target.closest('.add-to-order');
            if (btnAddToOrder) {
                this.handleAddCatalogItem(btnAddToOrder);
                return;
            }

            const btnDeleteAvulso = event.target.closest('.btn-delete-avulso');
            if (btnDeleteAvulso) {
                btnDeleteAvulso.closest('.balcao-item-card')?.remove();
                this.recalculateOrder();
                return;
            }

            if (event.target.closest('#btnSendReturn')) {
                this.handleReturnToProduction();
                return;
            }

            if (event.target.closest('#btnConfirmCharge')) {
                this.handleConfirmCharge();
            }
        });

        this.orderItemsList?.addEventListener('input', (event) => {
            if (event.target.classList.contains('input-weight')) {
                this.recalculateOrder();
            }
        });

        this.orderItemsList?.addEventListener('blur', (event) => {
            if (event.target.classList.contains('input-weight')) {
                const parsed = parseLocaleNumber(event.target.value);
                event.target.value = formatWeight(parsed);
                this.recalculateOrder();
            }
        }, true);

        this.queueSearchInput?.addEventListener('input', (event) => {
            const query = event.target.value.trim().toLowerCase();
            document.querySelectorAll('.queue-card').forEach(card => {
                const matches = !query || card.textContent.toLowerCase().includes(query);
                card.classList.toggle('is-hidden', !matches);
            });
        });

        this.catalogSearchInput?.addEventListener('input', (event) => {
            const query = event.target.value.trim().toLowerCase();
            document.querySelectorAll('.catalog-item').forEach(item => {
                const matches = !query || item.textContent.toLowerCase().includes(query);
                item.classList.toggle('is-hidden', !matches);
            });
        });
    }

    handleWeightIncrement(button) {
        const card = button.closest('.balcao-item-card');
        const input = card?.querySelector('.input-weight');
        if (!input) return;

        const currentWeight = parseLocaleNumber(input.value);
        const increment = Number.parseFloat(button.dataset.add) || 0;
        input.value = formatWeight(currentWeight + increment);

        this.recalculateOrder();
    }

    handleWeightReset(button) {
        const card = button.closest('.balcao-item-card');
        const input = card?.querySelector('.input-weight');
        if (!input) return;

        input.value = formatWeight(0);
        this.recalculateOrder();
    }

    handleAddCatalogItem(button) {
        if (!this.orderItemsList) return;

        const name = button.dataset.name || 'Produto';
        const type = button.dataset.type || 'unit';
        const price = Number.parseFloat(button.dataset.price) || 0;

        const cardElement = type === 'weight'
            ? this.buildWeightItemCard(name, price)
            : this.buildUnitItemCard(name, price);

        this.orderItemsList.appendChild(cardElement);
        closeAllModals();
        this.recalculateOrder();
    }

    buildWeightItemCard(name, price) {
        const titleStrong = createElement('strong', { text: `${name} ` }, [
            createElement('span', { className: 'badge-avulso', text: 'Avulso' })
        ]);
        const deleteBtn = createElement('button', {
            className: 'btn-icon text-red btn-delete-avulso',
            attrs: { type: 'button', 'aria-label': 'Remover item avulso' }
        }, [createElement('i', { className: 'ph ph-trash' })]);

        const header = createElement('div', { className: 'item-card-header' }, [titleStrong, deleteBtn]);

        const weightInput = createElement('input', {
            className: 'input-weight',
            attrs: { type: 'text', value: '0,000' }
        });
        const priceLabel = createElement('span', { text: 'kg = ' }, [
            createElement('strong', { className: 'item-total-price', text: formatCurrency(0) })
        ]);
        const inputGroup = createElement('div', { className: 'weight-input-group' }, [weightInput, priceLabel]);

        const actions = createElement('div', { className: 'weight-actions' }, [
            createElement('button', { className: 'btn-weight-add', dataset: { add: '0.100' }, text: '+100g' }),
            createElement('button', { className: 'btn-weight-add', dataset: { add: '0.500' }, text: '+500g' }),
            createElement('button', { className: 'btn-weight-add', dataset: { add: '1.000' }, text: '+1kg' }),
            createElement('button', { className: 'btn-weight-clear', text: 'Zerar' })
        ]);

        const body = createElement('div', { className: 'item-card-body' }, [inputGroup, actions]);

        return createElement('div', {
            className: 'balcao-item-card avulso pending-weight',
            dataset: { type: 'weight', price: String(price) }
        }, [header, body]);
    }

    buildUnitItemCard(name, price) {
        const titleStrong = createElement('strong', { text: `${name} ` }, [
            createElement('span', { className: 'badge-avulso', text: 'Avulso' })
        ]);

        const deleteBtn = createElement('button', {
            className: 'btn-icon text-red btn-delete-avulso',
            attrs: { type: 'button', 'aria-label': 'Remover item avulso' }
        }, [createElement('i', { className: 'ph ph-trash' })]);

        const rightBox = createElement('div', { className: 'item-fixed-price' }, [
            createElement('span', { className: 'text-muted', text: '1x' }),
            createElement('strong', { text: formatCurrency(price) }),
            deleteBtn
        ]);

        const header = createElement('div', { className: 'item-card-header no-border' }, [titleStrong, rightBox]);

        return createElement('div', {
            className: 'balcao-item-card avulso fixed-item',
            dataset: { type: 'unit', total: String(price) }
        }, [header]);
    }

    recalculateOrder() {
        let total = 0;
        let totalWeightCards = 0;
        let weighedCards = 0;

        const weightCards = document.querySelectorAll('.balcao-item-card[data-type="weight"]');
        weightCards.forEach(card => {
            totalWeightCards += 1;
            const pricePerKg = Number.parseFloat(card.dataset.price) || 0;
            const inputEl = card.querySelector('.input-weight');
            const weight = parseLocaleNumber(inputEl?.value);
            const itemTotal = pricePerKg * weight;

            const priceDisplay = card.querySelector('.item-total-price');
            if (priceDisplay) {
                priceDisplay.textContent = formatCurrency(itemTotal);
            }

            if (weight > 0) {
                weighedCards += 1;
                card.classList.remove('pending-weight');
            } else {
                card.classList.add('pending-weight');
            }

            total += itemTotal;
        });

        const unitCards = document.querySelectorAll('.balcao-item-card[data-type="unit"]');
        unitCards.forEach(card => {
            total += Number.parseFloat(card.dataset.total) || 0;
        });

        this.currentTotal = total;
        const totalItemsCount = weightCards.length + unitCards.length;

        this.updateWeighingProgress(weighedCards, totalWeightCards);
        this.updateTotalsDisplay(total, totalItemsCount);
    }

    updateWeighingProgress(weighedCount, totalWeightCount) {
        const percentage = totalWeightCount === 0
            ? 100
            : Math.round((weighedCount / totalWeightCount) * 100);

        if (this.weighedCountEl) {
            this.weighedCountEl.textContent = String(weighedCount);
        }
        if (this.totalWeightItemsEl) {
            this.totalWeightItemsEl.textContent = String(totalWeightCount);
        }
        if (this.progressPercentEl) {
            this.progressPercentEl.textContent = `${percentage}%`;
        }
        if (this.progressBarEl) {
            this.progressBarEl.style.width = `${percentage}%`;
        }
    }

    updateTotalsDisplay(total, itemCount) {
        const formatted = formatCurrency(total);

        if (this.grandTotalEl) this.grandTotalEl.textContent = formatted;
        if (this.saldoTotalEl) this.saldoTotalEl.textContent = formatted;

        const queueCardSummary = document.querySelector('.queue-card.active .queue-items');
        if (queueCardSummary) {
            queueCardSummary.textContent = `${itemCount} itens · ${formatted}`;
        }

        const confirmTotal = document.getElementById('confirmTotal');
        const confirmSaldo = document.getElementById('confirmSaldo');
        const confirmWarnVal = document.getElementById('confirmWarnVal');
        const confirmItems = document.getElementById('confirmItems');

        if (confirmTotal) confirmTotal.textContent = formatted;
        if (confirmSaldo) confirmSaldo.textContent = formatted;
        if (confirmWarnVal) confirmWarnVal.textContent = formatted;
        if (confirmItems) confirmItems.textContent = `${itemCount} itens`;
    }

    async handleReturnToProduction() {
        const reasonInput = document.getElementById('returnReason');
        const selectedSector = document.querySelector('input[name="sector_return"]:checked')?.value || 'padaria';
        const reason = reasonInput?.value.trim() || '';

        if (!reason) {
            reasonInput?.focus();
            return;
        }

        await OrderService.returnOrderToProduction('1040', selectedSector, reason);
        if (reasonInput) reasonInput.value = '';
        closeAllModals();
    }

    async handleConfirmCharge() {
        await OrderService.confirmOrderCharge('1040', this.currentTotal);

        document.querySelector('.queue-card.active')?.remove();
        const queueCountBadge = document.querySelector('.queue-count');
        if (queueCountBadge) {
            queueCountBadge.textContent = '0';
        }

        if (this.orderPanel) {
            this.orderPanel.replaceChildren(
                createElement('div', { className: 'order-empty-state' }, [
                    createElement('i', { className: 'ph ph-check-circle' }),
                    createElement('strong', { text: 'Pedido PED-1040 liberado com sucesso!' }),
                    createElement('p', { text: 'Nenhum outro pedido aguardando retirada na fila de montagem.' })
                ])
            );
        }

        appStore.removeNotificationByType('entrega');
        closeAllModals();
    }
}

document.addEventListener('DOMContentLoaded', () => {
    new BalcaoController().init();
});
