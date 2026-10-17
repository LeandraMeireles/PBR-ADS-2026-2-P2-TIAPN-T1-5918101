import { AuthService } from '../services/auth.service.js';

export function initProfileComponent() {
    const profileBtn = document.getElementById('userProfileBtn');
    const profileDropdown = document.getElementById('profileDropdown');
    const logoutBtn = document.getElementById('btnLogout');

    const user = AuthService.getCurrentUser();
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
