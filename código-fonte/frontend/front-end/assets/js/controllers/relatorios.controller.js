import { initAppShell } from '../components/app-shell.component.js';
import { createElement, openModal, closeAllModals } from '../core/dom.js';

// 1. Dados Simulados
const DUMMY_DATA = Object.freeze({
    all: {
        revenue: 'R$ 909,01',
        ticket: 'R$ 151,50',
        orders: 6,
        clients: 3,
        bars: { padaria: '20%', confeitaria: '75%', salgados: '90%' },
        donut: { retirada: 33, producao: 33, concluido: 34 },
        history: [
            { ped: 'PED-1045', cli: 'Escola Proativa', date: '14/10/2026 06:30', status: 'Aguard. retirada', total: 'R$ 30,00' },
            { ped: 'PED-1044', cli: 'Maria Silva (Avulso)', date: '13/10/2026 08:00', status: 'Em produção', total: 'R$ 58,60' },
            { ped: 'PED-1042', cli: 'Escola Proativa', date: '13/10/2026 06:30', status: 'Em produção', total: 'R$ 135,00' },
            { ped: 'PED-1040', cli: 'Empresa Diamante', date: '13/10/2026 06:00', status: 'Concluído', total: 'R$ 97,41' },
            { ped: 'PED-1043', cli: 'Empresa Diamante', date: '13/10/2026 05:00', status: 'Aguard. retirada', total: 'R$ 480,00' },
            { ped: 'PED-1038', cli: 'Escola Proativa', date: '12/10/2026 06:30', status: 'Concluído', total: 'R$ 108,00' }
        ]
    },
    custom: {
        revenue: 'R$ 108,00',
        ticket: 'R$ 108,00',
        orders: 1,
        clients: 1,
        bars: { padaria: '0%', confeitaria: '0%', salgados: '90%' },
        donut: { retirada: 0, producao: 0, concluido: 100 },
        history: [
            { ped: 'PED-1038', cli: 'Escola Proativa', date: '12/10/2026 06:30', status: 'Concluído', total: 'R$ 108,00' }
        ]
    }
});

class RelatoriosController {
    constructor() {
        this.currentActivePeriod = 'all';
        this.filterButtons = document.querySelectorAll('.reports-filter-container .btn-filter');
        this.customDateContainer = document.getElementById('customDateContainer');
        this.displayPeriodLabel = document.getElementById('displayPeriodLabel');
        this.historyTableBody = document.getElementById('historyTableBody');
        this.modalFilterContainer = document.getElementById('modalFilterButtons');
    }

    init() {
        initAppShell();
        this.cloneModalFilterButtons();
        this.bindEvents();
        this.updateDashboardView('all');
    }

    cloneModalFilterButtons() {
        if (!this.modalFilterContainer) return;
        this.filterButtons.forEach(btn => {
            this.modalFilterContainer.appendChild(btn.cloneNode(true));
        });
    }

    updateDashboardView(periodKey) {
        const data = DUMMY_DATA[periodKey] || DUMMY_DATA.all;

        const setElText = (id, val) => {
            const el = document.getElementById(id);
            if (el) el.textContent = String(val);
        };

        setElText('metricRevenue', data.revenue);
        setElText('metricTicket', data.ticket);
        setElText('metricOrders', data.orders);
        setElText('metricClients', data.clients);

        const barPadaria = document.getElementById('barPadaria');
        const barConfeitaria = document.getElementById('barConfeitaria');
        const barSalgados = document.getElementById('barSalgados');

        if (barPadaria) barPadaria.style.height = data.bars.padaria;
        if (barConfeitaria) barConfeitaria.style.height = data.bars.confeitaria;
        if (barSalgados) barSalgados.style.height = data.bars.salgados;

        const d = data.donut;
        const donutStatus = document.getElementById('donutStatus');
        if (donutStatus) {
            donutStatus.style.background = `conic-gradient(#3182CE 0% ${d.retirada}%, #DD6B20 ${d.retirada}% ${d.retirada + d.producao}%, #38A169 ${d.retirada + d.producao}% 100%)`;
        }

        if (this.historyTableBody) {
            this.historyTableBody.replaceChildren(
                ...data.history.map(item =>
                    createElement('tr', {}, [
                        createElement('td', {}, [createElement('strong', { text: item.ped })]),
                        createElement('td', { text: item.cli }),
                        createElement('td', { text: item.date }),
                        createElement('td', { className: 'text-muted', text: item.status }),
                        createElement('td', { className: 'text-right' }, [createElement('strong', { text: item.total })])
                    ])
                )
            );
        }

        setElText('historyCount', `${data.history.length} pedido(s)`);
        setElText('exportOrdersCount', data.orders);
        setElText('exportTotalRevenue', data.revenue);
    }

    handlePeriodChange(periodVal, btnText) {
        this.currentActivePeriod = periodVal;

        document.querySelectorAll('.btn-filter').forEach(b => b.classList.remove('active'));
        document.querySelectorAll(`.btn-filter[data-period="${periodVal}"]`).forEach(b => b.classList.add('active'));

        if (this.displayPeriodLabel) this.displayPeriodLabel.textContent = btnText;
        const exportPeriodLabel = document.getElementById('exportPeriodLabel');
        if (exportPeriodLabel) exportPeriodLabel.textContent = btnText;

        if (periodVal === 'custom') {
            if (this.customDateContainer) this.customDateContainer.style.display = 'flex';
        } else {
            if (this.customDateContainer) this.customDateContainer.style.display = 'none';
            this.updateDashboardView(periodVal);
        }
    }

    bindEvents() {
        document.body.addEventListener('click', (event) => {
            const filterBtn = event.target.closest('.btn-filter');
            if (filterBtn) {
                this.handlePeriodChange(filterBtn.getAttribute('data-period'), filterBtn.textContent);
                return;
            }

            if (event.target.id === 'btnApplyCustomDate') {
                const start = document.getElementById('dateStart')?.value;
                const end = document.getElementById('dateEnd')?.value;
                if (start && end) {
                    const customLabel = `${start.split('-').reverse().join('/')} a ${end.split('-').reverse().join('/')}`;
                    if (this.displayPeriodLabel) this.displayPeriodLabel.textContent = customLabel;
                    const exportPeriodLabel = document.getElementById('exportPeriodLabel');
                    if (exportPeriodLabel) exportPeriodLabel.textContent = customLabel;
                    this.updateDashboardView('custom');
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
        const data = DUMMY_DATA[this.currentActivePeriod] || DUMMY_DATA.all;
        let csvContent = 'data:text/csv;charset=utf-8,PEDIDO;CLIENTE;ENTREGA;STATUS;TOTAL\n';
        data.history.forEach(i => {
            csvContent += `${i.ped};${i.cli};${i.date};${i.status};${i.total.replace('R$ ', '')}\n`;
        });

        const link = document.createElement('a');
        link.href = encodeURI(csvContent);
        link.download = `PadariaVitoria_Relatorio_${this.currentActivePeriod}.csv`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        closeAllModals();
    }
}

document.addEventListener('DOMContentLoaded', () => {
    new RelatoriosController().init();
});
