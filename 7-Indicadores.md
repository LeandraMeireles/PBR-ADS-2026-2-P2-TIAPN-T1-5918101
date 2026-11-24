## 7. Indicadores de desempenho

Os indicadores abaixo foram definidos para acompanhar o processo de encomendas da Padaria Vitória. Todas as informações necessárias para calculá-los estão no modelo relacional apresentado no [Projeto da Solução](4-Projeto-Solucao.md).

| **Indicador** | **Objetivos** | **Descrição** | **Fonte de dados** | **Fórmula de cálculo** |
| ---           | ---           | ---           | ---             | ---             |
| Taxa de pedidos concluídos | Medir a capacidade da padaria de atender as encomendas | Percentual de pedidos com status concluído em relação ao total de pedidos do período | Tabela `pedido` (`status`, `data_fornecimento`) | (número de pedidos concluídos / número total de pedidos) * 100 |
| Taxa de cancelamento de pedidos | Identificar perdas e falhas no atendimento | Percentual de pedidos cancelados no período | Tabela `pedido` (`status`, `data_fornecimento`) | (número de pedidos cancelados / número total de pedidos) * 100 |
| Participação de cada setor na produção | Distribuir melhor a carga de trabalho entre padaria, confeitaria e salgados | Percentual de itens produzidos por cada setor no período | Tabelas `item_pedido`, `produto` (`id_setor`) e `setor` | (quantidade de itens do setor / quantidade total de itens) * 100 |
| Faturamento por cliente | Identificar os clientes mais relevantes para a padaria | Soma do valor dos itens vendidos a cada cliente no período | Tabelas `pedido`, `item_pedido`, `produto` (`preco_venda`) e `cliente` | Σ (quantidade * preço de venda) dos itens dos pedidos do cliente |
| Participação dos pedidos recorrentes | Avaliar a importância das recorrências na demanda total | Percentual de pedidos gerados a partir de uma programação recorrente | Tabela `pedido` (`id_programacao`) | (número de pedidos com `id_programacao` preenchido / número total de pedidos) * 100 |
| Recorrências ativas | Acompanhar a carteira de clientes recorrentes | Número de programações em vigor na data de referência | Tabela `programacao_pedido` (`data_inicio`, `data_fim`) | número de programações com `data_inicio` ≤ hoje e (`data_fim` nula ou ≥ hoje) |

**Metas:**

As metas de cada indicador ainda não foram definidas, pois o sistema ainda não possui dados reais de operação. Elas serão preenchidas junto com a gerência da Padaria Vitória após a validação da solução e a coleta dos primeiros registros.

| **Indicador** | **Meta** | **Periodicidade** |
| --- | --- | --- |
| Taxa de pedidos concluídos | _a definir_ | mensal |
| Taxa de cancelamento de pedidos | _a definir_ | mensal |
| Participação de cada setor na produção | _a definir_ | mensal |
| Faturamento por cliente | _a definir_ | mensal |
| Participação dos pedidos recorrentes | _a definir_ | mensal |
| Recorrências ativas | _a definir_ | mensal |

### 7.1. Gráficos dos Indicadores de desempenho

Os indicadores são apresentados nas telas de **Dashboard** e **Relatórios** do sistema. Os gráficos abaixo ainda usam dados simulados, pois o banco de dados ainda não possui registros de pedidos e faturamento.

**Faturamento dos últimos 7 dias e itens por setor (Dashboard):**

![Dashboard](documentação/imagem/telas-padaria-vitoria/setores/admin/2.dashboard/admin-dashboard.png)

**Faturamento por setor e pedidos por status (Relatórios):**

![Relatórios](documentação/imagem/telas-padaria-vitoria/setores/admin/8.relatorios/relatorios.png)
