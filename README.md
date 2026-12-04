# Shake Mix Açaí

Landing page estática baseada no protótipo de fundo roxo escuro aprovado. HTML, CSS e JavaScript, sem instalação de dependências e sem etapa de compilação.

## Executar localmente

Na pasta do projeto:

```bash
python3 -m http.server 8000 --bind 127.0.0.1
```

Acesse `http://127.0.0.1:8000`. Para encerrar o servidor, use `Ctrl+C`.

## Arquivos

- `index.html`: conteúdo, navegação, links de contato e perguntas frequentes.
- `style.css`: identidade visual, animações e adaptações para celulares.
- `script.js`: mensagens do WhatsApp, menu móvel, carrossel orbital e animações de entrada.
- `assets/logo.webp`: logotipo isolado a partir da referência fornecida.
- `assets/garrafas.png`: composição das garrafas preparada a partir da referência fornecida.
- `assets/garrafa_rosa.webp`, `assets/garrafa_dourada.webp` e `assets/garrafa_acai.webp`: garrafas individuais do carrossel, com fundo transparente, convertidas para WebP sem perdas. Os PNGs originais também foram preservados.
- `assets/referencia.jpeg`: arte original fornecida para o projeto.
- `assets/cardapio.jpeg`: cardápio fornecido, com os sabores, volume e preços utilizados.
- `assets/garrafa_*_480.webp`, `assets/garrafa_*_768.webp`, `assets/logo_256.webp` e `assets/logo_512.webp`: versões menores para carregamento responsivo, derivadas dos arquivos existentes.
- `assets/geracao_imagens.json`: prompts das garrafas, ferramenta utilizada e caminhos dos arquivos correspondentes.

## Conteúdo e pedidos

O telefone `+55 73 98166-6018` foi transcrito da arte fornecida. Confirme o número com a loja antes de publicar. Os botões abrem o WhatsApp com uma mensagem preenchida; o cliente revisa e envia a mensagem no aplicativo. A página não envia mensagens automaticamente.

O cardápio enviado informa garrafa de 500 ml por R$ 20,00, com musse de morango, maracujá, leite Ninho ou paçoca. Nutella é um adicional de R$ 7,00. Esses dados estão apresentados no site e na seleção de pedido. Taxas, horários, disponibilidade e formas de pagamento são confirmados com a loja pelo WhatsApp.

O visitante escolhe uma musse e, opcionalmente, Nutella. O subtotal de uma garrafa muda de R$ 20,00 para R$ 27,00 com o adicional, sem incluir entrega. O botão do cardápio e a barra fixa móvel abrem uma mensagem com essas escolhas e pedem a confirmação da disponibilidade, da entrega e do total. Antes de escolher um sabor, a barra fixa leva ao cardápio. Não há carrinho, pagamento, rastreamento ou processamento de pedidos no site. O valor exibido é uma referência do cardápio, não um pagamento ou confirmação automática de venda.

Os preços em centavos e as opções ficam em `iniciar_pedido()` em `script.js`. Ao alterar o cardápio, atualize também os textos e as opções de fallback de `index.html`. Sem JavaScript, as escolhas ficam desativadas, os preços permanecem legíveis e o botão abre a consulta pelo WhatsApp.

As imagens isoladas são preparadas com assistência de geração de imagens a partir da referência. Para a publicação definitiva, prefira arquivos originais do logotipo e fotos individuais dos produtos, quando disponíveis.

Para alterar o número, atualize `contato.telefone` em `script.js`, todos os links de fallback `https://wa.me/` em `index.html` e o link `tel:`. As mensagens por tipo de botão ficam em `contato.mensagens`.

## Carrossel orbital

O hero apresenta os quatro sabores do cardápio: “MORANGO”, “MARACUJÁ”, “LEITE NINHO” e “PAÇOCA”. Cada texto tem uma escala própria para acomodar os nomes maiores no computador e no celular. As fotografias continuam ilustrativas, preparadas com a ferramenta integrada de geração de imagens a partir da referência; a apresentação de paçoca reutiliza uma das imagens existentes.

Cada troca gira a roda 90 graus. As garrafas têm compensação de rotação para manter a inclinação de 16 graus enquanto percorrem o círculo. O título entra e sai na horizontal; os fundos fazem transição por opacidade. Todos usam `--orbita_duracao` e `--orbita_curva`, definidos em `#inicio`, no CSS. O gradiente não é interpolado diretamente. O limite de duas trocas por scroll é independente da quantidade de sabores e fica em `limite_scroll` no JavaScript.

