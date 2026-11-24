<div align="center">

# 🥖 Pãogramação

### Sistema Web Integrado de Pedidos e Operações — Padaria Vitória

**Trabalho Interdisciplinar | Sistemas de Informação | PUC Minas — Campus Barreiro | 2026**

![Status](https://img.shields.io/badge/status-em%20desenvolvimento-blue)
![Projeto](https://img.shields.io/badge/projeto-interdisciplinar-orange)
![Instituição](https://img.shields.io/badge/PUC%20Minas-Barreiro-005A9C)

*Tecnologia aplicada à organização de encomendas, produção e entregas.*

</div>

---

## 📌 Sobre o projeto

O **Pãogramação** é um trabalho interdisciplinar desenvolvido por estudantes da **Pontifícia Universidade Católica de Minas Gerais (PUC Minas), Campus Barreiro**, em parceria com a **Padaria Vitória**, 
O projeto propõe um **sistema web integrado** para facilitar o registro, a organização e o acompanhamento de encomendas, conectando os setores de **atendimento, produção e expedição**.

A proposta surgiu da observação dos processos reais da padaria, incluindo uma visita técnica, conversas com responsáveis e a elaboração de diagramas que representam o funcionamento atual e as melhorias planejadas.



## 👥 Equipe

**Grupo: Pãogramação**

| Integrante | Instituição |
|---|---|
| Ana Clara Bretz Ferreira | PUC Minas — Campus Barreiro |
| Andrew Kaique Ferreira de Paula | PUC Minas — Campus Barreiro |
| Leandra Vitória Meireles Lopes | PUC Minas — Campus Barreiro |
| Letícia Soares Gonçalves | PUC Minas — Campus Barreiro |
| Maria Heloiza Amorim Xavier | PUC Minas — Campus Barreiro |



## 🏪 Estabelecimento parceiro

| Informação | Descrição |
|---|---|
| **Estabelecimento** | Padaria Vitória |
| **Área analisada** | Gestão Administrativa e Operacional|


## 🔎 Problema identificado

O processo de encomendas da padaria utiliza diferentes meios de comunicação e registro, incluindo **WhatsApp, anotações em papel e quadros físicos de organização**. Essas informações precisam circular entre atendimento, produção e expedição.

Essa organização pode trazer dificuldades como:

- Informações de pedidos distribuídas entre diferentes registros;
- Necessidade de repassar manualmente alterações e cancelamentos;
- Dificuldade de acompanhar o andamento de cada encomenda em um único lugar;
- Possibilidade de retrabalho durante a conferência de itens;
- Dependência de atualizações manuais entre os setores.



## 🎯 Objetivo

Desenvolver uma proposta de **sistema integrado para a gestão administrativa e operacional da Padaria Vitória** com foco na organização das encomendas, na centralização das informações e na melhoria da comunicação entre os setores de atendimento, produção e expedição.

### Objetivos específicos

- Gestão de encomendas: organizar o cadastro, a consulta, a alteração e o cancelamento de pedidos.
- Integração entre setores: facilitar o compartilhamento de informações entre atendimento, produção e expedição.
- Acompanhamento da produção: permitir a visualização dos pedidos, o controle dos prazos e o registro da conclusão dos itens.
- Conferência de pedidos: auxiliar na verificação dos produtos antes da liberação para entrega.
- Gestão de entregas: organizar a expedição e registrar a confirmação das entregas.
- Otimização dos processos: reduzir a dependência de registros manuais e melhorar a organização das atividades operacionais.

## 💡 Solução proposta

### 🧩 Módulos do Sistema

O sistema está organizado em três módulos principais, com o objetivo de integrar os processos internos da Padaria Vitória.

| Módulo | Funcionalidades previstas |
|---|---|
| 🧾 **Atendimento** | Cadastro de pedidos, validação de informações, consultas, alterações e cancelamentos. |
| 👩‍🍳 **Produção** | Visualização das encomendas, acompanhamento dos prazos e registro da conclusão dos itens. |
| 📦 **Conferência de Pedidos** | Verificação dos produtos preparados, identificação de pendências e confirmação de pedidos prontos para retirada. |

### Fluxo proposto

[Consultar o diagrama AS-IS](./documentação/imagem/Fluxoproposto.png)

## 🔄 Modelagem dos processos

A equipe utilizou a notação **BPMN** para documentar o processo atual e representar as melhorias propostas.

### AS-IS — Processo atual

O processo atual começa com o pedido realizado pelo cliente por **WhatsApp, telefone ou presencialmente**. O atendimento recebe as informações, registra a encomenda no quadro de funcionários e encaminha a demanda para os setores responsáveis.

A produção é organizada entre **panificação, confeitaria e salgados**. Depois do preparo, a expedição confere os itens. Se houver alguma pendência, o pedido retorna ao setor responsável; caso contrário, é liberado para entrega.

**[Consultar o diagrama AS-IS](./documentação/imagem/AS-IS.png)**

### TO-BE — Processo proposto

O modelo TO-BE representa o redesenho do fluxo de encomendas e entregas, buscando integrar os setores e organizar melhor o acompanhamento das solicitações.


 **[Consultar o diagrama TO-BE](./documentação/imagem/TO-BE.png)**



## 👤 Público-alvo


A solução é direcionada aos profissionais envolvidos na gestão de encomendas e nos processos internos da Padaria Vitória:

- 🧾 **Atendentes:** responsáveis pelo cadastro, consulta, alteração e cancelamento dos pedidos.
- 👩‍🍳 **Funcionários da produção:** responsáveis por visualizar as encomendas, acompanhar os prazos e registrar a conclusão dos itens.
- 📦 **Funcionários da conferência:** responsáveis por verificar os produtos preparados, identificar pendências e confirmar os pedidos prontos para retirada.
- 👨‍💼 **Gestores:** responsáveis por acompanhar o andamento dos pedidos e supervisionar as atividades operacionais da padaria.

A interface deverá considerar diferentes níveis de familiaridade com tecnologia, priorizando simplicidade e facilidade de uso.

## 🧑‍💼 Personas



As personas são **perfis fictícios** criados para representar os usuários do sistema, considerando suas atividades, dificuldades e necessidades na rotina da Padaria Vitória.

| Persona | Perfil e atividades atuais | Necessidade principal |
|---|---|---|
| 🧾 **Mariana — Atendente, 28 anos** | Recebe encomendas por WhatsApp, telefone ou presencialmente, registra informações manualmente e encaminha os pedidos para a produção. | Centralizar o cadastro, a consulta e a atualização dos pedidos, reduzindo a necessidade de registros manuais. |
| 👩‍🍳 **Carlos — Produção, 42 anos** | Consulta os pedidos registrados em quadros físicos, organiza as prioridades de preparo e informa quando os produtos estão prontos. | Visualizar as encomendas digitalmente, acompanhar os prazos e registrar a conclusão dos itens. |
| 👩‍💼 **Fernanda — Gestora, 38 anos** | Acompanha a organização dos pedidos, consulta registros e verifica o andamento das atividades dos setores. | Consultar o status das encomendas, identificar pendências e acompanhar os processos em um único sistema. |

**Fonte:** Elaborado pelos autores com base nas atividades observadas na Padaria Vitória.

## 📖 Histórias de usuários

**Quadro 1 — Histórias de usuários**

| Eu como... | Quero/preciso... | Para... |
|---|---|---|
| Atendente | Cadastrar encomendas | Organizar as solicitações dos clientes |
| Atendente | Alterar e cancelar pedidos | Manter as informações atualizadas |
| Funcionário da produção | Visualizar pedidos pendentes | Identificar o que precisa ser preparado |
| Funcionário da produção | Registrar itens concluídos | Informar o andamento da produção |
| Funcionário da expedição | Conferir os itens de cada pedido | Evitar a liberação de encomendas incompletas |
| Funcionário da expedição | Confirmar entregas | Registrar a finalização do atendimento |
| Gestor | Acompanhar o status das encomendas | Identificar pendências e organizar o trabalho |

*Fonte: elaborado pelo grupo Pãogramação, com base na proposta do sistema.*

## 📋 Requisitos do sistema

Os requisitos abaixo são **propostos** e deverão ser validados durante o desenvolvimento.

### Requisitos funcionais (RF)

**Quadro 2 — Requisitos funcionais**

| ID | Descrição | Prioridade |
|---|---|---|
| RF-001 | Permitir cadastrar encomendas | Alta |
| RF-002 | Validar os campos obrigatórios do pedido | Alta |
| RF-003 | Permitir consultar pedidos | Alta |
| RF-004 | Permitir alterar pedidos | Alta |
| RF-005 | Permitir cancelar pedidos | Alta |
| RF-006 | Encaminhar pedidos ao setor de produção | Alta |
| RF-007 | Exibir pedidos por setor responsável | Alta |
| RF-008 | Registrar a conclusão de itens produzidos | Alta |
| RF-009 | Permitir conferir os itens das encomendas | Alta |
| RF-010 | Registrar pendências de pedidos | Alta |
| RF-011 | Liberar pedidos completos para entrega | Alta |
| RF-012 | Registrar a confirmação de entrega | Alta |
| RF-013 | Gerar etiquetas de identificação | Média |
| RF-014 | Emitir comprovantes de entrega | Média |
| RF-015 | Exibir o status das encomendas | Alta |
| RF-016 | Gerenciar usuários e permissões | Média |

### Requisitos não funcionais (RNF)

**Quadro 3 — Requisitos não funcionais**

| ID | Descrição | Prioridade |
|---|---|---|
| RNF-001 | Apresentar interface responsiva | Alta |
| RNF-002 | Possuir navegação simples e intuitiva | Alta |
| RNF-003 | Exigir autenticação para áreas internas | Alta |
| RNF-004 | Proteger dados contra acessos não autorizados | Alta |
| RNF-005 | Ser compatível com navegadores modernos | Média |
| RNF-006 | Exibir mensagens claras de erro e confirmação | Média |
| RNF-007 | Preservar a integridade dos registros de pedidos | Alta |

### Restrições

**Quadro 4 — Restrições e limites iniciais**

| ID | Restrição |
|---|---|
| RE-001 | Respeitar o prazo de entrega definido pela disciplina |
| RE-002 | Considerar os recursos disponíveis à equipe |
| RE-003 | Priorizar o processo de encomendas e entregas |
| RE-004 | Adequar a solução à rotina operacional da padaria |
| RE-005 | Tratar dados de clientes com os cuidados necessários de privacidade |

## 🖥️ Protótipo e telas previstas

A etapa de prototipagem deverá representar a navegação do sistema e as funcionalidades dos principais usuários.

| Tela prevista | Finalidade |
|---|---|
| Login | Identificar o usuário |
| Painel inicial | Apresentar visão geral das encomendas |
| Cadastro de pedidos | Registrar novas solicitações |
| Consulta de pedidos | Buscar, visualizar e atualizar encomendas |
| Painel de produção | Organizar itens por setor e andamento |
| Conferência e expedição | Verificar pedidos e liberar entregas |
| Acompanhamento de entregas | Registrar a finalização das encomendas |

**Protótipos:** adicionar posteriormente o link do Figma e as capturas de tela validadas pela equipe.

## 🛠️ Metodologia de trabalho

O projeto foi organizado em etapas:

1. **Escolha do estabelecimento:** definição da Padaria Vitória como parceira da atividade;
2. **Levantamento inicial:** contato com os responsáveis e identificação do processo a ser analisado;
3. **Visita técnica:** observação dos setores, registros e práticas de trabalho;
4. **Modelagem AS-IS:** representação BPMN do processo atual;
5. **Análise e modelagem TO-BE:** identificação de oportunidades de melhoria e desenho do fluxo proposto;
6. **Especificação da solução:** definição de usuários, funcionalidades e requisitos;
7. **Prototipagem e desenvolvimento:** etapas previstas para construir e validar a aplicação.

A metodologia ágil **Scrum** foi escolhida na proposta inicial para orientar o desenvolvimento iterativo e incremental, com entregas organizadas em ciclos de trabalho.

## 🧰 Ferramentas e tecnologias

| Ferramenta / tecnologia | Utilização | Situação |
|---|---|---|
| **Bizagi Modeler** | Modelagem dos processos BPMN | Utilizado nos diagramas |
| **WhatsApp** | Comunicação e pedidos no processo atual | Observado na padaria |
| **Microsoft Excel** | Registros administrativos existentes | Observado na padaria |
| **Figma** | Criação dos protótipos de interface | Previsto / a confirmar |
| **GitHub** | Organização e versionamento do projeto | Repositório do trabalho |
| **Frontend, backend e banco de dados** | Implementação do sistema | Tecnologias ainda não confirmadas |

> A equipe deverá atualizar esta tabela quando a stack de desenvolvimento estiver definida. Não há motivo para declarar linguagens, frameworks ou banco de dados que ainda não foram escolhidos.

## 📅 Etapas e andamento

O projeto está sendo desenvolvido em etapas, conforme o cronograma estabelecido para o Trabalho Interdisciplinar da PUC Minas.

| Etapa | Atividade | Data de entrega | Pontuação | Situação |
|---|---|---|---|---|
| 01 | Escolha do tema e estabelecimento | 08/09/2026 | — | ✅ Concluída |
| 02 | Diagnóstico inicial da Padaria Vitória | 04/09/2026 | — | ✅ Realizado |
| 03 | Identificação dos processos de negócio | 29/09/2026 | 10 pontos | ✅ Concluída |
| 04 | Modelagem dos processos de negócio | 13/10/2026 | 20 pontos | 🔄 Em andamento |
| 05 | Desenvolvimento da aplicação | 01/11/2026 | 30 pontos | ⏳ Pendente |


## 🌱 Objetivos de Desenvolvimento Sustentável

O projeto pode contribuir principalmente para:

| ODS | Relação com o projeto |
|---|---|
| **ODS 8 — Trabalho Decente e Crescimento Econômico** | Melhoria da organização das atividades e da eficiência operacional |
| **ODS 9 — Indústria, Inovação e Infraestrutura** | Aplicação de tecnologia à modernização de processos |
| **ODS 12 — Consumo e Produção Responsáveis** | Possibilidade de reduzir registros em papel e melhorar a organização das encomendas |

Essas contribuições são **potenciais** e não representam impactos já mensurados.


---

<div align="center">

**🥖 Pãogramação — Trabalho Interdisciplinar 2026**

Pontifícia Universidade Católica de Minas Gerais — Campus Barreiro

*Projeto acadêmico desenvolvido a partir da análise de processos da Padaria Vitória.*

</div>
