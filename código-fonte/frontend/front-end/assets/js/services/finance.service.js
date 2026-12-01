import { ENDPOINTS } from '../core/config.js';
import { HttpClient } from '../core/http.client.js';

export const FinanceService = {
    async getPendingPix() {
        return HttpClient.get(ENDPOINTS.FINANCEIRO_PIX);
    },

    async processPixDecision(cardId, decision) {
        return HttpClient.post(`${ENDPOINTS.FINANCEIRO_PIX}/${cardId}/${decision}`);
    },

    async getBillingRecords(companyKeys) {
        const keys = Array.isArray(companyKeys) && companyKeys.length > 0
            ? companyKeys
            : ['todas'];
        const query = encodeURIComponent(keys.join(','));
        return HttpClient.get(`${ENDPOINTS.FINANCEIRO_FATURAMENTO}?empresas=${query}`);
    },

    buildCsvBlob(records) {
        const header = ['Empresa / Categoria', 'Data', 'Produto', 'Quantidade', 'Unidade', 'Preco Unitario', 'Total'];
        const rows = records.map(item => {
            const key = String(item.empresaKey ?? item.companyKey ?? '').trim().toLowerCase();
            const rawEmpresa = item.empresa ?? item.companyName ?? '';
            const empresa = key === 'avulso' || rawEmpresa.toLowerCase().includes('avulso')
                ? 'Pedidos Avulsos'
                : rawEmpresa;

            return [
                empresa,
                item.data ?? item.date ?? '',
                item.produto ?? item.product ?? '',
                String(item.quantidade ?? item.qty ?? 0).replace('.', ','),
                item.unidade ?? item.unit ?? '',
                Number(item.precoUnitario ?? item.unitPrice ?? 0).toFixed(2).replace('.', ','),
                Number(item.total ?? 0).toFixed(2).replace('.', ',')
            ];
        });

        const csvString = [header, ...rows].map(line => line.join(';')).join('\r\n');
        return new Blob(['\uFEFF' + csvString], { type: 'text/csv;charset=utf-8;' });
    }
};
