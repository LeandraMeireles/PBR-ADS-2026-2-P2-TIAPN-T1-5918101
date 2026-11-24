## 4. Projeto da Solução

<span style="color:red">Pré-requisitos: <a href="3-Modelagem-Processos-Negócio.md"> Modelagem do Processo de Negócio</a></span>

## 4.1. Arquitetura da solução

A solução segue uma arquitetura **cliente-servidor em camadas**, composta por:

- **Front-end (sistema interno):** páginas em HTML, CSS e JavaScript usadas pela gerência, pela produção e pelo balcão. O código é organizado em *controllers* (um por página), *services* (comunicação com a API), *components* (barra lateral, notificações e perfil) e *core* (configuração, cliente HTTP e estado da aplicação). Quando uma tabela ainda não tem registros, a tela exibe dados simulados e avisa o usuário.
- **Catálogo digital:** site estático, separado do sistema interno, no qual o cliente consulta os produtos, monta o carrinho e envia o pedido pelo WhatsApp.
- **Back-end (API REST):** desenvolvido em ASP.NET Core, com rotas sob `/api/v1`. Está organizado em *Controllers* (recebem as requisições), *Services* (regras de negócio), *Repositories* (acesso aos dados), *Models* e *DTOs*. A autenticação usa JWT, e o acesso a cada módulo é controlado pelo perfil e pelo setor do usuário.
- **Banco de dados:** MySQL, com o esquema `padaria_vitoria`, hospedado no serviço em nuvem **Aiven**. A API acessa o banco por meio da camada de repositórios.

```mermaid
flowchart LR
    C["👤 Cliente"] --> CAT["🛒 Catálogo digital<br/>(HTML/CSS/JS)"]
    CAT -->|pedido| WA["💬 WhatsApp da padaria"]

    U["👩‍💼 Gerência<br/>👩‍🍳 Produção<br/>🧾 Balcão"] --> FE["🖥️ Front-end<br/>(HTML/CSS/JS)"]
    FE -->|"HTTPS + JWT<br/>/api/v1"| API

    subgraph API["⚙️ API ASP.NET Core (.NET 10)"]
        CTRL["Controllers<br/>Auth · Recorrências · Produção<br/>Balcão · Financeiro"] --> SRV["Services<br/>(regras de negócio)"]
        SRV --> REP["Repositories"]
    end

    REP --> DB[("🗄️ MySQL<br/>padaria_vitoria")]
```

**Módulos da API:**

| Módulo | Rotas principais | Perfil com acesso |
|---|---|---|
| Autenticação | `POST /auth/login` | Público |
| Recorrências | `GET/POST /recorrencias`, `PUT /recorrencias/{id}`, `POST /recorrencias/{id}/{ação}` | Gerência |
| Produção | `GET /producao/pedidos`, `PATCH /producao/pedidos/{id}/setores/{setor}` | Produção e Gerência |
| Balcão | `GET /balcao/pedidos`, `POST /balcao/pedidos/{id}/devolucao`, `POST /balcao/pedidos/{id}/liquidar` | Balcão e Gerência |
| Financeiro | `GET /financeiro/pix`, `POST /financeiro/pix/{id}/{decisão}`, `GET /financeiro/faturamento`, `GET /financeiro/faturamento/exportar` | Gerência |

O contrato completo da API está em [BACKEND-DOCUMENTACAO.md](código-fonte/backend/docs/BACKEND-DOCUMENTACAO.md).

### 4.2. Protótipos de telas

O protótipo das telas foi construído na plataforma **Base44** — disponível em https://vitoria-padaria.base44.app — e serviu de base para a implementação do front-end em HTML, CSS e JavaScript. As telas foram desenhadas a partir das histórias de usuário. Cada perfil é direcionado, após o login, para a tela da sua função:

| Tela | Perfil | Requisitos atendidos |
|---|---|---|
| Login | Todos | RF-001, RNF-001 |
| Dashboard | Gerência | RF-013, RF-016 |
| Recorrência | Gerência | RF-002, RF-003, RF-004 |
| Produção | Produção e Gerência | RF-005, RF-006, RF-007 |
| Balcão | Balcão e Gerência | RF-008, RF-009, RF-010 |
| Financeiro | Gerência | RF-011, RF-015 |
| Produtos | Gerência | RF-012 |
| Relatórios | Gerência | RF-014 |
| Configurações | Todos | RF-018 |
| Catálogo digital | Cliente | RF-017 |

Para atender aos requisitos de usabilidade (RNF-004 e RNF-005), as telas usam menu lateral fixo, cartões com informações resumidas, botões grandes de ação (como **Pronto**, **Aprovar** e **Rejeitar**) e cores para indicar o status. Os perfis de produção veem apenas a tela de produção do seu setor, o que reduz a quantidade de opções para quem está no preparo.

![Dashboard](documentação/imagem/telas-padaria-vitoria/setores/admin/2.dashboard/admin-dashboard.png)

As demais telas estão descritas em [Interface do Sistema](6-Interface-Sistema.md).

## Diagrama de Classes

