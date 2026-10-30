import { AuthService } from '../services/auth.service.js';

function initLoginController() {
    const loginForm = document.getElementById('loginForm');
    const usernameInput = document.getElementById('username');
    const passwordInput = document.getElementById('password');
    const errorBox = document.getElementById('loginError');

    if (!loginForm) return;

    loginForm.addEventListener('submit', async (event) => {
        event.preventDefault();

        const result = await AuthService.login(usernameInput?.value, passwordInput?.value);

        if (!result.ok) {
            if (errorBox) {
                errorBox.textContent = result.error;
                errorBox.classList.remove('is-hidden');
            }
            return;
        }

        window.location.href = result.redirect;
    });
}

document.addEventListener('DOMContentLoaded', initLoginController);
