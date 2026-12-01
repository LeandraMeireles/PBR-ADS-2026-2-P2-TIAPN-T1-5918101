import { initAppShell } from '../components/app-shell.component.js';
import { OrderService } from '../services/order.service.js';
import { createElement, formatCurrency, openModal, closeAllModals } from '../core/dom.js';

class RelatoriosController {
    constructor() {
        this.currentActivePeriod = 'all';
        this.currentStart = null;
        this.currentEnd = null;
        this.currentReportData = null;

        this.filterButtons = document.querySelectorAll('.reports-filter-container .btn-filter');
        this.customDateContainer = document.getElementById('customDateContainer');
        this.displayPeriodLabel = document.getElementById('displayPeriodLabel');
        this.historyTableBody = document.getElementById('historyTableBody');
        this.modalFilterContainer = document.getElementById('modalFilterButtons');
        this.dateStartInput = document.getElementById('dateStart');
        this.dateEndInput = document.getElementById('dateEnd');
    }

    async init() {
        initAppShell();
        this.cloneModalFilterButtons();
        this.setDefaultCustomDates();
        this.bindEvents();
        await this.loadAndRenderReport('all');
    }

    setDefaultCustomDates() {
        const hoje = new Date();
        const seteDiasAtras = new Date(hoje);
        seteDiasAtras.setDate(hoje.getDate() - 6);

        const toIso = (d) => {
            const yyyy = d.getFullYear();
            const mm = String(d.getMonth() + 1).padStart(2, '0');
            const dd = String(d.getDate()).padStart(2, '0');
            return `${yyyy}-${mm}-${dd}`;
        };

        if (this.dateStartInput && !this.dateStartInput.value) {
            this.dateStartInput.value = toIso(seteDiasAtras);
        }
        if (this.dateEndInput && !this.dateEndInput.value) {
            this.dateEndInput.value = toIso(hoje);
        }
    }

    cloneModalFilterButtons() {
        if (!this.modalFilterContainer) return;
        this.modalFilterContainer.replaceChildren();
        this.filterButtons.forEach(btn => {
            const clone = btn.cloneNode(true);
            clone.removeAttribute('id');
            this.modalFilterContainer.appendChild(clone);
        });
    }

    async loadAndRenderReport(periodKey, start = null, end = null) {
        try {
            const data = await OrderService.getRelatorio({
                period: periodKey,
                start: periodKey === 'custom' ? start : null,
                end: periodKey === 'custom' ? end : null
            });

            if (data) {
                this.currentReportData = data;
                this.renderReportData(data);
            }
        } catch (err) {
            if (this.historyTableBody) {
                this.historyTableBody.replaceChildren(
                    createElement('tr', {}, [
                        createElement('td', {
                            attrs: { colspan: '5' },
                            className: 'text-muted',
                            text: err?.message || 'Erro ao carregar dados do relatório.'
                        })
                    ])
                );
            }
        }
    }

    renderReportData(data) {
        const setElText = (id, val) => {
            const el = document.getElementById(id);
            if (el) el.textContent = String(val);
        };

        const revenueFormatted = formatCurrency(data.revenue ?? 0);
        const ticketFormatted = formatCurrency(data.ticket ?? 0);
        const ordersCount = Number(data.orders ?? 0);
        const clientsCount = Number(data.clients ?? 0);

        setElText('metricRevenue', revenueFormatted);
        setElText('metricTicket', ticketFormatted);
        setElText('metricOrders', ordersCount);
        setElText('metricClients', clientsCount);

        const bars = data.bars || {};
        const barPadaria = document.getElementById('barPadaria');
        const barConfeitaria = document.getElementById('barConfeitaria');
        const barSalgados = document.getElementById('barSalgados');

        if (barPadaria) {
            barPadaria.style.height = `${Number(bars.padaria ?? 0)}%`;
            barPadaria.title = `Padaria: ${formatCurrency(bars.padariaValor ?? 0)}`;
        }
        if (barConfeitaria) {
            barConfeitaria.style.height = `${Number(bars.confeitaria ?? 0)}%`;
            barConfeitaria.title = `Confeitaria: ${formatCurrency(bars.confeitariaValor ?? 0)}`;
        }
        if (barSalgados) {
            barSalgados.style.height = `${Number(bars.salgados ?? 0)}%`;
            barSalgados.title = `Salgados: ${formatCurrency(bars.salgadosValor ?? 0)}`;
        }

        const d = data.donut || { retirada: 0, producao: 0, concluido: 0 };
        const donutStatus = document.getElementById('donutStatus');
        if (donutStatus) {
            const hasValues = (d.retirada + d.producao + d.concluido) > 0;
            donutStatus.style.background = hasValues
                ? `conic-gradient(#3182CE 0% ${d.retirada}%, #DD6B20 ${d.retirada}% ${d.retirada + d.producao}%, #38A169 ${d.retirada + d.producao}% 100%)`
                : '#E2E8F0';
        }

        const history = Array.isArray(data.history) ? data.history : [];
        if (this.historyTableBody) {
            if (history.length === 0) {
                this.historyTableBody.replaceChildren(
                    createElement('tr', {}, [
                        createElement('td', {
                            attrs: { colspan: '5' },
                            className: 'text-muted',
                            text: 'Nenhum pedido encontrado para o período selecionado.'
                        })
                    ])
                );
            } else {
                this.historyTableBody.replaceChildren(
                    ...history.map(item =>
                        createElement('tr', {}, [
                            createElement('td', {}, [createElement('strong', { text: item.ped })]),
                            createElement('td', { text: item.cli }),
                            createElement('td', { text: item.date }),
                            createElement('td', { className: 'text-muted', text: item.status }),
                            createElement('td', { className: 'text-right' }, [
                                createElement('strong', { text: formatCurrency(item.total ?? 0) })
                            ])
                        ])
                    )
                );
            }
        }

        setElText('historyCount', `${history.length} pedido(s)`);
        setElText('exportOrdersCount', ordersCount);
        setElText('exportTotalRevenue', revenueFormatted);
    }

