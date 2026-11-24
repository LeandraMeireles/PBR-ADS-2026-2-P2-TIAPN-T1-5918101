# 💻 Organização do Código-Fonte — Padaria Vitória

Este diretório contém a estrutura planejada para a organização do código-fonte do **SIPO (Sistema Web Integrado de Pedidos e Operações)** da Padaria Vitória, desenvolvido pelo grupo **Pãogramação**, no Trabalho Interdisciplinar do curso de Sistemas de Informação da PUC Minas.

A organização está dividida em duas partes principais: **Frontend** e **Backend**, permitindo separar a interface visual das regras de negócio e do processamento das informações.

## 📁 Estrutura de Pastas

```text
código-fonte/
│
├── frontend/
│   ├── public/
│   │   └── imagens/
│   │
│   ├── src/
│   │   ├── pages/
│   │   │   ├── Login/
│   │   │   ├── Dashboard/
│   │   │   ├── Financeiro/
│   │   │   ├── Recorrencia/
│   │   │   ├── Producao/
│   │   │   ├── Balcao/
│   │   │   ├── Produtos/
│   │   │   ├── Relatorios/
│   │   │   ├── Configuracoes/
│   │   │   └── Catalogo/
│   │   │
│   │   ├── components/
│   │   │   ├── Navbar/
│   │   │   ├── Sidebar/
│   │   │   ├── Botoes/
│   │   │   ├── Formularios/
│   │   │   ├── Tabelas/
│   │   │   ├── Graficos/
│   │   │   ├── Cards/
│   │   │   └── Modais/
│   │   │
│   │   ├── services/
│   │   ├── routes/
│   │   ├── hooks/
│   │   ├── contexts/
│   │   ├── styles/
│   │   ├── assets/
│   │   └── utils/
│   │
│   └── README.md
│
├── backend/
│   ├── src/
│   │   ├── controllers/
│   │   ├── routes/
│   │   ├── models/
│   │   ├── services/
│   │   ├── middlewares/
│   │   ├── config/
│   │   ├── validators/
│   │   └── utils/
│   │
│   ├── tests/
│   └── README.md
│
└── README.md
```

## 🎨 Frontend — Interface do Sistema

O **Frontend** é responsável pela apresentação visual e pela interação dos usuários com o sistema.

### 🖥️ Páginas

| Pasta | Funcionalidade |
|---|---|
| 🔐 `Login/` | Acesso e autenticação dos usuários. |
| 📊 `Dashboard/` | Visão geral das atividades e indicadores. |
| 💰 `Financeiro/` | Consulta e acompanhamento dos pagamentos. |
| 🔄 `Recorrencia/` | Gerenciamento de encomendas recorrentes. |
| 👩‍🍳 `Producao/` | Acompanhamento da preparação dos produtos. |
| 🧾 `Balcao/` | Conferência dos pedidos e retirada pelos clientes. |
| 🥖 `Produtos/` | Cadastro e gerenciamento de produtos. |
| 📈 `Relatorios/` | Visualização de relatórios e indicadores. |
| ⚙️ `Configuracoes/` | Configurações e preferências da aplicação. |
| 🛒 `Catalogo/` | Visualização dos produtos disponíveis. |

### 🧩 Componentes e Recursos

| Pasta | Responsabilidade |
|---|---|
| `components/` | Elementos reutilizáveis, como botões, menus, tabelas e gráficos. |
| `services/` | Comunicação com serviços e APIs. |
| `routes/` | Navegação entre as páginas. |
| `hooks/` | Lógicas reutilizáveis, quando aplicável. |
| `contexts/` | Compartilhamento de estados da aplicação. |
| `styles/` | Estilos e configurações visuais. |
| `assets/` | Recursos visuais utilizados pelo código. |
| `utils/` | Funções auxiliares. |
| `public/` | Arquivos públicos da aplicação. |

## ⚙️ Backend — Regras de Negócio

O **Backend** representa a camada responsável pelo processamento das informações, validações e regras de negócio.

### 📂 Organização

| Pasta | Responsabilidade |
|---|---|
| `controllers/` | Recebimento e tratamento das requisições. |
| `routes/` | Organização dos endpoints da API. |
| `models/` | Representação das entidades e estruturas de dados. |
| `services/` | Processamento das regras de negócio. |
| `middlewares/` | Verificações de autenticação e permissões. |
| `config/` | Configurações e integrações. |
| `validators/` | Validação dos dados recebidos. |
| `utils/` | Funções auxiliares. |
| `tests/` | Testes das funcionalidades. |

### 📋 Funcionalidades de Negócio

A organização do Backend considera as seguintes áreas:

- 🔐 **Autenticação:** controle de acesso e permissões dos usuários.
- 🧾 **Pedidos:** cadastro, consulta, atualização e cancelamento de encomendas.
- 🥖 **Produtos:** gerenciamento dos produtos cadastrados.
- 👩‍🍳 **Produção:** acompanhamento do preparo e conclusão dos itens.
- 📦 **Balcão:** conferência dos pedidos e confirmação de retirada.
- 💰 **Financeiro:** acompanhamento dos pagamentos.
- 🔄 **Recorrência:** organização de encomendas recorrentes.
- 📊 **Relatórios:** disponibilização de informações gerenciais.

## 🔗 Integração entre as Camadas

A comunicação entre as partes do sistema pode ser representada pelo seguinte fluxo conceitual:

```mermaid
flowchart TD
    A["👤 Usuário"] --> B["🎨 Frontend"]
    B --> C["⚙️ Serviços e regras de negócio"]
    C --> D[("🗄️ Armazenamento de dados")]
    D --> C
    C --> B
```

O Frontend apresenta as informações e recebe as ações dos usuários. Os serviços responsáveis pelas regras de negócio processam essas operações e consultam ou atualizam os dados conforme necessário.

## 🛠️ Tecnologias e Implementação

O protótipo das telas foi construído na plataforma **Base44** e serviu de referência para a implementação. O sistema em si utiliza:

| Camada | Tecnologia |
|---|---|
| Front-end | HTML5, CSS3 e JavaScript (ES6), sem frameworks |
| Back-end | C# com ASP.NET Core Web API (.NET 10), em `backend/` |
| Banco de dados | MySQL (hospedado no Aiven), scripts em `db/` |
| Autenticação | JWT Bearer, com senhas protegidas por BCrypt |
| Catálogo digital | Site estático em `padaria-vitoria-catalogo/`, com pedido via WhatsApp |

A estrutura de pastas apresentada neste README é uma proposta de organização. As pastas deverão ser utilizadas ou adaptadas conforme os arquivos reais da aplicação — o back-end, por exemplo, segue a organização do ASP.NET Core (Controllers, Services, Repositories, Models e DTOs), documentada em [BACKEND-DOCUMENTACAO.md](backend/docs/BACKEND-DOCUMENTACAO.md).

## 🌐 Acesso ao Sistema

O sistema ainda não está publicado em um endereço definitivo. Para executá-lo localmente, siga as instruções do [README principal](../README.md) do repositório.

O **protótipo navegável** das telas, construído no Base44, está disponível em:

🔗 https://vitoria-padaria.base44.app

---

**Projeto:** Trabalho Interdisciplinar — Padaria Vitória  
**Grupo:** Pãogramação  
**Curso:** Sistemas de Informação  
**Instituição:** PUC Minas — Campus Barreiro
