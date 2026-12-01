import { AuthService } from '../services/auth.service.js';
import { createElement } from '../core/dom.js';

export function initProfileComponent() {
    const profileBtn = document.getElementById('userProfileBtn');
    const profileDropdown = document.getElementById('profileDropdown');

    if (profileDropdown && !document.getElementById('btnLogout')) {
        profileDropdown.replaceChildren(
            createElement('div', { className: 'profile-dropdown-header' }, [
                createElement('div', { className: 'avatar avatar-lg bg-red', attrs: { id: 'dropAvatar' } }),
                createElement('div', {}, [
                    createElement('strong', { attrs: { id: 'dropName' } }),
                    createElement('span', { className: 'text-muted', attrs: { id: 'dropLogin' } })
                ])
            ]),
            createElement('div', { className: 'profile-dropdown-body' }, [
                createElement('div', { className: 'profile-info-row' }, [
                    createElement('span', { className: 'text-muted', text: 'Função' }),
                    createElement('strong', { attrs: { id: 'dropRoleText' } })
                ]),
                createElement('div', { className: 'profile-info-row' }, [
                    createElement('span', { className: 'text-muted', text: 'Login' }),
                    createElement('strong', { attrs: { id: 'dropLoginText' } })
                ])
            ]),
            createElement('div', { className: 'profile-dropdown-footer' }, [
                createElement('button', {
                    className: 'btn-logout',
                    attrs: { id: 'btnLogout', type: 'button' }
                }, [
                    createElement('i', { className: 'ph ph-sign-out' }),
                    ' Sair do sistema'
                ])
            ])
        );
    }

    const logoutBtn = document.getElementById('btnLogout');

    const user = AuthService.getCurrentUser();
    // getCurrentUser() pode retornar null se não houver sessão.
    // enforcePageAccess() (chamado antes em initAppShell) já redireciona nesse caso,
    // mas esta verificação defensiva evita erros de leitura de propriedade.
    if (user) {
        const loginHandle = `@${user.login}`;

        const setElementText = (id, text) => {
            const el = document.getElementById(id);
            if (el) el.textContent = text;
        };

        setElementText('topAvatar', user.initials);
        setElementText('topName', user.nome);
        setElementText('topRole', user.funcao);
        setElementText('dropAvatar', user.initials);
        setElementText('dropName', user.nome);
        setElementText('dropLogin', loginHandle);
        setElementText('dropRoleText', user.funcao);
        setElementText('dropLoginText', loginHandle);
    }

    if (profileBtn && profileDropdown) {
        profileBtn.addEventListener('click', (event) => {
            if (event.target.closest('#btnLogout')) return;
            event.stopPropagation();
            document.getElementById('notificationDropdown')?.classList.remove('active');
            profileDropdown.classList.toggle('active');
        });

        document.addEventListener('click', (event) => {
            if (!profileBtn.contains(event.target)) {
                profileDropdown.classList.remove('active');
            }
        });
    }

    logoutBtn?.addEventListener('click', (event) => {
        event.stopPropagation();
        AuthService.logout();
    });
}
