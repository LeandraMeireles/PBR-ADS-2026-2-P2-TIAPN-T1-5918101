## 8. Conclusão

<span style="color:red">Pré-requisitos: <a href="6-Interface-Sistema.md"> Interface do Sistema</a></span>

O trabalho partiu da análise do processo de encomendas da Padaria Vitória, que dependia de mensagens de WhatsApp, anotações em papel e de um quadro físico para comunicar os pedidos entre atendimento, produção e expedição. A modelagem AS-IS evidenciou os principais gargalos: informações dispersas, alterações repassadas manualmente, falta de visão do status de cada setor e retrabalho na conferência dos pedidos.

Como resposta, o grupo **Pãogramação** desenvolveu o **SIPO (Sistema Web Integrado de Pedidos e Operações)**, que centraliza o pedido em um único registro e oferece a cada perfil a visão de que precisa. Os principais resultados obtidos foram:

- **gestão de recorrências**, com cadastro, edição, pausa, pulo de entrega e cancelamento dos pedidos de empresas e escolas;
- **produção por setor**, em que padaria, confeitaria e salgados veem apenas os seus itens, ordenados pelo horário de entrega, e registram a conclusão com um clique;
- **conferência no balcão**, com fila de montagem, devolução à produção com motivo registrado e cálculo do saldo devedor;
- **controle financeiro**, com aprovação de sinais via PIX e exportação do faturamento por empresa;
- **painel e relatórios** com indicadores da operação;
- **controle de acesso** por perfil e setor, com autenticação JWT;
- **catálogo digital**, que organiza os pedidos enviados pelos clientes via WhatsApp.

**Limitações da solução:**

- o banco de dados ainda não tem registros de pedidos e faturamento; por isso, algumas telas e indicadores exibem dados simulados;
- o sistema registra a aprovação do PIX, mas não se integra ao banco para confirmar o pagamento automaticamente;
- os pedidos do catálogo chegam pelo WhatsApp e precisam ser registrados manualmente no sistema;
- a entrega a domicílio não faz parte do escopo;
- os indicadores ainda não foram medidos com dados reais, e as metas ainda serão definidas com a gerência.

**Sugestões de trabalhos futuros:**

- validar a solução com os responsáveis pela Padaria Vitória e realizar os ajustes apontados;
- registrar pedidos reais no sistema e realizar testes com os funcionários da padaria;
- integrar o catálogo digital diretamente ao sistema, gerando o pedido sem passar pelo WhatsApp;
- integrar a confirmação de pagamentos PIX por meio de uma API bancária;
- incluir o controle de estoque de insumos a partir dos pedidos;
- desenvolver notificações automáticas ao cliente sobre o andamento do pedido;
- medir o impacto da solução nos indicadores definidos, comparando a situação antes e depois da implantação.
