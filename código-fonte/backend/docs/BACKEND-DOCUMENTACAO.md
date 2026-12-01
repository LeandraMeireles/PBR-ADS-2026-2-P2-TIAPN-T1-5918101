# Contrato da API — Backend Padaria Vitória

Documento de referência para integração do **front-end** com o **backend**.

- **Stack:** ASP.NET Core (C#) / .NET 10
- **Base URL:** `https://localhost:7142/api/v1`
- **Autenticação:** JWT Bearer
- **Formato de erro:** ProblemDetails (RFC 7807)
- **Branch:** `backend`

> **Status:** todos os endpoints que o front usa estão implementados e testados.
> Os dados ainda são **temporários (em memória)** — serão permanentes quando o MySQL for conectado.

---

## Como rodar o backend

Na pasta `código-fonte/backend`:

```bash
dotnet run --project src/PadariaVitoria.Api
```

- Sobe em `https://localhost:7142`
- UI de documentação (Scalar) disponível em ambiente de desenvolvimento para testar os endpoints.

---

## Integração front ↔ backend

Hoje o front roda em **modo mock** (`USE_LIVE_API` desligado em `assets/js/core/config.js`).
Para consumir o backend de verdade, ligar a flag `USE_LIVE_API`. Recomenda-se testar em conjunto.

---

## Autenticação

### Usuários (um por setor)

Senha = nome do usuário + `123`.

| Usuário       | Senha          | Perfil | Setor |
|       ---     |       ---      |---|---|
| `gerencia`    |`gerencia123`   | Gerência (acesso total) | geral |
| `padeiro`     |`padeiro123`    | Produção | padaria |
| `salgadeira`  |`salgadeira123` | Produção | salgados |
| `confeiteira` |`confeiteira123`| Produção | confeitaria |
| `balconista`  |`balconista123` | Balcão | geral |

### `POST /auth/login`

**Request**
```json
{ "username": "padeiro", "password": "padeiro123" }
```

**Response 200**
```json
{
  "token": "eyJhbGci...",
  "expiraEm": "2026-10-23T00:56:16Z",
  "login": "padeiro",
  "nome": "Padeiro",
  "funcao": "Produção (Padaria)",
  "perfil": "Producao",
  "setor": "padaria",
  "iniciais": "PA",
  "redirecionarPara": "producao.html"
}
```

Use o `token` em todas as outras chamadas no header:
```
Authorization: Bearer <token>
```

**Erros:** credenciais inválidas → `401` (ProblemDetails).

---

## Regras de acesso por setor

- Sem token → **401**
- Acesso de um setor a um módulo de outro → **403**
- Exemplos:
  - `balconista` não acessa produção.
  - `padeiro` só conclui tarefas do setor **padaria** (não de salgados/confeitaria).
  - Recorrências e Financeiro → apenas **gerência**.

---

## Recorrências — perfil Gerência

### `GET /recorrencias`
```json
[
  {
    "id": 1042,
    "cliente": "Escola Proativa",
    "tipoCliente": "escola",
    "dataEntrega": "13/10/2026",
    "horaEntrega": "06:30",
    "valor": 135.00,
    "produtos": ["10x Pão Francês", "80x Pão de Queijo"],
    "status": "Ativa",
    "ativo": true
  }
]
```

### `POST /recorrencias` e `PUT /recorrencias/{id}`
**Request**
```json
{
  "clientName": "Escola Proativa",
  "date": "13/10/2026",
  "time": "06:30",
  "products": ["10x Pão Francês", "80x Pão de Queijo"]
}
```
Campos opcionais: `tipoCliente`, `valor`.

### `POST /recorrencias/{id}/{ação}`
Ações válidas: `skip`, `pause`, `cancel`, `reactivate`.
Retorna a recorrência atualizada. Ação inválida → `400`; id inexistente → `404`.

---

## Produção — perfil Produção / Gerência

### `GET /producao/pedidos`
Retorna os pedidos em produção. **Filtra automaticamente pelo setor do usuário** (gerência vê todos).
```json
[
  {
    "pedidoId": 1043,
    "codigo": "PED-1043",
    "cliente": "Empresa Diamante",
    "diaEntrega": "Ter",
    "horaEntrega": "05:00",
    "atrasado": true,
    "setores": [
      { "setor": "salgados", "itens": "24x Quiche de Queijo", "status": "pendente" },
      { "setor": "confeitaria", "itens": "4x Bolo de Chocolate", "status": "pendente" }
    ]
  }
]
```

### `PATCH /producao/pedidos/{id}/setores/{setor}`
**Request**
```json
{ "status": "concluido" }
```
Status válidos: `pendente`, `preparo`, `concluido`.
Setor fora do permitido para o usuário → `403`; status inválido → `400`; não encontrado → `404`.

---

## Balcão (Expedição) — perfil Balcão / Gerência

### `GET /balcao/pedidos`
Fila "Aguardando Montagem".
```json
[
  {
    "id": 1042,
    "codigo": "PED-1042",
    "cliente": "Escola Proativa",
    "dataEntrega": "20/10/2026",
    "horaEntrega": "06:30",
    "tipo": "Recorrente (mensal)",
    "itens": [
      { "nome": "Pão Francês", "tipo": "weight", "preco": 14.90, "peso": 40, "total": 596.00 },
      { "nome": "Pão de Queijo", "tipo": "unit", "preco": 120.00, "peso": null, "total": 120.00 }
    ],
    "total": 716.00,
    "sinalPago": 0,
    "saldoDevedor": 716.00,
    "status": "aguardando"
  }
]
```

### `POST /balcao/pedidos/{id}/devolucao`
**Request** (motivo obrigatório)
```json
{ "sector": "salgados", "reason": "Faltou item" }
```
Sem `reason` → `400`.

### `POST /balcao/pedidos/{id}/liquidar`
**Request**
```json
{ "totalAmount": 716.00 }
```
Cobra e remove o pedido da fila. Valor negativo → `400`; id inexistente → `404`.

---

## Financeiro — perfil Gerência

### `GET /financeiro/pix`
Aprovações de PIX pendentes.
```json
[
  {
    "id": 1044,
    "cardId": "pixCard1044",
    "codigoPedido": "PED-1044",
    "cliente": "Maria Silva (Avulso)",
    "recorrente": false,
    "valorSinal": 29.30,
    "valorTotal": 58.60,
    "saldoRetirada": 29.30,
    "horaEntrega": "08:00",
    "itens": ["6x Croissant Manteiga", "4x Sonho de Creme"],
    "status": "pendente"
  }
]
```

### `POST /financeiro/pix/{id}/{decisão}`
Decisão: `approve` ou `reject`. Aceita `pixCard1044` ou `1044` como id.
Decisão inválida → `400`; não encontrado → `404`.

### `GET /financeiro/faturamento`
Parâmetro opcional `?empresas=diamante,proativa` (ou `todas`, ou omitido = todos).
```json
[
  { "empresaKey": "diamante", "empresa": "Empresa Diamante", "data": "2026-09-28",
    "produto": "Quiche de Queijo", "quantidade": 24, "unidade": "un",
    "precoUnitario": 12.00, "total": 288.00 }
]
```
> Dados de faturamento são **provisórios** (exemplo) até o MySQL existir.

### `GET /financeiro/faturamento/exportar`
Mesmo parâmetro `?empresas=`. Retorna um arquivo **CSV** (`text/csv`) com as colunas:
`Empresa;Data;Produto;Quantidade;Unidade;Preco Unitario;Total`.

---

## Pendências

### 1. Produtos / Catálogo — endpoint não implementado no backend
O front-end (páginas `produtos.html` e `balcao.html`) já utiliza o endpoint `/produtos` via `ProductService`
com as operações **listar**, **criar**, **editar** e **excluir**. Enquanto o backend não implementar esse endpoint,
o front opera em modo localStorage (dados persistem apenas no navegador).

**Contrato esperado:**

| Método | Rota | Perfil |
|---|---|---|
| `GET` | `/produtos` | Gerência / Balcão |
| `POST` | `/produtos` | Gerência |
| `PUT` | `/produtos/{codigo}` | Gerência |
| `DELETE` | `/produtos/{codigo}` | Gerência |

**Payload de produto:**
```json
{
  "codigo": "79",
  "nome": "Pão Francês",
  "preco": 14.90,
  "unidade": "kg",
  "setor": "Padaria",
  "img": ""
}
```

> Para implementar, criar `ProdutoController`, `ProdutoModel`, repositório in-memory e DTOs
> no mesmo padrão dos demais módulos, depois adicionar a rota em `ENDPOINTS` no `config.js`.

### 2. Banco de dados MySQL — aguardando a pessoa do BD
Hoje os dados são temporários (em memória). Ao conectar o MySQL, passam a ser permanentes
sem alterar o restante da aplicação.

---

## Resumo dos endpoints

| Módulo | Método + Rota | Perfil |
|---|---|---|
| Auth | `POST /auth/login` | público |
| Recorrências | `GET/POST /recorrencias`, `PUT /recorrencias/{id}`, `POST /recorrencias/{id}/{ação}` | Gerência |
| Produção | `GET /producao/pedidos`, `PATCH /producao/pedidos/{id}/setores/{setor}` | Produção/Gerência |
| Balcão | `GET /balcao/pedidos`, `POST /balcao/pedidos/{id}/devolucao`, `POST /balcao/pedidos/{id}/liquidar` | Balcão/Gerência |
| Financeiro | `GET /financeiro/pix`, `POST /financeiro/pix/{id}/{decisão}`, `GET /financeiro/faturamento`, `GET /financeiro/faturamento/exportar` | Gerência |
| Produtos *(pendente)* | `GET/POST /produtos`, `PUT/DELETE /produtos/{codigo}` | Gerência/Balcão |
| Health | `GET /health` | público |
