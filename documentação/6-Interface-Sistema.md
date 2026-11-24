
# 6. Interface do Sistema

<span style="color:red">Pré-requisitos: <a href="4-Projeto-Solucao.md"> Projeto da Solução</a></span>

O sistema tem um menu lateral com os módulos disponíveis para cada perfil. A **gerência** acessa todos os módulos; os perfis de **produção** (padeiro, confeiteira e salgadeiro) acessam apenas a produção do seu setor; e o **balcão** acessa a fila de montagem. Quando o banco de dados ainda não tem registros de um módulo, a tela exibe dados simulados e avisa isso na própria interface.

## 6.1. Tela principal do sistema

**Login.** O usuário informa login e senha e é direcionado automaticamente para a tela do seu perfil.

![Login](imagem/telas-padaria-vitoria/setores/admin/1.login/login.png)

**Dashboard (gerência).** Apresenta o faturamento do dia e do mês, a quantidade de pedidos para hoje, os pedidos em produção, os PIX aguardando aprovação e os pedidos aguardando retirada. Também traz o gráfico de faturamento dos últimos 7 dias, a distribuição de itens por setor e atalhos para os módulos.

![Dashboard](imagem/telas-padaria-vitoria/setores/admin/2.dashboard/admin-dashboard.png)

![Alertas](imagem/telas-padaria-vitoria/setores/admin/2.dashboard/alertas.png)

## 6.2. Telas do processo 1 — Gestão de pedidos recorrentes

**Lista de recorrências.** Mostra os pedidos recorrentes de empresas e escolas, com código, data e horário de entrega, valor e produtos. Cada recorrência tem as ações **Editar**, **Pular hoje**, **Pausar** e **Cancelar definitivamente**.

![Recorrência](imagem/telas-padaria-vitoria/setores/admin/3.recorrencia/admin-recorrencia.png)

**Nova recorrência e edição.** Formulário para informar cliente, data, horário e produtos do pedido recorrente.

![Nova recorrência](imagem/telas-padaria-vitoria/setores/admin/3.recorrencia/admin-nova-recorrencia.png)

![Editar recorrência](imagem/telas-padaria-vitoria/setores/admin/3.recorrencia/admin-editar-recorrencia.png)

**Pular, pausar e cancelar.** Modais de confirmação para cada ação, evitando alterações acidentais.

![Pular pedido de hoje](imagem/telas-padaria-vitoria/setores/admin/3.recorrencia/admin-pular-pedido-hoje.png)

![Pausar recorrência](imagem/telas-padaria-vitoria/setores/admin/3.recorrencia/admin-recorrencia-pausar-producao.png)

![Cancelar recorrência](imagem/telas-padaria-vitoria/setores/admin/3.recorrencia/admin-cancelar-recorrencia.png)

## 6.3. Telas do processo 2 — Produção por setor

**Produção (visão do setor).** Cada setor vê os pedidos liberados, agrupados por dia da semana, com o horário de entrega em destaque, o cliente e os itens. O botão **Pronto** registra a conclusão. O limite de produção é de 1 hora antes da entrega.

![Produção — padaria](imagem/telas-padaria-vitoria/setores/padeiro/padeiro-producao.png)

![Produção — confeitaria](imagem/telas-padaria-vitoria/setores/confeiteira/confeiteira-producao.png)

![Produção — salgados](imagem/telas-padaria-vitoria/setores/salgadeiro/salgadeiro-producao.png)

**Status dos setores por pedido.** Mostra, para cada pedido, a situação de cada setor envolvido.

![Status — padaria](imagem/telas-padaria-vitoria/setores/padeiro/padeiro-producao-status.png)

**Produção (visão da gerência).** A gerência acompanha todos os setores ao mesmo tempo.

![Produção — gerência](imagem/telas-padaria-vitoria/setores/admin/4.producao/producao-1.png)

![Produção — gerência (status)](imagem/telas-padaria-vitoria/setores/admin/4.producao/producao-2.png)

## 6.4. Telas do processo 3 — Conferência e liquidação no balcão

**Fila de montagem.** Lista os pedidos aguardando montagem, ordenados por horário. Ao selecionar um pedido, o balconista vê os itens, o peso dos produtos vendidos por kg, o total, o sinal pago e o saldo devedor. O botão **Devolver à produção** registra o setor e o motivo quando falta algum item.

![Fila de montagem](imagem/telas-padaria-vitoria/setores/admin/5.balcao/fila-de-montagem.png)

## 6.5. Telas do processo 4 — Aprovação de sinal e faturamento

**Aprovações PIX.** Cartões com os pedidos que têm sinal pago via PIX, mostrando valor total, sinal recebido, saldo na retirada e itens. A gerência pode **Aprovar** ou **Rejeitar** cada pagamento.

![Aprovações PIX](imagem/telas-padaria-vitoria/setores/admin/6.financeiro/admin-financeiro-aprovacoes-pix.png)

**Exportação de planilhas.** Permite selecionar uma ou mais empresas e exportar o faturamento em CSV.

![Exportação de planilhas](imagem/telas-padaria-vitoria/setores/admin/6.financeiro/admin-financeiro-exportacoes-planilha.png)

## 6.6. Telas de apoio

**Produtos.** Listagem, cadastro, edição e exclusão de produtos.

![Produtos](imagem/telas-padaria-vitoria/setores/admin/7.produtos/produtos-todos.png)

![Cadastrar produto](imagem/telas-padaria-vitoria/setores/admin/7.produtos/produtos-cadastrar.png)

![Editar produto](imagem/telas-padaria-vitoria/setores/admin/7.produtos/produtos-editar.png)

![Excluir produto](imagem/telas-padaria-vitoria/setores/admin/7.produtos/produtos-excluir.png)

**Relatórios.** Indicadores por período (hoje, últimos 7 e 30 dias, mês atual ou personalizado), faturamento por setor, pedidos por status, histórico de faturamento e exportação em CSV.

![Relatórios](imagem/telas-padaria-vitoria/setores/admin/8.relatorios/relatorios.png)

![Exportar CSV](imagem/telas-padaria-vitoria/setores/admin/8.relatorios/exportar-csv.png)

**Configurações.** Preferências do usuário e aparência, incluindo o modo escuro.

![Preferências](imagem/telas-padaria-vitoria/setores/admin/9.configuracoes/preferencias.png)

![Modo escuro](imagem/telas-padaria-vitoria/setores/admin/9.configuracoes/aparencia-modo-escuro.png)

## 6.7. Catálogo digital

Site voltado ao cliente, com os produtos organizados por categoria, pesquisa, seleção de opções (sabor e tamanho), carrinho com subtotal e envio do pedido formatado pelo WhatsApp.

![Catálogo — todos os produtos](imagem/telas-padaria-vitoria/catalogo/todos.png)

![Catálogo — pães e panificação](imagem/telas-padaria-vitoria/catalogo/paes-e-panificacao.png)

![Catálogo — bolos e tortas](imagem/telas-padaria-vitoria/catalogo/bolos-e-tortas.png)
