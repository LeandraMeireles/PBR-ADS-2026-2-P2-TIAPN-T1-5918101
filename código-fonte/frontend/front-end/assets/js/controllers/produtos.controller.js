import { initAppShell } from '../components/app-shell.component.js';
import { ProductService } from '../services/product.service.js';
import { formatCurrency, createElement, openModal, closeAllModals } from '../core/dom.js';

const SECTOR_ICONS = Object.freeze({
    Padaria: 'ph-croissant',
    Confeitaria: 'ph-cake',
    Salgados: 'ph-cooking-pot',
    Revenda: 'ph-storefront'
});

class ProdutosController {
    constructor() {
        this.produtos = [];
        this.activeSector = 'todos';
        this.searchQuery = '';
        this.editingCode = null;
        this.pendingDeleteCode = null;

        this.productGrid = document.getElementById('productGrid');
        this.emptyState = document.getElementById('emptyState');
        this.searchInput = document.getElementById('searchInput');
        this.sectorFilters = document.getElementById('sectorFilters');
        this.form = document.getElementById('productForm');
        this.formError = document.getElementById('productFormError');
        this.modalTitle = document.getElementById('productModalTitle');
        this.confirmDeleteDesc = document.getElementById('confirmDeleteDesc');
        this.btnConfirmDelete = document.getElementById('btnConfirmDelete');
    }

    init() {
        initAppShell();
        this.produtos = ProductService.getAll();
        this.bindEvents();
        this.refreshView();
    }

    bindEvents() {
        document.getElementById('btnOpenProductModal')?.addEventListener('click', () => {
            this.openProductModal(null);
        });

        this.form?.addEventListener('submit', (event) => {
            event.preventDefault();
            this.handleSaveProduct();
        });

        this.searchInput?.addEventListener('input', (event) => {
            this.searchQuery = String(event.target.value || '').trim().toLowerCase();
            this.renderFilteredProducts();
        });

        this.sectorFilters?.addEventListener('click', (event) => {
            const filterBtn = event.target.closest('.btn-filter');
            if (!filterBtn) return;

            this.sectorFilters.querySelectorAll('.btn-filter').forEach(btn => {
                btn.classList.toggle('active', btn === filterBtn);
            });

            this.activeSector = filterBtn.dataset.sector || 'todos';
            this.renderFilteredProducts();
        });

        this.productGrid?.addEventListener('click', (event) => {
            const editBtn = event.target.closest('.btn-edit-product');
            if (editBtn) {
                const codigo = editBtn.dataset.codigo;
                const product = ProductService.findByCode(codigo);
                if (product) {
                    this.openProductModal(product);
                }
                return;
            }

            const deleteBtn = event.target.closest('.btn-delete-product');
            if (deleteBtn) {
                const codigo = deleteBtn.dataset.codigo;
                const product = ProductService.findByCode(codigo);
                if (product) {
                    this.openDeleteConfirmModal(product);
                }
            }
        });

        this.btnConfirmDelete?.addEventListener('click', () => {
            this.handleConfirmDelete();
        });
    }

    refreshView() {
        this.produtos = ProductService.getAll();
        this.updateMetrics();
        this.renderFilteredProducts();
    }

    updateMetrics() {
        const total = this.produtos.length;
        const padariaCount = this.produtos.filter(p => p.setor === 'Padaria').length;
        const confeitariaCount = this.produtos.filter(p => p.setor === 'Confeitaria').length;
        const salgadosCount = this.produtos.filter(
            p => p.setor === 'Salgados' || p.setor === 'Revenda'
        ).length;

        const setMetric = (id, value) => {
            const el = document.getElementById(id);
            if (el) el.textContent = String(value);
        };

        setMetric('metricTotalProducts', total);
        setMetric('metricPadariaCount', padariaCount);
        setMetric('metricConfeitariaCount', confeitariaCount);
        setMetric('metricSalgadosCount', salgadosCount);
    }

    getFilteredProducts() {
        return this.produtos.filter(prod => {
            const matchesSector =
                this.activeSector === 'todos' || prod.setor === this.activeSector;

            const matchesQuery =
                !this.searchQuery ||
                prod.nome.toLowerCase().includes(this.searchQuery) ||
                prod.codigo.toLowerCase().includes(this.searchQuery) ||
                prod.setor.toLowerCase().includes(this.searchQuery);

            return matchesSector && matchesQuery;
        });
    }

    renderFilteredProducts() {
        if (!this.productGrid) return;

        const filtered = this.getFilteredProducts();
        this.productGrid.replaceChildren();

        if (filtered.length === 0) {
            this.emptyState?.classList.remove('is-hidden');
            return;
        }

        this.emptyState?.classList.add('is-hidden');

        const fragment = document.createDocumentFragment();
        filtered.forEach(prod => {
            fragment.appendChild(this.buildProductCard(prod));
        });
        this.productGrid.appendChild(fragment);
    }

