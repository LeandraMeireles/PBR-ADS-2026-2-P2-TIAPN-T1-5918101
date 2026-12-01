import { STORAGE_KEYS, ENDPOINTS, API_CONFIG } from '../core/config.js';
import { HttpClient, ApiError } from '../core/http.client.js';

export const DEFAULT_PRODUCTS = Object.freeze([
    { codigo: '79',  nome: 'Pão Francês',        preco: 14.90, unidade: 'kg', setor: 'Padaria',     img: '' },
    { codigo: '105', nome: 'Croissant Manteiga', preco:  6.50, unidade: 'un', setor: 'Padaria',     img: '' },
    { codigo: '112', nome: 'Pão de Queijo',      preco:  1.50, unidade: 'un', setor: 'Padaria',     img: '' },
    { codigo: '204', nome: 'Frios (Presunto)',   preco: 49.90, unidade: 'kg', setor: 'Salgados',    img: '' },
    { codigo: '210', nome: 'Quiche de Queijo',   preco: 12.00, unidade: 'un', setor: 'Salgados',    img: '' },
    { codigo: '302', nome: 'Bolo de Cenoura',    preco: 45.00, unidade: 'kg', setor: 'Confeitaria', img: '' },
    { codigo: '305', nome: 'Bolo de Chocolate',  preco: 48.00, unidade: 'un', setor: 'Confeitaria', img: '' },
    { codigo: '308', nome: 'Bolo de Fubá',       preco: 38.00, unidade: 'un', setor: 'Confeitaria', img: '' },
    { codigo: '315', nome: 'Sonho de Creme',     preco:  7.40, unidade: 'un', setor: 'Confeitaria', img: '' }
]);

function normalizeProduct(raw) {
    return {
        codigo: String(raw?.codigo || '').trim(),
        nome: String(raw?.nome || '').trim(),
        preco: Number.parseFloat(raw?.preco) || 0,
        unidade: String(raw?.unidade || 'un').trim(),
        setor: String(raw?.setor || 'Padaria').trim(),
        img: String(raw?.img || '').trim()
    };
}

export const ProductService = {
    getAll() {
        try {
            const raw = localStorage.getItem(STORAGE_KEYS.PRODUCTS);
            if (!raw) {
                return DEFAULT_PRODUCTS.map(item => ({ ...item }));
            }
            const parsed = JSON.parse(raw);
            if (!Array.isArray(parsed) || parsed.length === 0) {
                return DEFAULT_PRODUCTS.map(item => ({ ...item }));
            }
            return parsed.map(normalizeProduct);
        } catch {
            return DEFAULT_PRODUCTS.map(item => ({ ...item }));
        }
    },

    async fetchAll() {
        if (!API_CONFIG.useLiveApi) {
            return this.getAll();
        }
        try {
            const remote = await HttpClient.get(ENDPOINTS.PRODUTOS);
            if (Array.isArray(remote)) {
                const normalized = remote.map(normalizeProduct);
                this.saveAll(normalized);
                return normalized;
            }
        } catch {
            // Mantém cache local se houver indisponibilidade temporária
        }
        return this.getAll();
    },

    saveAll(products) {
        try {
            localStorage.setItem(STORAGE_KEYS.PRODUCTS, JSON.stringify(products));
        } catch {
            // Ignora erro de quota do Web Storage
        }
    },

    findByCode(codigo) {
        const normalizedCode = String(codigo || '').trim();
        return this.getAll().find(item => item.codigo === normalizedCode) || null;
    },

    async create(productData) {
        const product = normalizeProduct(productData);

        if (API_CONFIG.useLiveApi) {
            try {
                const saved = await HttpClient.post(ENDPOINTS.PRODUTOS, product);
                const normalized = normalizeProduct(saved || product);
                const list = await this.fetchAll();
                return { ok: true, product: normalized, products: list };
            } catch (err) {
                return {
                    ok: false,
                    error: err instanceof ApiError ? err.message : 'Erro ao cadastrar produto na API.'
                };
            }
        }

        const list = this.getAll();
        if (list.some(item => item.codigo.toLowerCase() === product.codigo.toLowerCase())) {
            return { ok: false, error: `Já existe um produto cadastrado com o código ${product.codigo}.` };
        }
        list.push(product);
        this.saveAll(list);
        return { ok: true, product, products: list };
    },

    async update(originalCode, productData) {
        const product = normalizeProduct(productData);

        if (API_CONFIG.useLiveApi) {
            try {
                const saved = await HttpClient.put(`${ENDPOINTS.PRODUTOS}/${encodeURIComponent(originalCode)}`, product);
                const normalized = normalizeProduct(saved || product);
                const list = await this.fetchAll();
                return { ok: true, product: normalized, products: list };
            } catch (err) {
                return {
                    ok: false,
                    error: err instanceof ApiError ? err.message : 'Erro ao atualizar produto na API.'
                };
            }
        }

        const list = this.getAll();
        const index = list.findIndex(item => item.codigo === String(originalCode).trim());
        if (index === -1) {
            return { ok: false, error: 'Produto não encontrado para atualização.' };
        }
        const duplicate = list.some(
            (item, idx) => idx !== index && item.codigo.toLowerCase() === product.codigo.toLowerCase()
        );
        if (duplicate) {
            return { ok: false, error: `Já existe outro produto com o código ${product.codigo}.` };
        }
        list[index] = product;
        this.saveAll(list);
        return { ok: true, product, products: list };
    },

    async remove(codigo) {
        const targetCode = String(codigo || '').trim();

        if (API_CONFIG.useLiveApi) {
            await HttpClient.delete(`${ENDPOINTS.PRODUTOS}/${encodeURIComponent(targetCode)}`);
            const list = await this.fetchAll();
            return { ok: true, products: list };
        }

        const list = this.getAll();
        const filtered = list.filter(item => item.codigo !== targetCode);
        this.saveAll(filtered);
        return { ok: true, products: filtered };
    }
};
