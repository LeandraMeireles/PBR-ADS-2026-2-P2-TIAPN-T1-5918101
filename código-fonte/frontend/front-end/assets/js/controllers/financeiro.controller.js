import { initAppShell } from '../components/app-shell.component.js';
import { FinanceService } from '../services/finance.service.js';
import { appStore } from '../core/store.js';
import { formatCurrency, createElement, openModal } from '../core/dom.js';

const MIN_SEARCH_LENGTH = 3;
const AVULSO_KEY = 'avulso';
const AVULSO_LABEL = 'Pedidos Avulsos';

class FinanceiroController {
    constructor() {
        this.pendingPixList = [];
        this.pixSection = document.querySelector('.financeiro-section');
        this.pixContainer = document.getElementById('pixCardsContainer');
        this.pendingBadge = document.getElementById('pixPendingCount');
        this.emptyState = document.getElementById('pixEmptyState');
        this.exportList = document.getElementById('exportList');
        this.selectedCountLabel = document.getElementById('selectedCount');
        this.searchInput = document.getElementById('searchCompany');
        this.btnPreviewExport = document.getElementById('btnPreviewExport');
        this.btnExportCsv = document.getElementById('btnExportCsv');
        this.previewTableBody = document.getElementById('previewTableBody');
    }

    async init() {
        initAppShell();
        this.bindEvents();
        await Promise.all([
            this.loadPendingPix(),
            this.loadExportCompanies()
        ]);
    }

    async loadPendingPix() {
        try {
            const lista = await FinanceService.getPendingPix();
            // Apenas pedidos avulsos passam pela aprovação de sinal PIX;
            // empresas recorrentes possuem contrato de faturamento mensal.
            this.pendingPixList = Array.isArray(lista)
                ? lista.filter(pix => !pix.recorrente)
                : [];
            this.renderPendingPix();
        } catch (err) {
            if (this.emptyState) {
                this.emptyState.textContent = err?.message || 'Erro ao carregar aprovações PIX.';
                this.emptyState.classList.remove('is-hidden');
            }
        }
    }

    renderPendingPix() {
        if (!this.pixContainer) return;

        const count = this.pendingPixList.length;
        if (this.pendingBadge) {
            this.pendingBadge.textContent = `${count} ${count === 1 ? 'pendente' : 'pendentes'}`;
        }

        if (count === 0) {
            this.pixContainer.replaceChildren();
            this.emptyState?.classList.remove('is-hidden');
            return;
        }

        this.emptyState?.classList.add('is-hidden');
        this.pixContainer.replaceChildren(
            ...this.pendingPixList.map(pix => this.buildPixCard(pix))
        );
    }

    buildPixCard(pix) {
        const cardId = pix.cardId || `pixCard${pix.id}`;
        const deliveryLabel = pix.dataEntrega
            ? `Entrega ${pix.dataEntrega} às ${pix.horaEntrega || ''}`
            : `Entrega ${pix.horaEntrega || ''}`;

        const itemsList = Array.isArray(pix.itens) ? pix.itens : [];

        return createElement('div', {
            className: 'pix-approval-card',
            attrs: { id: cardId },
            dataset: { id: String(pix.id), cardId }
        }, [
            createElement('div', { className: 'pix-card-header flex-between' }, [
                createElement('div', {}, [
                    createElement('strong', { className: 'text-red pix-order-code', text: pix.codigoPedido }),
                    createElement('h3', { className: 'pix-client-name', text: pix.cliente }),
                    createElement('span', {
                        className: 'pix-meta-text',
                        text: 'Pedido avulso · Confirmação de sinal PIX'
                    })
                ]),
                createElement('div', { className: 'pix-amount-box' }, [
                    createElement('span', { className: 'pix-meta-text', text: 'Sinal 50% (PIX)' }),
                    createElement('strong', {
                        className: 'text-warning pix-amount-value',
                        text: formatCurrency(pix.valorSinal)
                    }),
                    createElement('span', { className: 'pix-delivery-time' }, [
                        createElement('i', { className: 'ph ph-clock' }),
                        ` ${deliveryLabel}`
                    ])
                ])
            ]),
            createElement('div', { className: 'pix-card-body' }, [
                createElement('div', { className: 'pix-details-box' }, [
                    createElement('h4', { text: 'Detalhes do pedido' }),
                    createElement('p', {}, [
                        'Valor total: ',
                        createElement('strong', { text: formatCurrency(pix.valorTotal) })
                    ]),
                    createElement('p', {}, [
                        'Sinal recebido: ',
                        createElement('strong', { text: formatCurrency(pix.valorSinal) })
                    ]),
                    createElement('p', {}, [
                        'Saldo na retirada: ',
                        createElement('strong', { text: formatCurrency(pix.saldoRetirada) })
                    ]),
                    createElement('ul', {}, itemsList.map(item => createElement('li', { text: item })))
                ]),
                createElement('div', { className: 'pix-receipt-box' }, [
                    createElement('div', { className: 'receipt-header' }, [
                        createElement('i', { className: 'ph ph-image' }),
                        ' Comprovante PIX'
                    ]),
                    createElement('div', { className: 'receipt-image-placeholder' }, [
                        createElement('i', { className: 'ph ph-receipt' })
                    ])
                ])
            ]),
            createElement('div', { className: 'pix-card-actions' }, [
                createElement('button', {
                    className: 'btn-green btn-approve',
                    dataset: { target: cardId },
                    attrs: { type: 'button' }
                }, [
                    createElement('i', { className: 'ph ph-check' }),
                    ' Aprovar'
                ]),
                createElement('button', {
                    className: 'btn-primary btn-reject',
                    dataset: { target: cardId },
                    attrs: { type: 'button' }
                }, [
                    createElement('i', { className: 'ph ph-x' }),
                    ' Rejeitar'
                ])
            ])
        ]);
    }

