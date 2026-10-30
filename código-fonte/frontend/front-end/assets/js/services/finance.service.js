import { ENDPOINTS } from '../core/config.js';
import { HttpClient } from '../core/http.client.js';

const BILLING_RECORDS = Object.freeze([
    {
        companyKey: 'diamante',
        companyName: 'Empresa Diamante',
        date: '2026-09-28',
        product: 'Quiche de Queijo',
        qty: 24,
        unit: 'un',
        unitPrice: 12.0,
        total: 288.0
    },
    {
        companyKey: 'diamante',
        companyName: 'Empresa Diamante',
        date: '2026-09-30',
        product: 'Bolo de Chocolate',
        qty: 4,
        unit: 'un',
        unitPrice: 48.0,
        total: 192.0
    },
    {
        companyKey: 'proativa',
        companyName: 'Escola Proativa',
        date: '2026-09-29',
        product: 'Pão Francês',
        qty: 10,
        unit: 'kg',
        unitPrice: 14.9,
        total: 149.0
    },
    {
        companyKey: 'proativa',
        companyName: 'Escola Proativa',
        date: '2026-09-30',
        product: 'Pão de Queijo',
        qty: 80,
        unit: 'un',
        unitPrice: 1.5,
        total: 120.0
    }
]);

export const FinanceService = {
    async processPixDecision(cardId, decision) {
        return HttpClient.post(`${ENDPOINTS.FINANCEIRO_PIX}/${cardId}/${decision}`);
    },

    getRecordsByCompanies(companyKeys) {
        const keySet = new Set(companyKeys);
        if (keySet.has('todas')) {
            return [...BILLING_RECORDS];
        }
        return BILLING_RECORDS.filter(record => keySet.has(record.companyKey));
    },

    buildCsvBlob(records) {
        const header = ['Empresa', 'Data', 'Produto', 'Quantidade', 'Unidade', 'Preco Unitario', 'Total'];
        const rows = records.map(item => [
            item.companyName,
            item.date,
            item.product,
            String(item.qty),
            item.unit,
            item.unitPrice.toFixed(2).replace('.', ','),
            item.total.toFixed(2).replace('.', ',')
        ]);

        const csvString = [header, ...rows].map(line => line.join(';')).join('\r\n');
        return new Blob(['\uFEFF' + csvString], { type: 'text/csv;charset=utf-8;' });
    }
};
