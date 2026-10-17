import { initAppShell } from '../components/app-shell.component.js';
import { FinanceService } from '../services/finance.service.js';
import { appStore } from '../core/store.js';
import { formatCurrency, createElement, openModal } from '../core/dom.js';

const MIN_SEARCH_LENGTH = 3;

class FinanceiroController {
    constructor() {
        this.pixSection = document.querySelector('.financeiro-section');
        this.pendingBadge = document.getElementById('pixPendingCount');
        this.emptyState = document.getElementById('pixEmptyState');
        this.exportList = document.getElementById('exportList');
        this.selectedCountLabel = document.getElementById('selectedCount');
        this.searchInput = document.getElementById('searchCompany');
        this.btnPreviewExport = document.getElementById('btnPreviewExport');
        this.btnExportCsv = document.getElementById('btnExportCsv');
        this.previewTableBody = document.getElementById('previewTableBody');
    }

    init() {
        initAppShell();
        this.bindEvents();
    }

    bindEvents() {
        this.pixSection?.addEventListener('click', (event) => {
            const actionBtn = event.target.closest('.btn-approve, .btn-reject');
            if (!actionBtn) return;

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

        await FinanceService.processPixDecision(targetCardId, decision);

        card.classList.add('is-hidden');

        const remainingCards = document.querySelectorAll('.pix-approval-card:not(.is-hidden)');
        const remainingCount = remainingCards.length;

        if (this.pendingBadge) {
            this.pendingBadge.textContent = `${remainingCount} pendentes`;
        }

        if (remainingCount === 0) {
            this.emptyState?.classList.remove('is-hidden');
            appStore.removeNotificationByType('pix');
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

            const companyName = row.querySelector('.company-name')?.textContent.toLowerCase() || '';
            row.classList.toggle('is-hidden', !companyName.includes(query));
        });
    }

    getSelectedCompanyKeys() {
        return Array.from(this.exportList?.querySelectorAll('.export-checkbox:checked') || [])
            .map(cb => cb.value);
    }

    openExportPreview() {
        const selectedKeys = this.getSelectedCompanyKeys();
        const records = FinanceService.getRecordsByCompanies(
            selectedKeys.length > 0 ? selectedKeys : ['todas']
        );

        if (this.previewTableBody) {
            this.previewTableBody.replaceChildren(
                ...records.map(item =>
                    createElement('tr', {}, [
                        createElement('td', { text: item.companyName }),
                        createElement('td', { text: item.date }),
                        createElement('td', { text: item.product }),
                        createElement('td', { text: `${item.qty} ${item.unit}` }),
                        createElement('td', { text: formatCurrency(item.total) })
                    ])
                )
            );
        }

        openModal('modalPreviewExport');
    }

    exportSelectedCsv() {
        const selectedKeys = this.getSelectedCompanyKeys();
        const records = FinanceService.getRecordsByCompanies(
            selectedKeys.length > 0 ? selectedKeys : ['todas']
        );
        if (records.length === 0) return;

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
