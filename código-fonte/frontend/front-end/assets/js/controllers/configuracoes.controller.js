/**
 * @file configuracoes.controller.js
 * @description Controlador da página de configurações.
 * Gerencia o cadastro de usuários, modo escuro e estado das chaves de preferência (toggles).
 */

import { initAppShell } from '../components/app-shell.component.js';
import { AuthService, PERFIS } from '../services/auth.service.js';
import { appStore } from '../core/store.js';
import { createElement } from '../core/dom.js';

class ConfiguracoesController {
    constructor() {
        this.tabUsuarios = document.getElementById('tabUsuarios');
        this.tabNotificacoes = document.getElementById('tabNotificacoes');
        this.formContainer = document.querySelector('.settings-form');
        this.btnCadastrar = document.querySelector('.settings-form .btn-primary');
        this.userListContainer = document.querySelector('.user-list');
        this.darkModeToggle = document.getElementById('darkModeToggle');
    }

    init() {
        initAppShell();
        this.applyRoleBasedAccess();
        this.prepareUserForm();
        this.syncDarkModeToggle();
        this.bindEvents();
    }

    // ==========================================
    // 1. Controle de Acesso (RBAC) - Segurança
    // ==========================================
    applyRoleBasedAccess() {
        const user = AuthService.getCurrentUser();
        const isGerencia = user?.perfil === PERFIS.GERENCIA;

        if (!isGerencia) {
            if (this.tabUsuarios) this.tabUsuarios.style.display = 'none';
            if (this.tabNotificacoes) this.tabNotificacoes.style.display = 'none';
            document.querySelectorAll('.tag-voce').forEach(tag => {
                tag.style.display = 'none';
            });

            document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
            document.querySelectorAll('.settings-content').forEach(c => c.classList.remove('active'));

            const btnAparencia = document.querySelector('[data-tab="aparencia"]');
            const contentAparencia = document.getElementById('content-aparencia');
            btnAparencia?.classList.add('active');
            contentAparencia?.classList.add('active');
        }
    }

    prepareUserForm() {
        if (!this.formContainer) return;
        // Remove a senha "123" que estava fixa no HTML
        const passInput = this.formContainer.querySelector('input[type="password"]');
        if (passInput && passInput.value === '123') {
            passInput.value = '';
        }
    }

    syncDarkModeToggle() {
        const { darkMode } = appStore.getState();
        if (this.darkModeToggle) {
            this.darkModeToggle.checked = Boolean(darkMode);
        }
    }

    // ==========================================
    // 2. Eventos de Abas, Usuários e Toggles
    // ==========================================
    bindEvents() {
        document.body.addEventListener('click', (event) => {
            const tabBtn = event.target.closest('.tab-btn');
            if (tabBtn) {
                document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
                document.querySelectorAll('.settings-content').forEach(c => c.classList.remove('active'));

                tabBtn.classList.add('active');
                const targetContent = document.getElementById(`content-${tabBtn.getAttribute('data-tab')}`);
                targetContent?.classList.add('active');
                return;
            }

            const subTabBtn = event.target.closest('.sub-tab-btn');
            if (subTabBtn) {
                document.querySelectorAll('.sub-tab-btn').forEach(b => b.classList.remove('active'));
                subTabBtn.classList.add('active');
            }
        });

        // ==========================================
        // 3. Cadastro de Novos Usuários (Funcionalidade)
        // ==========================================
        if (this.btnCadastrar && this.userListContainer && this.formContainer) {
            this.btnCadastrar.addEventListener('click', (event) => {
                event.preventDefault();
                this.handleCreateUser();
            });
        }

        // ==========================================
        // 4. Modo Escuro e Toggles (Notificações/Preferências)
        // ==========================================
        document.body.addEventListener('change', (event) => {
            // A. Se mudou o botão do MODO ESCURO
            if (event.target.matches('#darkModeToggle')) {
                appStore.setDarkMode(event.target.checked);
                return;
            }

            // B. Se mudou qualquer outro botão de NOTIFICAÇÃO/PREFERÊNCIA
            if (event.target.matches('.switch input[type="checkbox"]')) {
                const toggleCard = event.target.closest('.toggle-item');
                if (toggleCard) {
                    const configName = toggleCard.querySelector('strong')?.textContent.trim() || 'preferencia';
                    const isAtivado = event.target.checked;

                    const dbKey = 'config_' + configName.replace(/\s+/g, '_').toLowerCase();
                    localStorage.setItem(dbKey, String(isAtivado));
                }
            }
        });
    }

    handleCreateUser() {
        const inputs = this.formContainer.querySelectorAll('input, select');
        const nome = inputs[0]?.value.trim() || '';
        const login = inputs[1]?.value.trim() || '';
        const senha = inputs[2]?.value.trim() || '';
        const funcao = inputs[3]?.value || 'Produção';
        const setor = inputs[4]?.value || 'Geral';

        if (!nome || !login || !senha) {
            alert('Por favor, preencha Nome, Login e Senha para criar o usuário.');
            return;
        }

        const iniciais = nome.substring(0, 2).toUpperCase();

        const newUserItem = createElement('div', { className: 'user-list-item' }, [
            createElement('div', { className: 'avatar bg-red', text: iniciais }),
            createElement('div', { className: 'user-list-info' }, [
                createElement('strong', { text: `${nome} ` }, [
                    createElement('span', {
                        className: 'text-success',
                        attrs: { style: 'float:right; font-size:0.75rem;' },
                        text: 'Novo'
                    })
                ]),
                createElement('span', { text: `@${login} · ${funcao.toLowerCase()} (${setor})` })
            ])
        ]);

        this.userListContainer.appendChild(newUserItem);
        inputs[0].value = '';
        inputs[1].value = '';
        inputs[2].value = '';

        alert(`Sucesso: Usuário ${nome} criado! (Apenas simulação visual)`);
    }
}

document.addEventListener('DOMContentLoaded', () => {
    new ConfiguracoesController().init();
});
