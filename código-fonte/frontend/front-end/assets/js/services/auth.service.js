import { STORAGE_KEYS, ENDPOINTS, API_CONFIG } from '../core/config.js';
import { HttpClient, ApiError } from '../core/http.client.js';

// Perfis válidos conforme Perfis.cs no backend
export const PERFIS = Object.freeze({
    GERENCIA: 'Gerencia',
    PRODUCAO: 'Producao',
    BALCAO: 'Balcao'
});

// Páginas que não exigem autenticação
const PUBLIC_PAGES = Object.freeze(['index.html', '']);

// Slugs de página permitidos por perfil (sem extensão — funciona com e sem .html na URL)
const ALLOWED_PAGES_BY_PERFIL = Object.freeze({
    [PERFIS.GERENCIA]: ['dashboard', 'recorrencia', 'producao', 'balcao', 'financeiro', 'produtos', 'relatorios', 'configuracoes'],
    [PERFIS.PRODUCAO]: ['producao', 'configuracoes'],
    [PERFIS.BALCAO]:   ['balcao', 'configuracoes']
});

// Página padrão de redirecionamento por perfil
const DEFAULT_PAGE_BY_PERFIL = Object.freeze({
    [PERFIS.GERENCIA]: 'dashboard.html',
    [PERFIS.PRODUCAO]: 'producao.html',
    [PERFIS.BALCAO]:   'balcao.html'
});

/**
 * Extrai o slug da página atual a partir da URL, sem extensão.
 * Funciona com /dashboard.html, /dashboard e / (index → '').
 * Retorna '' para a raiz (index / login).
 */
function getCurrentPageSlug() {
    const raw = window.location.pathname.split('/').pop() || '';
    const noQuery = raw.split('?')[0].split('#')[0];
    // Remove .html se presente
    return noQuery.replace(/\.html$/i, '');
}

