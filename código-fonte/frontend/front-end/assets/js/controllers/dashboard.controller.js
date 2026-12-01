import { initAppShell } from '../components/app-shell.component.js';
import { AuthService } from '../services/auth.service.js';
import { OrderService } from '../services/order.service.js';
import { createElement, formatCurrency } from '../core/dom.js';

async function initDashboardController() {
    initAppShell();

    const user = AuthService.getCurrentUser();
    const welcomeTitle = document.getElementById('welcomeUserTitle');
    if (welcomeTitle && user) {
        welcomeTitle.textContent = `Olá, ${user.nome} 👋`;
    }

    try {
        const data = await OrderService.getDashboard();
        if (!data) return;

        const setElText = (id, val) => {
            const el = document.getElementById(id);
            if (el) el.textContent = String(val);
        };

        const fatHoje = formatCurrency(data.faturamentoHoje ?? 0);
        const fatMes = formatCurrency(data.faturamentoMes ?? 0);
        const pedidosHoje = Number(data.pedidosHoje ?? 0);
        const emProducao = Number(data.emProducao ?? 0);
        const aguardandoPix = Number(data.aguardandoPix ?? 0);
        const aguardandoRetirada = Number(data.aguardandoRetirada ?? 0);

        setElText('heroTodayRevenue', fatHoje);
        setElText('heroTodaySummary', `${pedidosHoje} ${pedidosHoje === 1 ? 'pedido' : 'pedidos'} · ${fatMes} no mês`);
        setElText('heroProdCount', emProducao);
        setElText('heroPixCount', aguardandoPix);
        setElText('heroReadyCount', aguardandoRetirada);

        setElText('metricOrdersToday', pedidosHoje);
        setElText('metricRevenueToday', fatHoje);
        setElText('metricRevenueMonth', fatMes);
        setElText('metricProdCount', emProducao);
        setElText('metricPixCount', aguardandoPix);
        setElText('metricReadyCount', aguardandoRetirada);

        render7DayChart(data.faturamentoUltimos7Dias || []);
        renderSectorChart(data.itensPorSetor || {});
        renderUpcomingOrders(data.proximosPedidos || []);
    } catch {
        // Mantém estado inicial se API estiver indisponível
    }
}

function render7DayChart(days) {
    const container = document.getElementById('dashBarChart');
    if (!container || !Array.isArray(days) || days.length === 0) return;

    const maxVal = Math.max(1, ...days.map(d => Number(d.valor ?? 0)));

    container.replaceChildren(
        ...days.map(day => {
            const val = Number(day.valor ?? 0);
            const pct = val > 0 ? Math.max(8, Math.round((val / maxVal) * 100)) : 3;
            return createElement('div', {
                className: 'dash-bar-col',
                attrs: { title: `${day.label}: ${formatCurrency(val)}` }
            }, [
                createElement('div', {
                    className: 'dash-bar-fill',
                    attrs: { style: `height: ${pct}%;` }
                }),
                createElement('span', { className: 'dash-bar-label', text: day.label })
            ]);
        })
    );
}

function renderSectorChart(setorData) {
    const container = document.getElementById('dashSectorChart');
    if (!container) return;

    const rows = [
        { label: 'Padaria', pct: Number(setorData.padaria ?? 0), val: Number(setorData.padariaValor ?? 0) },
        { label: 'Confeitaria', pct: Number(setorData.confeitaria ?? 0), val: Number(setorData.confeitariaValor ?? 0) },
        { label: 'Salgados', pct: Number(setorData.salgados ?? 0), val: Number(setorData.salgadosValor ?? 0) }
    ];

    container.replaceChildren(
        createElement('div', { className: 'dash-sector-list' },
            rows.map(r =>
                createElement('div', { className: 'dash-sector-row' }, [
                    createElement('div', { className: 'dash-sector-meta' }, [
                        createElement('strong', { text: r.label }),
                        createElement('span', { className: 'text-muted', text: formatCurrency(r.val) })
                    ]),
                    createElement('div', { className: 'dash-sector-track' }, [
                        createElement('div', {
                            className: 'dash-sector-fill',
                            attrs: { style: `width: ${r.pct}%;` }
                        })
                    ])
                ])
            )
        )
    );
}

function renderUpcomingOrders(orders) {
    const container = document.getElementById('upcomingOrdersList');
    if (!container) return;

    if (!Array.isArray(orders) || orders.length === 0) {
        container.replaceChildren(
            createElement('div', { className: 'order-row' }, [
                createElement('span', { className: 'text-muted', text: 'Nenhum pedido pendente no momento.' })
            ])
        );
        return;
    }

    container.replaceChildren(
        ...orders.map(item =>
            createElement('div', { className: 'order-row' }, [
                createElement('div', { className: 'order-left' }, [
                    createElement('div', { className: 'order-time-icon bg-red-light' }, [
                        createElement('i', { className: 'ph ph-clock text-red' })
                    ]),
                    createElement('div', {}, [
                        createElement('strong', { text: `${item.codigo} · ${item.cliente}` }),
                        createElement('span', { text: `Entrega ${item.dataEntrega} às ${item.horaEntrega}` })
                    ])
                ]),
                createElement('div', { className: 'order-right' }, [
                    createElement('strong', { text: formatCurrency(item.valor ?? 0) }),
                    createElement('span', {
                        className: `badge-status ${item.statusClass || 'status-blue'}`,
                        text: item.statusLabel || ''
                    })
                ])
            ])
        )
    );
}

document.addEventListener('DOMContentLoaded', initDashboardController);
