import { STORAGE_KEYS, ENDPOINTS } from '../core/config.js';
import { HttpClient } from '../core/http.client.js';

const ALLOWED_USERS = Object.freeze({
    gerencia: {
        nome: 'Gerência',
        funcao: 'Gerencia',
        initials: 'GE',
        sector: 'geral',
        redirect: 'dashboard.html'
    },
    padeiro: {
        nome: 'Padeiro',
        funcao: 'Produção (Padaria)',
        initials: 'PA',
        sector: 'padaria',
        redirect: 'producao.html'
    },
    salgadeira: {
        nome: 'Salgadeira',
        funcao: 'Produção (Salgados)',
        initials: 'SA',
        sector: 'salgados',
        redirect: 'producao.html'
    },
    confeiteira: {
        nome: 'Confeiteira',
        funcao: 'Produção (Confeitaria)',
        initials: 'CO',
        sector: 'confeitaria',
        redirect: 'producao.html'
    },
    balconista: {
        nome: 'Balcão',
        funcao: 'Atendimento',
        initials: 'BA',
        sector: 'geral',
        redirect: 'balcao.html'
    }
});

const DEFAULT_USER = Object.freeze({
    login: 'gerencia',
    nome: 'Gerência',
    funcao: 'Gerencia',
    initials: 'GE',
    sector: 'geral'
});

export const AuthService = {
    async login(rawUsername, rawPassword) {
        const username = String(rawUsername || '').trim().toLowerCase();
        if (!username || !rawPassword) {
            return { ok: false, error: 'Informe usuário e senha.' };
        }

        const profile = ALLOWED_USERS[username];
        if (!profile) {
            return {
                ok: false,
                error: 'Usuário não encontrado. Tente: gerencia, padeiro, salgadeira, confeiteira ou balconista.'
            };
        }

        await HttpClient.post(ENDPOINTS.AUTH_LOGIN, { username, password: rawPassword });

        const sessionData = {
            login: username,
            nome: profile.nome,
            funcao: profile.funcao,
            initials: profile.initials,
            sector: profile.sector
        };

        localStorage.setItem(STORAGE_KEYS.USER_SESSION, JSON.stringify(sessionData));
        return { ok: true, user: sessionData, redirect: profile.redirect };
    },

    getCurrentUser() {
        try {
            const raw = localStorage.getItem(STORAGE_KEYS.USER_SESSION);
            if (!raw) return DEFAULT_USER;
            const parsed = JSON.parse(raw);
            if (!parsed || !parsed.login) return DEFAULT_USER;

            const fallbackProfile = ALLOWED_USERS[parsed.login];
            return {
                login: parsed.login,
                nome: parsed.nome || fallbackProfile?.nome || DEFAULT_USER.nome,
                funcao: parsed.funcao || fallbackProfile?.funcao || DEFAULT_USER.funcao,
                initials: parsed.initials || fallbackProfile?.initials || parsed.nome.slice(0, 2).toUpperCase(),
                sector: parsed.sector || fallbackProfile?.sector || 'geral'
            };
        } catch {
            return DEFAULT_USER;
        }
    },

    logout() {
        localStorage.removeItem(STORAGE_KEYS.USER_SESSION);
        window.location.href = 'index.html';
    }
};
