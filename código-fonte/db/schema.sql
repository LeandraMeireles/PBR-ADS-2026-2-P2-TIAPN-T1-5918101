-- Esquema relacional SQLite - Padaria Vitória (SIPO)
-- Mantém compatibilidade conceitual com o modelo documentado em 4-Projeto-Solucao.md

PRAGMA foreign_keys = ON;

CREATE TABLE IF NOT EXISTS produtos (
    codigo TEXT PRIMARY KEY,
    nome TEXT NOT NULL,
    preco REAL NOT NULL,
    unidade TEXT NOT NULL DEFAULT 'un',
    setor TEXT NOT NULL DEFAULT 'Padaria',
    img TEXT NOT NULL DEFAULT ''
);

CREATE TABLE IF NOT EXISTS usuarios (
    login TEXT PRIMARY KEY,
    nome TEXT NOT NULL,
    funcao TEXT NOT NULL,
    perfil TEXT NOT NULL,
    setor TEXT NOT NULL,
    iniciais TEXT NOT NULL,
    redirecionar_para TEXT NOT NULL,
    senha_hash TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS recorrencias (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    cliente TEXT NOT NULL,
    tipo_cliente TEXT NOT NULL DEFAULT 'escola',
    data_entrega TEXT NOT NULL,
    hora_entrega TEXT NOT NULL,
    valor REAL NOT NULL DEFAULT 0,
    produtos_json TEXT NOT NULL DEFAULT '[]',
    status TEXT NOT NULL DEFAULT 'Ativa'
);

CREATE TABLE IF NOT EXISTS producao_pedidos (
    pedido_id INTEGER PRIMARY KEY,
    codigo TEXT NOT NULL,
    cliente TEXT NOT NULL,
    data_entrega TEXT NOT NULL,
    dia_entrega TEXT NOT NULL,
    hora_entrega TEXT NOT NULL,
    atrasado INTEGER NOT NULL DEFAULT 0,
    tipo TEXT NOT NULL DEFAULT 'Recorrente',
    sinal_pago REAL NOT NULL DEFAULT 0,
    ativo INTEGER NOT NULL DEFAULT 1
);

CREATE TABLE IF NOT EXISTS producao_setores (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    pedido_id INTEGER NOT NULL,
    setor TEXT NOT NULL,
    itens TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'pendente',
    observacao_devolucao TEXT,
    UNIQUE(pedido_id, setor),
    FOREIGN KEY (pedido_id) REFERENCES producao_pedidos(pedido_id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS balcao_pedidos (
    id INTEGER PRIMARY KEY,
    codigo TEXT NOT NULL,
    cliente TEXT NOT NULL,
    data_entrega TEXT NOT NULL,
    hora_entrega TEXT NOT NULL,
    tipo TEXT NOT NULL,
    itens_json TEXT NOT NULL DEFAULT '[]',
    sinal_pago REAL NOT NULL DEFAULT 0,
    status TEXT NOT NULL DEFAULT 'AguardandoMontagem',
    motivo_devolucao TEXT,
    setor_devolucao TEXT,
    data_liquidacao TEXT
);

CREATE TABLE IF NOT EXISTS pagamentos_pix (
    id INTEGER PRIMARY KEY,
    card_id TEXT NOT NULL UNIQUE,
    codigo_pedido TEXT NOT NULL,
    cliente TEXT NOT NULL,
    recorrente INTEGER NOT NULL DEFAULT 0,
    valor_sinal REAL NOT NULL,
    valor_total REAL NOT NULL,
    saldo_retirada REAL NOT NULL,
    data_entrega TEXT NOT NULL,
    hora_entrega TEXT NOT NULL,
    itens_json TEXT NOT NULL DEFAULT '[]',
    status TEXT NOT NULL DEFAULT 'Pendente'
);

CREATE TABLE IF NOT EXISTS faturamento_registros (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    empresa_key TEXT NOT NULL,
    empresa TEXT NOT NULL,
    data TEXT NOT NULL,
    produto TEXT NOT NULL,
    quantidade REAL NOT NULL,
    unidade TEXT NOT NULL,
    preco_unitario REAL NOT NULL,
    total REAL NOT NULL,
    setor TEXT NOT NULL DEFAULT 'Padaria'
);