    buildProductCard(prod) {
        const iconClass = SECTOR_ICONS[prod.setor] || 'ph-package';
        const imageContainer = createElement('div', { className: 'product-image' });

        if (prod.img) {
            const imgEl = createElement('img', {
                attrs: { src: prod.img, alt: prod.nome, loading: 'lazy' }
            });
            imgEl.addEventListener('error', () => {
                imageContainer.replaceChildren(createElement('i', { className: `ph ${iconClass}` }));
            });
            imageContainer.appendChild(imgEl);
        } else {
            imageContainer.appendChild(createElement('i', { className: `ph ${iconClass}` }));
        }

        const header = createElement('div', { className: 'product-header' }, [
            createElement('span', { className: 'product-code', text: `COD-${prod.codigo}` }),
            createElement('span', { className: 'product-sector', text: prod.setor })
        ]);

        const title = createElement('h3', { className: 'product-name', text: prod.nome });

        const priceGroup = createElement('div', { className: 'product-price-group' }, [
            createElement('span', { className: 'product-price', text: formatCurrency(prod.preco) }),
            createElement('span', { className: 'product-unit', text: `/ ${prod.unidade}` })
        ]);

        const actions = createElement('div', { className: 'product-actions' }, [
            createElement('button', {
                className: 'btn-card-action btn-edit-product',
                dataset: { codigo: prod.codigo },
                attrs: { type: 'button', title: 'Editar produto', 'aria-label': `Editar ${prod.nome}` }
            }, [createElement('i', { className: 'ph ph-pencil-simple' })]),
            createElement('button', {
                className: 'btn-card-action btn-delete-product',
                dataset: { codigo: prod.codigo },
                attrs: { type: 'button', title: 'Excluir produto', 'aria-label': `Excluir ${prod.nome}` }
            }, [createElement('i', { className: 'ph ph-trash' })])
        ]);

        const footer = createElement('div', { className: 'product-footer' }, [priceGroup, actions]);
        const info = createElement('div', { className: 'product-info' }, [header, title, footer]);

        return createElement('div', {
            className: 'product-card',
            dataset: { codigo: prod.codigo, setor: prod.setor }
        }, [imageContainer, info]);
    }

    openProductModal(product) {
        this.form?.reset();
        this.hideFormError();

        const codigoInput = document.getElementById('prodCodigo');
        const nomeInput = document.getElementById('prodNome');
        const precoInput = document.getElementById('prodPreco');
        const unidadeSelect = document.getElementById('prodUnidade');
        const setorSelect = document.getElementById('prodSetor');
        const imagemInput = document.getElementById('prodImagem');

        if (product) {
            this.editingCode = product.codigo;
            if (this.modalTitle) {
                this.modalTitle.replaceChildren(
                    createElement('i', { className: 'ph ph-pencil-simple text-red' }),
                    ' Editar produto'
                );
            }
            if (codigoInput) codigoInput.value = product.codigo;
            if (nomeInput) nomeInput.value = product.nome;
            if (precoInput) precoInput.value = String(product.preco);
            if (unidadeSelect) unidadeSelect.value = product.unidade;
            if (setorSelect) setorSelect.value = product.setor;
            if (imagemInput) imagemInput.value = product.img || '';
        } else {
            this.editingCode = null;
            if (this.modalTitle) {
                this.modalTitle.replaceChildren(
                    createElement('i', { className: 'ph ph-package text-red' }),
                    ' Cadastrar novo produto'
                );
            }
        }

        openModal('modalProduto');
    }

    showFormError(message) {
        if (!this.formError) return;
        this.formError.textContent = message;
        this.formError.classList.remove('is-hidden');
    }

    hideFormError() {
        if (!this.formError) return;
        this.formError.textContent = '';
        this.formError.classList.add('is-hidden');
    }

    async handleSaveProduct() {
        const codigo = document.getElementById('prodCodigo')?.value.trim() || '';
        const nome = document.getElementById('prodNome')?.value.trim() || '';
        const precoRaw = document.getElementById('prodPreco')?.value || '';
        const unidade = document.getElementById('prodUnidade')?.value || 'un';
        const setor = document.getElementById('prodSetor')?.value || 'Padaria';
        const img = document.getElementById('prodImagem')?.value.trim() || '';

        const preco = Number.parseFloat(precoRaw);

        if (!codigo || !nome || !Number.isFinite(preco) || preco <= 0) {
            this.showFormError('Preencha o código, nome e um preço de venda válido maior que zero.');
            return;
        }

        const payload = { codigo, nome, preco, unidade, setor, img };
        const result = this.editingCode
            ? await ProductService.update(this.editingCode, payload)
            : await ProductService.create(payload);

        if (!result.ok) {
            this.showFormError(result.error);
            return;
        }

        this.editingCode = null;
        this.refreshView();
        closeAllModals();
    }

    openDeleteConfirmModal(product) {
        this.pendingDeleteCode = product.codigo;
        if (this.confirmDeleteDesc) {
            this.confirmDeleteDesc.textContent =
                `O item "${product.nome}" (COD-${product.codigo}) será removido do catálogo de produtos.`;
        }
        openModal('confirmDeleteModal');
    }

    async handleConfirmDelete() {
        if (!this.pendingDeleteCode) return;

        await ProductService.remove(this.pendingDeleteCode);
        this.pendingDeleteCode = null;
        this.refreshView();
        closeAllModals();
    }
}

document.addEventListener('DOMContentLoaded', () => {
    new ProdutosController().init();
});
