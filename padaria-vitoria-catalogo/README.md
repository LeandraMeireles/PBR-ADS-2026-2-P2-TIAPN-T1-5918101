# Catálogo Digital — Padaria Vitória

Catálogo web de produtos da Padaria Vitória, desenvolvido como projeto acadêmico do curso de Sistemas de Informação. O cliente consulta os produtos, monta o pedido com quantidades e opções e envia a solicitação pelo WhatsApp.

## Funcionalidades

- Listagem de produtos por categoria: Pães e panificação, Salgados, Lanches, Bolos e tortas, Doces e sobremesas e Bebidas.
- Pesquisa por nome, sabor ou recheio e ordenação alfabética (A–Z e Z–A).
- Seleção de opções por produto (sabor, tamanho ou apresentação), com atualização do preço correspondente.
- Cálculo automático de subtotal nos cards (preço unitário, quantidade e subtotal) e no carrinho (subtotal por item e total do pedido).
- Produtos vendidos por kg: o preço exibido é por quilo, a quantidade é escolhida em unidades e o valor final é definido na pesagem. Quando há peso médio cadastrado, o sistema apresenta uma estimativa.
- Produtos sem preço confirmado exibem "Preço a confirmar" e não entram no cálculo do total.
- Campo "Observações (opcional)" disponível somente no card Bolos de aniversário.
- Carrinho com alteração de quantidade (aumentar e diminuir), remoção de itens, subtotal por item e total do pedido atualizados imediatamente. Opções diferentes do mesmo produto permanecem em linhas separadas; adições idênticas somam a quantidade.
- Seleção obrigatória de sabor ou tamanho nos sucos (Del Valle e Tial, apenas embalagem de 1 L) e no açaí; o produto só é adicionado ao carrinho após a escolha.
- Açaí com três tamanhos (300, 500 e 700 ml) e adicionais de R$ 2,00 cada; o subtotal considera o preço do tamanho somado aos adicionais, multiplicado pela quantidade.
- Nome do cliente e data desejada para retirada.
- Envio do pedido formatado pelo WhatsApp, com opção, adicionais, preço unitário, quantidade, subtotal de cada item, total e indicação dos itens com preço a confirmar.
- Limite de 50 produtos no catálogo (atualmente 40).
- Modo claro e modo noturno, com a preferência armazenada no navegador (`localStorage`).
- Layout responsivo para computador e celular.

## Tecnologias

HTML5, CSS3 (variáveis de cor e tema) e JavaScript (ES6), sem bibliotecas externas.

## Estrutura de pastas

```
├── index.html          estrutura da página
├── style.css           estilos, responsividade e tema noturno
├── app.js              renderização, filtros, subtotais, carrinho e pedido pelo WhatsApp
├── data.js             produtos carregados pelo navegador (window.PRODUCTS)
├── products.json       os mesmos dados de data.js em formato JSON
├── FOTOGRAFIAS.md      associação entre produtos e imagens
└── img/                fotografias, ilustrações e logotipo
```

`data.js` e `products.json` devem permanecer idênticos; ao alterar um produto, atualize os dois arquivos.

## Modelo de dados

Cada produto possui `id`, `name`, `cat`, `image`, `variants` e, opcionalmente, `subcat`, `description`, `keywords`, `alternateImage` e `illustrative`, `requireChoice` (obrigatoriedade de escolha de opção), `choiceLabel` ("sabor" ou "tamanho") e `addon` (adicionais: `price`, `code`, `included` e `options`). Cada variante possui `code`, `label`, `price` (`null` quando não confirmado), `unit` (`unidade`, `kg` ou `L`) e, opcionalmente, `avgGrams` (peso médio por unidade, usado na estimativa de itens por kg).

Códigos vinculados ao banco de dados: Pão francês (1), Pão doce (2), Mini pão de queijo (5), Café pronto litro (962) e Leite fervido litro (304).

## Como executar

O projeto é estático e não exige instalação. Abra a pasta no Visual Studio Code e execute `index.html` com a extensão Live Server, ou abra o arquivo diretamente no navegador.

## Configuração do WhatsApp

Defina o número da padaria na constante `WHATSAPP_NUMBER`, no início de `app.js`, com DDI e DDD, apenas dígitos (exemplo: `5531999999999`). Com a constante vazia, o WhatsApp abre para que o contato seja escolhido manualmente.

## Preços e pendências de cadastro

- Os preços seguem a tabela de preços da padaria. Itens ausentes da tabela permanecem como "Preço a confirmar": Mini pão de queijo (5), Café pronto litro (962), Leite fervido litro (304) e Sprite.
- Açaí: 300 ml (código 327) R$ 11,00; 500 ml (328) R$ 13,00; 700 ml (329) R$ 15,00. Banana e granola acompanham o açaí tradicional. Cada adicional custa R$ 2,00 (código 139). A tabela não relaciona os ingredientes adicionais; por isso o cliente informa quais deseja em campo de texto. Para cadastrar opções selecionáveis, preencha `addon.options` do produto `item-acai` em `data.js` e `products.json`.
- Sucos Del Valle e Tial: somente a embalagem de 1 L, com preço por sabor conforme a tabela. Registros da tabela com preço terminado em ,99 foram desconsiderados por estarem desatualizados.
- Água mineral: sem gás R$ 2,50 e com gás R$ 3,50, em produtos distintos; as marcas variam conforme a disponibilidade.
- Peso médio informado: mini salgadinhos fritos e assados (cerca de 50 unidades por kg), mini sanduíche (65 g) e mini pizza (40 g); com esses valores o sistema estima o subtotal dos itens vendidos por kg.
- Bebidas: os valores de água mineral, Coca-Cola, Fanta e Guaraná Antarctica foram informados por produto e estão aplicados a todas as apresentações cadastradas; convém revisá-los por volume.
- Bolo de banana (retangular/quadrado): R$ 10,00, valor das variações de banana não redondas da tabela.
- Bolos comuns: Laranja, Cenoura e Milho usam o preço do bolo caseiro correspondente; Baunilha e Outro sabor usam "Bolo Caseiro Sabores".
- Bolos de aniversário: mantidos os preços do cardápio 2026 (R$ 52,90/kg e R$ 59,90/kg com frutas frescas); a tabela traz "Bolo Confeitado" a R$ 44,90/kg.

## Observações

- Os valores exibidos no carrinho são estimativas; o total final é confirmado no atendimento da padaria.
- Pedidos com antecedência mínima de 2 dias; retirada no local, sem entregas.
