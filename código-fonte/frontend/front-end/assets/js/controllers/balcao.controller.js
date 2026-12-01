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

function parseDeliveryTimestamp(dataEntrega, horaEntrega) {
    const parts = String(dataEntrega || '').trim().split('/');
    if (parts.length !== 3) return Number.MAX_SAFE_INTEGER;
    const day = Number.parseInt(parts[0], 10);
    const month = Number.parseInt(parts[1], 10) - 1;
    const year = Number.parseInt(parts[2], 10);

    const timeParts = String(horaEntrega || '00:00').trim().split(':');
    const hour = Number.parseInt(timeParts[0], 10) || 0;
    const min = Number.parseInt(timeParts[1], 10) || 0;

    const ms = new Date(year, month, day, hour, min, 0, 0).getTime();
    return Number.isFinite(ms) ? ms : Number.MAX_SAFE_INTEGER;
}

class BalcaoController {
    constructor() {
        this.queue = [];
        this.activeOrder = null;
        this.productsCatalog = [];
        this.currentTotal = 0;

        this.queueListEl = document.getElementById('queueList') || document.querySelector('.queue-list');
        this.queueCountEl = document.querySelector('.queue-count');
        this.orderPanel = document.getElementById('orderPanel');
        this.orderPanelContent = document.getElementById('orderPanelContent');
        this.orderEmptyState = document.getElementById('orderEmptyState');
        this.orderEmptyTitle = document.getElementById('orderEmptyTitle');
        this.orderEmptyDesc = document.getElementById('orderEmptyDesc');

        this.orderHeaderTitle = document.getElementById('orderHeaderTitle');
        this.orderHeaderSub = document.getElementById('orderHeaderSub');
        this.orderItemsList = document.getElementById('orderItemsList');
        this.grandTotalEl = document.getElementById('grandTotal');
        this.sinalPagoEl = document.getElementById('sinalPagoVal');
        this.saldoTotalEl = document.getElementById('saldoTotal');
        this.weighedCountEl = document.getElementById('weighedCount');
        this.totalWeightItemsEl = document.getElementById('totalWeightItems');
        this.progressPercentEl = document.getElementById('progressPercent');
        this.progressBarEl = document.getElementById('progressBar');

        this.queueSearchInput = document.getElementById('searchQueue');
        this.catalogSearchInput = document.getElementById('searchCatalog');
        this.catalogListEl = document.querySelector('.product-catalog-list');

        this.returnReasonInput = document.getElementById('returnReason');
        this.btnSendReturn = document.getElementById('btnSendReturn');
        this.btnConfirmCharge = document.getElementById('btnConfirmCharge');
    }

    async init() {
        initAppShell();
        this.bindEvents();
        this.productsCatalog = await ProductService.fetchAll();
        this.renderCatalogModalItems();
        await this.loadQueueFromApi();
    }

    async loadQueueFromApi(emptyNotice = null) {
        try {
            const lista = await OrderService.getBalcaoOrders();
            const rawList = Array.isArray(lista) ? lista : [];
            // Garante ordenação cronológica pela data/hora de entrega (prioridade no topo)
            this.queue = [...rawList].sort((a, b) => {
                const diff = parseDeliveryTimestamp(a.dataEntrega, a.horaEntrega)
                    - parseDeliveryTimestamp(b.dataEntrega, b.horaEntrega);
                return diff !== 0 ? diff : (Number(a.id) - Number(b.id));
            });

            this.renderQueue(emptyNotice);
        } catch (err) {
            this.queue = [];
            if (this.queueListEl) {
                this.queueListEl.replaceChildren(
                    createElement('div', {
                        className: 'queue-empty-msg',
                        text: err?.message || 'Erro ao carregar fila do balcão.'
                    })
                );
            }
            this.showEmptyOrderState(
                'Erro de conexão',
                'Não foi possível carregar os pedidos do balcão.'
            );
        }
    }