    async handlePeriodChange(periodVal, btnText) {
        if (!periodVal) return;
        this.currentActivePeriod = periodVal;

        document.querySelectorAll('.btn-filter').forEach(b => b.classList.remove('active'));
        document.querySelectorAll(`.btn-filter[data-period="${periodVal}"]`).forEach(b => b.classList.add('active'));

        const cleanLabel = String(btnText || '').trim();
        if (this.displayPeriodLabel) this.displayPeriodLabel.textContent = cleanLabel;
        const exportPeriodLabel = document.getElementById('exportPeriodLabel');
        if (exportPeriodLabel) exportPeriodLabel.textContent = cleanLabel;

        if (periodVal === 'custom') {
            if (this.customDateContainer) this.customDateContainer.style.display = 'flex';
            const start = this.dateStartInput?.value;
            const end = this.dateEndInput?.value;
            if (start && end) {
                await this.applyCustomDates(start, end);
            }
        } else {
            if (this.customDateContainer) this.customDateContainer.style.display = 'none';
            await this.loadAndRenderReport(periodVal);
        }
    }

    async applyCustomDates(start, end) {
        if (!start || !end) return;
        const [orderedStart, orderedEnd] = start <= end ? [start, end] : [end, start];
        this.currentStart = orderedStart;
        this.currentEnd = orderedEnd;

        const customLabel = `${orderedStart.split('-').reverse().join('/')} a ${orderedEnd.split('-').reverse().join('/')}`;
        if (this.displayPeriodLabel) this.displayPeriodLabel.textContent = customLabel;
        const exportPeriodLabel = document.getElementById('exportPeriodLabel');
        if (exportPeriodLabel) exportPeriodLabel.textContent = customLabel;

        await this.loadAndRenderReport('custom', orderedStart, orderedEnd);
    }

    bindEvents() {
        document.body.addEventListener('click', (event) => {
            const filterBtn = event.target.closest('.btn-filter');
            if (filterBtn) {
                this.handlePeriodChange(filterBtn.getAttribute('data-period'), filterBtn.textContent);
                return;
            }

            if (event.target.id === 'btnApplyCustomDate') {
                const start = this.dateStartInput?.value;
                const end = this.dateEndInput?.value;
                if (start && end) {
                    this.applyCustomDates(start, end);
                }
            }
        });

        document.getElementById('btnOpenExportModal')?.addEventListener('click', () => {
            openModal('modalExport');
        });

        document.getElementById('btnConfirmExport')?.addEventListener('click', () => {
            this.exportCsv();
        });
    }

    exportCsv() {
        const history = this.currentReportData?.history || [];
        const header = 'PEDIDO;CLIENTE;ENTREGA;STATUS;TOTAL';
        const rows = history.map(i =>
            `${i.ped};${i.cli};${i.date};${i.status};${Number(i.total ?? 0).toFixed(2).replace('.', ',')}`
        );

        const csvString = [header, ...rows].join('\r\n');
        const blob = new Blob(['\uFEFF' + csvString], { type: 'text/csv;charset=utf-8;' });
        const url = URL.createObjectURL(blob);

        const link = document.createElement('a');
        link.href = url;
        link.download = `PadariaVitoria_Relatorio_${this.currentActivePeriod}.csv`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(url);
        closeAllModals();
    }
}

document.addEventListener('DOMContentLoaded', () => {
    new RelatoriosController().init();
});
