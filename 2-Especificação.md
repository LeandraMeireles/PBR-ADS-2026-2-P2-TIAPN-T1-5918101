# Especificações do Projeto

<span style="color:red">Pré-requisitos: <a href="1-Contexto.md"> Documentação de Contexto</a></span>

Esta seção define o problema e a solução a partir da perspectiva dos usuários da Padaria Vitória. A especificação foi construída com base na visita técnica, nas conversas com os responsáveis e na modelagem BPMN do processo atual. As técnicas utilizadas foram:

- **Personas**, para representar os perfis de usuários observados;
- **Histórias de usuário**, para levantar as necessidades de cada perfil;
- **Requisitos funcionais e não funcionais**, classificados por prioridade;
- **Restrições**, para delimitar o escopo do projeto.

## Personas

As personas são perfis fictícios criados a partir das atividades observadas na padaria.

**Fernanda — Gestora, 38 anos.** Coordena a operação da Padaria Vitória. Recebe pedidos de clientes avulsos e de empresas e escolas que compram toda semana, confere os sinais pagos via PIX e acompanha o faturamento em planilhas. Passa boa parte do dia respondendo mensagens no WhatsApp para confirmar pedidos e repassar alterações aos setores. Precisa enxergar o andamento de todos os pedidos em um só lugar e reduzir o tempo gasto com controle manual.

**Mariana — Atendente, 28 anos.** Atende clientes no balcão e pelo WhatsApp. Anota as encomendas em papel e as escreve no quadro dos funcionários. Na hora da retirada, precisa montar o pedido, conferir se todos os itens estão prontos e cobrar o saldo restante. Quer saber rapidamente o que falta em cada pedido e quanto o cliente ainda deve pagar.

**Carlos — Padeiro, 42 anos.** Trabalha na produção desde a madrugada. Consulta o quadro físico para saber quantos pães precisa preparar e para quando. Não tem muito tempo para usar sistemas durante o preparo e prefere telas simples. Precisa ver apenas os pedidos do seu setor, ordenados pelo horário de entrega, e marcar com um toque quando terminou.

**Cliente — Escola ou empresa parceira.** Recebe pães e salgados em dias e horários fixos da semana. Às vezes precisa pular uma entrega, como em um feriado, ou alterar as quantidades. Precisa que essas mudanças cheguem à padaria sem falhas.

## Histórias de Usuários

### Gerência e recorrências

|EU COMO... `PERSONA`| QUERO/PRECISO ... `FUNCIONALIDADE` |PARA ... `MOTIVO/VALOR`                 |
|--------------------|------------------------------------|----------------------------------------|
| Gestora | Cadastrar pedidos recorrentes de empresas e escolas | Não precisar registrar o mesmo pedido toda semana |
| Gestora | Editar, pausar, pular a entrega do dia ou cancelar uma recorrência | Manter os pedidos atualizados conforme a necessidade do cliente |
| Gestora | Visualizar um painel com pedidos do dia, faturamento e pendências | Acompanhar a operação em um único lugar |
| Gestora | Cadastrar, editar e excluir produtos | Manter o catálogo e os preços atualizados |
| Gestora | Gerar relatórios e exportar dados em CSV | Analisar o desempenho da padaria |
| Gestora | Gerenciar usuários e seus perfis | Controlar quem acessa cada parte do sistema |

### Produção

|EU COMO... `PERSONA`| QUERO/PRECISO ... `FUNCIONALIDADE` |PARA ... `MOTIVO/VALOR`                 |
|--------------------|------------------------------------|----------------------------------------|
| Padeiro, confeiteira ou salgadeiro | Visualizar apenas os pedidos do meu setor, agrupados por dia e horário de entrega | Saber o que preparar primeiro |
| Padeiro, confeiteira ou salgadeiro | Marcar os itens como "em preparo" e "concluído" | Informar o andamento aos demais setores |
| Padeiro, confeiteira ou salgadeiro | Ver quais pedidos estão atrasados | Priorizar as entregas urgentes |

### Balcão e financeiro

|EU COMO... `PERSONA`| QUERO/PRECISO ... `FUNCIONALIDADE` |PARA ... `MOTIVO/VALOR`                 |
|--------------------|------------------------------------|----------------------------------------|
| Atendente | Ver a fila de pedidos aguardando montagem | Organizar as retiradas |
| Atendente | Devolver um pedido à produção, informando o setor e o motivo | Corrigir pedidos incompletos antes da entrega |
| Atendente | Registrar a pesagem dos itens vendidos por kg e liquidar o saldo | Cobrar o valor correto do cliente |
| Gestora | Aprovar ou rejeitar sinais pagos via PIX | Liberar apenas pedidos com pagamento confirmado |

