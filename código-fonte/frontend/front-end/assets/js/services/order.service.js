import { ENDPOINTS } from '../core/config.js';
import { HttpClient } from '../core/http.client.js';

export const PRODUCT_UNITS = Object.freeze({
    'Pão Francês': { unit: 'kg', defaultQty: 10 },
    'Croissant Manteiga': { unit: 'un', defaultQty: 20 },
    'Pão de Queijo': { unit: 'un', defaultQty: 80 }
});

export const OrderService = {
    async getRecurrences() {
        return HttpClient.get(ENDPOINTS.RECORRENCIAS);
    },

    async updateRecurrenceStatus(orderId, actionKey) {
        return HttpClient.post(`${ENDPOINTS.RECORRENCIAS}/${orderId}/${actionKey}`);
    },

    async saveRecurrence(payload) {
        if (payload.id) {
            return HttpClient.put(`${ENDPOINTS.RECORRENCIAS}/${payload.id}`, payload);
        }
        return HttpClient.post(ENDPOINTS.RECORRENCIAS, payload);
    },

    async getProductionOrders() {
        return HttpClient.get(ENDPOINTS.PRODUCAO_PEDIDOS);
    },

    /**
     * Atualiza o status de um setor de produção para qualquer valor válido:
     * 'pendente', 'preparo' ou 'concluido'.
     */
    async updateSectorStatus(orderId, sector, status) {
        return HttpClient.patch(`${ENDPOINTS.PRODUCAO_PEDIDOS}/${orderId}/setores/${sector}`, { status });
    },

    async completeSectorProduction(orderId, sector) {
        return this.updateSectorStatus(orderId, sector, 'concluido');
    },

    async getBalcaoOrders() {
        return HttpClient.get(ENDPOINTS.BALCAO_PEDIDOS);
    },

    async returnOrderToProduction(orderId, sector, reason) {
        return HttpClient.post(`${ENDPOINTS.BALCAO_PEDIDOS}/${orderId}/devolucao`, {
            sector,
            reason
        });
    },

    async confirmOrderCharge(orderId, totalAmount, itens = null) {
        return HttpClient.post(`${ENDPOINTS.BALCAO_PEDIDOS}/${orderId}/liquidar`, {
            totalAmount,
            itens
        });
    },

    async getRelatorio(params = {}) {
        const qs = new URLSearchParams();
        if (params.period) qs.set('period', params.period);
        if (params.start) qs.set('start', params.start);
        if (params.end) qs.set('end', params.end);
        const query = qs.toString();
        return HttpClient.get(query ? `${ENDPOINTS.RELATORIOS}?${query}` : ENDPOINTS.RELATORIOS);
    },

    async getDashboard() {
        return HttpClient.get(ENDPOINTS.DASHBOARD);
    },

    async getNotifications() {
        return HttpClient.get(ENDPOINTS.NOTIFICACOES);
    }
};
