# Introdução

A **Padaria Vitória** é um estabelecimento que, além do atendimento de balcão, fornece produtos de panificação, confeitaria e salgados para clientes avulsos e para clientes recorrentes, como empresas e escolas. O volume de encomendas exige que as informações circulem entre o atendimento, os setores de produção e a expedição.

Este trabalho, desenvolvido pelo grupo **Pãogramação** no Trabalho Interdisciplinar do curso de Sistemas de Informação da PUC Minas (Campus Barreiro), analisa o processo de encomendas da padaria e propõe o **SIPO (Sistema Web Integrado de Pedidos e Operações)** para centralizar esse fluxo. O levantamento foi feito a partir de contato com os responsáveis, de uma visita técnica e da modelagem dos processos em BPMN.

## Problema

Hoje, as encomendas da Padaria Vitória chegam por **WhatsApp, telefone ou presencialmente**. O atendimento registra as informações em **anotações em papel e em um quadro físico** de funcionários, e a produção consulta esse quadro para saber o que preparar. Os registros administrativos ficam em planilhas do **Microsoft Excel**.

A produção é dividida em três setores: **padaria, confeitaria e salgados**. Um mesmo pedido pode envolver itens de mais de um setor, e a expedição só consegue liberar a encomenda quando todos os itens estão prontos e conferidos. Quando falta algo, o pedido volta ao setor responsável.

Essa forma de trabalho gera dificuldades como:

- informações de um mesmo pedido espalhadas em mensagens, papéis e quadros;
- alterações e cancelamentos repassados manualmente entre os setores;
- dificuldade de saber, em um único lugar, em que etapa cada encomenda está;
- retrabalho na conferência dos itens antes da entrega;
- controle manual dos pedidos recorrentes de empresas e escolas;
- acompanhamento manual dos sinais pagos via PIX e do saldo a cobrar na retirada.

## Objetivos

### Objetivo geral

Desenvolver o SIPO, um sistema web integrado para a gestão administrativa e operacional das encomendas da Padaria Vitória, centralizando as informações e melhorando a comunicação entre atendimento, produção e expedição.

### Objetivos específicos

- **Gestão de encomendas recorrentes:** permitir cadastrar, alterar, pausar, pular e cancelar pedidos recorrentes de empresas e escolas.
- **Acompanhamento da produção por setor:** exibir a cada setor (padaria, confeitaria e salgados) apenas os itens sob sua responsabilidade, com prazos e status de preparo.
- **Conferência e liquidação no balcão:** organizar a fila de montagem, permitir devolver pedidos incompletos à produção e registrar o pagamento do saldo na retirada.
- **Controle financeiro:** aprovar ou rejeitar sinais pagos via PIX e exportar o faturamento por empresa.
- **Informação gerencial:** oferecer painel e relatórios com indicadores da operação.
- **Controle de acesso:** restringir cada usuário às funcionalidades do seu perfil e setor.

## Justificativa

A padaria atende clientes recorrentes que dependem de entregas pontuais, muitas vezes no início da manhã. Um erro de comunicação, como um pedido alterado que não chega à produção ou um item esquecido na montagem, afeta diretamente o cliente e gera retrabalho e desperdício.

Durante a visita técnica, o grupo observou que o fluxo depende da memória e da atualização manual dos funcionários. Por isso, os objetivos específicos priorizam:

- a **produção por setor**, pois é onde o pedido se divide e onde surgem os atrasos;
- a **conferência no balcão**, pois é o último ponto de controle antes da entrega;
- as **recorrências**, pois representam uma parte relevante e repetitiva da demanda.

A digitalização desse processo também contribui potencialmente para os ODS 8 (Trabalho Decente e Crescimento Econômico), 9 (Indústria, Inovação e Infraestrutura) e 12 (Consumo e Produção Responsáveis), por meio da melhor organização do trabalho e da redução de registros em papel. Esses impactos ainda não foram mensurados.

## Público-Alvo

O sistema é voltado aos profissionais envolvidos no processo de encomendas da Padaria Vitória:

| Perfil | Atividades | Relação com a tecnologia |
|---|---|---|
| **Gerência / administração** | Recebe e organiza pedidos, gerencia recorrências, aprova pagamentos e acompanha a operação. | Usa computador, WhatsApp e planilhas no dia a dia. |
| **Produção (padeiros, confeiteiras e salgadeiros)** | Prepara os itens do seu setor e informa quando estão prontos. | Contato principalmente com celular; o uso precisa ser rápido e com poucos cliques durante o trabalho. |
| **Balcão / expedição** | Monta e confere os pedidos, cobra o saldo e entrega ao cliente. | Familiaridade intermediária; precisa de informações claras na hora da retirada. |
| **Clientes** (catálogo digital) | Consultam produtos e enviam pedidos. | Usam o celular e o WhatsApp. |

Hierarquicamente, a gerência supervisiona os setores de produção e o balcão. Como os usuários têm diferentes níveis de familiaridade com tecnologia, a interface prioriza simplicidade, botões grandes e linguagem do próprio negócio. As personas estão detalhadas na [Especificação do Projeto](2-Especificação.md).
