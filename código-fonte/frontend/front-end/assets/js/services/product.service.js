import { STORAGE_KEYS, ENDPOINTS } from '../core/config.js';
import { HttpClient } from '../core/http.client.js';

export const DEFAULT_PRODUCTS = Object.freeze([
    {
        codigo: '79',
        nome: 'Pão Francês',
        preco: 14.90,
        unidade: 'kg',
        setor: 'Padaria',
        img: ''
    },
    {
        codigo: '105',
        nome: 'Croissant Manteiga',
        preco: 6.50,
        unidade: 'un',
        setor: 'Padaria',
        img: ''
    },
    {
        codigo: '112',
        nome: 'Pão de Queijo',
        preco: 1.50,
        unidade: 'un',
        setor: 'Padaria',
        img: ''
    },
    {
        codigo: '204',
        nome: 'Frios (Presunto)',
        preco: 49.90,
        unidade: 'kg',
        setor: 'Salgados',
        img: ''
    },
    {
        codigo: '210',
        nome: 'Quiche de Queijo',
        preco: 12.00,
        unidade: 'un',
        setor: 'Salgados',
        img: ''
    },
    {
        codigo: '302',
        nome: 'Bolo de Cenoura',
        preco: 45.00,
        unidade: 'kg',
        setor: 'Confeitaria',
        img: ''
    },
    {
        codigo: '305',
        nome: 'Bolo de Chocolate',
        preco: 48.00,
        unidade: 'un',
        setor: 'Confeitaria',
        img: ''
    },
    {
        codigo: '308',
        nome: 'Bolo de Fubá',
        preco: 38.00,
        unidade: 'un',
        setor: 'Confeitaria',
        img: ''
    },
    {
        codigo: '315',
        nome: 'Sonho de Creme',
        preco: 7.40,
        unidade: 'un',
        setor: 'Confeitaria',
        img: ''
    }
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
        const list = this.getAll();

        if (list.some(item => item.codigo.toLowerCase() === product.codigo.toLowerCase())) {
            return {
                ok: false,
                error: `Já existe um produto cadastrado com o código ${product.codigo}.`
            };
        }

        await HttpClient.post(ENDPOINTS.PRODUTOS, product);
        list.push(product);
        this.saveAll(list);
        return { ok: true, product, products: list };
    },

    async update(originalCode, productData) {
        const product = normalizeProduct(productData);
        const list = this.getAll();
        const index = list.findIndex(item => item.codigo === String(originalCode).trim());

        if (index === -1) {
            return { ok: false, error: 'Produto não encontrado para atualização.' };
        }

        const duplicate = list.some(
            (item, idx) => idx !== index && item.codigo.toLowerCase() === product.codigo.toLowerCase()
        );
        if (duplicate) {
            return {
                ok: false,
                error: `Já existe outro produto com o código ${product.codigo}.`
            };
        }

        await HttpClient.put(`${ENDPOINTS.PRODUTOS}/${encodeURIComponent(originalCode)}`, product);
        list[index] = product;
        this.saveAll(list);
        return { ok: true, product, products: list };
    },

    async remove(codigo) {
        const targetCode = String(codigo || '').trim();
        const list = this.getAll();
        const filtered = list.filter(item => item.codigo !== targetCode);

        await HttpClient.delete(`${ENDPOINTS.PRODUTOS}/${encodeURIComponent(targetCode)}`);
        this.saveAll(filtered);
        return { ok: true, products: filtered };
    }
};
