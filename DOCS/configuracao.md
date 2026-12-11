# Configuração e personalização

Quase tudo que muda de um totem para outro (lugares, posição, tempos, imagens)
fica em `js/config.js`. Este guia mostra cada opção e onde mexer no resto.

Depois de qualquer mudança em `js/config.js`, rode `npm test`: os testes pegam
coordenadas trocadas, ids repetidos, fotos com nome errado, imagens que não
existem e tempos incoerentes antes que o erro chegue ao totem.

## Referência de `js/config.js`

### `TOTEM_PADRAO`

```js
export const TOTEM_PADRAO = { lon: -34.8722, lat: -8.0592 };
```

Posição inicial do totem, usada até o Nominatim achar o endereço ou alguém
arrastar o marcador. Veja [Posição do totem](uso.md#posição-do-totem).

### `ENDERECO_TOTEM`

```js
export const ENDERECO_TOTEM = 'Avenida Cais do Apolo, 77, Recife';
```

Endereço procurado no Nominatim na primeira vez. A busca é limitada ao Recife
Antigo (o retângulo `viewbox` em `geocodificarTotem`, no `main.js`); se o totem
mudar de bairro, ajuste esse retângulo também.

### `CHAVE_TOTEM`

Nome da chave do `localStorage` onde a posição do totem fica salva. Trocar o
valor faz o totem esquecer a posição salva.

### `LUGARES`

Lista dos lugares, na ordem em que aparecem (a primeira letra é A, a segunda
B, e assim por diante). Cada lugar:

| Campo  | Tipo       | Exemplo                                         | Uso                                                              |
| ------ | ---------- | ----------------------------------------------- | ---------------------------------------------------------------- |
| `id`   | texto      | `'marco-zero'`                                  | identificador; minúsculas, números e hífens. Dá nome à foto local |
| `nome` | texto      | `'Marco Zero'`                                  | título na lista, no card, na faixa e na voz                     |
| `nota` | texto      | `'Praça Rio Branco'`                            | linha de baixo (endereço ou referência); também é falada         |
| `lon`  | número     | `-34.8711`                                      | longitude (no Recife Antigo, perto de −34,87)                    |
| `lat`  | número     | `-8.0631`                                       | latitude (no Recife Antigo, perto de −8,06)                      |
| `wiki` | lista      | `['Marco Zero (Recife)', 'Recife Antigo']`      | títulos de artigos da Wikipédia em português, tentados em ordem para achar a foto |

Regras conferidas pelos testes:

- `id` e `nome` não se repetem;
- todos os campos estão preenchidos e `wiki` tem ao menos um título;
- as coordenadas ficam dentro do Recife Antigo (longitude de −34,877 a
  −34,865; latitude de −8,068 a −8,050);
- dois lugares não têm exatamente a mesma coordenada;
- são no máximo 26 lugares (uma letra por lugar).

### `TEMPOS`

Todos em milissegundos.

| Chave                 | Padrão   | O que controla                                                           |
| --------------------- | -------- | ------------------------------------------------------------------------ |
| `repeticaoAtraso`     | `450`    | tempo segurando o joystick até a primeira repetição                     |
| `repeticaoIntervalo`  | `300`    | intervalo entre as repetições seguintes                                  |
| `inatividadeMs`       | `90000`  | sem interação por esse tempo, fecha a rota e mostra o bairro inteiro     |
| `descansoMs`          | `120000` | sem interação por esse tempo, mostra a tela de espera                    |
| `descansoTrocaMs`     | `8000`   | tempo de cada imagem na tela de espera                                   |
| `apresentacaoMs`      | `3500`   | duração do giro da câmera em volta do lugar; `0` desliga a apresentação |

Regras conferidas pelos testes: todos os valores são números ≥ 0;
`descansoMs` é maior que `inatividadeMs`; `repeticaoAtraso` é maior ou igual a
`repeticaoIntervalo`, que é maior que 0.

### `IMAGENS_DESCANSO`

Caminhos (a partir da raiz do projeto) das imagens da tela de espera, na ordem
em que passam. O teste confere se cada arquivo existe.

### `TEXTO_ORIGEM`

Textos que explicam de onde veio a posição do totem (`estimada`, `endereco`,
`ajustada`). Aparecem como dica ao passar o mouse no chip "Você está aqui".

## Adicionar ou editar um lugar

1. **Ache a coordenada no OpenStreetMap** (o mesmo mapa do totem): em
   [openstreetmap.org](https://www.openstreetmap.org), clique com o botão
   direito no ponto e escolha **Mostrar endereço**; a latitude e a longitude
   aparecem no painel da esquerda, **nessa ordem** (latitude primeiro).
2. **Prefira a entrada do lugar.** Um ponto no meio de um prédio ou de um
   armazém pode cair num caminho interno, e o roteador dá a volta no quarteirão
   para chegar lá (o Centro de Artesanato já teve uma rota de 1,4 km em vez de
   ~550 m por isso).
3. **Acrescente o lugar em `LUGARES`**, na posição em que ele deve aparecer na
   lista:

   ```js
   {
     id: 'rua-do-bom-jesus',
     nome: 'Rua do Bom Jesus',
     nota: 'Bares, casarões e a Sinagoga',
     lon: -34.8715, lat: -8.0620,   // exemplo: confira no OpenStreetMap
     wiki: ['Rua do Bom Jesus']
   },
   ```

4. **Confira o título da Wikipédia**: abra
   `https://pt.wikipedia.org/wiki/<título>`. Ponha mais de um título, do mais
   específico ao mais geral; o primeiro que tiver imagem vence.
5. **Foto local (opcional):** `assets/img/rua-do-bom-jesus.jpg` (veja abaixo).
6. Rode `npm test` e abra o totem para ver o pino, a rota e a voz.

Ao **remover** um lugar, apague também a foto local dele, se houver: o teste
reclama de foto em `assets/img/` sem lugar correspondente.

Lugares fora do Recife Antigo exigem ajustar o retângulo `BAIRRO` em
`test/config.test.js`. Lembre que a visão geral enquadra todos os lugares: um
lugar distante afasta a câmera.

## Fotos dos lugares

- Nome: `assets/img/<id>.jpg`, **minúsculo e com extensão `.jpg`** (o totem só
  procura esse nome; `.jpeg`, `.png` ou `.JPG` são ignorados, e o teste avisa).
- Formato recomendado: JPG, cerca de 800×600, enquadramento horizontal.
- Arquivo local tem prioridade sobre a Wikipédia.
- **Créditos:** use só fotos próprias ou com licença livre (ex.: Wikimedia
  Commons) e anote a fonte e a licença em `assets/img/README.md`. Algumas fotos
  atuais têm licença CC BY-NC-SA (não comercial): servem para o uso acadêmico,
  mas precisam ser trocadas se o totem for usado comercialmente.

## Tela de espera

1. Coloque as imagens em `fotos/`. Qualquer proporção serve: a imagem aparece
   inteira, com uma cópia desfocada preenchendo o fundo.
2. Liste os caminhos, na ordem, em `IMAGENS_DESCANSO`.
3. Ajuste `TEMPOS.descansoTrocaMs` (tempo de cada imagem) e
   `TEMPOS.descansoMs` (espera até a tela aparecer).

O site de apresentação também usa algumas imagens de `fotos/`; ao renomear ou
apagar uma delas, atualize `site/index.html` (o teste `test/site.test.js`
avisa).

## Visual

As cores e medidas ficam em variáveis no início de `css/styles.css`:

| Variável           | Padrão     | Uso                                            |
| ------------------ | ---------- | ---------------------------------------------- |
| `--ink`            | `#13202e`  | texto principal                                |
| `--ink-soft`       | `#51606f`  | texto secundário                               |
| `--paper`          | `#ffffff`  | fundo dos cartões                              |
| `--accent`         | `#0b6e99`  | cor de destaque (seleção, botões)              |
| `--accent-soft`    | `#e3f1f7`  | fundo do destaque                              |
| `--pin`            | `#c4452d`  | fundo dos pinos e das fotos sem imagem         |
| `--ok`             | `#2f8f4e`  | ponto "você está aqui" e halo do totem         |
| `--radius`         | `16px`     | arredondamento dos cartões                     |
| `--shadow`         | —          | sombra dos cartões                             |
| `--painel-largura` | `330px`    | largura do painel da esquerda                  |
| `--joy-altura`     | `52px`     | altura da barra inferior                       |

Ao mudar `--painel-largura` ou `--joy-altura`, ajuste também o padding do mapa
em `js/mapa/mapa.js` (`map.setPadding({ left: 362, bottom: 70, ... })`):
`362` é a margem de 16 px + o painel de 330 px + 16 px de folga. Senão, os voos
da câmera centralizam o lugar atrás do painel.

As cores do mapa (prédios, água, vegetação, luz, céu) ficam em
`js/mapa/estilo.js`; a cor da linha da rota, em `AZUL`, em `js/mapa/rota.js`.

## Textos

| Texto                                                 | Onde                                                     |
| ----------------------------------------------------- | -------------------------------------------------------- |
| título "Recife Antigo" e subtítulo do painel          | `index.html` (`.cabecalho`)                              |
| "Você está aqui: CESAR, Prédio Brum"                  | `index.html` e `infoTotem()` em `js/main.js`             |
| legendas da barra inferior                            | `index.html` (`footer.joy`)                              |
| dica da tela de espera                                | `index.html` (`.descanso-dica`)                          |
| textos do card ("Leve a rota no celular"…)            | `index.html` (`#cardRota`)                               |
| "Calculando o caminho certinho…" e aviso de linha reta | `js/ui/cardRota.js`                                     |
| mensagens de status e avisos                          | `js/main.js` e `js/controles/serial.js`                  |
| frases da narração                                    | `js/audio/narracao.js`                                   |

## Outros ajustes no código

| Ajuste                                        | Onde                                                       | Padrão          |
| --------------------------------------------- | ---------------------------------------------------------- | --------------- |
| quantas vezes a narração é repetida           | `REPETICOES` em `js/audio/voz.js`                          | `2`             |
| pausa entre as repetições                     | `PAUSA_ENTRE_MS` em `js/audio/voz.js`                      | `1500` ms       |
| máximo de manobras narradas                   | `MAX_PASSOS` em `js/audio/narracao.js`                     | `10`            |
| trecho curto, somado ao anterior na narração  | `PASSO_CURTO_M` em `js/audio/narracao.js`                  | `15` m          |
| anti-repique do botão no site                 | `antiRepique` em `js/controles/joystick.js`                | `200` ms        |
| velocidade da serial (igual à do sketch)      | `BAUD` em `js/controles/serial.js`                         | `115200`        |
| tempo-limite da rota online                   | `buscarRota(totem, l, 5000)` em `js/main.js`               | `5000` ms       |
| servidor de rotas                             | `OSRM` em `js/mapa/rota.js`                                | `routing.openstreetmap.de` (a pé) |
| velocidade a pé da estimativa em linha reta   | `VELOCIDADE_PE` em `js/mapa/rota.js`                       | `1.17` m/s      |
| minutos a pé na lista                         | `estimarMinutos` em `js/util/geo.js`                       | 70 m por minuto |
| estilo do mapa                                | `ESTILO` em `js/mapa/mapa.js`                              | OpenFreeMap Liberty |
| câmera inicial                                | `criarMapa` em `js/mapa/mapa.js`                           | zoom 16, inclinação 58°, rumo −20° |
