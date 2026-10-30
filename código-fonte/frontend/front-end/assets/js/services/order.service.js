import { ENDPOINTS } from '../core/config.js';
import { HttpClient } from '../core/http.client.js';

export const PRODUCT_UNITS = Object.freeze({
    'Pão Francês': { unit: 'kg', defaultQty: 10 },
    'Croissant Manteiga': { unit: 'un', defaultQty: 20 },
    'Pão de Queijo': { unit: 'un', defaultQty: 80 }
});

export const OrderService = {
    async updateRecurrenceStatus(orderId, actionKey) {
        return HttpClient.post(`${ENDPOINTS.RECORRENCIAS}/${orderId}/${actionKey}`);
    },

    async saveRecurrence(payload) {
        if (payload.id) {
            return HttpClient.put(`${ENDPOINTS.RECORRENCIAS}/${payload.id}`, payload);
        }
        return HttpClient.post(ENDPOINTS.RECORRENCIAS, payload);
    },

    async completeSectorProduction(orderId, sector) {
        return HttpClient.patch(`${ENDPOINTS.PRODUCAO_PEDIDOS}/${orderId}/setores/${sector}`, {
            status: 'concluido'
        });
    },

    async returnOrderToProduction(orderId, sector, reason) {
        return HttpClient.post(`${ENDPOINTS.BALCAO_PEDIDOS}/${orderId}/devolucao`, {
            sector,
            reason
        });
    },

    async confirmOrderCharge(orderId, totalAmount) {
        return HttpClient.post(`${ENDPOINTS.BALCAO_PEDIDOS}/${orderId}/liquidar`, {
            totalAmount
        });
    }
};
