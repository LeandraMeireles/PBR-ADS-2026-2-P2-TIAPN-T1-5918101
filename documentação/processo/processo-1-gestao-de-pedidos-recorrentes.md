### 3.3.1 Processo 1 – Gestão de pedidos recorrentes

O processo ocorre no setor administrativo da Padaria Vitória e é executado pela **gerência**, no módulo **Recorrência** do SIPO (acesso restrito ao perfil Gerência).

- **Início:** solicitação de fornecimento recorrente por um cliente (empresa ou escola) ou alteração em uma recorrência existente.
- **Fim:** recorrência registrada com o status adequado (ativa, pulada hoje, pausada ou cancelada), gerando automaticamente os pedidos nas datas de fornecimento.
- **Participantes:** gerência (executa) e cliente recorrente (solicita).
- **Tarefas:** cadastrar recorrência, editar recorrência e aplicar ações (pular hoje, pausar, reativar e cancelar definitivamente).
- **Produtos do processo:** recorrência cadastrada/atualizada e pedidos gerados para a produção.

##### 3.3.1.1 Modelagem BPMN

O processo faz parte do modelo TO-BE do fluxo de encomendas:

![Modelo TO-BE](../imagem/telas-padaria-vitoria/diagramas/TO-BE.png "Modelo BPMN TO-BE.")

##### 3.3.1.2 Detalhamento das atividades do usuário (user tasks)

**Cadastrar recorrência**

| **Campo**       | **Tipo**         | **Restrições** | **Valor default** |
| ---             | ---              | ---            | ---               |
| Nome do cliente | Caixa de texto   | obrigatório    |                   |
| Tipo de cliente | Seleção única (empresa, escola) | obrigatório | escola |
| Data de entrega | Data             | obrigatório    |                   |
| Horário de entrega | Hora          | obrigatório    |                   |
| Produtos        | Tabela (quantidade + produto) | ao menos um item |      |
| Valor           | Número           | não negativo   |                   |

| **Comandos**         |  **Destino**                   | **Tipo** |
| ---                  | ---                            | ---      |
| Salvar               | Lista de recorrências (recorrência ativa) | default |
| Cancelar             | Lista de recorrências, sem salvar | cancel |

**Editar recorrência**

| **Campo**       | **Tipo**         | **Restrições** | **Valor default** |
| ---             | ---              | ---            | ---               |
| Nome do cliente | Caixa de texto   | obrigatório    | valor atual       |
| Data de entrega | Data             | obrigatório    | valor atual       |
| Horário de entrega | Hora          | obrigatório    | valor atual       |
| Produtos        | Tabela (quantidade + produto) | ao menos um item | valores atuais |

| **Comandos**         |  **Destino**                   | **Tipo** |
| ---                  | ---                            | ---      |
| Salvar alterações    | Lista de recorrências atualizada | default |
| Cancelar             | Lista de recorrências, sem salvar | cancel |

**Aplicar ação na recorrência (pular hoje, pausar, reativar ou cancelar)**

| **Campo**       | **Tipo**         | **Restrições** | **Valor default** |
| ---             | ---              | ---            | ---               |
| Confirmação da ação | Seleção única (confirmar) | exibida em modal de confirmação | |

| **Comandos**         |  **Destino**                   | **Tipo** |
| ---                  | ---                            | ---      |
| Confirmar            | Recorrência com o novo status (pulada hoje, pausada, ativa ou cancelada) | default |
| Voltar               | Lista de recorrências, sem alterar | cancel |

##### 3.3.1.3 Wireframes (user tasks)

![Lista de recorrências](../imagem/telas-padaria-vitoria/setores/admin/3.recorrencia/admin-recorrencia.png)

![Nova recorrência](../imagem/telas-padaria-vitoria/setores/admin/3.recorrencia/admin-nova-recorrencia.png)

![Editar recorrência](../imagem/telas-padaria-vitoria/setores/admin/3.recorrencia/admin-editar-recorrencia.png)

![Pular pedido de hoje](../imagem/telas-padaria-vitoria/setores/admin/3.recorrencia/admin-pular-pedido-hoje.png)

![Pausar recorrência](../imagem/telas-padaria-vitoria/setores/admin/3.recorrencia/admin-recorrencia-pausar-producao.png)

![Cancelar recorrência](../imagem/telas-padaria-vitoria/setores/admin/3.recorrencia/admin-cancelar-recorrencia.png)
