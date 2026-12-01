import { AuthService } from '../services/auth.service.js';

function initLoginController() {
    // Se já houver sessão ativa, redireciona direto para a tela do perfil
    const existingUser = AuthService.getCurrentUser();
    if (existingUser) {
        const redirects = {
            Gerencia: 'dashboard.html',
            Producao: 'producao.html',
            Balcao:   'balcao.html'
        };
        window.location.href = redirects[existingUser.perfil] || 'dashboard.html';
        return;
    }

    const loginForm = document.getElementById('loginForm');
    const usernameInput = document.getElementById('username');
    const passwordInput = document.getElementById('password');
    const errorBox = document.getElementById('loginError');
    const submitBtn = loginForm?.querySelector('[type="submit"]');

    if (!loginForm) return;

    loginForm.addEventListener('submit', async (event) => {
        event.preventDefault();

        if (errorBox) errorBox.classList.add('is-hidden');
        if (submitBtn) submitBtn.disabled = true;

        const result = await AuthService.login(usernameInput?.value, passwordInput?.value);

        if (!result.ok) {
            if (errorBox) {
                errorBox.textContent = result.error;
                errorBox.classList.remove('is-hidden');
            }
            if (submitBtn) submitBtn.disabled = false;
            return;
        }

        window.location.href = result.redirect;
    });
}

document.addEventListener('DOMContentLoaded', initLoginController);