### Cliente

|EU COMO... `PERSONA`| QUERO/PRECISO ... `FUNCIONALIDADE` |PARA ... `MOTIVO/VALOR`                 |
|--------------------|------------------------------------|----------------------------------------|
| Cliente | Consultar os produtos por categoria, com preços e opções | Escolher o que encomendar |
| Cliente | Montar um carrinho e enviar o pedido pelo WhatsApp | Encomendar de forma rápida e organizada |

## Requisitos

As tabelas a seguir apresentam os requisitos que detalham o escopo do projeto. A prioridade foi definida pelo grupo conforme a importância de cada requisito para o fluxo de encomendas: requisitos essenciais receberam prioridade **ALTA**; requisitos importantes, mas que não impedem o fluxo principal, **MÉDIA**; e melhorias desejáveis, **BAIXA**.

### Requisitos Funcionais

|ID    | Descrição do Requisito  | Prioridade |
|------|-----------------------------------------|----|
|RF-001| Permitir que o usuário faça login e seja direcionado à tela do seu perfil | ALTA |
|RF-002| Permitir cadastrar pedidos recorrentes, com cliente, data, horário e produtos | ALTA |
|RF-003| Permitir editar pedidos recorrentes | ALTA |
|RF-004| Permitir pular a entrega do dia, pausar, reativar e cancelar uma recorrência | ALTA |
|RF-005| Exibir os pedidos em produção filtrados pelo setor do usuário | ALTA |
|RF-006| Permitir atualizar o status de produção de um setor (pendente, em preparo, concluído) | ALTA |
|RF-007| Sinalizar pedidos em produção que estejam atrasados | ALTA |
|RF-008| Exibir a fila de pedidos aguardando montagem no balcão | ALTA |
|RF-009| Permitir devolver um pedido à produção, informando setor e motivo | ALTA |
|RF-010| Permitir liquidar o pedido no balcão, registrando o valor cobrado | ALTA |
|RF-011| Permitir aprovar ou rejeitar sinais pagos via PIX | ALTA |
|RF-012| Permitir cadastrar, editar, listar e excluir produtos | ALTA |
|RF-013| Exibir painel com pedidos do dia, faturamento e pendências | MÉDIA |
|RF-014| Gerar relatórios por período e exportar dados em CSV | MÉDIA |
|RF-015| Exportar o faturamento por empresa em CSV | MÉDIA |
|RF-016| Exibir notificações de pendências ao usuário | MÉDIA |
|RF-017| Disponibilizar catálogo digital com envio do pedido pelo WhatsApp | MÉDIA |
|RF-018| Permitir configurar preferências de aparência, como o modo escuro | BAIXA |

### Requisitos não Funcionais

|ID     | Descrição do Requisito  |Prioridade |
|-------|-------------------------|----|
|RNF-001| O sistema deve exigir autenticação (JWT) para acessar as áreas internas | ALTA |
|RNF-002| Cada perfil deve acessar apenas os módulos permitidos (gerência, produção por setor e balcão) | ALTA |
|RNF-003| As senhas devem ser armazenadas com hash (BCrypt) | ALTA |
|RNF-004| A interface deve ser responsiva para computador e celular | ALTA |
|RNF-005| A navegação deve ser simples e intuitiva para usuários com pouca familiaridade com tecnologia | ALTA |
|RNF-006| O sistema deve preservar a integridade dos registros de pedidos | ALTA |
|RNF-007| O sistema deve exibir mensagens claras de erro e confirmação | MÉDIA |
|RNF-008| A API deve retornar erros no formato padronizado ProblemDetails (RFC 7807) | MÉDIA |
|RNF-009| O sistema deve ser compatível com os navegadores modernos | MÉDIA |

## Restrições

O projeto está restrito pelos itens apresentados na tabela a seguir.

|ID| Restrição                                             |
|--|-------------------------------------------------------|
|01| O projeto deverá ser entregue dentro do prazo definido pela disciplina no 2º semestre de 2026 |
|02| A solução deve ser desenvolvida com os recursos e as ferramentas disponíveis à equipe |
|03| O escopo prioriza o processo de encomendas, produção e retirada; a entrega a domicílio não está incluída |
|04| A solução deve se adequar à rotina operacional e aos setores existentes na padaria |
|05| Os dados de clientes devem ser tratados com os cuidados de privacidade previstos na LGPD |
|06| O sistema não realiza a cobrança via PIX; a confirmação do sinal é registrada manualmente pela gerência |