O diagrama abaixo representa as principais classes de domínio da API.

```mermaid
classDiagram
    class Usuario {
        +string Login
        +string Nome
        +string Funcao
        +string Perfil
        +string Setor
        +string SenhaHash
    }
    class Recorrencia {
        +int Id
        +string Cliente
        +string TipoCliente
        +string DataEntrega
        +string HoraEntrega
        +decimal Valor
        +List~string~ Produtos
        +StatusRecorrencia Status
    }
    class PedidoProducao {
        +int PedidoId
        +string Codigo
        +string Cliente
        +string DiaEntrega
        +string HoraEntrega
        +bool Atrasado
    }
    class SetorProducao {
        +string Setor
        +string Itens
        +StatusProducao Status
    }
    class PedidoBalcao {
        +int Id
        +string Codigo
        +string Cliente
        +string DataEntrega
        +string HoraEntrega
        +decimal SinalPago
        +StatusPedidoBalcao Status
        +string MotivoDevolucao
        +string SetorDevolucao
    }
    class ItemBalcao {
        +string Nome
        +string Tipo
        +decimal Preco
        +decimal Peso
        +decimal Total
    }
    class PagamentoPix {
        +int Id
        +string CodigoPedido
        +string Cliente
        +bool Recorrente
        +decimal ValorSinal
        +decimal ValorTotal
        +decimal SaldoRetirada
        +StatusPix Status
    }
    class RegistroFaturamento {
        +string Empresa
        +string Data
        +string Produto
        +int Quantidade
        +string Unidade
        +decimal PrecoUnitario
        +decimal Total
    }
    class StatusRecorrencia {
        <<enumeration>>
        Ativa
        PuladaHoje
        Pausada
        Cancelada
    }
    class StatusProducao {
        <<enumeration>>
        Pendente
        EmPreparo
        Concluido
    }
    class StatusPedidoBalcao {
        <<enumeration>>
        AguardandoMontagem
        Devolvido
        Liquidado
    }
    class StatusPix {
        <<enumeration>>
        Pendente
        Aprovado
        Rejeitado
    }

    PedidoProducao "1" *-- "1..*" SetorProducao
    PedidoBalcao "1" *-- "1..*" ItemBalcao
    Recorrencia --> StatusRecorrencia
    SetorProducao --> StatusProducao
    PedidoBalcao --> StatusPedidoBalcao
    PagamentoPix --> StatusPix
```

### 4.3. Modelo de dados

O banco de dados `padaria_vitoria` (MySQL) reúne, em uma única base, as informações dos quatro processos modelados: clientes, produtos, setores, usuários, pedidos, programações recorrentes e fechamentos. O controle de acesso é feito pela tabela `usuario`, que guarda o perfil (`ADMINISTRADOR` ou `FUNCIONARIO`) e o setor de cada usuário.

#### 4.3.1 Modelo ER

```mermaid
erDiagram
    SETOR ||--o{ USUARIO : "possui"
    SETOR ||--o{ PRODUTO : "produz"
    CLIENTE ||--o{ PEDIDO : "faz"
    CLIENTE ||--o{ PROGRAMACAO_PEDIDO : "contrata"
    CLIENTE ||--o{ CALENDARIO_FORNECIMENTO : "tem"
    CLIENTE ||--o{ FECHAMENTO : "recebe"
    USUARIO ||--o{ PEDIDO : "registra"
    USUARIO ||--o{ PROGRAMACAO_PEDIDO : "registra"
    PROGRAMACAO_PEDIDO ||--o{ PEDIDO : "gera"
    PROGRAMACAO_PEDIDO ||--|{ ITEM_PROGRAMACAO : "contém"
    PEDIDO ||--|{ ITEM_PEDIDO : "contém"
    PRODUTO ||--o{ ITEM_PEDIDO : "aparece em"
    PRODUTO ||--o{ ITEM_PROGRAMACAO : "aparece em"
```

#### 4.3.2 Esquema Relacional

Chaves primárias estão sublinhadas e chaves estrangeiras indicadas com `→`.

- **setor** (<u>id_setor</u>, nome, descricao, ativo)
- **usuario** (<u>id_usuario</u>, nome, perfil, id_setor → setor, ativo, ...)
- **cliente** (<u>id_cliente</u>, ...)
- **produto** (<u>id_produto</u>, codigo, nome, descricao, id_setor → setor, unidade_padrao, preco_custo, preco_venda, estoque, ativo, data_cadastro)
- **programacao_pedido** (<u>id_programacao</u>, id_cliente → cliente, id_usuario → usuario, descricao, data_inicio, data_fim, horario, turno, segunda, terca, quarta, ...)
- **item_programacao** (id_programacao → programacao_pedido, id_produto → produto, ...)
- **pedido** (<u>id_pedido</u>, id_cliente → cliente, id_usuario → usuario, id_programacao → programacao_pedido, data_pedido, data_fornecimento, horario_fornecimento, turno, status, observacoes)
- **item_pedido** (id_pedido → pedido, id_produto → produto, ...)
- **calendario_fornecimento** (id_cliente → cliente, ...)
- **fechamento** (id_cliente → cliente, ...)

