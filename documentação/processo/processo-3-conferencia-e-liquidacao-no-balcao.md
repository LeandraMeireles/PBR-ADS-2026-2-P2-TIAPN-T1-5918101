### 3.3.3 Processo 3 – Conferência e liquidação no balcão

O processo ocorre no **balcão (expedição)** da Padaria Vitória, no módulo **Balcão** do SIPO (perfis Balcão e Gerência).

- **Início:** pedido com a produção concluída entra na fila "Aguardando Montagem".
- **Fim:** pedido liquidado e entregue ao cliente, ou devolvido à produção quando há pendência.
- **Participantes:** balconista (executa), setores de produção (recebem devoluções) e cliente (retira o pedido).
- **Tarefas:** selecionar o pedido na fila, conferir os itens e a pesagem, devolver à produção quando necessário e liquidar o pedido.
- **Produtos do processo:** pedido conferido, saldo cobrado e pedido liquidado (ou devolução registrada com setor e motivo).

##### 3.3.3.1 Modelagem BPMN

O processo faz parte do modelo TO-BE do fluxo de encomendas:

![Modelo TO-BE](../imagem/telas-padaria-vitoria/diagramas/TO-BE.png "Modelo BPMN TO-BE.")

##### 3.3.3.2 Detalhamento das atividades do usuário (user tasks)

**Selecionar pedido na fila de montagem**

| **Campo**       | **Tipo**         | **Restrições** | **Valor default** |
| ---             | ---              | ---            | ---               |
| Buscar pedido   | Caixa de texto   |                |                   |

| **Comandos**         |  **Destino**                   | **Tipo** |
| ---                  | ---                            | ---      |
| Selecionar pedido    | Atividade "Conferir itens e pesagem" | default |

**Conferir itens e pesagem**

| **Campo**       | **Tipo**         | **Restrições** | **Valor default** |
| ---             | ---              | ---            | ---               |
| Itens do pedido | Tabela (item, peso, preço, total) | somente leitura |      |
| Peso (itens vendidos por kg) | Número | em kg; não negativo |          |
| Total do pedido | Número           | calculado pelo sistema |           |
| Sinal pago      | Número           | somente leitura |                  |
| Saldo devedor   | Número           | calculado pelo sistema |           |

| **Comandos**         |  **Destino**                   | **Tipo** |
| ---                  | ---                            | ---      |
| Liquidar             | Atividade "Liquidar pedido"    | default  |
| Devolver à produção  | Atividade "Devolver pedido à produção" | |

**Devolver pedido à produção**

| **Campo**       | **Tipo**         | **Restrições** | **Valor default** |
| ---             | ---              | ---            | ---               |
| Setor responsável | Seleção única (padaria, confeitaria, salgados) | obrigatório | |
| Motivo da devolução | Área de texto | obrigatório    |                   |

| **Comandos**         |  **Destino**                   | **Tipo** |
| ---                  | ---                            | ---      |
| Confirmar devolução  | Processo 2 (Produção por setor), com o motivo registrado | default |
| Cancelar             | Atividade "Conferir itens e pesagem", sem alterar | cancel |

**Liquidar pedido**

| **Campo**       | **Tipo**         | **Restrições** | **Valor default** |
| ---             | ---              | ---            | ---               |
| Valor total cobrado | Número       | obrigatório; não negativo | saldo devedor calculado |

| **Comandos**         |  **Destino**                   | **Tipo** |
| ---                  | ---                            | ---      |
| Confirmar liquidação | Fim do processo (pedido removido da fila e faturamento registrado) | default |
| Cancelar             | Atividade "Conferir itens e pesagem", sem alterar | cancel |

##### 3.3.3.3 Wireframes (user tasks)

![Fila de montagem](../imagem/telas-padaria-vitoria/setores/admin/5.balcao/fila-de-montagem.png)
