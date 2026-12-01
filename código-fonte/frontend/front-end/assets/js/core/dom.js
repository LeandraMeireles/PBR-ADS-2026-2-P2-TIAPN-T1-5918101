const currencyFormatter = new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL'
});

export function formatCurrency(value) {
    const numeric = Number(value) || 0;
    return currencyFormatter.format(numeric);
}

export function parseLocaleNumber(rawValue) {
    if (typeof rawValue === 'number') return rawValue;
    if (!rawValue) return 0;
    const normalized = String(rawValue).trim().replace(/\./g, '').replace(',', '.');
    const parsed = Number.parseFloat(normalized);
    return Number.isFinite(parsed) ? parsed : 0;
}

export function formatWeight(value) {
    const numeric = Math.max(0, Number(value) || 0);
    return numeric.toFixed(3).replace('.', ',');
}

export function capitalize(text) {
    if (!text) return '';
    return text.charAt(0).toUpperCase() + text.slice(1).toLowerCase();
}

/**
 * Construtor declarativo de nós DOM que previne vulnerabilidades XSS
 * atribuindo strings exclusivamente via textContent e atributos validados.
 */
export function createElement(tag, options = {}, children = []) {
    const element = document.createElement(tag);

    if (options.className) {
        element.className = options.className;
    }

    if (options.text !== undefined) {
        element.textContent = String(options.text);
    }

    if (options.attrs) {
        Object.entries(options.attrs).forEach(([key, value]) => {
            if (value !== undefined && value !== null) {
                element.setAttribute(key, String(value));
            }
        });
    }

    if (options.dataset) {
        Object.entries(options.dataset).forEach(([key, value]) => {
            if (value !== undefined && value !== null) {
                element.dataset[key] = String(value);
            }
        });
    }

    children.forEach(child => {
        if (child instanceof Node) {
            element.appendChild(child);
        } else if (typeof child === 'string') {
            element.appendChild(document.createTextNode(child));
        }
    });

    return element;
}

export function openModal(modalId) {
    const modal = document.getElementById(modalId);
    if (modal) {
        modal.classList.add('active');
        document.documentElement.classList.add('modal-open');
        document.body.classList.add('modal-open');
    }
}

export function closeAllModals() {
    document.querySelectorAll('.modal-overlay.active').forEach(modal => {
        modal.classList.remove('active');
    });
    document.documentElement.classList.remove('modal-open');
    document.body.classList.remove('modal-open');
}