> O esquema apresenta as tabelas e as colunas principais do banco. As reticências indicam colunas omitidas para não expor dados sensíveis, como credenciais de usuários e informações de clientes.

**Regras de integridade principais:**

- `produto.codigo` e `produto.nome` são únicos;
- `pedido.status` tem valor padrão `PENDENTE`;
- `programacao_pedido.turno` tem valor padrão `MANHA`, e os dias da semana são indicadores booleanos (padrão `0`);
- `pedido.id_programacao` é opcional: preenchido apenas quando o pedido foi gerado por uma recorrência.

#### 4.3.3 Modelo Físico

Script de criação das tabelas cuja estrutura já está documentada. O script completo deve ser salvo em um arquivo `.sql` na pasta [código-fonte/db](código-fonte/db).

```sql
CREATE TABLE setor (
    id_setor INT AUTO_INCREMENT PRIMARY KEY,
    nome VARCHAR(50) NOT NULL,
    descricao VARCHAR(255),
    ativo TINYINT(1) NOT NULL DEFAULT 1
);

CREATE TABLE produto (
    id_produto INT AUTO_INCREMENT PRIMARY KEY,
    codigo VARCHAR(20) UNIQUE,
    nome VARCHAR(150) NOT NULL UNIQUE,
    descricao VARCHAR(255),
    id_setor INT,
    unidade_padrao VARCHAR(20) NOT NULL DEFAULT 'UN',
    preco_custo DECIMAL(12,2),
    preco_venda DECIMAL(12,2),
    estoque DECIMAL(12,3) NOT NULL DEFAULT 0.000,
    ativo TINYINT(1) NOT NULL DEFAULT 1,
    data_cadastro DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (id_setor) REFERENCES setor(id_setor)
);

CREATE TABLE programacao_pedido (
    id_programacao INT AUTO_INCREMENT PRIMARY KEY,
    id_cliente INT NOT NULL,
    id_usuario INT,
    descricao VARCHAR(255),
    data_inicio DATE NOT NULL,
    data_fim DATE,
    horario TIME NOT NULL,
    turno VARCHAR(20) NOT NULL DEFAULT 'MANHA',
    segunda TINYINT(1) NOT NULL DEFAULT 0,
    terca TINYINT(1) NOT NULL DEFAULT 0,
    quarta TINYINT(1) NOT NULL DEFAULT 0,
    -- demais dias da semana seguem o mesmo padrão
    FOREIGN KEY (id_cliente) REFERENCES cliente(id_cliente),
    FOREIGN KEY (id_usuario) REFERENCES usuario(id_usuario)
);

CREATE TABLE pedido (
    id_pedido INT AUTO_INCREMENT PRIMARY KEY,
    id_cliente INT NOT NULL,
    id_usuario INT,
    id_programacao INT,
    data_pedido DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    data_fornecimento DATE NOT NULL,
    horario_fornecimento TIME,
    turno VARCHAR(20),
    status VARCHAR(30) NOT NULL DEFAULT 'PENDENTE',
    observacoes TEXT,
    FOREIGN KEY (id_cliente) REFERENCES cliente(id_cliente),
    FOREIGN KEY (id_usuario) REFERENCES usuario(id_usuario),
    FOREIGN KEY (id_programacao) REFERENCES programacao_pedido(id_programacao)
);
```

### 4.4. Tecnologias

| **Dimensão**   | **Tecnologia**  |
| ---            | ---             |
| SGBD           | MySQL (hospedado no Aiven) |
| Front end      | HTML5 + CSS3 + JavaScript (ES6), sem frameworks |
| Back end       | C# com ASP.NET Core Web API (.NET 10) |
| Autenticação   | JWT Bearer e hash de senhas com BCrypt.Net |
| Documentação da API | OpenAPI + Scalar |
| Modelagem de processos | Bizagi Modeler (BPMN) |
| Protótipos     | Base44 |
| IDE            | Visual Studio Code |
| Versionamento  | Git e GitHub |
| Comunicação com o cliente | WhatsApp (envio de pedidos pelo catálogo) |

**Fluxo de uma interação:** o usuário realiza uma ação na página (por exemplo, marcar um item como pronto). O *controller* da página chama o *service* correspondente, que envia a requisição HTTPS para a API com o token JWT no cabeçalho. A API valida o token e o perfil do usuário, executa a regra de negócio no *service* e persiste a alteração por meio do *repository*. A resposta em JSON retorna ao front-end, que atualiza a tela.

```mermaid
sequenceDiagram
    actor U as Padeiro
    participant FE as Front-end
    participant API as API ASP.NET Core
    participant DB as MySQL
    U->>FE: Clica em "Pronto"
    FE->>API: PATCH /producao/pedidos/{id}/setores/padaria (JWT)
    API->>API: Valida token, perfil e setor
    API->>DB: Atualiza status do setor
    DB-->>API: OK
    API-->>FE: 200 + pedido atualizado
    FE-->>U: Card marcado como concluído
```