    renderQueue(emptyNotice = null) {
        if (this.queueCountEl) {
            this.queueCountEl.textContent = String(this.queue.length);
        }

        if (!this.queueListEl) return;

        if (this.queue.length === 0) {
            this.activeOrder = null;
            this.queueListEl.replaceChildren(
                createElement('div', {
                    className: 'queue-empty-msg',
                    text: 'Nenhum pedido na fila de montagem.'
                })
            );
            this.showEmptyOrderState(
                emptyNotice?.title || 'Nenhum pedido aguardando montagem',
                emptyNotice?.desc || 'Quando a produção concluir um pedido, ele aparecerá automaticamente aqui.'
            );
            return;
        }

        const preferredId = this.activeOrder?.id;
        const selected = this.queue.find(p => String(p.id) === String(preferredId)) || this.queue[0];

        this.queueListEl.replaceChildren(
            ...this.queue.map(pedido =>
                this.buildQueueCard(pedido, String(pedido.id) === String(selected.id))
            )
        );

        if (this.queueSearchInput?.value) {
            this.filterQueue(this.queueSearchInput.value);
        }

        this.openPedidoPanel(selected);
    }

    showEmptyOrderState(title, desc) {
        this.orderPanelContent?.classList.add('is-hidden');
        this.orderEmptyState?.classList.remove('is-hidden');
        if (this.orderEmptyTitle) this.orderEmptyTitle.textContent = title;
        if (this.orderEmptyDesc) this.orderEmptyDesc.textContent = desc;
    }

    showActiveOrderPanel() {
        this.orderEmptyState?.classList.add('is-hidden');
        this.orderPanelContent?.classList.remove('is-hidden');
    }

    buildQueueCard(pedido, isActive) {
        const shortDate = pedido.dataEntrega ? pedido.dataEntrega.slice(0, 5) : '';
        const timeBadgeText = shortDate ? `${shortDate} · ${pedido.horaEntrega || ''}` : (pedido.horaEntrega || '');
        const itemCount = pedido.itens?.length || 0;

        return createElement('div', {
            className: `queue-card${isActive ? ' active' : ''}`,
            dataset: { ped: String(pedido.id) }
        }, [
            createElement('div', { className: 'queue-card-top' }, [
                createElement('strong', { text: pedido.codigo }),
                createElement('span', {
                    className: 'badge-time bg-red',
                    text: timeBadgeText
                })
            ]),
            createElement('span', { className: 'queue-client', text: pedido.cliente }),
            createElement('small', {
                className: 'queue-items',
                text: `${itemCount} ${itemCount === 1 ? 'item' : 'itens'} · ${formatCurrency(pedido.total || 0)}`
            })
        ]);
    }

    openPedidoPanel(pedido) {
        if (!pedido || !this.orderPanel) return;
        this.activeOrder = pedido;
        this.showActiveOrderPanel();

        if (this.orderHeaderTitle) {
            this.orderHeaderTitle.textContent = `${pedido.codigo} · ${pedido.cliente}`;
        }
        if (this.orderHeaderSub) {
            this.orderHeaderSub.replaceChildren(
                document.createTextNode(`Entrega ${pedido.dataEntrega || ''} às ${pedido.horaEntrega || ''} · `),
                createElement('span', { className: 'text-gray', text: pedido.tipo || 'Pedido' })
            );
        }

        const chargeOrderTitle = document.getElementById('chargeOrderTitle');
        if (chargeOrderTitle) {
            chargeOrderTitle.replaceChildren(
                document.createTextNode('Pedido '),
                createElement('strong', { text: pedido.codigo }),
                document.createTextNode(` · ${pedido.cliente}`)
            );
        }

        if (this.orderItemsList) {
            const itens = Array.isArray(pedido.itens) ? pedido.itens : [];
            this.orderItemsList.replaceChildren(
                ...itens.map(item => {
                    const isWeight = String(item.tipo || '').toLowerCase() === 'weight';
                    return isWeight
                        ? this.buildWeightItemCard(item.nome, item.preco, item.peso ?? 0, false)
                        : this.buildUnitItemCard(item.nome, item.preco, item.quantidade || 1, false);
                })
            );
        }

        this.recalculateOrder();
    }