    async loadExportCompanies() {
        if (!this.exportList) return;
        try {
            const records = await FinanceService.getBillingRecords(['todas']);
            if (!Array.isArray(records) || records.length === 0) return;

            const companiesMap = new Map();
            let hasAvulsos = false;

            records.forEach(r => {
                const key = String(r.empresaKey || '').trim().toLowerCase();
                const name = String(r.empresa || '').trim();
                if (!key) return;

                if (key === AVULSO_KEY || name.toLowerCase().includes('avulso')) {
                    hasAvulsos = true;
                    return;
                }

                if (name && !companiesMap.has(key)) {
                    companiesMap.set(key, name);
                }
            });

            if (companiesMap.size === 0 && !hasAvulsos) return;

            const masterRow = createElement('label', { className: 'export-item' }, [
                createElement('input', {
                    className: 'export-checkbox',
                    attrs: { type: 'checkbox', value: 'todas' }
                }),
                createElement('i', { className: 'ph ph-stack text-red' }),
                createElement('div', { className: 'export-item-info' }, [
                    createElement('strong', { text: 'Todas as categorias' }),
                    createElement('small', { text: 'Consolidado completo de empresas recorrentes e pedidos avulsos' })
                ])
            ]);

            const companyRows = Array.from(companiesMap.entries())
                .sort((a, b) => a[1].localeCompare(b[1], 'pt-BR'))
                .map(([key, name]) =>
                    createElement('label', { className: 'export-item company-row' }, [
                        createElement('input', {
                            className: 'export-checkbox',
                            attrs: { type: 'checkbox', value: key }
                        }),
                        createElement('i', { className: 'ph ph-buildings text-muted' }),
                        createElement('div', { className: 'export-item-info' }, [
                            createElement('strong', { className: 'company-name', text: name }),
                            createElement('small', { text: 'Contrato recorrente · faturamento mensal' })
                        ])
                    ])
                );

            const rows = [masterRow, ...companyRows];

            if (hasAvulsos) {
                rows.push(
                    createElement('label', { className: 'export-item company-row export-item--avulso' }, [
                        createElement('input', {
                            className: 'export-checkbox',
                            attrs: { type: 'checkbox', value: AVULSO_KEY }
                        }),
                        createElement('i', { className: 'ph ph-shopping-bag text-muted' }),
                        createElement('div', { className: 'export-item-info' }, [
                            createElement('strong', { className: 'company-name', text: AVULSO_LABEL }),
                            createElement('small', { text: 'Pedidos independentes / não recorrentes' })
                        ])
                    ])
                );
            }

            this.exportList.replaceChildren(...rows);
        } catch {
            // Mantém opções padrão do HTML se houver falha momentânea
        }
    }

    bindEvents() {
        this.pixSection?.addEventListener('click', (event) => {
            const actionBtn = event.target.closest('.btn-approve, .btn-reject');
            if (!actionBtn || actionBtn.disabled) return;

            const decision = actionBtn.classList.contains('btn-approve') ? 'approve' : 'reject';
            this.handlePixDecision(actionBtn.dataset.target, decision);
        });

        this.exportList?.addEventListener('change', (event) => {
            const checkbox = event.target.closest('.export-checkbox');
            if (!checkbox) return;

            this.handleCheckboxSelection(checkbox);
        });

        this.searchInput?.addEventListener('input', (event) => {
            this.filterCompanies(event.target.value);
        });

        this.btnPreviewExport?.addEventListener('click', () => {
            this.openExportPreview();
        });

        this.btnExportCsv?.addEventListener('click', () => {
            this.exportSelectedCsv();
        });
    }

