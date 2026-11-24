# Pãogramação — SIPO: Sistema Web Integrado de Pedidos e Operações da Padaria Vitória

`Sistemas de Informação`

`Trabalho Interdisciplinar`

`2º semestre de 2026 — PUC Minas, Campus Barreiro`

O **SIPO (Sistema Web Integrado de Pedidos e Operações)** é um sistema web desenvolvido pelo grupo **Pãogramação** em parceria com a **Padaria Vitória** para centralizar a gestão de encomendas, que hoje circulam por WhatsApp, anotações em papel e quadros físicos. O sistema conecta os setores de **atendimento/gerência, produção (padaria, confeitaria e salgados) e balcão/expedição**, permitindo cadastrar pedidos recorrentes de empresas e escolas, acompanhar o preparo de cada setor, conferir e liquidar os pedidos na retirada e controlar sinais pagos via PIX e o faturamento.

O projeto também inclui um **catálogo digital** de produtos, no qual o cliente monta o pedido e o envia à padaria pelo WhatsApp.

## Integrantes

* Ana Clara Bretz Ferreira
* Andrew Kaique Ferreira de Paula
* Leandra Vitória Meireles Lopes
* Letícia Soares Gonçalves
* Maria Heloiza Amorim Xavier

## Orientador

* Gleisson Albergaria Amaral

## Instruções de utilização

### Back-end (API)

Requisito: [.NET SDK 10](https://dotnet.microsoft.com/download).

```bash
cd código-fonte/backend
dotnet run --project src/PadariaVitoria.Api
```

A API fica disponível em `https://localhost:7142/api/v1`. Em ambiente de desenvolvimento, a documentação interativa dos endpoints (Scalar) pode ser usada para testar as rotas. O contrato completo está em [BACKEND-DOCUMENTACAO.md](código-fonte/backend/docs/BACKEND-DOCUMENTACAO.md).

### Front-end (sistema interno)

As páginas ficam em `código-fonte/frontend/front-end/`. Abra `index.html` com a extensão **Live Server** do VS Code. Por padrão o front-end usa dados simulados; para consumir a API, ative a flag `USE_LIVE_API` em `assets/js/core/config.js`.

### Catálogo digital

Abra `código-fonte/padaria-vitoria-catalogo/index.html` no navegador ou com o Live Server. Não exige instalação.

# Documentação

<ol>
<li><a href="documentação/1-Contexto.md"> Documentação de Contexto</a></li>
<li><a href="documentação/2-Especificação.md"> Especificação do Projeto</a></li>
<li><a href="documentação/3-Modelagem-Processos-Negócio.md"> Modelagem dos Processos de Negócio</a></li>
<li><a href="documentação/4-Projeto-Solucao.md"> Projeto da Solução</a></li>
<li><a href="documentação/5-Planejamento-Projeto.md"> Planejamento do Projeto</a></li>
<li><a href="documentação/6-Interface-Sistema.md"> Interface do Sistema</a></li>
<li><a href="documentação/7-Indicadores.md"> Indicadores de Desempenho</a></li>
<li><a href="documentação/8-Conclusão.md"> Conclusão</a></li>
<li><a href="documentação/9-Referências.md"> Referências</a></li>
</ol>

# Código

<li><a href="código-fonte/README.md"> Código Fonte</a></li>

# Apresentação

<li><a href="documentação/apresentação/Padaria Vitória.pdf"> Apresentação da solução</a></li>

## Histórico de versões

* 0.4.0 (30/10/2026)
    * Catálogo digital de produtos com envio do pedido pelo WhatsApp.
* 0.3.0 (28/10/2026)
    * Integração do front-end e do back-end com o banco de dados MySQL.
* 0.2.0 (22/10/2026)
    * API em ASP.NET Core com autenticação JWT e módulos de recorrência, produção, balcão e financeiro.
    * Front-end das telas de dashboard, recorrência, produção, balcão, financeiro, produtos, relatórios e configurações.
* 0.1.0 (10/10/2026)
    * Documentação inicial, modelagem BPMN (AS-IS e TO-BE) e organização das pastas do código-fonte.