    renderCatalogModalItems() {
        if (!this.catalogListEl) return;

        const products = this.productsCatalog.length > 0 ? this.productsCatalog : ProductService.getAll();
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
        this.queueListEl?.addEventListener('click', (event) => {
            const card = event.target.closest('.queue-card');
            if (!card) return;

            document.querySelectorAll('.queue-card').forEach(c => c.classList.remove('active'));
            card.classList.add('active');

            const ped = this.queue.find(p => String(p.id) === String(card.dataset.ped));
            if (ped) this.openPedidoPanel(ped);
        });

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
                if (!this.activeOrder) return;
                if (this.catalogSearchInput) this.catalogSearchInput.value = '';
                document.querySelectorAll('.catalog-item').forEach(i => i.classList.remove('is-hidden'));
                openModal('modalAddProduct');
                return;
            }

            if (event.target.closest('#btnReturnProd')) {
                if (!this.activeOrder) return;
                this.openReturnModal();
                return;
            }

            if (event.target.closest('#btnCobrar')) {
                if (!this.activeOrder) return;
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

        this.returnReasonInput?.addEventListener('input', () => {
            this.syncReturnSubmitState();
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
            this.filterQueue(event.target.value);
        });

        this.catalogSearchInput?.addEventListener('input', (event) => {
            const query = event.target.value.trim().toLowerCase();
            document.querySelectorAll('.catalog-item').forEach(item => {
                const matches = !query || item.textContent.toLowerCase().includes(query);
                item.classList.toggle('is-hidden', !matches);
            });
        });
    }

    filterQueue(rawQuery) {
        const query = String(rawQuery || '').trim().toLowerCase();
        document.querySelectorAll('.queue-card').forEach(card => {
            const matches = !query || card.textContent.toLowerCase().includes(query);
            card.classList.toggle('is-hidden', !matches);
        });
    }

    openReturnModal() {
        const defaultSector = document.querySelector('input[name="sector_return"][value="padaria"]');
        if (defaultSector) defaultSector.checked = true;

        if (this.returnReasonInput) {
            this.returnReasonInput.value = '';
            this.returnReasonInput.classList.remove('is-invalid');
        }
        this.syncReturnSubmitState();
        openModal('modalReturn');
    }

    syncReturnSubmitState() {
        if (!this.btnSendReturn || !this.returnReasonInput) return;
        const hasText = this.returnReasonInput.value.trim().length > 0;
        this.btnSendReturn.disabled = !hasText;
        this.btnSendReturn.classList.toggle('btn-soft', !hasText);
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
            ? this.buildWeightItemCard(name, price, 0, true)
            : this.buildUnitItemCard(name, price, 1, true);

        this.orderItemsList.appendChild(cardElement);
        closeAllModals();
        this.recalculateOrder();
    }