Os dados das apresentações ficam no array `produtos`, dentro de `iniciar_orbita()` em `script.js`. A estrutura correspondente está em `.hero_titulos`, `.orbita_roda`, `.hero_fundos` e `.orbita_pontos` em `index.html`. Para mudar a quantidade de apresentações, mantenha essas quatro listas e a configuração com a mesma quantidade de itens.

Os botões Anterior/Próximo e os indicadores ficam ocultos. A navegação manual continua pelas setas esquerda/direita quando o foco está no hero e pelo gesto horizontal sobre a garrafa. Trocas simultâneas são bloqueadas até o fim da animação; uma falha de imagem preserva a apresentação atual e informa o problema ao leitor de tela.

O carrossel avança automaticamente, com uma pausa de 5 segundos entre as transições. O valor é definido em `intervalo_automatico`, em `script.js`. A reprodução pausa quando o hero sai da área visível, a aba fica oculta, um elemento do hero recebe foco ou o visitante usa “Pausar animação”. O controle de pausa continua visível; ele não avança nem retrocede o carrossel. As trocas automáticas não geram anúncios repetidos para leitores de tela.

Quando o centro da área das garrafas está visível, a roda do mouse ou o gesto vertical do trackpad controla duas trocas antes de liberar a descida da página. O movimento inverso permite voltar e depois libera a subida. Pequenos deltas são acumulados; eventos horizontais, zoom com Ctrl, regiões fora do hero e a preferência de movimento reduzido não são interceptados. A captura durante uma troca é limitada a 1,6 segundo para evitar bloquear a navegação se uma imagem demorar. `Escape` libera a descida. O scroll vertical por toque permanece nativo; o carrossel também pode ser trocado com um arrasto horizontal sobre a garrafa.

Com movimento reduzido ativado, a reprodução automática e a captura da roda do mouse ficam desativadas, e as trocas manuais são imediatas. Sem JavaScript, a primeira garrafa e os links de contato permanecem visíveis, e os controles do carrossel ficam ocultos.

## Versão móvel

Até 760 px, o hero usa uma grade que coloca a garrafa entre a apresentação e os botões. O ponto ativo da órbita é centralizado na área visível, com dimensões menores e sem os espaços da composição de computador. A barra inferior apresenta o preço e o caminho para escolher ou enviar o pedido. A navegação móvel abre sobre o hero, sem deslocar o conteúdo.

As imagens usam `srcset` e `sizes`, com garrafas de 480 ou 768 px e logotipo de 256 ou 512 px, além dos arquivos originais para telas que precisem de maior resolução. As versões menores usam WebP com qualidade 84; os arquivos originais foram mantidos. O foco recebido por toque não suspende permanentemente a reprodução automática. O foco visível por teclado continua pausando o carrossel.

## Conferência manual

1. Conferir o layout em computador e em celular, inclusive com largura de 320 pixels.
2. Abrir e fechar o menu móvel, navegar pelos links e fechar o menu com `Escape`.
3. Conferir se os botões abrem o número correto e a mensagem correspondente, sem enviar.
4. Conferir perguntas frequentes e navegação por teclado.
5. Ativar a preferência de movimento reduzido no sistema e conferir a desativação das animações.
6. Confirmar o telefone e o conteúdo comercial com a loja antes de publicar.
7. Aguardar as trocas automáticas, conferir o retorno da última apresentação à primeira e testar pausa/retomada.
8. Usar o scroll do mouse: conferir duas trocas antes de descer a página, a liberação da navegação e a sincronia entre roda, título e fundo.
9. Arrastar na horizontal sobre a garrafa e conferir que um gesto vertical continua rolando a página.
10. Trocar de aba, tirar o hero da tela e focar os links pelo teclado para conferir as pausas da reprodução automática.
11. Selecionar cada uma das quatro musses, adicionar e remover Nutella e conferir R$ 20,00/R$ 27,00 no cardápio e na barra fixa.
12. Conferir a mensagem do WhatsApp com sabor, volume, adicional e subtotal, sem enviar durante o teste.

As animações respeitam `prefers-reduced-motion`. Os contatos continuam acessíveis sem JavaScript.