export const AuthService = {
    /**
     * Realiza o login via API (modo live) ou localmente (modo mock).
     * Sempre salva o token JWT na sessão quando a API responde com sucesso.
     */
    async login(rawUsername, rawPassword) {
        const username = String(rawUsername || '').trim().toLowerCase();
        if (!username || !rawPassword) {
            return { ok: false, error: 'Informe usuário e senha.' };
        }

        // Modo live: delega inteiramente à API
        if (API_CONFIG.useLiveApi) {
            try {
                const data = await HttpClient.post(ENDPOINTS.AUTH_LOGIN, {
                    username,
                    password: rawPassword
                });

                const sessionData = {
                    login: data.login,
                    nome: data.nome,
                    funcao: data.funcao,
                    perfil: data.perfil ?? this._inferPerfil(data.funcao),
                    initials: data.iniciais,
                    sector: data.setor,
                    token: data.token,
                    expiraEm: data.expiraEm
                };

                localStorage.setItem(STORAGE_KEYS.USER_SESSION, JSON.stringify(sessionData));
                return { ok: true, user: sessionData, redirect: data.redirecionarPara };
            } catch (err) {
                const message = err instanceof ApiError
                    ? err.message
                    : 'Não foi possível conectar ao servidor. Verifique se o backend está rodando.';
                return { ok: false, error: message };
            }
        }

        // Modo mock: valida localmente e simula a resposta da API
        const mockProfiles = {
            gerencia:    { nome: 'Gerência',    funcao: 'Gerencia',              perfil: PERFIS.GERENCIA, initials: 'GE', sector: 'geral',        redirect: 'dashboard.html', senhaOk: rawPassword === 'gerencia123' },
            padeiro:     { nome: 'Padeiro',      funcao: 'Produção (Padaria)',    perfil: PERFIS.PRODUCAO, initials: 'PA', sector: 'padaria',      redirect: 'producao.html',  senhaOk: rawPassword === 'padeiro123' },
            salgadeira:  { nome: 'Salgadeira',   funcao: 'Produção (Salgados)',   perfil: PERFIS.PRODUCAO, initials: 'SA', sector: 'salgados',     redirect: 'producao.html',  senhaOk: rawPassword === 'salgadeira123' },
            confeiteira: { nome: 'Confeiteira',  funcao: 'Produção (Confeitaria)',perfil: PERFIS.PRODUCAO, initials: 'CO', sector: 'confeitaria',  redirect: 'producao.html',  senhaOk: rawPassword === 'confeiteira123' },
            balconista:  { nome: 'Balcão',       funcao: 'Atendimento',           perfil: PERFIS.BALCAO,   initials: 'BA', sector: 'geral',        redirect: 'balcao.html',    senhaOk: rawPassword === 'balconista123' }
        };

        const profile = mockProfiles[username];
        if (!profile) {
            return {
                ok: false,
                error: 'Usuário não encontrado. Tente: gerencia, padeiro, salgadeira, confeiteira ou balconista.'
            };
        }

        if (!profile.senhaOk) {
            return { ok: false, error: 'Senha incorreta.' };
        }

        const sessionData = {
            login: username,
            nome: profile.nome,
            funcao: profile.funcao,
            perfil: profile.perfil,
            initials: profile.initials,
            sector: profile.sector,
            token: null,
            expiraEm: null
        };

        localStorage.setItem(STORAGE_KEYS.USER_SESSION, JSON.stringify(sessionData));
        return { ok: true, user: sessionData, redirect: profile.redirect };
    },

    /**
     * Retorna o usuário da sessão atual, ou null se não houver sessão válida.
     */
    getCurrentUser() {
        try {
            const raw = localStorage.getItem(STORAGE_KEYS.USER_SESSION);
            if (!raw) return null;
            const parsed = JSON.parse(raw);
            if (!parsed || !parsed.login) return null;

            if (API_CONFIG.useLiveApi) {
                if (!parsed.token) {
                    localStorage.removeItem(STORAGE_KEYS.USER_SESSION);
                    return null;
                }
                if (parsed.expiraEm && Date.parse(parsed.expiraEm) <= Date.now()) {
                    localStorage.removeItem(STORAGE_KEYS.USER_SESSION);
                    return null;
                }
            }

            return {
                login:    parsed.login,
                nome:     parsed.nome     || parsed.login,
                funcao:   parsed.funcao   || '',
                perfil:   parsed.perfil   || PERFIS.BALCAO,
                initials: parsed.initials || parsed.login.slice(0, 2).toUpperCase(),
                sector:   parsed.sector   || 'geral',
                token:    parsed.token    || null
            };
        } catch {
            return null;
        }
    },

    /**
     * Verifica se há sessão ativa. Redireciona para o login se não houver.
     * Chame no início de cada página protegida.
     */
    requireAuth() {
        const user = this.getCurrentUser();
        if (!user) {
            window.location.href = 'index.html';
            return null;
        }
        return user;
    },

    /**
     * Verifica se o usuário atual tem permissão para acessar a página corrente.
     * Redireciona para a página padrão do perfil caso não tenha.
     * Retorna null (e redireciona) se sem sessão ou sem permissão.
     */
    enforcePageAccess() {
        const user = this.requireAuth();
        if (!user) return null;

        const slug = getCurrentPageSlug();

        // Raiz ou slug vazio: não é página protegida, deixa passar
        if (!slug || slug === 'index') return user;

        const allowedSlugs = ALLOWED_PAGES_BY_PERFIL[user.perfil] || [];

        if (!allowedSlugs.includes(slug)) {
            window.location.href = DEFAULT_PAGE_BY_PERFIL[user.perfil] || 'index.html';
            return null;
        }

        return user;
    },

    logout() {
        localStorage.removeItem(STORAGE_KEYS.USER_SESSION);
        window.location.href = 'index.html';
    },

    // Infere o perfil a partir da funcao quando a API não retorna explicitamente
    _inferPerfil(funcao) {
        const f = String(funcao || '').toLowerCase();
        if (f.includes('produção') || f.includes('producao')) return PERFIS.PRODUCAO;
        if (f.includes('atendimento') || f.includes('balcao') || f.includes('balcão')) return PERFIS.BALCAO;
        return PERFIS.GERENCIA;
    }
};