    buildWeightItemCard(name, price, initialWeight = 0, isAvulso = false) {
        const titleChildren = isAvulso
            ? [createElement('span', { className: 'badge-avulso', text: 'Avulso' })]
            : [];
        const titleStrong = createElement('strong', { text: isAvulso ? `${name} ` : name }, titleChildren);

        const headerChildren = [titleStrong];
        if (isAvulso) {
            headerChildren.push(
                createElement('button', {
                    className: 'btn-icon text-red btn-delete-avulso',
                    attrs: { type: 'button', 'aria-label': 'Remover item avulso' }
                }, [createElement('i', { className: 'ph ph-trash' })])
            );
        } else {
            headerChildren.push(
                createElement('span', {
                    className: 'text-muted',
                    attrs: { style: 'font-size:0.85rem;' },
                    text: `${formatCurrency(price)}/kg`
                })
            );
        }

        const header = createElement('div', { className: 'item-card-header' }, headerChildren);

        const weightNum = Number(initialWeight) || 0;
        const weightInput = createElement('input', {
            className: 'input-weight',
            attrs: { type: 'text', value: formatWeight(weightNum) }
        });
        const priceLabel = createElement('span', { text: 'kg = ' }, [
            createElement('strong', {
                className: 'item-total-price',
                text: formatCurrency(price * weightNum)
            })
        ]);
        const inputGroup = createElement('div', { className: 'weight-input-group' }, [weightInput, priceLabel]);

        const actions = createElement('div', { className: 'weight-actions' }, [
            createElement('button', { className: 'btn-weight-add', dataset: { add: '0.100' }, attrs: { type: 'button' }, text: '+100g' }),
            createElement('button', { className: 'btn-weight-add', dataset: { add: '0.500' }, attrs: { type: 'button' }, text: '+500g' }),
            createElement('button', { className: 'btn-weight-add', dataset: { add: '1.000' }, attrs: { type: 'button' }, text: '+1kg' }),
            createElement('button', { className: 'btn-weight-clear', attrs: { type: 'button' }, text: 'Zerar' })
        ]);

        const body = createElement('div', { className: 'item-card-body' }, [inputGroup, actions]);

        return createElement('div', {
            className: `balcao-item-card${isAvulso ? ' avulso' : ''}${weightNum <= 0 ? ' pending-weight' : ''}`,
            dataset: {
                type: 'weight',
                name,
                price: String(price)
            }
        }, [header, body]);
    }

    buildUnitItemCard(name, price, quantity = 1, isAvulso = false) {
        const qty = Math.max(1, Number.parseInt(quantity, 10) || 1);
        const unitPrice = Number(price) || 0;
        const lineTotal = unitPrice * qty;

        const titleChildren = isAvulso
            ? [createElement('span', { className: 'badge-avulso', text: 'Avulso' })]
            : [];
        const titleStrong = createElement('strong', { text: isAvulso ? `${name} ` : name }, titleChildren);

        const rightChildren = [
            createElement('span', { className: 'text-muted', text: `${qty}x` }),
            createElement('strong', { text: formatCurrency(lineTotal) })
        ];

        if (isAvulso) {
            rightChildren.push(
                createElement('button', {
                    className: 'btn-icon text-red btn-delete-avulso',
                    attrs: { type: 'button', 'aria-label': 'Remover item avulso' }
                }, [createElement('i', { className: 'ph ph-trash' })])
            );
        }

        const rightBox = createElement('div', { className: 'item-fixed-price' }, rightChildren);
        const header = createElement('div', { className: 'item-card-header no-border' }, [titleStrong, rightBox]);

        return createElement('div', {
            className: `balcao-item-card${isAvulso ? ' avulso' : ''} fixed-item`,
            dataset: {
                type: 'unit',
                name,
                price: String(unitPrice),
                quantity: String(qty),
                total: String(lineTotal)
            }
        }, [header]);
    }

    recalculateOrder() {
        let total = 0;
        let totalWeightCards = 0;
        let weighedCards = 0;

        const weightCards = document.querySelectorAll('#orderItemsList .balcao-item-card[data-type="weight"]');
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

        const unitCards = document.querySelectorAll('#orderItemsList .balcao-item-card[data-type="unit"]');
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
        const sinalPago = Number(this.activeOrder?.sinalPago || 0);
        const saldoDevedor = Math.max(0, total - sinalPago);

        const formattedTotal = formatCurrency(total);
        const formattedSinal = formatCurrency(sinalPago);
        const formattedSaldo = formatCurrency(saldoDevedor);

        if (this.grandTotalEl) this.grandTotalEl.textContent = formattedTotal;
        if (this.sinalPagoEl) this.sinalPagoEl.textContent = formattedSinal;
        if (this.saldoTotalEl) this.saldoTotalEl.textContent = formattedSaldo;

        const queueCardSummary = document.querySelector('.queue-card.active .queue-items');
        if (queueCardSummary) {
            queueCardSummary.textContent = `${itemCount} ${itemCount === 1 ? 'item' : 'itens'} · ${formattedTotal}`;
        }

        const confirmTotal = document.getElementById('confirmTotal');
        const confirmSinal = document.getElementById('confirmSinal');
        const confirmSaldo = document.getElementById('confirmSaldo');
        const confirmWarnVal = document.getElementById('confirmWarnVal');
        const confirmItems = document.getElementById('confirmItems');

        if (confirmTotal) confirmTotal.textContent = formattedTotal;
        if (confirmSinal) confirmSinal.textContent = formattedSinal;
        if (confirmSaldo) confirmSaldo.textContent = formattedSaldo;
        if (confirmWarnVal) confirmWarnVal.textContent = formattedSaldo;
        if (confirmItems) confirmItems.textContent = `${itemCount} ${itemCount === 1 ? 'item' : 'itens'}`;
    }