    async handlePixDecision(targetCardId, decision) {
        const card = document.getElementById(targetCardId);
        if (!card) return;

        const buttons = card.querySelectorAll('button');
        buttons.forEach(btn => { btn.disabled = true; });

        try {
            await FinanceService.processPixDecision(targetCardId, decision);

            this.pendingPixList = this.pendingPixList.filter(p => (p.cardId || `pixCard${p.id}`) !== targetCardId);
            this.renderPendingPix();
            await appStore.syncNotifications();
        } catch {
            buttons.forEach(btn => { btn.disabled = false; });
        }
    }

    handleCheckboxSelection(changedCheckbox) {
        const allCheckboxes = Array.from(this.exportList.querySelectorAll('.export-checkbox'));
        const masterCheckbox = allCheckboxes.find(cb => cb.value === 'todas');
        const companyCheckboxes = allCheckboxes.filter(cb => cb.value !== 'todas');

        if (changedCheckbox === masterCheckbox) {
            companyCheckboxes.forEach(cb => {
                cb.checked = masterCheckbox.checked;
            });
        } else if (masterCheckbox) {
            masterCheckbox.checked = companyCheckboxes.every(cb => cb.checked);
        }

        allCheckboxes.forEach(cb => {
            cb.closest('.export-item')?.classList.toggle('selected', cb.checked);
        });

        const selectedCompaniesCount = companyCheckboxes.filter(cb => cb.checked).length;
        if (this.selectedCountLabel) {
            this.selectedCountLabel.textContent = String(selectedCompaniesCount);
        }
    }

    filterCompanies(rawQuery) {
        const query = String(rawQuery || '').trim().toLowerCase();
        const companyRows = this.exportList?.querySelectorAll('.company-row') || [];

        companyRows.forEach(row => {
            if (query.length < MIN_SEARCH_LENGTH) {
                row.classList.remove('is-hidden');
                return;
            }

            const searchableText = row.querySelector('.export-item-info')?.textContent.toLowerCase() || '';
            row.classList.toggle('is-hidden', !searchableText.includes(query));
        });
    }

    getSelectedCompanyKeys() {
        return Array.from(this.exportList?.querySelectorAll('.export-checkbox:checked') || [])
            .map(cb => cb.value);
    }

    async openExportPreview() {
        const selectedKeys = this.getSelectedCompanyKeys();
        const records = await FinanceService.getBillingRecords(
            selectedKeys.length > 0 ? selectedKeys : ['todas']
        );

        if (this.previewTableBody) {
            const list = Array.isArray(records) ? records : [];
            if (list.length === 0) {
                this.previewTableBody.replaceChildren(
                    createElement('tr', {}, [
                        createElement('td', {
                            attrs: { colspan: '5' },
                            className: 'text-muted',
                            text: 'Nenhum registro de faturamento encontrado.'
                        })
                    ])
                );
            } else {
                this.previewTableBody.replaceChildren(
                    ...list.map(item => {
                        const isAvulso = String(item.empresaKey || '').trim().toLowerCase() === AVULSO_KEY
                            || String(item.empresa || '').toLowerCase().includes('avulso');
                        const categoryCell = isAvulso
                            ? createElement('td', {}, [
                                createElement('span', { className: 'category-pill-avulso', text: AVULSO_LABEL })
                            ])
                            : createElement('td', { text: item.empresa ?? '' });

                        return createElement('tr', {}, [
                            categoryCell,
                            createElement('td', { text: item.data ?? '' }),
                            createElement('td', { text: item.produto ?? '' }),
                            createElement('td', { text: `${item.quantidade ?? 0} ${item.unidade ?? ''}`.trim() }),
                            createElement('td', { text: formatCurrency(item.total ?? 0) })
                        ]);
                    })
                );
            }
        }

        openModal('modalPreviewExport');
    }

    async exportSelectedCsv() {
        const selectedKeys = this.getSelectedCompanyKeys();
        const records = await FinanceService.getBillingRecords(
            selectedKeys.length > 0 ? selectedKeys : ['todas']
        );
        if (!Array.isArray(records) || records.length === 0) return;

        const blob = FinanceService.buildCsvBlob(records);
        const url = URL.createObjectURL(blob);

        const link = document.createElement('a');
        link.href = url;
        link.download = 'relatorio-faturamento-padaria-vitoria.csv';
        link.click();

        URL.revokeObjectURL(url);
    }
}

document.addEventListener('DOMContentLoaded', () => {
    new FinanceiroController().init();
});
