### 3.3.4 Processo 4 – Aprovação de sinal e faturamento

O processo ocorre no setor administrativo da Padaria Vitória, no módulo **Financeiro** do SIPO (acesso restrito ao perfil Gerência).

- **Início:** cliente envia o comprovante do sinal pago via PIX para um pedido, ou a gerência precisa consultar o faturamento.
- **Fim:** pagamento aprovado (pedido segue o fluxo) ou rejeitado; faturamento consultado ou exportado em CSV.
- **Participantes:** gerência (executa) e cliente (paga o sinal).
- **Tarefas:** analisar os pagamentos PIX pendentes e consultar/exportar o faturamento por empresa.
- **Produtos do processo:** pagamentos aprovados ou rejeitados e planilha de faturamento (CSV).

##### 3.3.4.1 Modelagem BPMN

O processo faz parte do modelo TO-BE do fluxo de encomendas:

![Modelo TO-BE](../imagem/telas-padaria-vitoria/diagramas/TO-BE.png "Modelo BPMN TO-BE.")

##### 3.3.4.2 Detalhamento das atividades do usuário (user tasks)

**Analisar pagamento PIX**

| **Campo**       | **Tipo**         | **Restrições** | **Valor default** |
| ---             | ---              | ---            | ---               |
| Código do pedido | Caixa de texto  | somente leitura |                  |
| Cliente         | Caixa de texto   | somente leitura |                  |
| Tipo de pedido  | Seleção única (avulso, recorrente) | somente leitura | |
| Valor total     | Número           | somente leitura |                  |
| Sinal recebido  | Número           | somente leitura |                  |
| Saldo na retirada | Número         | somente leitura |                  |
| Itens do pedido | Área de texto    | somente leitura |                  |

| **Comandos**         |  **Destino**                   | **Tipo** |
| ---                  | ---                            | ---      |
| Aprovar              | Pagamento aprovado; pedido segue o fluxo normal | default |
| Rejeitar             | Pagamento rejeitado; pedido retorna ao atendimento | |

**Exportar faturamento**

| **Campo**       | **Tipo**         | **Restrições** | **Valor default** |
| ---             | ---              | ---            | ---               |
| Buscar empresa  | Caixa de texto   | mínimo de 3 caracteres |           |
| Empresas        | Seleção múltipla | ao menos uma empresa (ou "Todas as empresas") | Todas as empresas |

| **Comandos**         |  **Destino**                   | **Tipo** |
| ---                  | ---                            | ---      |
| Exportar (.csv)      | Download do arquivo CSV com o faturamento selecionado | default |

##### 3.3.4.3 Wireframes (user tasks)

![Aprovações PIX](../imagem/telas-padaria-vitoria/setores/admin/6.financeiro/admin-financeiro-aprovacoes-pix.png)

![Exportação de planilhas](../imagem/telas-padaria-vitoria/setores/admin/6.financeiro/admin-financeiro-exportacoes-planilha.png)