    collectOrderItemsPayload() {
        const items = [];
        document.querySelectorAll('#orderItemsList .balcao-item-card').forEach(card => {
            const tipo = card.dataset.type || 'unit';
            const nome = card.dataset.name || 'Produto';
            const preco = Number.parseFloat(card.dataset.price) || 0;

            if (tipo === 'weight') {
                const peso = parseLocaleNumber(card.querySelector('.input-weight')?.value);
                const total = Math.round(preco * peso * 100) / 100;
                items.push({ nome, tipo: 'weight', preco, peso, quantidade: 1, total });
            } else {
                const quantidade = Math.max(1, Number.parseInt(card.dataset.quantity || '1', 10) || 1);
                const total = Math.round((Number.parseFloat(card.dataset.total) || (preco * quantidade)) * 100) / 100;
                items.push({ nome, tipo: 'unit', preco, peso: null, quantidade, total });
            }
        });
        return items;
    }

    async handleReturnToProduction() {
        if (!this.activeOrder) return;

        const selectedSector = document.querySelector('input[name="sector_return"]:checked')?.value || 'padaria';
        const reason = this.returnReasonInput?.value.trim() || '';

        if (!reason) {
            this.returnReasonInput?.classList.add('is-invalid');
            this.returnReasonInput?.focus();
            this.syncReturnSubmitState();
            return;
        }
        this.returnReasonInput?.classList.remove('is-invalid');

        const orderId = this.activeOrder.id;
        const pedCodigo = this.activeOrder.codigo;

        if (this.btnSendReturn) this.btnSendReturn.disabled = true;
        try {
            await OrderService.returnOrderToProduction(orderId, selectedSector, reason);

            if (this.returnReasonInput) this.returnReasonInput.value = '';
            this.syncReturnSubmitState();
            closeAllModals();

            this.activeOrder = null;
            await this.loadQueueFromApi({
                title: `${pedCodigo} devolvido para produção`,
                desc: `O setor ${selectedSector} recebeu a solicitação de reposição.`
            });
            await appStore.syncNotifications();
        } finally {
            this.syncReturnSubmitState();
        }
    }

    async handleConfirmCharge() {
        if (!this.activeOrder) return;

        const orderId = this.activeOrder.id;
        const pedCodigo = this.activeOrder.codigo;
        const itensPayload = this.collectOrderItemsPayload();

        if (this.btnConfirmCharge) this.btnConfirmCharge.disabled = true;
        try {
            await OrderService.confirmOrderCharge(orderId, this.currentTotal, itensPayload);
            closeAllModals();

            this.activeOrder = null;
            await this.loadQueueFromApi({
                title: `${pedCodigo} liberado com sucesso!`,
                desc: 'Nenhum outro pedido aguardando retirada.'
            });
            await appStore.syncNotifications();
        } finally {
            if (this.btnConfirmCharge) this.btnConfirmCharge.disabled = false;
        }
    }
}

document.addEventListener('DOMContentLoaded', () => {
    new BalcaoController().init();
});
