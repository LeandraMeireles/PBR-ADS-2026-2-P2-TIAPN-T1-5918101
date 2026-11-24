## 3. Modelagem dos Processos de Negócio

<span style="color:red">Pré-requisitos: <a href="2-Especificação.md"> Especificação do Projeto</a></span>

Os processos foram modelados na notação **BPMN** com a ferramenta **Bizagi Modeler**, a partir da visita técnica e das conversas com os responsáveis pela Padaria Vitória.

### 3.1. Modelagem da situação atual (Modelagem AS IS)

O processo atual começa quando o cliente faz o pedido por **WhatsApp, telefone ou presencialmente**. O atendimento recebe as informações e registra a encomenda em anotações e no **quadro físico** dos funcionários. A partir do quadro, a demanda é encaminhada aos setores de produção.

A produção é dividida entre **padaria, confeitaria e salgados**. Cada setor consulta o quadro, prepara os itens e avisa verbalmente quando estão prontos. Depois do preparo, a expedição confere os itens do pedido. Se houver alguma pendência, o pedido retorna ao setor responsável; caso contrário, é liberado para a retirada ou entrega.

Os pedidos recorrentes de empresas e escolas são lembrados e registrados manualmente a cada entrega, e os sinais pagos via PIX são conferidos pela gerência no aplicativo do banco e anotados à parte.

![Modelo AS-IS](documentação/imagem/telas-padaria-vitoria/diagramas/AS-IS.png)

**Gargalos identificados:**

- informações do pedido espalhadas em mensagens, papel e quadro;
- alterações e cancelamentos repassados manualmente, com risco de não chegarem à produção;
- falta de visão do status de cada setor sobre um mesmo pedido;
- idas e vindas entre expedição e produção quando falta algum item;
- controle manual de recorrências, sinais e saldos a receber.

### 3.2. Descrição geral da proposta (Modelagem TO BE)

A proposta substitui o quadro físico e as anotações pelo **SIPO (Sistema Web Integrado de Pedidos e Operações)**. O pedido passa a ser registrado uma única vez e fica visível para todos os setores envolvidos, cada um com a sua visão:

- a **gerência** cadastra pedidos e recorrências, aprova os sinais via PIX e acompanha os indicadores;
- cada **setor de produção** vê apenas os seus itens, ordenados por dia e horário de entrega, e atualiza o status com um clique;
- o **balcão** recebe na fila de montagem apenas os pedidos prontos, confere os itens, registra a pesagem e liquida o saldo; se faltar algo, devolve o pedido ao setor com o motivo registrado.

![Fluxo proposto](documentação/imagem/telas-padaria-vitoria/diagramas/Fluxoproposto.png)

![Modelo TO-BE](documentação/imagem/telas-padaria-vitoria/diagramas/TO-BE.png)

**Oportunidades de melhoria:**

- registro único do pedido, eliminando a transcrição para o quadro;
- recorrências geradas automaticamente, com opção de pular, pausar ou cancelar;
- status de cada setor visível em tempo real para a gerência e o balcão;
- devolução à produção registrada com setor e motivo, permitindo identificar falhas recorrentes;
- controle centralizado de sinais, saldos e faturamento, com exportação em CSV.

**Limites da solução:** o sistema não realiza o pagamento via PIX, apenas registra sua aprovação; não controla a entrega a domicílio; e o catálogo digital envia os pedidos pelo WhatsApp, cabendo à padaria confirmá-los e registrá-los no sistema.

**Alinhamento com o negócio:** a solução apoia o objetivo da padaria de atender clientes recorrentes com pontualidade, reduzir o retrabalho entre os setores e ter informações confiáveis para a gestão.

### 3.3. Modelagem dos processos

**[PROCESSO 1 — Gestão de pedidos recorrentes](documentação/processo/processo-1-gestao-de-pedidos-recorrentes.md "Detalhamento do Processo 1.")** — A gerência cadastra a recorrência do cliente (empresa ou escola), com dias, horário e produtos. A cada data de fornecimento, o pedido é gerado e enviado à produção. A gerência pode editar, pular a entrega do dia, pausar, reativar ou cancelar a recorrência.

**[PROCESSO 2 — Produção por setor](documentação/processo/processo-2-producao-por-setor.md "Detalhamento do Processo 2.")** — O pedido é dividido entre padaria, confeitaria e salgados. Cada setor visualiza os seus itens, marca-os como *em preparo* e depois como *concluído*. Pedidos com o prazo vencido são sinalizados como atrasados. Quando todos os setores concluem, o pedido segue para o balcão.

**[PROCESSO 3 — Conferência e liquidação no balcão](documentação/processo/processo-3-conferencia-e-liquidacao-no-balcao.md "Detalhamento do Processo 3.")** — O balconista seleciona o pedido na fila de montagem, confere os itens e registra a pesagem dos produtos vendidos por kg. Se houver pendência, devolve o pedido ao setor responsável com o motivo. Se estiver completo, cobra o saldo devedor e liquida o pedido.

**[PROCESSO 4 — Aprovação de sinal e faturamento](documentação/processo/processo-4-aprovacao-de-sinal-e-faturamento.md "Detalhamento do Processo 4.")** — Para pedidos que exigem sinal, a gerência confere o PIX recebido e aprova ou rejeita o pagamento no sistema. Os valores faturados ficam disponíveis para consulta e exportação por empresa.
