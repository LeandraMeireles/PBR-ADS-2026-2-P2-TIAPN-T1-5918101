### 3.3.2 Processo 2 – Produção por setor

O processo ocorre nos setores de produção da Padaria Vitória — **padaria, confeitaria e salgados** — no módulo **Produção** do SIPO. Cada funcionário vê apenas os itens do seu setor; a gerência acompanha todos os setores.

- **Início:** pedido liberado para produção (gerado por uma recorrência ou cadastrado pela gerência).
- **Fim:** todos os setores envolvidos concluem os seus itens e o pedido segue para a fila de montagem do balcão.
- **Participantes:** padeiro, confeiteira, salgadeiro (executam) e gerência (acompanha).
- **Tarefas:** visualizar os pedidos do setor e atualizar o status de produção de cada pedido.
- **Produtos do processo:** itens produzidos e status de produção atualizados por setor.

##### 3.3.2.1 Modelagem BPMN

O processo faz parte do modelo TO-BE do fluxo de encomendas:

![Modelo TO-BE](../imagem/telas-padaria-vitoria/diagramas/TO-BE.png "Modelo BPMN TO-BE.")

##### 3.3.2.2 Detalhamento das atividades do usuário (user tasks)

**Visualizar pedidos do setor**

Atividade de consulta: os pedidos são exibidos agrupados por dia de entrega, com o limite de produção de 1 hora antes da entrega.

| **Campo**       | **Tipo**         | **Restrições** | **Valor default** |
| ---             | ---              | ---            | ---               |
| Código do pedido | Caixa de texto  | somente leitura |                  |
| Dia de entrega  | Seleção única (Seg a Dom) | somente leitura |         |
| Horário de entrega | Hora          | somente leitura |                  |
| Cliente         | Caixa de texto   | somente leitura |                  |
| Itens do setor  | Área de texto    | somente leitura |                  |
| Indicador de atraso | Seleção única (no prazo, atrasado) | somente leitura | no prazo |

| **Comandos**         |  **Destino**                   | **Tipo** |
| ---                  | ---                            | ---      |
| Pronto               | Atividade "Atualizar status do setor" | default |

**Atualizar status do setor**

| **Campo**       | **Tipo**         | **Restrições** | **Valor default** |
| ---             | ---              | ---            | ---               |
| Status de produção | Seleção única (pendente, em preparo, concluído) | o usuário só altera itens do próprio setor | pendente |

| **Comandos**         |  **Destino**                   | **Tipo** |
| ---                  | ---                            | ---      |
| Confirmar (Pronto)   | Status do setor marcado como concluído; se todos os setores concluíram, o pedido segue para o Processo 3 (Balcão) | default |

##### 3.3.2.3 Wireframes (user tasks)

![Produção — padaria](../imagem/telas-padaria-vitoria/setores/padeiro/padeiro-producao.png)

![Produção — padaria (status)](../imagem/telas-padaria-vitoria/setores/padeiro/padeiro-producao-status.png)

![Produção — confeitaria](../imagem/telas-padaria-vitoria/setores/confeiteira/confeiteira-producao.png)

![Produção — salgados](../imagem/telas-padaria-vitoria/setores/salgadeiro/salgadeiro-producao.png)

![Produção — visão da gerência](../imagem/telas-padaria-vitoria/setores/admin/4.producao/producao-1.png)
